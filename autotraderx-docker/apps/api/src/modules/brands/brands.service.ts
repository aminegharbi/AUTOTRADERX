import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { VehicleBrand } from './entities/vehicle-brand.entity';
import { VehicleModel } from './entities/vehicle-model.entity';

export interface CatalogMatch {
  brand: VehicleBrand;
  model?: VehicleModel | null;
  /** Walked hierarchy: parent_group → brand → model. */
  hierarchy: string[];
  /** 0..1 confidence (1 = exact name match, < 1 = fuzzy via trigram/alias). */
  confidence: number;
  matched_via: 'exact' | 'alias' | 'trigram' | 'parent_group';
}

@Injectable()
export class BrandsService {
  private readonly logger = new Logger(BrandsService.name);

  constructor(
    @InjectRepository(VehicleBrand) private readonly brandsRepo: Repository<VehicleBrand>,
    @InjectRepository(VehicleModel) private readonly modelsRepo: Repository<VehicleModel>,
  ) {}

  // ── List / read ────────────────────────────────────────────
  async listBrands(opts: { parent_group?: string; country?: string } = {}) {
    const where: any = { is_active: true };
    if (opts.parent_group) where.parent_group = opts.parent_group;
    if (opts.country)      where.country_origin = opts.country;
    return this.brandsRepo.find({
      where,
      order: { display_order: 'ASC', name: 'ASC' },
    });
  }

  async getBrand(idOrSlug: string) {
    const b = await this.brandsRepo.findOne({
      where: [{ id: idOrSlug }, { slug: idOrSlug.toLowerCase() }],
    });
    if (!b) throw new NotFoundException(`Brand ${idOrSlug} not found`);
    return b;
  }

  async listModels(brandIdOrSlug: string) {
    const brand = await this.getBrand(brandIdOrSlug);
    return this.modelsRepo.find({
      where: { brand_id: brand.id, is_active: true },
      order: { name: 'ASC' },
    });
  }

  /** Full grouped catalog — used by the dealer form to bootstrap the selects. */
  async fullCatalog() {
    const brands = await this.brandsRepo.find({
      where: { is_active: true },
      order: { display_order: 'ASC', name: 'ASC' },
      relations: ['models'],
    });
    return brands.map(b => ({
      id: b.id,
      slug: b.slug,
      name: b.name,
      country_origin: b.country_origin,
      parent_group: b.parent_group,
      market_position: b.market_position,
      models: (b.models || [])
        .filter(m => m.is_active)
        .sort((a, c) => a.name.localeCompare(c.name))
        .map(m => ({
          id: m.id,
          slug: m.slug,
          name: m.name,
          segment: m.segment,
          body_type: m.body_type,
          year_min: m.year_min,
          year_max: m.year_max,
          fuel_types: m.fuel_types,
          export_popularity: m.export_popularity,
          gcc_spec_default: m.gcc_spec_default,
        })),
    }));
  }

  /** All distinct parent groups (used for filtering on the dashboard). */
  async parentGroups(): Promise<string[]> {
    const rows = await this.brandsRepo
      .createQueryBuilder('b')
      .select('DISTINCT b.parent_group', 'pg')
      .where('b.parent_group IS NOT NULL')
      .andWhere('b.is_active = true')
      .orderBy('b.parent_group', 'ASC')
      .getRawMany<{ pg: string }>();
    return rows.map(r => r.pg).filter(Boolean);
  }

  // ── AI vision matching ─────────────────────────────────────

  /**
   * Resolve a raw (make, model) tuple coming from the AI vision step
   * to a canonical catalog entry + parent_group hierarchy.
   *
   * Strategy (tries in order):
   *   1. Exact case-insensitive brand match → exact model match
   *   2. Exact brand match → trigram fuzzy model match (pg_trgm)
   *   3. Trigram fuzzy brand match → exact / trigram model match
   *   4. Alias array lookup (brand.aliases / model.aliases)
   *   5. parent_group fallback (when only a parent group is detected)
   */
  async matchVehicle(rawMake: string, rawModel?: string): Promise<CatalogMatch | null> {
    if (!rawMake) return null;
    const make  = rawMake.trim();
    const model = rawModel?.trim() || '';

    // 1) Exact brand
    let brand = await this.brandsRepo.findOne({
      where: [
        { name: ILike(make), is_active: true },
        { slug: make.toLowerCase().replace(/\s+/g, '-'), is_active: true },
      ],
    });
    let matched_via: CatalogMatch['matched_via'] = 'exact';

    // 2) Alias lookup
    if (!brand) {
      const aliasCandidates = await this.brandsRepo
        .createQueryBuilder('b')
        .where(':make = ANY(b.aliases)', { make })
        .andWhere('b.is_active = true')
        .getMany();
      brand = aliasCandidates[0];
      if (brand) matched_via = 'alias';
    }

    // 3) Trigram fuzzy
    if (!brand) {
      const fuzzy = await this.brandsRepo
        .createQueryBuilder('b')
        .where('similarity(b.name, :make) > 0.4', { make })
        .andWhere('b.is_active = true')
        .orderBy('similarity(b.name, :make)', 'DESC')
        .limit(1)
        .getOne();
      brand = fuzzy;
      if (brand) matched_via = 'trigram';
    }

    // 4) parent_group fallback
    if (!brand) {
      const pg = await this.brandsRepo.findOne({
        where: { parent_group: ILike(`%${make}%`), is_active: true },
      });
      brand = pg;
      if (brand) matched_via = 'parent_group';
    }

    if (!brand) return null;

    // Now find the model
    let foundModel: VehicleModel | null = null;
    if (model) {
      foundModel = await this.modelsRepo.findOne({
        where: { brand_id: brand.id, name: ILike(model), is_active: true },
      });
      if (!foundModel) {
        foundModel = await this.modelsRepo
          .createQueryBuilder('m')
          .where('m.brand_id = :bid', { bid: brand.id })
          .andWhere('m.is_active = true')
          .andWhere(':model = ANY(m.aliases) OR similarity(m.name, :model) > 0.45', { model })
          .orderBy('similarity(m.name, :model)', 'DESC')
          .limit(1)
          .getOne();
      }
    }

    const hierarchy = [
      ...(brand.parent_group ? [brand.parent_group] : []),
      brand.name,
      ...(foundModel ? [foundModel.name] : []),
    ];

    const confidence =
      matched_via === 'exact'        ? (foundModel ? 1.0 : 0.85) :
      matched_via === 'alias'        ? 0.9 :
      matched_via === 'trigram'      ? 0.7 :
      /* parent_group */               0.5;

    return { brand, model: foundModel, hierarchy, confidence, matched_via };
  }

  /** Statistics for admin dashboard. */
  async stats() {
    const [brands, models, parentGroups] = await Promise.all([
      this.brandsRepo.count({ where: { is_active: true } }),
      this.modelsRepo.count({ where: { is_active: true } }),
      this.parentGroups(),
    ]);
    return { brands, models, parent_groups: parentGroups.length };
  }
}

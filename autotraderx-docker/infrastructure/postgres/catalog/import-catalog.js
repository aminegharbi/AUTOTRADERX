/* eslint-disable no-console */
/**
 * AutoTradeX — Vehicle catalog importer
 * ────────────────────────────────────────────────────────────────
 * Reads `dubai_vehicle_models_catalog.json` and seeds the
 * `vehicle_brands` + `vehicle_models` tables.
 *
 * • Idempotent: uses `INSERT … ON CONFLICT (slug) DO UPDATE`
 * • Auto-derives slugs, year_min/year_max from `years_available`
 * • Stores `engines` + `dimensions_mm` as JSONB
 * • Stores Postgres TEXT[] / SMALLINT[] arrays for trims, fuels, …
 *
 * Used by the `catalog-seeder` Docker Compose service, but can also
 * be invoked locally:
 *   PGURL=postgres://atx:pass@localhost:5432/autotraderx \
 *   CATALOG=/abs/path.json node import-catalog.js
 */
const fs   = require('node:fs');
const path = require('node:path');
const { Client } = require('pg');

// ── Env / args ─────────────────────────────────────────────
const PGURL =
  process.env.PGURL ||
  `postgres://${process.env.PGUSER || 'atx'}:${process.env.PGPASSWORD || 'atx_dev_pass'}@${
    process.env.PGHOST || 'postgres'
  }:${process.env.PGPORT || 5432}/${process.env.PGDATABASE || 'autotraderx'}`;

const CATALOG_FILE =
  process.env.CATALOG || path.resolve(__dirname, 'dubai_vehicle_models_catalog.json');

// ── Helpers ────────────────────────────────────────────────
function slugify(input) {
  return String(input)
    .toLowerCase()
    .replace(/[^\w\s-]+/g, ' ')   // strip punctuation
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function parseYears(range) {
  if (!range) return { min: null, max: null };
  const m = String(range).match(/(\d{4})\s*-\s*(\d{4})/);
  if (!m) return { min: null, max: null };
  return { min: +m[1], max: +m[2] };
}

function arrOrNull(v) {
  return Array.isArray(v) && v.length ? v : null;
}

async function main() {
  console.log(`▶ Reading catalog: ${CATALOG_FILE}`);
  if (!fs.existsSync(CATALOG_FILE)) {
    console.error(`❌ Catalog file not found: ${CATALOG_FILE}`);
    process.exit(1);
  }
  const raw = fs.readFileSync(CATALOG_FILE, 'utf8');
  const catalog = JSON.parse(raw);

  if (!catalog.brands || !Array.isArray(catalog.brands)) {
    console.error('❌ Invalid catalog: missing "brands" array');
    process.exit(1);
  }

  console.log(`▶ Connecting to ${PGURL.replace(/:[^:@]*@/, ':***@')}`);
  const client = new Client({ connectionString: PGURL });
  await client.connect();

  // Schema safety net — runs only on a *very* first start where init.sql
  // hadn't been re-executed yet (existing DBs already have the tables).
  await client.query(`
    CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
    CREATE TABLE IF NOT EXISTS vehicle_brands (
      id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      slug            VARCHAR(80) UNIQUE NOT NULL,
      name            VARCHAR(100) UNIQUE NOT NULL,
      country_origin  VARCHAR(120),
      parent_group    VARCHAR(160),
      market_position TEXT,
      logo_url        VARCHAR(500),
      aliases         TEXT[],
      is_active       BOOLEAN DEFAULT true,
      display_order   SMALLINT DEFAULT 100,
      created_at      TIMESTAMPTZ DEFAULT NOW(),
      updated_at      TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS vehicle_models (
      id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      brand_id              UUID NOT NULL REFERENCES vehicle_brands(id) ON DELETE CASCADE,
      slug                  VARCHAR(140) NOT NULL,
      name                  VARCHAR(140) NOT NULL,
      segment               VARCHAR(140),
      body_type             VARCHAR(50),
      year_min              SMALLINT,
      year_max              SMALLINT,
      years_available       VARCHAR(40),
      generations           TEXT[],
      trims                 TEXT[],
      transmission_options  TEXT[],
      drive_types           TEXT[],
      fuel_types            TEXT[],
      seats                 SMALLINT[],
      engines               JSONB,
      dimensions_mm         JSONB,
      export_popularity     VARCHAR(20),
      gcc_spec_default      BOOLEAN DEFAULT true,
      aliases               TEXT[],
      is_active             BOOLEAN DEFAULT true,
      created_at            TIMESTAMPTZ DEFAULT NOW(),
      updated_at            TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE (brand_id, slug)
    );
  `);

  await client.query('BEGIN');

  let brandsInserted = 0;
  let brandsUpdated  = 0;
  let modelsInserted = 0;
  let modelsUpdated  = 0;

  for (let bIdx = 0; bIdx < catalog.brands.length; bIdx++) {
    const b = catalog.brands[bIdx];
    if (!b.brand) continue;

    const brandSlug = slugify(b.brand);
    const brandRes = await client.query(
      `
      INSERT INTO vehicle_brands
        (slug, name, country_origin, parent_group, market_position, display_order, is_active, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, true, NOW())
      ON CONFLICT (slug) DO UPDATE SET
        name            = EXCLUDED.name,
        country_origin  = EXCLUDED.country_origin,
        parent_group    = EXCLUDED.parent_group,
        market_position = EXCLUDED.market_position,
        display_order   = EXCLUDED.display_order,
        updated_at      = NOW()
      RETURNING id, (xmax = 0) AS inserted
      `,
      [
        brandSlug,
        b.brand,
        b.country_origin || null,
        b.parent_group   || null,
        b.market_position || null,
        bIdx + 1,
      ],
    );

    const brandId   = brandRes.rows[0].id;
    const wasInsert = brandRes.rows[0].inserted;
    if (wasInsert) brandsInserted++; else brandsUpdated++;

    const models = Array.isArray(b.models) ? b.models : [];
    for (const m of models) {
      if (!m.model) continue;
      const years = parseYears(m.years_available);

      const modRes = await client.query(
        `
        INSERT INTO vehicle_models
          (brand_id, slug, name, segment, body_type,
           year_min, year_max, years_available,
           generations, trims, transmission_options, drive_types,
           fuel_types, seats, engines, dimensions_mm,
           export_popularity, gcc_spec_default, is_active, updated_at)
        VALUES
          ($1, $2, $3, $4, $5,
           $6, $7, $8,
           $9, $10, $11, $12,
           $13, $14, $15::jsonb, $16::jsonb,
           $17, $18, true, NOW())
        ON CONFLICT (brand_id, slug) DO UPDATE SET
          name                 = EXCLUDED.name,
          segment              = EXCLUDED.segment,
          body_type            = EXCLUDED.body_type,
          year_min             = EXCLUDED.year_min,
          year_max             = EXCLUDED.year_max,
          years_available      = EXCLUDED.years_available,
          generations          = EXCLUDED.generations,
          trims                = EXCLUDED.trims,
          transmission_options = EXCLUDED.transmission_options,
          drive_types          = EXCLUDED.drive_types,
          fuel_types           = EXCLUDED.fuel_types,
          seats                = EXCLUDED.seats,
          engines              = EXCLUDED.engines,
          dimensions_mm        = EXCLUDED.dimensions_mm,
          export_popularity    = EXCLUDED.export_popularity,
          gcc_spec_default     = EXCLUDED.gcc_spec_default,
          updated_at           = NOW()
        RETURNING (xmax = 0) AS inserted
        `,
        [
          brandId,
          slugify(m.model),
          m.model,
          m.segment   || null,
          m.body_type || null,
          years.min,
          years.max,
          m.years_available || null,
          arrOrNull(m.generations),
          arrOrNull(m.trims),
          arrOrNull(m.transmission_options),
          arrOrNull(m.drive_types),
          arrOrNull(m.fuel_types),
          arrOrNull(m.seats),
          JSON.stringify(m.engines || []),
          JSON.stringify(m.dimensions_mm || {}),
          m.export_popularity || null,
          typeof m.gcc_spec_default === 'boolean' ? m.gcc_spec_default : true,
        ],
      );
      if (modRes.rows[0].inserted) modelsInserted++; else modelsUpdated++;
    }
  }

  await client.query('COMMIT');

  console.log('─────────────────────────────────────────');
  console.log(`✅ Brands:  ${brandsInserted} inserted · ${brandsUpdated} updated`);
  console.log(`✅ Models:  ${modelsInserted} inserted · ${modelsUpdated} updated`);
  console.log('─────────────────────────────────────────');

  // Quick sanity check
  const stats = await client.query(`
    SELECT
      (SELECT COUNT(*) FROM vehicle_brands) AS brands_total,
      (SELECT COUNT(*) FROM vehicle_models) AS models_total,
      (SELECT COUNT(DISTINCT parent_group) FROM vehicle_brands WHERE parent_group IS NOT NULL) AS parent_groups
  `);
  const s = stats.rows[0];
  console.log(`📊 DB state: ${s.brands_total} brands · ${s.models_total} models · ${s.parent_groups} parent groups`);

  await client.end();
}

main().catch(async err => {
  console.error('❌ Catalog import failed:', err.message);
  console.error(err.stack);
  process.exit(1);
});

import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { VehicleModel } from './vehicle-model.entity';

@Entity('vehicle_brands')
@Index('idx_brands_parent_group', ['parent_group'])
@Index('idx_brands_country',      ['country_origin'])
export class VehicleBrand {
  @PrimaryGeneratedColumn('uuid') id: string;

  @Column({ length: 80, unique: true }) slug: string;
  @Column({ length: 100, unique: true }) name: string;

  @Column({ length: 120, nullable: true }) country_origin: string;

  /** Hierarchy: e.g. Denza → "BYD Group", Zeekr → "Geely Holding Group". */
  @Column({ length: 160, nullable: true }) parent_group: string;

  @Column({ type: 'text', nullable: true }) market_position: string;
  @Column({ length: 500, nullable: true }) logo_url: string;

  /** Alternate spellings used by the AI vision matcher. */
  @Column({ type: 'text', array: true, nullable: true }) aliases: string[];

  @Column({ default: true })  is_active: boolean;
  @Column({ type: 'smallint', default: 100 }) display_order: number;

  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;

  @OneToMany(() => VehicleModel, m => m.brand)
  models: VehicleModel[];
}

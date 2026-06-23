import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn,
  CreateDateColumn, UpdateDateColumn, Index, Unique,
} from 'typeorm';
import { VehicleBrand } from './vehicle-brand.entity';

export interface CatalogEngine {
  name: string;
  displacement_cc?: number;
  power_hp?: number;
  torque_nm?: number;
  fuel?: string;
}

export interface CatalogDimensions {
  length?: number;
  width?: number;
  height?: number;
  wheelbase?: number;
}

@Entity('vehicle_models')
@Unique('uq_models_brand_slug', ['brand_id', 'slug'])
@Index('idx_models_brand',      ['brand_id'])
@Index('idx_models_body_type',  ['body_type'])
@Index('idx_models_export_pop', ['export_popularity'])
export class VehicleModel {
  @PrimaryGeneratedColumn('uuid') id: string;

  @Column() brand_id: string;
  @ManyToOne(() => VehicleBrand, b => b.models, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'brand_id' })
  brand: VehicleBrand;

  @Column({ length: 140 }) slug: string;
  @Column({ length: 140 }) name: string;

  @Column({ length: 140, nullable: true }) segment: string;
  @Column({ length: 50,  nullable: true }) body_type: string;

  @Column({ type: 'smallint', nullable: true }) year_min: number;
  @Column({ type: 'smallint', nullable: true }) year_max: number;
  @Column({ length: 40,       nullable: true }) years_available: string;

  @Column({ type: 'text', array: true, nullable: true }) generations: string[];
  @Column({ type: 'text', array: true, nullable: true }) trims: string[];
  @Column({ type: 'text', array: true, nullable: true }) transmission_options: string[];
  @Column({ type: 'text', array: true, nullable: true }) drive_types: string[];
  @Column({ type: 'text', array: true, nullable: true }) fuel_types: string[];

  @Column({ type: 'smallint', array: true, nullable: true }) seats: number[];

  @Column({ type: 'jsonb', nullable: true }) engines: CatalogEngine[];
  @Column({ type: 'jsonb', nullable: true }) dimensions_mm: CatalogDimensions;

  @Column({ length: 20, nullable: true }) export_popularity: 'low' | 'medium' | 'high' | 'very_high';
  @Column({ default: true })               gcc_spec_default: boolean;

  @Column({ type: 'text', array: true, nullable: true }) aliases: string[];
  @Column({ default: true }) is_active: boolean;

  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
}

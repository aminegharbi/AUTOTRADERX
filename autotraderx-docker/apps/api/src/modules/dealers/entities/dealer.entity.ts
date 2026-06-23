import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
@Entity('dealers')
export class Dealer {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ nullable: true }) user_id: string;
  @Column() company_name: string;
  @Column({ nullable: true }) trade_license: string;
  @Column({ nullable: true }) free_zone: string;
  @Column({ default: 'dealer' }) dealer_type: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ nullable: true }) logo_url: string;
  @Column({ nullable: true }) phone: string;
  @Column({ nullable: true }) whatsapp: string;
  @Column({ nullable: true }) email: string;
  @Column({ nullable: true }) website: string;
  @Column({ type: 'text', nullable: true }) address: string;
  @Column('decimal', { precision: 10, scale: 8, nullable: true }) lat: number;
  @Column('decimal', { precision: 11, scale: 8, nullable: true }) lng: number;
  @Column({ type: 'varchar', array: true, default: '{en}' }) languages: string[];
  @Column({ type: 'varchar', array: true, nullable: true }) export_destinations: string[];
  @Column({ type: 'varchar', array: true, nullable: true }) specialties: string[];
  @Column({ default: false }) is_verified: boolean;
  @Column({ default: false }) is_featured: boolean;
  @Column({ default: true }) is_active: boolean;
  @Column('decimal', { precision: 3, scale: 2, default: 0 }) rating: number;
  @Column({ default: 0 }) review_count: number;
  @Column({ default: 'basic' }) subscription_tier: string;
  @Column({ nullable: true }) subscription_exp: Date;
  @Column({ nullable: true, unique: true }) google_place_id: string;
  @Column({ nullable: true }) google_maps_url: string;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
}

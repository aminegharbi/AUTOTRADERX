import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Dealer } from '../../dealers/entities/dealer.entity';

@Entity('vehicles')
export class Vehicle {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() dealer_id: string;
  @ManyToOne(() => Dealer)
  @JoinColumn({ name: 'dealer_id' })
  dealer: Dealer;
  @Column({ nullable: true, unique: true }) vin: string;
  @Column({ default: 'available' }) status: string;
  @Column() make: string;
  @Column() model: string;
  @Column('smallint') year: number;
  @Column({ nullable: true }) generation: string;
  @Column({ nullable: true }) trim: string;
  @Column({ nullable: true }) body_type: string;
  @Column({ nullable: true }) mileage_km: number;
  @Column({ default: 'used' }) condition: string;
  @Column({ nullable: true }) engine_type: string;
  @Column({ nullable: true }) fuel_type: string;
  @Column({ nullable: true }) transmission: string;
  @Column({ nullable: true }) drive_type: string;
  @Column('smallint', { nullable: true }) horsepower: number;
  @Column('smallint', { nullable: true }) cylinders: number;
  @Column({ nullable: true }) exterior_color: string;
  @Column({ nullable: true }) interior_color: string;
  @Column({ nullable: true }) wheel_size: string;
  @Column('decimal', { precision: 12, scale: 2 }) price_aed: number;
  @Column({ default: true }) price_negotiable: boolean;
  @Column('decimal', { precision: 12, scale: 2, nullable: true }) ai_suggested_price: number;
  @Column('decimal', { precision: 12, scale: 2, nullable: true }) ai_min_price: number;
  @Column('decimal', { precision: 12, scale: 2, nullable: true }) ai_max_price: number;
  @Column({ nullable: true }) country_of_origin: string;
  @Column({ default: false }) gcc_spec: boolean;
  @Column({ default: true }) export_eligible: boolean;
  @Column({ nullable: true }) title: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ type: 'jsonb', nullable: true }) specs_json: any;
  @Column({ type: 'text', array: true, nullable: true }) features: string[];
  @Column({ nullable: true }) primary_image_url: string;
  @Column({ type: 'text', array: true, nullable: true }) image_urls: string[];
  @Column({ default: 0 }) view_count: number;
  @Column({ default: 0 }) inquiry_count: number;
  @Column('decimal', { precision: 4, scale: 3, nullable: true }) ai_confidence: number;
  @Column({ nullable: true }) ai_processed_at: Date;
  @Column({ type: 'jsonb', nullable: true }) ai_raw_response: any;
  @Column({ default: () => 'NOW()' }) listed_at: Date;
  @Column({ nullable: true }) sold_at: Date;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
}

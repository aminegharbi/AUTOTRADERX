import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
@Entity('leads')
export class Lead {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() dealer_id: string;
  @Column({ nullable: true }) vehicle_id: string;
  @Column({ nullable: true }) user_id: string;
  @Column({ nullable: true }) name: string;
  @Column({ nullable: true }) email: string;
  @Column({ nullable: true }) phone: string;
  @Column({ nullable: true }) whatsapp: string;
  @Column({ nullable: true }) country: string;
  @Column({ default: 'lead' }) stage: string;
  @Column({ nullable: true }) source: string;
  @Column({ default: 'medium' }) priority: string;
  @Column({ nullable: true }) assigned_to: string;
  @Column({ type: 'text', nullable: true }) notes: string;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
}

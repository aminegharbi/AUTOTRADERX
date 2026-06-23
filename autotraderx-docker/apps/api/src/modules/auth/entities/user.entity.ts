import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) email: string;
  @Column({ nullable: true }) phone: string;
  @Column() password_hash: string;
  @Column({ default: 'dealer' }) role: string;
  @Column({ default: 'en' }) lang: string;
  @Column({ default: true }) is_active: boolean;
  @Column({ nullable: true }) mfa_secret: string;
  @Column({ default: false }) mfa_enabled: boolean;
  @Column({ nullable: true }) last_login_at: Date;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
}

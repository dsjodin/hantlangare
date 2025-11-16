import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('auth_settings')
export class AuthSettings {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'enable_cookie', default: true })
  enableCookie: boolean;

  @Column({ name: 'enable_magic_link', default: true })
  enableMagicLink: boolean;

  @Column({ name: 'enable_quick_select', default: true })
  enableQuickSelect: boolean;

  @Column({ name: 'require_pin', default: false })
  requirePin: boolean;

  @Column({ name: 'magic_link_expiry_minutes', default: 15 })
  magicLinkExpiryMinutes: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

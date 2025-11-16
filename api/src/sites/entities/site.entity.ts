import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Company } from '../../companies/entities/company.entity';
import { Entry } from '../../entries/entities/entry.entity';
import { Session } from '../../sessions/entities/session.entity';
import { UserSite } from './user-site.entity';
import { SiteAuthSettings } from '../../auth/entities/site-auth-settings.entity';

@Entity('sites')
export class Site {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  description: string;

  @Column({ name: 'company_id' })
  companyId: string;

  @ManyToOne(() => Company, (company) => company.sites)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @OneToMany(() => Entry, (entry) => entry.site)
  entries: Entry[];

  @OneToMany(() => Session, (session) => session.site)
  sessions: Session[];

  @OneToMany(() => UserSite, (userSite) => userSite.site)
  userSites: UserSite[];

  @OneToOne(() => SiteAuthSettings, (settings) => settings.site)
  authSettings: SiteAuthSettings;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

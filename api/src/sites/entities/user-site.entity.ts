import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Site } from './site.entity';

@Entity('user_sites')
export class UserSite {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, (user) => user.userSites)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'site_id' })
  siteId: string;

  @ManyToOne(() => Site, (site) => site.userSites)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @CreateDateColumn({ name: 'assigned_at' })
  assignedAt: Date;
}

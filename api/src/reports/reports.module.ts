import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { Entry } from '../entries/entities/entry.entity';
import { Session } from '../sessions/entities/session.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Entry, Session])],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Entry } from '../entries/entities/entry.entity';
import { Session } from '../sessions/entities/session.entity';
import { EntryStatus } from '../common/enums/entry-status.enum';

export interface TimeReportFilters {
  userId?: string;
  siteId?: string;
  companyId?: string;
  startDate?: string;
  endDate?: string;
  status?: EntryStatus;
}

export interface TimeReportData {
  entries: Entry[];
  sessions: Session[];
  summary: {
    totalHours: number;
    totalEntries: number;
    totalSessions: number;
    byStatus: Record<string, number>;
    byUser: Record<string, { name: string; hours: number; entries: number }>;
    bySite: Record<string, { name: string; hours: number; entries: number }>;
  };
}

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Entry)
    private entryRepository: Repository<Entry>,
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
  ) {}

  async generateTimeReport(filters: TimeReportFilters): Promise<TimeReportData> {
    const entryWhere: any = {};
    const sessionWhere: any = {};

    if (filters.userId) {
      entryWhere.userId = filters.userId;
      sessionWhere.userId = filters.userId;
    }

    if (filters.siteId) {
      entryWhere.siteId = filters.siteId;
      sessionWhere.siteId = filters.siteId;
    }

    if (filters.status) {
      entryWhere.status = filters.status;
    }

    if (filters.startDate && filters.endDate) {
      entryWhere.date = Between(new Date(filters.startDate), new Date(filters.endDate));
      sessionWhere.startTime = Between(new Date(filters.startDate), new Date(filters.endDate));
    }

    const entries = await this.entryRepository.find({
      where: entryWhere,
      relations: ['user', 'site', 'site.company'],
      order: { date: 'ASC' },
    });

    const sessions = await this.sessionRepository.find({
      where: sessionWhere,
      relations: ['user', 'site', 'site.company'],
      order: { startTime: 'ASC' },
    });

    // Filter by company if specified
    const filteredEntries = filters.companyId
      ? entries.filter(e => e.site.companyId === filters.companyId)
      : entries;

    const filteredSessions = filters.companyId
      ? sessions.filter(s => s.site.companyId === filters.companyId)
      : sessions;

    // Calculate summary
    const summary = this.calculateSummary(filteredEntries, filteredSessions);

    return {
      entries: filteredEntries,
      sessions: filteredSessions,
      summary,
    };
  }

  async exportTimeReport(filters: TimeReportFilters, format: 'json' | 'csv' = 'json'): Promise<any> {
    const reportData = await this.generateTimeReport(filters);

    if (format === 'csv') {
      return this.convertToCSV(reportData);
    }

    return reportData;
  }

  private calculateSummary(entries: Entry[], sessions: Session[]) {
    const totalHours = entries.reduce((sum, entry) => sum + Number(entry.hours), 0);
    const totalSessionHours = sessions
      .filter(s => s.duration)
      .reduce((sum, session) => sum + Number(session.duration), 0);

    const byStatus: Record<string, number> = {};
    const byUser: Record<string, { name: string; hours: number; entries: number }> = {};
    const bySite: Record<string, { name: string; hours: number; entries: number }> = {};

    entries.forEach(entry => {
      // By status
      byStatus[entry.status] = (byStatus[entry.status] || 0) + Number(entry.hours);

      // By user
      if (!byUser[entry.userId]) {
        byUser[entry.userId] = {
          name: entry.user.name || entry.user.email,
          hours: 0,
          entries: 0,
        };
      }
      byUser[entry.userId].hours += Number(entry.hours);
      byUser[entry.userId].entries += 1;

      // By site
      if (!bySite[entry.siteId]) {
        bySite[entry.siteId] = {
          name: entry.site.name,
          hours: 0,
          entries: 0,
        };
      }
      bySite[entry.siteId].hours += Number(entry.hours);
      bySite[entry.siteId].entries += 1;
    });

    return {
      totalHours: Math.round(totalHours * 100) / 100,
      totalSessionHours: Math.round(totalSessionHours * 100) / 100,
      totalEntries: entries.length,
      totalSessions: sessions.length,
      byStatus,
      byUser,
      bySite,
    };
  }

  private convertToCSV(reportData: TimeReportData): string {
    const headers = ['Date', 'User', 'Site', 'Hours', 'Description', 'Status', 'Approved By', 'Approved At'];
    const rows = reportData.entries.map(entry => [
      entry.date.toISOString().split('T')[0],
      entry.user.name || entry.user.email,
      entry.site.name,
      entry.hours,
      entry.description || '',
      entry.status,
      entry.approvedBy?.name || '',
      entry.approvedAt?.toISOString() || '',
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');

    return csvContent;
  }
}

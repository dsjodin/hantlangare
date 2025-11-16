import { Controller, Get, Query, UseGuards, Header } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { EntryStatus } from '../common/enums/entry-status.enum';

@ApiTags('reports')
@Controller('api/reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('time-report')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Generate time report' })
  @ApiResponse({ status: 200, description: 'Time report generated successfully' })
  @ApiQuery({ name: 'userId', required: false })
  @ApiQuery({ name: 'siteId', required: false })
  @ApiQuery({ name: 'companyId', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'status', required: false, enum: EntryStatus })
  async generateTimeReport(
    @Query('userId') userId?: string,
    @Query('siteId') siteId?: string,
    @Query('companyId') companyId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('status') status?: EntryStatus,
  ) {
    return this.reportsService.generateTimeReport({
      userId,
      siteId,
      companyId,
      startDate,
      endDate,
      status,
    });
  }

  @Get('time-report/export')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Export time report' })
  @ApiResponse({ status: 200, description: 'Time report exported successfully' })
  @ApiQuery({ name: 'format', required: false, enum: ['json', 'csv'] })
  @Header('Content-Type', 'application/json')
  async exportTimeReport(
    @Query('userId') userId?: string,
    @Query('siteId') siteId?: string,
    @Query('companyId') companyId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('status') status?: EntryStatus,
    @Query('format') format: 'json' | 'csv' = 'json',
  ) {
    return this.reportsService.exportTimeReport(
      {
        userId,
        siteId,
        companyId,
        startDate,
        endDate,
        status,
      },
      format,
    );
  }
}

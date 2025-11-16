import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { EntriesService } from './entries.service';
import { CreateEntryDto } from './dto/create-entry.dto';
import { UpdateEntryDto } from './dto/update-entry.dto';
import { ApproveEntryDto } from './dto/approve-entry.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { EntryStatus } from '../common/enums/entry-status.enum';
import { User } from '../users/entities/user.entity';

@ApiTags('entries')
@Controller('api/entries')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class EntriesController {
  constructor(private readonly entriesService: EntriesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new entry' })
  @ApiResponse({ status: 201, description: 'Entry created successfully' })
  create(@Body() createEntryDto: CreateEntryDto) {
    return this.entriesService.create(createEntryDto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get all entries with optional filters' })
  @ApiResponse({ status: 200, description: 'Entries retrieved successfully' })
  findAll(
    @Query('userId') userId?: string,
    @Query('siteId') siteId?: string,
    @Query('status') status?: EntryStatus,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.entriesService.findAll({ userId, siteId, status, startDate, endDate });
  }

  @Get('my-entries')
  @ApiOperation({ summary: 'Get current user entries' })
  @ApiResponse({ status: 200, description: 'Entries retrieved successfully' })
  getMyEntries(@CurrentUser() user: User) {
    return this.entriesService.findByUser(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an entry by ID' })
  @ApiResponse({ status: 200, description: 'Entry retrieved successfully' })
  findOne(@Param('id') id: string) {
    return this.entriesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an entry' })
  @ApiResponse({ status: 200, description: 'Entry updated successfully' })
  update(
    @Param('id') id: string,
    @Body() updateEntryDto: UpdateEntryDto,
    @CurrentUser() user: User,
  ) {
    return this.entriesService.update(id, updateEntryDto, user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an entry' })
  @ApiResponse({ status: 200, description: 'Entry deleted successfully' })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.entriesService.remove(id, user);
  }

  @Post(':id/submit')
  @ApiOperation({ summary: 'Submit an entry for approval' })
  @ApiResponse({ status: 200, description: 'Entry submitted successfully' })
  submit(@Param('id') id: string) {
    return this.entriesService.submit(id);
  }

  @Post(':id/approve')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Approve or reject an entry' })
  @ApiResponse({ status: 200, description: 'Entry approval processed successfully' })
  approve(
    @Param('id') id: string,
    @Body() dto: ApproveEntryDto,
    @CurrentUser() user: User,
  ) {
    return this.entriesService.approve(id, dto, user);
  }
}

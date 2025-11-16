import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { SessionsService } from './sessions.service';
import { StartSessionDto } from './dto/start-session.dto';
import { EndSessionDto } from './dto/end-session.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { User } from '../users/entities/user.entity';

@ApiTags('sessions')
@Controller('api/sessions')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post('start')
  @ApiOperation({ summary: 'Start a new work session' })
  @ApiResponse({ status: 201, description: 'Session started successfully' })
  start(@Body() startSessionDto: StartSessionDto) {
    return this.sessionsService.start(startSessionDto);
  }

  @Patch(':id/end')
  @ApiOperation({ summary: 'End a work session' })
  @ApiResponse({ status: 200, description: 'Session ended successfully' })
  end(@Param('id') id: string, @Body() endSessionDto?: EndSessionDto) {
    return this.sessionsService.end(id, endSessionDto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get all sessions with optional filters' })
  @ApiResponse({ status: 200, description: 'Sessions retrieved successfully' })
  findAll(
    @Query('userId') userId?: string,
    @Query('siteId') siteId?: string,
    @Query('active') active?: string,
  ) {
    const filters: any = {};
    if (userId) filters.userId = userId;
    if (siteId) filters.siteId = siteId;
    if (active !== undefined) filters.active = active === 'true';

    return this.sessionsService.findAll(filters);
  }

  @Get('my-sessions')
  @ApiOperation({ summary: 'Get current user sessions' })
  @ApiResponse({ status: 200, description: 'Sessions retrieved successfully' })
  getMySession(@CurrentUser() user: User) {
    return this.sessionsService.findByUser(user.id);
  }

  @Get('active')
  @ApiOperation({ summary: 'Get current user active session' })
  @ApiResponse({ status: 200, description: 'Active session retrieved successfully' })
  getActiveSession(@CurrentUser() user: User) {
    return this.sessionsService.findActiveByUser(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a session by ID' })
  @ApiResponse({ status: 200, description: 'Session retrieved successfully' })
  findOne(@Param('id') id: string) {
    return this.sessionsService.findOne(id);
  }
}

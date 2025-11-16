import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Patch,
  UseGuards,
  Res,
  Req,
} from '@nestjs/common';
import { Response, Request } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { MagicLinkRequestDto, MagicLinkVerifyDto } from './dto/magic-link.dto';
import { VerifyWorkerDto } from './dto/verify-worker.dto';
import { UpdateAuthSettingsDto } from './dto/auth-settings.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { User } from '../users/entities/user.entity';

@ApiTags('auth')
@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('magic-link/request')
  @ApiOperation({ summary: 'Request a magic link' })
  @ApiResponse({ status: 201, description: 'Magic link generated successfully' })
  async requestMagicLink(@Body() dto: MagicLinkRequestDto) {
    return this.authService.requestMagicLink(dto);
  }

  @Post('magic-link/verify')
  @ApiOperation({ summary: 'Verify magic link and get JWT token' })
  @ApiResponse({ status: 200, description: 'Authentication successful' })
  async verifyMagicLink(
    @Body() dto: MagicLinkVerifyDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.verifyMagicLink(dto.token);

    const settings = await this.authService.getGlobalSettings();
    if (settings.enableCookie) {
      response.cookie('access_token', result.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });
    }

    return result;
  }

  @Post('worker/verify')
  @ApiOperation({ summary: 'Verify worker by selection and optional PIN' })
  @ApiResponse({ status: 200, description: 'Authentication successful' })
  async verifyWorker(
    @Body() dto: VerifyWorkerDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.verifyWorker(dto);

    const site = await this.authService.getSiteSettings(result.user.id);
    if (site.enableCookie) {
      response.cookie('access_token', result.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
    }

    return result;
  }

  @Get('workers/site/:siteCode')
  @ApiOperation({ summary: 'Get list of workers for a site' })
  @ApiResponse({ status: 200, description: 'Workers retrieved successfully' })
  async getWorkersBySite(@Param('siteCode') siteCode: string) {
    return this.authService.getWorkersBySite(siteCode);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout and revoke token' })
  @ApiResponse({ status: 200, description: 'Logout successful' })
  async logout(
    @Req() request: Request,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) response: Response,
  ) {
    const token =
      request.headers.authorization?.replace('Bearer ', '') ||
      request.cookies?.['access_token'];

    if (token) {
      await this.authService.logout(token, user);
    }

    response.clearCookie('access_token');
    return { message: 'Logged out successfully' };
  }

  @Get('settings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get global auth settings' })
  @ApiResponse({ status: 200, description: 'Settings retrieved successfully' })
  async getGlobalSettings() {
    return this.authService.getGlobalSettings();
  }

  @Patch('settings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update global auth settings' })
  @ApiResponse({ status: 200, description: 'Settings updated successfully' })
  async updateGlobalSettings(@Body() dto: UpdateAuthSettingsDto) {
    return this.authService.updateGlobalSettings(dto);
  }

  @Get('settings/site/:siteId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get site-specific auth settings' })
  @ApiResponse({ status: 200, description: 'Settings retrieved successfully' })
  async getSiteSettings(@Param('siteId') siteId: string) {
    return this.authService.getSiteSettings(siteId);
  }

  @Patch('settings/site/:siteId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update site-specific auth settings' })
  @ApiResponse({ status: 200, description: 'Settings updated successfully' })
  async updateSiteSettings(
    @Param('siteId') siteId: string,
    @Body() dto: UpdateAuthSettingsDto,
  ) {
    return this.authService.updateSiteSettings(siteId, dto);
  }
}

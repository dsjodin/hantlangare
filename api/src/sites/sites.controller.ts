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
import { SitesService } from './sites.service';
import { CreateSiteDto } from './dto/create-site.dto';
import { UpdateSiteDto } from './dto/update-site.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

@ApiTags('sites')
@Controller('api/sites')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class SitesController {
  constructor(private readonly sitesService: SitesService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Create a new site' })
  @ApiResponse({ status: 201, description: 'Site created successfully' })
  create(@Body() createSiteDto: CreateSiteDto) {
    return this.sitesService.create(createSiteDto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get all sites' })
  @ApiResponse({ status: 200, description: 'Sites retrieved successfully' })
  findAll(@Query('companyId') companyId?: string) {
    if (companyId) {
      return this.sitesService.findByCompany(companyId);
    }
    return this.sitesService.findAll();
  }

  @Get('code/:code')
  @ApiOperation({ summary: 'Get a site by code' })
  @ApiResponse({ status: 200, description: 'Site retrieved successfully' })
  findByCode(@Param('code') code: string) {
    return this.sitesService.findByCode(code);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a site by ID' })
  @ApiResponse({ status: 200, description: 'Site retrieved successfully' })
  findOne(@Param('id') id: string) {
    return this.sitesService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Update a site' })
  @ApiResponse({ status: 200, description: 'Site updated successfully' })
  update(@Param('id') id: string, @Body() updateSiteDto: UpdateSiteDto) {
    return this.sitesService.update(id, updateSiteDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete a site (soft delete)' })
  @ApiResponse({ status: 200, description: 'Site deleted successfully' })
  remove(@Param('id') id: string) {
    return this.sitesService.remove(id);
  }

  @Post(':siteId/users/:userId')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Assign a user to a site' })
  @ApiResponse({ status: 201, description: 'User assigned successfully' })
  assignUser(@Param('siteId') siteId: string, @Param('userId') userId: string) {
    return this.sitesService.assignUser(siteId, userId);
  }

  @Delete(':siteId/users/:userId')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Unassign a user from a site' })
  @ApiResponse({ status: 200, description: 'User unassigned successfully' })
  unassignUser(@Param('siteId') siteId: string, @Param('userId') userId: string) {
    return this.sitesService.unassignUser(siteId, userId);
  }

  @Get(':id/qr-code')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Generate QR code for site' })
  @ApiResponse({ status: 200, description: 'QR code generated successfully' })
  async generateQRCode(@Param('id') id: string) {
    const qrCodeDataUrl = await this.sitesService.generateQRCode(id);
    return { qrCode: qrCodeDataUrl };
  }
}

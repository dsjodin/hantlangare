import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as QRCode from 'qrcode';
import { Site } from './entities/site.entity';
import { UserSite } from './entities/user-site.entity';
import { CreateSiteDto } from './dto/create-site.dto';
import { UpdateSiteDto } from './dto/update-site.dto';

@Injectable()
export class SitesService {
  constructor(
    @InjectRepository(Site)
    private siteRepository: Repository<Site>,
    @InjectRepository(UserSite)
    private userSiteRepository: Repository<UserSite>,
  ) {}

  async create(createSiteDto: CreateSiteDto): Promise<Site> {
    const existingByCode = await this.siteRepository.findOne({
      where: { code: createSiteDto.code },
    });

    if (existingByCode) {
      throw new ConflictException('Site with this code already exists');
    }

    const site = this.siteRepository.create(createSiteDto);
    return this.siteRepository.save(site);
  }

  async findAll(): Promise<Site[]> {
    return this.siteRepository.find({
      where: { active: true },
      relations: ['company'],
    });
  }

  async findOne(id: string): Promise<Site> {
    const site = await this.siteRepository.findOne({
      where: { id },
      relations: ['company', 'userSites', 'userSites.user'],
    });

    if (!site) {
      throw new NotFoundException('Site not found');
    }

    return site;
  }

  async findByCode(code: string): Promise<Site> {
    const site = await this.siteRepository.findOne({
      where: { code },
      relations: ['company'],
    });

    if (!site) {
      throw new NotFoundException('Site not found');
    }

    return site;
  }

  async update(id: string, updateSiteDto: UpdateSiteDto): Promise<Site> {
    const site = await this.findOne(id);

    if (updateSiteDto.code && updateSiteDto.code !== site.code) {
      const existingByCode = await this.siteRepository.findOne({
        where: { code: updateSiteDto.code },
      });

      if (existingByCode) {
        throw new ConflictException('Site with this code already exists');
      }
    }

    Object.assign(site, updateSiteDto);
    return this.siteRepository.save(site);
  }

  async remove(id: string): Promise<void> {
    const site = await this.findOne(id);
    site.active = false;
    await this.siteRepository.save(site);
  }

  async assignUser(siteId: string, userId: string): Promise<UserSite> {
    const existing = await this.userSiteRepository.findOne({
      where: { siteId, userId },
    });

    if (existing) {
      throw new ConflictException('User already assigned to this site');
    }

    const userSite = this.userSiteRepository.create({ siteId, userId });
    return this.userSiteRepository.save(userSite);
  }

  async unassignUser(siteId: string, userId: string): Promise<void> {
    const userSite = await this.userSiteRepository.findOne({
      where: { siteId, userId },
    });

    if (!userSite) {
      throw new NotFoundException('User assignment not found');
    }

    await this.userSiteRepository.remove(userSite);
  }

  async generateQRCode(siteId: string): Promise<string> {
    const site = await this.findOne(siteId);
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const url = `${baseUrl}/auth/site/${site.code}`;

    try {
      const qrCodeDataUrl = await QRCode.toDataURL(url, {
        width: 300,
        margin: 2,
      });
      return qrCodeDataUrl;
    } catch (error) {
      throw new Error('Failed to generate QR code');
    }
  }

  async findByCompany(companyId: string): Promise<Site[]> {
    return this.siteRepository.find({
      where: { companyId, active: true },
      relations: ['company'],
    });
  }
}

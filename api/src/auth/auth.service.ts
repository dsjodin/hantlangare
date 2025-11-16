import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as crypto from 'crypto';
import { User } from '../users/entities/user.entity';
import { Site } from '../sites/entities/site.entity';
import { AuthSettings } from './entities/auth-settings.entity';
import { SiteAuthSettings } from './entities/site-auth-settings.entity';
import { RevokedToken } from './entities/revoked-token.entity';
import { MagicLinkRequestDto } from './dto/magic-link.dto';
import { VerifyWorkerDto } from './dto/verify-worker.dto';
import { UpdateAuthSettingsDto } from './dto/auth-settings.dto';

@Injectable()
export class AuthService {
  private magicLinkTokens: Map<string, { email: string; siteCode?: string; expiresAt: Date }> = new Map();

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Site)
    private siteRepository: Repository<Site>,
    @InjectRepository(AuthSettings)
    private authSettingsRepository: Repository<AuthSettings>,
    @InjectRepository(SiteAuthSettings)
    private siteAuthSettingsRepository: Repository<SiteAuthSettings>,
    @InjectRepository(RevokedToken)
    private revokedTokenRepository: Repository<RevokedToken>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async requestMagicLink(dto: MagicLinkRequestDto): Promise<{ token: string; expiresIn: number }> {
    const user = await this.userRepository.findOne({ where: { email: dto.email } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    let expiryMinutes = 15;
    if (dto.siteCode) {
      const site = await this.siteRepository.findOne({ where: { code: dto.siteCode } });
      if (site) {
        const siteSettings = await this.siteAuthSettingsRepository.findOne({ where: { siteId: site.id } });
        if (siteSettings) {
          expiryMinutes = siteSettings.magicLinkExpiryMinutes;
        }
      }
    } else {
      const globalSettings = await this.getGlobalSettings();
      expiryMinutes = globalSettings.magicLinkExpiryMinutes;
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

    this.magicLinkTokens.set(token, {
      email: dto.email,
      siteCode: dto.siteCode,
      expiresAt,
    });

    // In production, send email here
    return { token, expiresIn: expiryMinutes * 60 };
  }

  async verifyMagicLink(token: string): Promise<{ accessToken: string; user: User }> {
    const data = this.magicLinkTokens.get(token);
    if (!data) {
      throw new UnauthorizedException('Invalid or expired magic link');
    }

    if (new Date() > data.expiresAt) {
      this.magicLinkTokens.delete(token);
      throw new UnauthorizedException('Magic link has expired');
    }

    const user = await this.userRepository.findOne({
      where: { email: data.email },
      relations: ['company'],
    });

    if (!user || !user.active) {
      throw new UnauthorizedException('User not found or inactive');
    }

    this.magicLinkTokens.delete(token);

    const accessToken = this.generateJwt(user);
    return { accessToken, user };
  }

  async verifyWorker(dto: VerifyWorkerDto): Promise<{ accessToken: string; user: User }> {
    const site = await this.siteRepository.findOne({ where: { code: dto.siteCode } });
    if (!site) {
      throw new NotFoundException('Site not found');
    }

    const settings = await this.getSiteSettings(site.id);

    const user = await this.userRepository.findOne({
      where: { id: dto.userId },
      relations: ['company', 'userSites'],
    });

    if (!user || !user.active) {
      throw new UnauthorizedException('User not found or inactive');
    }

    if (settings.requirePin) {
      if (!dto.pin || user.pin !== dto.pin) {
        throw new UnauthorizedException('Invalid PIN');
      }
    }

    const accessToken = this.generateJwt(user);
    return { accessToken, user };
  }

  async getWorkersBySite(siteCode: string): Promise<User[]> {
    const site = await this.siteRepository.findOne({
      where: { code: siteCode },
      relations: ['userSites', 'userSites.user'],
    });

    if (!site) {
      throw new NotFoundException('Site not found');
    }

    return site.userSites.map(us => us.user).filter(u => u.active);
  }

  async logout(token: string, user: User): Promise<void> {
    const decoded: any = this.jwtService.decode(token);
    const expiresAt = new Date(decoded.exp * 1000);

    const revokedToken = this.revokedTokenRepository.create({
      token,
      revokedAt: new Date(),
      expiresAt,
    });

    await this.revokedTokenRepository.save(revokedToken);
  }

  async getGlobalSettings(): Promise<AuthSettings> {
    let settings = await this.authSettingsRepository.findOne({ where: {} });

    if (!settings) {
      settings = this.authSettingsRepository.create({
        enableCookie: true,
        enableMagicLink: true,
        enableQuickSelect: true,
        requirePin: false,
        magicLinkExpiryMinutes: 15,
      });
      await this.authSettingsRepository.save(settings);
    }

    return settings;
  }

  async updateGlobalSettings(dto: UpdateAuthSettingsDto): Promise<AuthSettings> {
    let settings = await this.getGlobalSettings();
    Object.assign(settings, dto);
    return this.authSettingsRepository.save(settings);
  }

  async getSiteSettings(siteId: string): Promise<SiteAuthSettings> {
    let settings = await this.siteAuthSettingsRepository.findOne({ where: { siteId } });

    if (!settings) {
      const globalSettings = await this.getGlobalSettings();
      settings = this.siteAuthSettingsRepository.create({
        siteId,
        enableCookie: globalSettings.enableCookie,
        enableMagicLink: globalSettings.enableMagicLink,
        enableQuickSelect: globalSettings.enableQuickSelect,
        requirePin: globalSettings.requirePin,
        magicLinkExpiryMinutes: globalSettings.magicLinkExpiryMinutes,
      });
      await this.siteAuthSettingsRepository.save(settings);
    }

    return settings;
  }

  async updateSiteSettings(siteId: string, dto: UpdateAuthSettingsDto): Promise<SiteAuthSettings> {
    let settings = await this.getSiteSettings(siteId);
    Object.assign(settings, dto);
    return this.siteAuthSettingsRepository.save(settings);
  }

  private generateJwt(user: User): string {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return this.jwtService.sign(payload, {
      privateKey: this.configService.get('jwt.privateKey'),
      algorithm: 'RS256',
      expiresIn: this.configService.get('jwt.expiresIn'),
    });
  }
}

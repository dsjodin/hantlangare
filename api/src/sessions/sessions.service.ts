import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Session } from './entities/session.entity';
import { StartSessionDto } from './dto/start-session.dto';
import { EndSessionDto } from './dto/end-session.dto';

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
  ) {}

  async start(startSessionDto: StartSessionDto): Promise<Session> {
    // Check if user has an active session
    const activeSession = await this.sessionRepository.findOne({
      where: {
        userId: startSessionDto.userId,
        endTime: IsNull(),
      },
    });

    if (activeSession) {
      throw new BadRequestException('User already has an active session');
    }

    const session = this.sessionRepository.create({
      ...startSessionDto,
      startTime: new Date(),
    });

    return this.sessionRepository.save(session);
  }

  async end(id: string, endSessionDto?: EndSessionDto): Promise<Session> {
    const session = await this.findOne(id);

    if (session.endTime) {
      throw new BadRequestException('Session already ended');
    }

    const endTime = new Date();
    const durationMs = endTime.getTime() - session.startTime.getTime();
    const durationHours = durationMs / (1000 * 60 * 60);

    session.endTime = endTime;
    session.duration = Math.round(durationHours * 100) / 100; // Round to 2 decimal places

    if (endSessionDto?.notes) {
      session.notes = endSessionDto.notes;
    }

    return this.sessionRepository.save(session);
  }

  async findAll(filters?: {
    userId?: string;
    siteId?: string;
    active?: boolean;
  }): Promise<Session[]> {
    const where: any = {};

    if (filters?.userId) where.userId = filters.userId;
    if (filters?.siteId) where.siteId = filters.siteId;
    if (filters?.active !== undefined) {
      where.endTime = filters.active ? IsNull() : undefined;
    }

    return this.sessionRepository.find({
      where,
      relations: ['user', 'site'],
      order: { startTime: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Session> {
    const session = await this.sessionRepository.findOne({
      where: { id },
      relations: ['user', 'site'],
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return session;
  }

  async findActiveByUser(userId: string): Promise<Session | null> {
    return this.sessionRepository.findOne({
      where: {
        userId,
        endTime: IsNull(),
      },
      relations: ['user', 'site'],
    });
  }

  async findByUser(userId: string): Promise<Session[]> {
    return this.sessionRepository.find({
      where: { userId },
      relations: ['site'],
      order: { startTime: 'DESC' },
    });
  }

  async findBySite(siteId: string): Promise<Session[]> {
    return this.sessionRepository.find({
      where: { siteId },
      relations: ['user'],
      order: { startTime: 'DESC' },
    });
  }
}

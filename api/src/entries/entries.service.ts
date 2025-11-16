import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Entry } from './entities/entry.entity';
import { CreateEntryDto } from './dto/create-entry.dto';
import { UpdateEntryDto } from './dto/update-entry.dto';
import { ApproveEntryDto } from './dto/approve-entry.dto';
import { EntryStatus } from '../common/enums/entry-status.enum';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../common/enums/user-role.enum';

@Injectable()
export class EntriesService {
  constructor(
    @InjectRepository(Entry)
    private entryRepository: Repository<Entry>,
  ) {}

  async create(createEntryDto: CreateEntryDto): Promise<Entry> {
    const entry = this.entryRepository.create({
      ...createEntryDto,
      status: EntryStatus.DRAFT,
    });
    return this.entryRepository.save(entry);
  }

  async findAll(filters?: {
    userId?: string;
    siteId?: string;
    status?: EntryStatus;
    startDate?: string;
    endDate?: string;
  }): Promise<Entry[]> {
    const where: any = {};

    if (filters?.userId) where.userId = filters.userId;
    if (filters?.siteId) where.siteId = filters.siteId;
    if (filters?.status) where.status = filters.status;

    if (filters?.startDate && filters?.endDate) {
      where.date = Between(new Date(filters.startDate), new Date(filters.endDate));
    }

    return this.entryRepository.find({
      where,
      relations: ['user', 'site', 'approvedBy'],
      order: { date: 'DESC', createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Entry> {
    const entry = await this.entryRepository.findOne({
      where: { id },
      relations: ['user', 'site', 'approvedBy'],
    });

    if (!entry) {
      throw new NotFoundException('Entry not found');
    }

    return entry;
  }

  async update(id: string, updateEntryDto: UpdateEntryDto, currentUser: User): Promise<Entry> {
    const entry = await this.findOne(id);

    // Only allow editing if entry is in draft status or user is admin/manager
    if (
      entry.status !== EntryStatus.DRAFT &&
      currentUser.role !== UserRole.ADMIN &&
      currentUser.role !== UserRole.MANAGER
    ) {
      throw new ForbiddenException('Cannot edit submitted or approved entries');
    }

    Object.assign(entry, updateEntryDto);
    return this.entryRepository.save(entry);
  }

  async remove(id: string, currentUser: User): Promise<void> {
    const entry = await this.findOne(id);

    // Only allow deletion if entry is in draft status or user is admin
    if (entry.status !== EntryStatus.DRAFT && currentUser.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Cannot delete submitted or approved entries');
    }

    await this.entryRepository.remove(entry);
  }

  async submit(id: string): Promise<Entry> {
    const entry = await this.findOne(id);

    if (entry.status !== EntryStatus.DRAFT) {
      throw new BadRequestException('Only draft entries can be submitted');
    }

    entry.status = EntryStatus.SUBMITTED;
    return this.entryRepository.save(entry);
  }

  async approve(id: string, dto: ApproveEntryDto, approver: User): Promise<Entry> {
    const entry = await this.findOne(id);

    if (entry.status !== EntryStatus.SUBMITTED) {
      throw new BadRequestException('Only submitted entries can be approved or rejected');
    }

    entry.status = dto.status;
    entry.approvedById = approver.id;
    entry.approvedAt = new Date();

    if (dto.status === EntryStatus.REJECTED && dto.rejectionReason) {
      entry.rejectionReason = dto.rejectionReason;
    }

    return this.entryRepository.save(entry);
  }

  async findByUser(userId: string): Promise<Entry[]> {
    return this.entryRepository.find({
      where: { userId },
      relations: ['site', 'approvedBy'],
      order: { date: 'DESC' },
    });
  }

  async findBySite(siteId: string): Promise<Entry[]> {
    return this.entryRepository.find({
      where: { siteId },
      relations: ['user', 'approvedBy'],
      order: { date: 'DESC' },
    });
  }
}

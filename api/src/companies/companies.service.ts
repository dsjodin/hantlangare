import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './entities/company.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private companyRepository: Repository<Company>,
  ) {}

  async create(createCompanyDto: CreateCompanyDto): Promise<Company> {
    const existingByName = await this.companyRepository.findOne({
      where: { name: createCompanyDto.name },
    });

    if (existingByName) {
      throw new ConflictException('Company with this name already exists');
    }

    if (createCompanyDto.orgNumber) {
      const existingByOrgNumber = await this.companyRepository.findOne({
        where: { orgNumber: createCompanyDto.orgNumber },
      });

      if (existingByOrgNumber) {
        throw new ConflictException('Company with this organization number already exists');
      }
    }

    const company = this.companyRepository.create(createCompanyDto);
    return this.companyRepository.save(company);
  }

  async findAll(): Promise<Company[]> {
    return this.companyRepository.find({ where: { active: true } });
  }

  async findOne(id: string): Promise<Company> {
    const company = await this.companyRepository.findOne({
      where: { id },
      relations: ['users', 'sites'],
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return company;
  }

  async update(id: string, updateCompanyDto: UpdateCompanyDto): Promise<Company> {
    const company = await this.findOne(id);

    if (updateCompanyDto.name && updateCompanyDto.name !== company.name) {
      const existingByName = await this.companyRepository.findOne({
        where: { name: updateCompanyDto.name },
      });

      if (existingByName) {
        throw new ConflictException('Company with this name already exists');
      }
    }

    if (updateCompanyDto.orgNumber && updateCompanyDto.orgNumber !== company.orgNumber) {
      const existingByOrgNumber = await this.companyRepository.findOne({
        where: { orgNumber: updateCompanyDto.orgNumber },
      });

      if (existingByOrgNumber) {
        throw new ConflictException('Company with this organization number already exists');
      }
    }

    Object.assign(company, updateCompanyDto);
    return this.companyRepository.save(company);
  }

  async remove(id: string): Promise<void> {
    const company = await this.findOne(id);
    company.active = false;
    await this.companyRepository.save(company);
  }
}

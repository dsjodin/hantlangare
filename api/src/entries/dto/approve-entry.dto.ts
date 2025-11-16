import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EntryStatus } from '../../common/enums/entry-status.enum';

export class ApproveEntryDto {
  @ApiProperty({ enum: [EntryStatus.APPROVED, EntryStatus.REJECTED] })
  @IsEnum([EntryStatus.APPROVED, EntryStatus.REJECTED])
  status: EntryStatus.APPROVED | EntryStatus.REJECTED;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  rejectionReason?: string;
}

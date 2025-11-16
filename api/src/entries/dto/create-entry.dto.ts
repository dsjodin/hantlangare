import { IsDateString, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEntryDto {
  @ApiProperty()
  @IsUUID()
  userId: string;

  @ApiProperty()
  @IsUUID()
  siteId: string;

  @ApiProperty({ example: '2025-11-16' })
  @IsDateString()
  date: string;

  @ApiProperty({ example: 8.5 })
  @IsNumber()
  @Min(0)
  hours: number;

  @ApiPropertyOptional({ example: 'Worked on foundation' })
  @IsOptional()
  @IsString()
  description?: string;
}

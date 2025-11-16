import { IsString, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class VerifyWorkerDto {
  @ApiProperty()
  @IsUUID()
  userId: string;

  @ApiProperty()
  @IsString()
  siteCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  pin?: string;
}

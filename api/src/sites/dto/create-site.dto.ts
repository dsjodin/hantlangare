import { IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSiteDto {
  @ApiProperty({ example: 'SITE001' })
  @IsString()
  code: string;

  @ApiProperty({ example: 'Construction Site Alpha' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: '456 Build Ave, Gothenburg' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'Main construction site for project Alpha' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty()
  @IsUUID()
  companyId: string;
}

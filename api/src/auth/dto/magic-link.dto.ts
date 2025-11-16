import { IsEmail, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class MagicLinkRequestDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ example: 'SITE001' })
  @IsOptional()
  @IsString()
  siteCode?: string;
}

export class MagicLinkVerifyDto {
  @ApiProperty()
  @IsString()
  token: string;
}

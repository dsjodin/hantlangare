import { IsBoolean, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateAuthSettingsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  enableCookie?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  enableMagicLink?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  enableQuickSelect?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  requirePin?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(1)
  magicLinkExpiryMinutes?: number;
}

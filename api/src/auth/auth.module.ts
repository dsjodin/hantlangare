import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
import { User } from '../users/entities/user.entity';
import { Site } from '../sites/entities/site.entity';
import { AuthSettings } from './entities/auth-settings.entity';
import { SiteAuthSettings } from './entities/site-auth-settings.entity';
import { RevokedToken } from './entities/revoked-token.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Site,
      AuthSettings,
      SiteAuthSettings,
      RevokedToken,
    ]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({}),
    ConfigModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService, JwtStrategy],
})
export class AuthModule {}

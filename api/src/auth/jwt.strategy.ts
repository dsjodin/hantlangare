import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { RevokedToken } from './entities/revoked-token.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(RevokedToken)
    private revokedTokenRepository: Repository<RevokedToken>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (request) => {
          return request?.cookies?.['access_token'];
        },
      ]),
      secretOrKey: configService.get('jwt.publicKey'),
      algorithms: ['RS256'],
      passReqToCallback: true,
    });
  }

  async validate(request: any, payload: any) {
    const token =
      ExtractJwt.fromAuthHeaderAsBearerToken()(request) ||
      request?.cookies?.['access_token'];

    if (token) {
      const isRevoked = await this.revokedTokenRepository.findOne({
        where: { token },
      });

      if (isRevoked) {
        throw new UnauthorizedException('Token has been revoked');
      }
    }

    const user = await this.userRepository.findOne({
      where: { id: payload.sub },
      relations: ['company'],
    });

    if (!user || !user.active) {
      throw new UnauthorizedException('User not found or inactive');
    }

    return user;
  }
}

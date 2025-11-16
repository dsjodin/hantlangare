import { registerAs } from '@nestjs/config';
import { readFileSync } from 'fs';

export default registerAs('jwt', () => {
  const privateKeyPath = process.env.JWT_PRIVATE_KEY_PATH || './keys/jwt-private.pem';
  const publicKeyPath = process.env.JWT_PUBLIC_KEY_PATH || './keys/jwt-public.pem';

  return {
    privateKey: readFileSync(privateKeyPath, 'utf8'),
    publicKey: readFileSync(publicKeyPath, 'utf8'),
    algorithm: 'RS256',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  };
});

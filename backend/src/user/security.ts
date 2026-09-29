import { randomBytes, scrypt as derive, timingSafeEqual, createHash } from 'crypto';
import { promisify } from 'util';
const scrypt = promisify(derive);
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, 64) as Buffer;
  return `scrypt:${salt}:${key.toString('hex')}`;
}
export async function checkPassword(password: string, stored: string) {
  if (!stored?.startsWith('scrypt:')) return false;
  const [, salt, hex] = stored.split(':');
  if (!salt || !/^[a-f0-9]{32}$/.test(salt) || !hex || !/^[a-f0-9]{128}$/.test(hex)) return false;
  const key = await scrypt(password, salt, 64) as Buffer;
  return timingSafeEqual(key, Buffer.from(hex, 'hex'));
}
export const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex');
export const newToken = () => randomBytes(32).toString('hex');

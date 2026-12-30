import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const tunedScrypt = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
function derive(password: string, salt: string, legacy = false): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, legacy ? {} : tunedScrypt, (error, output) => {
      if (error) reject(error);
      else resolve(output);
    });
  });
}
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const hash = await derive(password, salt);
  return 'scrypt-v1:' + salt + ':' + hash.toString('hex');
}
export async function verifyPassword(password: string, stored?: string) {
  const parts = (stored ?? '').split(':');
  const legacy = parts.length === 2;
  const [salt, expected] = legacy ? parts : parts.slice(1);
  const valid = (legacy || (parts.length === 3 && parts[0] === 'scrypt-v1'))
    && /^[a-f0-9]{32}$/.test(salt ?? '') && /^[a-f0-9]{128}$/.test(expected ?? '');
  const actual = await derive(password, valid ? salt : '00000000000000000000000000000000', valid && legacy);
  return valid && timingSafeEqual(actual, Buffer.from(expected, 'hex'));
}

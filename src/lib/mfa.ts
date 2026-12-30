import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function base32(bytes: Buffer) {
  let bits = '';
  for (const byte of bytes) bits += byte.toString(2).padStart(8, '0');
  return (bits.match(/.{1,5}/g) ?? []).map(part => alphabet[parseInt(part.padEnd(5, '0'), 2)]).join('');
}
function key() {
  const value = process.env.MFA_ENCRYPTION_KEY ?? '';
  if (!/^[a-f0-9]{64}$/i.test(value)) throw new Error('Invalid MFA encryption configuration');
  return Buffer.from(value, 'hex');
}
export function encryptMfa(secret: Buffer, accountId: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  cipher.setAAD(Buffer.from(accountId));
  const result = Buffer.concat([cipher.update(secret), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), result]).toString('base64url');
}
export function recoveryDigest(code: string) {
  return createHash('sha256').update(code.toLowerCase()).digest('hex');
}
export function matchingStep(encrypted: string, accountId: string, code: string, now = Date.now()) {
  if (!/^\d{6}$/.test(code)) return null;
  const bytes = Buffer.from(encrypted, 'base64url');
  const decipher = createDecipheriv('aes-256-gcm', key(), bytes.subarray(0, 12));
  decipher.setAAD(Buffer.from(accountId));
  decipher.setAuthTag(bytes.subarray(12, 28));
  const secret = Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]);
  const step = BigInt(Math.floor(now / 30_000));
  for (const candidate of [step - 1n, step, step + 1n]) {
    const input = Buffer.alloc(8);
    input.writeBigUInt64BE(candidate);
    const hash = createHmac('sha1', secret).update(input).digest();
    const offset = hash[hash.length - 1] & 15;
    const value = ((hash.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).toString().padStart(6, '0');
    if (timingSafeEqual(Buffer.from(value), Buffer.from(code))) return candidate;
  }
  return null;
}

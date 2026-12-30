import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac, randomBytes } from 'node:crypto';
import { canEdit, canReadInquiry } from '../src/lib/permissions.ts';
import { validLegalFields } from '../src/lib/legal.ts';
import { encryptMfa, matchingStep } from '../src/lib/mfa.ts';
import { candidateInput } from '../src/lib/input.ts';

test('inquiry roles are separated from content and the other audience', () => {
  assert.equal(canEdit('RECRUITER'), false);
  assert.equal(canEdit('EDITOR'), true);
  assert.equal(canReadInquiry('EDITOR', 'job-seekers'), false);
  assert.equal(canReadInquiry('RECRUITER', 'employers'), false);
  assert.equal(canReadInquiry('B2B_MANAGER', 'job-seekers'), false);
});
test('legal versions require a real date and a complete named section', () => {
  const values = { documentVersion: '2026.1', effectiveDate: '2026-02-28', item1: 'Test', detail1: 'Approved fixture' };
  assert.equal(validLegalFields(values), true);
  assert.equal(validLegalFields({ ...values, effectiveDate: '2026-02-31' }), false);
  assert.equal(validLegalFields({ ...values, detail1: '' }), false);
});
test('intake requires notice acknowledgement without requiring optional consent', () => {
  const request = { name: 'Test Person', email: 'test@example.test', phone: '+12025550123', details: '', employment: 'temporary' };
  assert.equal(candidateInput.safeParse(request).success, false);
  assert.equal(candidateInput.safeParse({ ...request, noticeAcknowledged: 'on' }).success, true);
  assert.equal(candidateInput.safeParse({ ...request, noticeAcknowledged: 'on', phone: 'bad' }).success, false);
});
test('authenticator codes use encrypted account-bound secrets', () => {
  process.env.MFA_ENCRYPTION_KEY = randomBytes(32).toString('hex');
  const secret = Buffer.from('12345678901234567890');
  const now = 59000;
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(1n);
  const mac = createHmac('sha1', secret).update(counter).digest();
  const code = ((mac.readUInt32BE(mac[19] & 15) & 0x7fffffff) % 1_000_000).toString().padStart(6, '0');
  assert.equal(code, '287082');
  const ciphertext = encryptMfa(secret, 'test-account');
  assert.equal(matchingStep(ciphertext, 'test-account', code, now), 1n);
  assert.equal(matchingStep(ciphertext, 'test-account', code, now + 90_000), null);
  assert.throws(() => matchingStep(ciphertext, 'another-account', code, now));
});

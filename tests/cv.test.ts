import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cvLimit, validCvFile, validPdf } from '../src/lib/cv.ts';

test('CV size, MIME and extension checks', () => {
  const file = (name: string, size: number, type = 'application/pdf') =>
    new File([new Uint8Array(size)], name, { type });
  assert(validCvFile(file('cv.PDF', cvLimit)));
  assert(!validCvFile(file('cv.pdf', cvLimit + 1)));
  assert(!validCvFile(file('empty.pdf', 0)));
  assert(!validCvFile(file('cv.pdf.exe', 42)));
  assert(!validCvFile(file('cv.pdf', 42, 'text/html')));
});

test('CV rejects renamed files, malformed trailers and visible active content', () => {
  const sample = (value: string) => Buffer.from('%PDF-1.7\nxref\n' + value + '\nstartxref\n9\n%%EOF');
  assert(!validPdf(Buffer.from('plain text')));
  assert(!validPdf(sample('').subarray(0, -5)));
  assert(!validPdf(sample('/JavaScript')));
  assert(!validPdf(sample('/Encrypt')));
  assert(!validPdf(sample('/EmbeddedFile')));
});

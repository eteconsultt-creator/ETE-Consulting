import 'server-only';
import { spawn } from 'node:child_process';

export async function scanCv(bytes: Buffer): Promise<'clean' | 'invalid' | 'unavailable'> {
  const scanner = process.env.CV_CLAMSCAN_PATH;
  if (!scanner) return process.env.COMMERCIAL_MODE === '0' ? 'clean' : 'unavailable';
  return new Promise(resolve => {
    const child = spawn(scanner, ['--no-summary', '-'], {
      stdio: ['pipe', 'ignore', 'ignore'], timeout: 30000, windowsHide: true,
    });
    child.on('error', () => resolve('unavailable'));
    child.stdin.on('error', () => resolve('unavailable'));
    child.on('close', code => resolve(code === 0 ? 'clean' : code === 1 ? 'invalid' : 'unavailable'));
    child.stdin.end(bytes);
  });
}

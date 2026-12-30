import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

if (existsSync('.env')) {
  console.log('Keeping existing .env');
} else {
  const secret = () => randomBytes(32).toString('hex');
  const password = secret();
  let config = readFileSync('.env.example', 'utf8')
    .replace('REPLACE_WITH_PASSWORD', password)
    .replace(/^POSTGRES_PASSWORD=$/m, 'POSTGRES_PASSWORD=' + password)
    .replace(/^AUTH_SECRET=$/m, 'AUTH_SECRET=' + secret())
    .replace(/^MFA_ENCRYPTION_KEY=$/m, 'MFA_ENCRYPTION_KEY=' + secret());
  if (process.env.CODESPACES === 'true') {
    const { CODESPACE_NAME, GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN } = process.env;
    if (!CODESPACE_NAME || !GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN) {
      throw new Error('Missing Codespaces port forwarding configuration');
    }
    const url = 'https://' + CODESPACE_NAME + '-3000.' + GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN;
    config = config.replaceAll('http://localhost:3000', url);
  }
  writeFileSync('.env', config, { flag: 'wx', mode: 0o600 });
  console.log('Created local .env');
}

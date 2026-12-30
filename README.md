# ETE Consulting

A multilingual recruitment website and administration panel for employer and candidate inquiries. See [architecture](docs/ARCHITECTURE.md) and the [CMS guide](docs/CMS-GUIDE.md).

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/eteconsultt-creator/ETE-Consulting)

![ETE Consulting homepage](docs/preview.png)

## Browser preview

Create a Codespace using the button above. With the default GitHub image, run these commands in the Codespace terminal from the repository root. Keep port 3000 private and use demo data only.

```bash
nvm install 22
nvm use 22
node scripts/setup-local.mjs
docker compose up -d --wait db
npm ci
npm run db:migrate
npm run db:seed
npm run build
npm start
```

Open port 3000 in the **Ports** tab. On subsequent starts, run `nvm use 22`, `docker compose up -d --wait db` and `npm start`. Rebuild after code changes. Stop the Codespace when finished to conserve compute hours.

## Project structure

| Directory | Contents |
| --- | --- |
| `src/app/` | Public pages, administration, and API routes |
| `src/components/` | Reusable interface components |
| `src/lib/` | Database access, validation, and application logic |
| `src/i18n/` | Language configuration |
| `prisma/` | Database schema, migrations, seeds, and maintenance commands |
| `public/` | Public assets |
| `tests/` | Unit and browser checks |
| `scripts/` | Operational scripts |
| `docs/` | Architecture, administration, deployment, and verification guides |

## Local installation

1. Install Node.js 22.18 or newer and Docker with the Compose plugin.
2. Run `node scripts/setup-local.mjs` to generate a local .env without overwriting existing settings. For manual setup, copy `.env.example` to `.env`. Generate two separate random values using `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Use one as `AUTH_SECRET`. Set the other as `POSTGRES_PASSWORD` and replace the password placeholder in `DATABASE_URL` with that same database password.
3. Run the following from the project directory.

```sh
npm ci
docker compose up -d --wait db
npm run db:migrate
npm run db:seed
npm run dev
```

Open [the website](http://localhost:3000) or [the admin panel](http://localhost:3000/admin). Use `localhost` with the supplied environment configuration. Docker Compose keeps the database in a named volume. If you already have PostgreSQL, create a dedicated database and update `DATABASE_URL` instead. The seed can run again without overwriting existing CMS translations. Run it when deploying updates that add initial pages or navigation fields.

### First administrator

Set `INITIAL_ADMIN_EMAIL` and set `INITIAL_ADMIN_PASSWORD` to a unique password of at least 14 characters in the local environment or temporarily in `.env`. Run `npm run db:admin`. Remove the two bootstrap variables after the command succeeds and save the password in your password manager. Sign in at `/admin` and create individual staff accounts from **Users**. The first release uses Auth.js v5's pinned prerelease because its App Router server actions support the credential flow.

## Verification

Run `npm run lint`, `npm run typecheck`, and `npm run build`. Use `npm run start` with the same environment to serve the production build locally.

Use a disposable PostgreSQL database for browser testing. Set up an administrator and use `npx --yes --package @playwright/cli -- playwright-cli open http://localhost:3000`. Run `playwright-cli snapshot` after navigation and use its current references to interact. Use `resize 1440 900`, `resize 768 1024`, and `resize 390 844` for responsive checks. Capture screenshots and review the console at each width. See [browser verification](docs/BROWSER-QA.md) for the complete checklist.

## Production preparation

See [Deployment](docs/DEPLOYMENT.md), [Security](SECURITY.md), [GDPR checklist](docs/GDPR_CHECKLIST.md), [Backup and restore](docs/BACKUP_RESTORE.md) and [Administrator guide](docs/ADMIN_GUIDE.md).

## Deployment

- Use the production build behind an HTTPS reverse proxy. Set `AUTH_URL` and `SITE_URL` to the canonical HTTPS origin. Forward the canonical host and scheme. Keep the application private until the owner authorizes launch.
- Use a managed PostgreSQL instance or a private database with backups. Run migrations as a release step and seed initial content once. Include media in database backups and verify restore procedures.
- Provide runtime secrets via the hosting environment. Only configure `TRUSTED_CLIENT_IP_HEADER` if a trusted reverse proxy overwrites the configured header on every request and direct access to the application is blocked. Without it, the IP request limit is shared across visitors. Use edge rate limiting for production traffic as well.
- Use a maintenance job to remove expired rate-limit rows. Decide on inquiry retention and staff access before collecting personal data.
- Replace the editable agency identity and contact fields, review all four languages (Ukrainian, Russian, English and Polish), and have the privacy and cookie text reviewed for the actual deployment before going live.

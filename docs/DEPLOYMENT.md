# Deployment

Use a private staging host first. Keep the currently installed database untouched until a backup has been restored to a separate instance and its contents checked.

## Configuration

- Set COMMERCIAL_MODE=1 for a commercial instance. Set AUTH_URL and SITE_URL to the same canonical HTTPS origin. Set independently generated AUTH_SECRET (at least 32 characters) and MFA_ENCRYPTION_KEY (64 hexadecimal characters). Keep these secrets in the runtime secret store. Losing the MFA key requires re-enrollment.
- Set DATABASE_URL using a private PostgreSQL endpoint and a least-privilege application role. For remote databases verify the server certificate using the PostgreSQL/Prisma TLS options appropriate to your provider. Use a separate migration role that owns the schema. Install dependencies with the lockfile. Initialize with db:migrate and db:seed under the migration role, then run the production build and serve with npm run start under the application role.
- Use default privileges or explicit grants for application tables. Run retention as a separately authorized job and review the dry run first. Optional retention environment settings override the approved durations from the admin panel. Grant INSERT and SELECT on AuditEvent to the runtime role. Revoke UPDATE, DELETE and TRUNCATE from it. Keep migration, backup and maintenance roles separate from the runtime account. Restrict PostgreSQL to the application network.
- Use a reverse proxy terminating TLS. Expose port 443 and redirect port 80 to the canonical HTTPS origin. Bind Next.js to loopback or a private network. The proxy must overwrite Host and forwarded host/protocol headers using trusted values. Set TRUSTED_CLIENT_IP_HEADER only to a header overwritten by the trusted proxy. Strip client-supplied copies and restrict access to the origin.
- Verify HTTPS, certificate chain and automatic certificate renewal with your ACME/proxy tooling. Enable HSTS at the edge after validation. Start with a short max-age and expand after checking all affected hosts. Commercial mode adds per-request CSP nonces for page scripts. Staging should verify hydration, server actions and prefetches over HTTPS.
- Keep admin, preview, export and authenticated responses out of shared caches. Cache immutable Next.js assets only by fingerprint. Set proxy body limits and timeouts appropriate to the existing five-megabyte image upload.

## Cookie preferences

Cookie preferences are stored in the first-party `ETE_COOKIE_PREFERENCES` cookie for 180 days. The footer opens the settings again. If optional integrations are added later, use `readCookieChoices` to check the relevant category before including each integration and increment `COOKIE_POLICY_VERSION` when consent must be obtained again.

## Optional Cloudflare

Add the domain to your approved account and confirm existing DNS records. Proxy the public host, enable Full (strict), and deploy a certificate valid at the origin. Restrict origin access with trusted Cloudflare ranges and zone-level authenticated origin pulls when feasible. Configure WAF and rate limits on authentication and inquiry POSTs. Test bot protections with accessibility tools and supported client networks. Native PostgreSQL rate limits remain in use. Enable CAPTCHA only after a spam assessment and approval of the provider, data handling, server-side token verification and policy disclosures.

[Cloudflare TLS modes](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/) · [Protect the origin](https://developers.cloudflare.com/fundamentals/security/protect-your-origin-server/)

## Operations

Monitor the private health endpoint GET /api/health for HTTP 200 and alert on 503. Monitor DB pool saturation, disk space, HTTP 5xx, login failures and backup jobs. Configure log size limits, retention and rotation through the service manager. Keep request bodies, passwords, reset codes, tokens, export contents and personal data out of monitoring. Review dependency advisories routinely and ship lockfile updates after migrations, lint, type checks, build and staging tests.

Transactional email needs an approved sender, processor and delivery integration. Configure SPF and DKIM for the actual sender, align the From domain under DMARC, monitor reports and progressively enforce the approved policy. Use TLS and fixed templates. Never attach CVs or data exports. Until email is configured, confirmations display on-screen and an operator supplies reset codes via a verified private channel.

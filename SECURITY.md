# Security and production review

## Findings

| ID | Priority | Finding | Status |
| --- | --- | --- | --- |
| S-01 | High | Candidate and employer queues shared one administrator gate. Authentication did not require a second factor. | Audience-specific backend authorization. Commercial mode requires MFA. Encrypted authenticator secrets, replay guards, one-time recovery codes and expiring password resets. |
| S-02 | High | CMS policy placeholders could appear as published copy and intake required a blanket checkbox. | Approval, version and effective-date checks. Commercial intake requires approved audience and general notices and controller details. Optional future recruitment and marketing permissions use separately approved statements. |
| S-03 | High | Data-rights requests, retention exclusions and administrative access logs were absent. | Admin-only verified request workflows, restricted exports, legal holds, audit events and a dry-run-first retention command. |
| S-04 | High | npm audit reports Prisma CLI/config dependency advisories affecting deepmerge-ts and effect. | Open. Review upgrade to the audited fixed Prisma line in a separate migration-tested change. Restrict CLI execution to trusted operators and schema inputs. |
| S-05 | Medium | Headers did not include a script policy and production URL/secrets could be misconfigured. | Commercial configuration validation and nonce-based page CSP. HTTPS redirection and HSTS require deployment verification. |
| S-06 | Medium | Audit rows are writable by the database owner. Local permissions do not enforce an append-only deployment role. | Prepared for least-privilege grants at deployment. Isolate administration and retention roles. |
| S-07 | Medium | No Git repository was present in the workspace. | Commit history could not be inspected for exposed secrets. Inspect the actual repository and rotate any credentials found before publishing. |
| S-08 | Medium | Identity verification, transparent notices, legal grounds, retention limits, backup recovery and processor approval require organizational decisions. | Confirm and document before accepting real data. Bootstrap test credentials and fixtures belong only in the isolated QA database. |
| S-09 | Low | Email delivery, breach-password checking and CAPTCHA are unconfigured. | No delivery provider or tracking service was added. Verify operational requirements before choosing processors and delivering reset codes by email. |

The primary implementation paths are src/auth.ts, src/lib/admin-actions.ts, src/lib/privacy-actions.ts, src/lib/inquiries.ts, src/lib/legal.ts, src/proxy.ts and the Prisma migrations. Existing protections include secure framework cookies over HTTPS, parameterized database operations, React text escaping, same-origin Server Actions, separate media access checks, server-side input validation and login/inquiry rate limiting. Production upload storage serves only re-encoded public CMS images. Candidate CVs (one optional PDF up to 5 MiB) are held privately in CandidateCv and deleted by cascade. Downloads require ADMIN or RECRUITER access, an unrestricted record and an audit event. Verified privacy exports include the PDF as base64. In commercial mode configure CV_CLAMSCAN_PATH to an absolute clamscan executable with current signatures and test it before enabling intake. Scanner failures block attachments. Local demo mode without a scanner performs basic PDF checks only. Use synthetic files only. Protect database backups as applicant data.

## Reporting and response

Report vulnerabilities privately to the controller-designated security contact. Restrict and rotate affected credentials, fence the origin, preserve relevant audit logs, record the incident and follow the breach workflow in GDPR_CHECKLIST.md. For a leaked authentication secret, rotate it and revoke affected sessions. For a leaked MFA key, re-enroll all affected staff and rotate their recovery codes. For leaked database credentials, revoke the role or credential, rotate application and migration secrets separately, review access logs and restore least-privilege grants.

Use OWASP ASVS Level 2 as a continuing verification target. These controls and local tests are evidence for specific behaviors. A deployment review, verified recovery drill, legal approval and a broader security assessment remain separate release requirements.

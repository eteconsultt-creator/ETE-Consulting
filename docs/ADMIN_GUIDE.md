# Administrator guide

## Access

Administrators manage accounts, legal publication, audit events and data rights. Content editors manage translations, prices and media without inquiry access. Recruiters see candidate inquiries and vacancies. B2B managers see employer inquiries.

The operator configures MFA using npm run db:mfa in a private interactive terminal with MAINTENANCE_ACCOUNT_EMAIL and MFA_ENCRYPTION_KEY set. Store the authenticator key and recovery codes privately. In commercial mode, accounts without MFA cannot sign in. To reset a password after verifying identity, the operator uses npm run db:reset and supplies the short-lived code through a verified private channel. The employee enters it at /admin/reset.

## Content and legal publication

Open Content, choose the page, section and language, and save changes as a draft. Open the saved-draft preview. Do this for UK, RU and EN. Empty untranslated fields need review before publication.

For legal pages, fill all sections and translate their headings. Set a new version and an effective date that has arrived. Obtain approval from the owner or legal reviewer. An administrator confirms that approval and publishes. Restoration copies an older revision into a draft. Review it and assign a new version before publishing. Approved legacy text remains available while new drafts are edited. Use Site-wide content → company for agency details, and Services → prices for approved B2B pricing.

## Recruitment and privacy

Open the relevant inquiry queue. For vacancies, enter genuine employer, city, description and expiry, select the language, and mark temporary work where applicable. Publishing requires an approved KRAZ entry in that language and verification of the posting.

Record individual privacy requests using the reference in the inquiry. Follow the owner-approved identity verification process. Record verification in the panel without keeping copies of identity documents. Administrators may then export, correct, restrict, delete or withdraw consent as appropriate. Confirm delivery through an approved private channel before closing access/export requests. Apply legal holds when justified and manage release separately. Under Data protection → Retention settings, record the owner-approved duration for archived inquiries. Staff may start the retention command in preview mode. The production scheduled command requires owner approval.

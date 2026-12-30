# Architecture

The first release serves employers and job seekers from one Next.js application. Public routes use the locale as the first path segment. The administration area uses server-rendered screens and server actions. Prisma connects both surfaces to PostgreSQL.

Each page has named sections. A translation holds separate draft and published JSON payloads for a single locale. The payload is a validated map of individual CMS fields. Revisions capture the complete section snapshot and its author. Public rendering reads published content on each request. Preview reads drafts only after an authenticated server-side check.

Auth.js handles credentials and session cookies. Passwords use scrypt, and protected operations look up the current account and role in PostgreSQL. Inquiry contact details are available to administrators. Rate limits use atomic PostgreSQL counters.

The visual system takes its palette from the supplied TARAN logo, with white surfaces, dark navy typography, blue accents and a stepped wordmark. The homepage groups two equally weighted paths directly below the lead story. The same content and form components adapt from two columns to one on small screens. Editable business content lives in the seed and CMS rather than the rendering components.

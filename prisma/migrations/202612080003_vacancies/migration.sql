CREATE TABLE "Vacancy" (
  "id" TEXT PRIMARY KEY, "locale" "Locale" NOT NULL, "title" TEXT NOT NULL, "description" TEXT NOT NULL,
  "employer" TEXT NOT NULL, "city" TEXT NOT NULL, "temporary" BOOLEAN NOT NULL DEFAULT false,
  "expiresAt" TIMESTAMP(3) NOT NULL, "publishedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "Vacancy_locale_publishedAt_expiresAt_idx" ON "Vacancy"("locale", "publishedAt", "expiresAt");

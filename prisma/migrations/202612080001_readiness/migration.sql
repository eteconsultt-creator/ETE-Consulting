ALTER TYPE "RoleName" ADD VALUE 'RECRUITER';
ALTER TYPE "RoleName" ADD VALUE 'B2B_MANAGER';
CREATE TYPE "PrivacyKind" AS ENUM ('ACCESS', 'CORRECTION', 'EXPORT', 'DELETE', 'RESTRICT', 'WITHDRAW', 'OBJECT');
ALTER TABLE "User" ADD COLUMN "mfaSecret" TEXT, ADD COLUMN "mfaLastStep" BIGINT NOT NULL DEFAULT -1, ADD COLUMN "recoveryCodes" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "ContentTranslation" ADD COLUMN "approvedAt" TIMESTAMP(3);
ALTER TABLE "EmployerInquiry" ALTER COLUMN "consentAt" DROP NOT NULL, ALTER COLUMN "consentAt" DROP DEFAULT,
  ADD COLUMN "noticeVersion" TEXT, ADD COLUMN "legalHold" BOOLEAN NOT NULL DEFAULT false, ADD COLUMN "restricted" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "CandidateInquiry" ALTER COLUMN "consentAt" DROP NOT NULL, ALTER COLUMN "consentAt" DROP DEFAULT,
  ADD COLUMN "noticeVersion" TEXT, ADD COLUMN "legalHold" BOOLEAN NOT NULL DEFAULT false, ADD COLUMN "restricted" BOOLEAN NOT NULL DEFAULT false;
CREATE TABLE "PrivacyRequest" (
  "id" TEXT PRIMARY KEY, "kind" "PrivacyKind" NOT NULL, "audience" TEXT NOT NULL CHECK ("audience" IN ('employers','job-seekers')),
  "inquiryId" TEXT NOT NULL, "verifiedAt" TIMESTAMP(3), "resolvedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "PrivacyRequest_audience_inquiryId_resolvedAt_idx" ON "PrivacyRequest"("audience", "inquiryId", "resolvedAt");
CREATE INDEX "PrivacyRequest_resolvedAt_createdAt_idx" ON "PrivacyRequest"("resolvedAt", "createdAt");
CREATE TABLE "AuditEvent" (
  "id" TEXT PRIMARY KEY, "actorId" TEXT, "action" TEXT NOT NULL, "resourceId" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "AuditEvent_createdAt_idx" ON "AuditEvent"("createdAt");
CREATE TABLE "PasswordReset" (
  "id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "digest" TEXT NOT NULL UNIQUE, "expiresAt" TIMESTAMP(3) NOT NULL, "usedAt" TIMESTAMP(3)
);
CREATE INDEX "PasswordReset_userId_expiresAt_idx" ON "PasswordReset"("userId", "expiresAt");

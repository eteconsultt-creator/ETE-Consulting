CREATE TABLE "ConsentRecord" (
  "id" TEXT PRIMARY KEY, "audience" TEXT NOT NULL CHECK ("audience" IN ('employers','job-seekers')),
  "inquiryId" TEXT NOT NULL, "kind" TEXT NOT NULL CHECK ("kind" IN ('FUTURE_RECRUITMENT','MARKETING')),
  "statementVersion" TEXT NOT NULL, "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "withdrawnAt" TIMESTAMP(3)
);
CREATE UNIQUE INDEX "ConsentRecord_audience_inquiryId_kind_key" ON "ConsentRecord"("audience", "inquiryId", "kind");

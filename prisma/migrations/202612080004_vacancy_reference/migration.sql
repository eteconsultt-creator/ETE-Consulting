ALTER TABLE "CandidateInquiry" ADD COLUMN "vacancyId" TEXT;
ALTER TABLE "CandidateInquiry" ADD CONSTRAINT "CandidateInquiry_vacancyId_fkey" FOREIGN KEY ("vacancyId") REFERENCES "Vacancy"("id") ON DELETE SET NULL ON UPDATE CASCADE;

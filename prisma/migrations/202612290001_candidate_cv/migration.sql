CREATE TABLE "CandidateCv" (
  "inquiryId" TEXT PRIMARY KEY REFERENCES "CandidateInquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "data" BYTEA NOT NULL CHECK (octet_length("data") BETWEEN 1 AND 5242880)
);

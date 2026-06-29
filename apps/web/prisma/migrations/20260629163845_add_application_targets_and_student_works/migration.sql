CREATE TYPE "ApplicationTargetStatus" AS ENUM ('planning', 'in_progress', 'submitted', 'admitted', 'rejected');

CREATE TYPE "StudentWorkType" AS ENUM ('ps', 'cv', 'recommendation', 'essay', 'free_write');

CREATE TYPE "StudentWorkStatus" AS ENUM ('draft', 'reviewed', 'final');

CREATE TABLE "StudentApplicationTarget" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "schoolName" TEXT NOT NULL,
    "programName" TEXT NOT NULL,
    "degree" TEXT,
    "major" TEXT,
    "deadline" TIMESTAMP(3),
    "essayRequirements" TEXT,
    "status" "ApplicationTargetStatus" NOT NULL DEFAULT 'planning',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentApplicationTarget_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "StudentWork" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "targetId" TEXT,
    "type" "StudentWorkType" NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "status" "StudentWorkStatus" NOT NULL DEFAULT 'draft',
    "wordCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentWork_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "StudentApplicationTarget_studentId_updatedAt_idx" ON "StudentApplicationTarget"("studentId", "updatedAt");

CREATE INDEX "StudentApplicationTarget_deadline_idx" ON "StudentApplicationTarget"("deadline");

CREATE INDEX "StudentWork_studentId_updatedAt_idx" ON "StudentWork"("studentId", "updatedAt");

CREATE INDEX "StudentWork_targetId_idx" ON "StudentWork"("targetId");

CREATE INDEX "StudentWork_type_status_idx" ON "StudentWork"("type", "status");

ALTER TABLE "StudentApplicationTarget" ADD CONSTRAINT "StudentApplicationTarget_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "StudentWork" ADD CONSTRAINT "StudentWork_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "StudentWork" ADD CONSTRAINT "StudentWork_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "StudentApplicationTarget"("id") ON DELETE SET NULL ON UPDATE CASCADE;

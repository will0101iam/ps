-- CreateEnum
CREATE TYPE "ApplicationLevel" AS ENUM ('undergraduate', 'master');

-- CreateEnum
CREATE TYPE "ApplicationTrack" AS ENUM ('us_undergrad', 'uk_undergrad', 'us_master', 'commonwealth_master');

-- CreateEnum
CREATE TYPE "SourceFileKind" AS ENUM ('resume', 'brainstorm', 'transcript', 'writing_sample', 'other');

-- CreateEnum
CREATE TYPE "SourceFileStatus" AS ENUM ('uploaded', 'text_extracted', 'parsed', 'unsupported', 'failed');

-- CreateEnum
CREATE TYPE "ProfileVersionSource" AS ENUM ('manual_edit', 'ai_extracted', 'imported');

-- CreateTable
CREATE TABLE "Student" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "applicationLevel" "ApplicationLevel",
    "applicationTrack" "ApplicationTrack",
    "currentSchool" TEXT,
    "currentMajor" TEXT,
    "targetEntryYear" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Student_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentProfileVersion" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "source" "ProfileVersionSource" NOT NULL DEFAULT 'manual_edit',
    "profileJson" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudentProfileVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentSourceFile" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "kind" "SourceFileKind" NOT NULL DEFAULT 'other',
    "status" "SourceFileStatus" NOT NULL DEFAULT 'uploaded',
    "originalName" TEXT NOT NULL,
    "storedName" TEXT NOT NULL,
    "storagePath" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "extractedText" TEXT,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudentSourceFile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Student_updatedAt_idx" ON "Student"("updatedAt");

-- CreateIndex
CREATE INDEX "StudentProfileVersion_studentId_createdAt_idx" ON "StudentProfileVersion"("studentId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "StudentProfileVersion_studentId_version_key" ON "StudentProfileVersion"("studentId", "version");

-- CreateIndex
CREATE INDEX "StudentSourceFile_studentId_createdAt_idx" ON "StudentSourceFile"("studentId", "createdAt");

-- AddForeignKey
ALTER TABLE "StudentProfileVersion" ADD CONSTRAINT "StudentProfileVersion_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentSourceFile" ADD CONSTRAINT "StudentSourceFile_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

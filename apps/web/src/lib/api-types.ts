import type { StudentProfile } from "@/lib/student-profile";

export type StudentListItem = {
  id: string;
  name: string;
  applicationLevel: string | null;
  applicationTrack: string | null;
  currentSchool: string | null;
  currentMajor: string | null;
  targetEntryYear: string | null;
  updatedAt: string;
  latestProfile: StudentProfile | null;
  sourceFileCount: number;
  applicationTargetCount: number;
  workCount: number;
};

export type StudentApplicationTarget = {
  id: string;
  studentId: string;
  schoolName: string;
  programName: string;
  degree: string | null;
  major: string | null;
  deadline: string | null;
  essayRequirements: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type StudentWork = {
  id: string;
  studentId: string;
  targetId: string | null;
  type: string;
  title: string;
  content: string;
  status: string;
  wordCount: number;
  createdAt: string;
  updatedAt: string;
  studentName?: string;
  targetName?: string | null;
};

export type StudentDetail = StudentListItem & {
  latestProfile: StudentProfile;
  sourceFiles: Array<{
    id: string;
    kind: string;
    status: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    createdAt: string;
    errorMessage: string | null;
  }>;
  applicationTargets: StudentApplicationTarget[];
  works: StudentWork[];
};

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
};


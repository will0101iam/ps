import { createEmptyStudentProfile, type StudentProfile } from "@/lib/student-profile";

type StudentWithRelations = {
  id: string;
  name: string;
  applicationLevel: string | null;
  applicationTrack: string | null;
  currentSchool: string | null;
  currentMajor: string | null;
  targetEntryYear: string | null;
  updatedAt: Date;
  profileVersions: Array<{ profileJson: unknown }>;
  sourceFiles: Array<{
    id: string;
    kind: string;
    status: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    createdAt: Date;
    errorMessage: string | null;
  }>;
};

function normalizeProfile(profileJson: unknown): StudentProfile {
  if (!profileJson || typeof profileJson !== "object") {
    return createEmptyStudentProfile();
  }

  return profileJson as StudentProfile;
}

export function serializeStudentListItem(student: StudentWithRelations) {
  return {
    id: student.id,
    name: student.name,
    applicationLevel: student.applicationLevel,
    applicationTrack: student.applicationTrack,
    currentSchool: student.currentSchool,
    currentMajor: student.currentMajor,
    targetEntryYear: student.targetEntryYear,
    updatedAt: student.updatedAt.toISOString(),
    latestProfile: student.profileVersions[0]
      ? normalizeProfile(student.profileVersions[0].profileJson)
      : null,
    sourceFileCount: student.sourceFiles.length,
  };
}

export function serializeStudentDetail(student: StudentWithRelations) {
  return {
    ...serializeStudentListItem(student),
    latestProfile: student.profileVersions[0]
      ? normalizeProfile(student.profileVersions[0].profileJson)
      : createEmptyStudentProfile(),
    sourceFiles: student.sourceFiles.map((file) => ({
      id: file.id,
      kind: file.kind,
      status: file.status,
      originalName: file.originalName,
      mimeType: file.mimeType,
      sizeBytes: file.sizeBytes,
      createdAt: file.createdAt.toISOString(),
      errorMessage: file.errorMessage,
    })),
  };
}


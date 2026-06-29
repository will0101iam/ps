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
  applicationTargets: Array<ApplicationTargetRecord>;
  works: Array<StudentWorkRecord>;
};

type ApplicationTargetRecord = {
  id: string;
  studentId: string;
  schoolName: string;
  programName: string;
  degree: string | null;
  major: string | null;
  deadline: Date | null;
  essayRequirements: string | null;
  status: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type StudentWorkRecord = {
  id: string;
  studentId: string;
  targetId: string | null;
  type: string;
  title: string;
  content: string;
  status: string;
  wordCount: number;
  createdAt: Date;
  updatedAt: Date;
  student?: { name: string };
  target?: { schoolName: string; programName: string } | null;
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
    applicationTargetCount: student.applicationTargets.length,
    workCount: student.works.length,
  };
}

export function serializeApplicationTarget(target: ApplicationTargetRecord) {
  return {
    id: target.id,
    studentId: target.studentId,
    schoolName: target.schoolName,
    programName: target.programName,
    degree: target.degree,
    major: target.major,
    deadline: target.deadline ? target.deadline.toISOString() : null,
    essayRequirements: target.essayRequirements,
    status: target.status,
    notes: target.notes,
    createdAt: target.createdAt.toISOString(),
    updatedAt: target.updatedAt.toISOString(),
  };
}

export function serializeStudentWork(work: StudentWorkRecord) {
  return {
    id: work.id,
    studentId: work.studentId,
    targetId: work.targetId,
    type: work.type,
    title: work.title,
    content: work.content,
    status: work.status,
    wordCount: work.wordCount,
    createdAt: work.createdAt.toISOString(),
    updatedAt: work.updatedAt.toISOString(),
    studentName: work.student?.name,
    targetName: work.target
      ? `${work.target.schoolName} / ${work.target.programName}`
      : null,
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
    applicationTargets: student.applicationTargets.map(serializeApplicationTarget),
    works: student.works.map(serializeStudentWork),
  };
}

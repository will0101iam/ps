import type { Prisma } from "@prisma/client";
import { getDb } from "@/lib/db";
import {
  createEmptyStudentProfile,
  type StudentProfile,
} from "@/lib/student-profile";

function normalizeApplicationLevel(value: string | undefined) {
  if (value === "undergraduate" || value === "master") {
    return value;
  }

  return undefined;
}

function normalizeApplicationTrack(value: string | undefined) {
  if (
    value === "us_undergrad" ||
    value === "uk_undergrad" ||
    value === "us_master" ||
    value === "commonwealth_master"
  ) {
    return value;
  }

  return undefined;
}

function getStudentName(profile: StudentProfile) {
  const { chinese_name, english_name } = profile.resume.basic_info;
  return chinese_name || english_name || "未命名学生";
}

export async function listStudents() {
  const db = getDb();

  return db.student.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      profileVersions: {
        orderBy: { version: "desc" },
        take: 1,
      },
      sourceFiles: {
        orderBy: { createdAt: "desc" },
      },
      applicationTargets: {
        orderBy: { updatedAt: "desc" },
      },
      works: {
        orderBy: { updatedAt: "desc" },
      },
    },
  });
}

export async function getStudentWithLatestProfile(studentId: string) {
  const db = getDb();

  return db.student.findUnique({
    where: { id: studentId },
    include: {
      profileVersions: {
        orderBy: { version: "desc" },
        take: 1,
      },
      sourceFiles: {
        orderBy: { createdAt: "desc" },
      },
      applicationTargets: {
        orderBy: { updatedAt: "desc" },
      },
      works: {
        orderBy: { updatedAt: "desc" },
        include: {
          target: {
            select: { schoolName: true, programName: true },
          },
        },
      },
    },
  });
}

export async function createStudentWithProfile(profile?: StudentProfile) {
  const db = getDb();
  const nextProfile = profile ?? createEmptyStudentProfile();
  const basicInfo = nextProfile.resume.basic_info;

  const student = await db.student.create({
    data: {
      name: getStudentName(nextProfile),
      applicationLevel: normalizeApplicationLevel(basicInfo.application_level),
      applicationTrack: normalizeApplicationTrack(basicInfo.application_track),
      currentSchool: basicInfo.current_school || undefined,
      currentMajor: basicInfo.current_major || undefined,
      targetEntryYear: basicInfo.target_entry_year || undefined,
      profileVersions: {
        create: {
          version: 1,
          source: "manual_edit",
          profileJson: nextProfile as unknown as Prisma.InputJsonValue,
        },
      },
    },
  });

  return getStudentWithLatestProfile(student.id);
}

export async function saveStudentProfileVersion(
  studentId: string,
  profile: StudentProfile,
  source: "manual_edit" | "ai_extracted" | "imported" = "manual_edit",
) {
  const db = getDb();
  const basicInfo = profile.resume.basic_info;

  const latest = await db.studentProfileVersion.findFirst({
    where: { studentId },
    orderBy: { version: "desc" },
    select: { version: true },
  });

  await db.student.update({
    where: { id: studentId },
    data: {
      name: getStudentName(profile),
      applicationLevel: normalizeApplicationLevel(basicInfo.application_level),
      applicationTrack: normalizeApplicationTrack(basicInfo.application_track),
      currentSchool: basicInfo.current_school || null,
      currentMajor: basicInfo.current_major || null,
      targetEntryYear: basicInfo.target_entry_year || null,
      profileVersions: {
        create: {
          version: (latest?.version ?? 0) + 1,
          source,
          profileJson: profile as unknown as Prisma.InputJsonValue,
        },
      },
    },
  });

  return getStudentWithLatestProfile(studentId);
}

export async function listApplicationTargets(studentId: string) {
  const db = getDb();

  return db.studentApplicationTarget.findMany({
    where: { studentId },
    orderBy: { updatedAt: "desc" },
  });
}

export async function createApplicationTarget({
  studentId,
  schoolName,
  programName,
  degree,
  major,
  deadline,
  essayRequirements,
  notes,
}: {
  studentId: string;
  schoolName: string;
  programName: string;
  degree?: string | null;
  major?: string | null;
  deadline?: string | null;
  essayRequirements?: string | null;
  notes?: string | null;
}) {
  const db = getDb();

  return db.studentApplicationTarget.create({
    data: {
      studentId,
      schoolName,
      programName,
      degree: degree || null,
      major: major || null,
      deadline: deadline ? new Date(deadline) : null,
      essayRequirements: essayRequirements || null,
      notes: notes || null,
    },
  });
}

function countWords(content: string) {
  const englishWords = content.trim().match(/[A-Za-z0-9']+/g)?.length ?? 0;
  const chineseChars = content.match(/[\u4e00-\u9fff]/g)?.length ?? 0;
  return englishWords + chineseChars;
}

export async function listWorks() {
  const db = getDb();

  return db.studentWork.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      student: {
        select: { name: true },
      },
      target: {
        select: { schoolName: true, programName: true },
      },
    },
  });
}

export async function createStudentWork({
  studentId,
  targetId,
  type,
  title,
  content,
}: {
  studentId: string;
  targetId?: string | null;
  type: "ps" | "cv" | "recommendation" | "essay" | "free_write";
  title: string;
  content: string;
}) {
  const db = getDb();

  return db.studentWork.create({
    data: {
      studentId,
      targetId: targetId || null,
      type,
      title,
      content,
      wordCount: countWords(content),
    },
    include: {
      student: {
        select: { name: true },
      },
      target: {
        select: { schoolName: true, programName: true },
      },
    },
  });
}

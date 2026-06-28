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
        take: 5,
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

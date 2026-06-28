import { NextResponse } from "next/server";
import {
  getStudentWithLatestProfile,
  saveStudentProfileVersion,
} from "@/lib/student-service";
import { serializeStudentDetail } from "@/lib/api-serializers";
import type { StudentProfile } from "@/lib/student-profile";

type Params = {
  params: Promise<{
    studentId: string;
  }>;
};

type SaveStudentRequest = {
  profile?: StudentProfile;
};

export async function GET(_request: Request, { params }: Params) {
  const { studentId } = await params;

  try {
    const student = await getStudentWithLatestProfile(studentId);

    if (!student) {
      return NextResponse.json({ error: "student_not_found" }, { status: 404 });
    }

    return NextResponse.json({ student: serializeStudentDetail(student) });
  } catch (error) {
    return NextResponse.json(
      {
        error: "database_unavailable",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 503 },
    );
  }
}

export async function PUT(request: Request, { params }: Params) {
  const { studentId } = await params;
  const body = (await request.json().catch(() => ({}))) as SaveStudentRequest;

  if (!body.profile) {
    return NextResponse.json(
      { error: "profile is required" },
      { status: 400 },
    );
  }

  try {
    const student = await saveStudentProfileVersion(studentId, body.profile);

    if (!student) {
      return NextResponse.json({ error: "student_not_found" }, { status: 404 });
    }

    return NextResponse.json({ student: serializeStudentDetail(student) });
  } catch (error) {
    return NextResponse.json(
      {
        error: "student_save_failed",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

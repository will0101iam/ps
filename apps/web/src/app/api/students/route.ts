import { NextResponse } from "next/server";
import {
  createStudentWithProfile,
  listStudents,
} from "@/lib/student-service";
import { serializeStudentListItem } from "@/lib/api-serializers";
import type { StudentProfile } from "@/lib/student-profile";

type CreateStudentRequest = {
  profile?: StudentProfile;
};

export async function GET() {
  try {
    const students = await listStudents();
    return NextResponse.json({
      students: students.map(serializeStudentListItem),
    });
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

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as CreateStudentRequest;
    const student = await createStudentWithProfile(body.profile);

    if (!student) {
      return NextResponse.json(
        { error: "student_create_failed" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { student: serializeStudentListItem(student) },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: "student_create_failed",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

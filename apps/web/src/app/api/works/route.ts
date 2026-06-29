import { NextResponse } from "next/server";
import { serializeStudentWork } from "@/lib/api-serializers";
import { createStudentWork, listWorks } from "@/lib/student-service";

const workTypes = ["ps", "cv", "recommendation", "essay", "free_write"] as const;

type WorkType = (typeof workTypes)[number];

type CreateWorkRequest = {
  studentId?: string;
  targetId?: string | null;
  type?: string;
  title?: string;
  content?: string;
};

function isWorkType(value: string | undefined): value is WorkType {
  return workTypes.includes(value as WorkType);
}

export async function GET() {
  try {
    const works = await listWorks();
    return NextResponse.json({ works: works.map(serializeStudentWork) });
  } catch (error) {
    return NextResponse.json(
      {
        error: "works_unavailable",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as CreateWorkRequest;

  if (!body.studentId || !isWorkType(body.type)) {
    return NextResponse.json(
      { error: "studentId and valid type are required" },
      { status: 400 },
    );
  }

  if (!body.title?.trim() || !body.content?.trim()) {
    return NextResponse.json(
      { error: "title and content are required" },
      { status: 400 },
    );
  }

  try {
    const work = await createStudentWork({
      studentId: body.studentId,
      targetId: body.targetId,
      type: body.type,
      title: body.title.trim(),
      content: body.content.trim(),
    });

    return NextResponse.json(
      { work: serializeStudentWork(work) },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: "work_create_failed",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

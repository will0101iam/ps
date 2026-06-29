import { NextResponse } from "next/server";
import { serializeApplicationTarget } from "@/lib/api-serializers";
import {
  createApplicationTarget,
  listApplicationTargets,
} from "@/lib/student-service";

type Params = {
  params: Promise<{
    studentId: string;
  }>;
};

type CreateTargetRequest = {
  schoolName?: string;
  programName?: string;
  degree?: string | null;
  major?: string | null;
  deadline?: string | null;
  essayRequirements?: string | null;
  notes?: string | null;
};

export async function GET(_request: Request, { params }: Params) {
  const { studentId } = await params;

  try {
    const targets = await listApplicationTargets(studentId);
    return NextResponse.json({
      applicationTargets: targets.map(serializeApplicationTarget),
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "targets_unavailable",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 503 },
    );
  }
}

export async function POST(request: Request, { params }: Params) {
  const { studentId } = await params;
  const body = (await request.json().catch(() => ({}))) as CreateTargetRequest;

  if (!body.schoolName?.trim() || !body.programName?.trim()) {
    return NextResponse.json(
      { error: "schoolName and programName are required" },
      { status: 400 },
    );
  }

  try {
    const target = await createApplicationTarget({
      studentId,
      schoolName: body.schoolName.trim(),
      programName: body.programName.trim(),
      degree: body.degree,
      major: body.major,
      deadline: body.deadline,
      essayRequirements: body.essayRequirements,
      notes: body.notes,
    });

    return NextResponse.json(
      { applicationTarget: serializeApplicationTarget(target) },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: "target_create_failed",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

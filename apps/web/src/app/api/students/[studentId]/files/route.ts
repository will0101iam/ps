import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { canExtractText, saveUploadToLocalDisk } from "@/lib/local-files";

type Params = {
  params: Promise<{
    studentId: string;
  }>;
};

function normalizeKind(kind: FormDataEntryValue | null) {
  const value = typeof kind === "string" ? kind : "other";
  if (
    value === "resume" ||
    value === "brainstorm" ||
    value === "transcript" ||
    value === "writing_sample" ||
    value === "other"
  ) {
    return value;
  }

  return "other";
}

export async function POST(request: Request, { params }: Params) {
  const { studentId } = await params;
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file is required" }, { status: 400 });
  }

  try {
    const db = getDb();
    const student = await db.student.findUnique({
      where: { id: studentId },
      select: { id: true },
    });

    if (!student) {
      return NextResponse.json({ error: "student_not_found" }, { status: 404 });
    }

    const saved = await saveUploadToLocalDisk(file, studentId);
    const mimeType = file.type || "application/octet-stream";
    const textExtractable = canExtractText(mimeType, file.name);
    const extractedText = textExtractable ? saved.bytes.toString("utf8") : null;

    const sourceFile = await db.studentSourceFile.create({
      data: {
        studentId,
        kind: normalizeKind(formData.get("kind")),
        status: textExtractable ? "text_extracted" : "unsupported",
        originalName: file.name,
        storedName: saved.storedName,
        storagePath: saved.storagePath,
        mimeType,
        sizeBytes: saved.bytes.byteLength,
        extractedText,
        errorMessage: textExtractable
          ? null
          : "Only text-like files are extracted in the local MVP. PDF/image OCR is not connected yet.",
      },
    });

    return NextResponse.json({
      file: {
        id: sourceFile.id,
        kind: sourceFile.kind,
        status: sourceFile.status,
        originalName: sourceFile.originalName,
        mimeType: sourceFile.mimeType,
        sizeBytes: sourceFile.sizeBytes,
        createdAt: sourceFile.createdAt.toISOString(),
        errorMessage: sourceFile.errorMessage,
        extractedText: sourceFile.extractedText,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "file_upload_failed",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}


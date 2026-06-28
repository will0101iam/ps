import { NextResponse } from "next/server";
import { emptyStudentProfile, type ResumeProfile } from "@/lib/student-profile";

type ParseResumeRequest = {
  resume_text?: string;
};

function extractEmail(text: string) {
  return text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? "";
}

function extractPhone(text: string) {
  return (
    text.match(/(?:\+?86[-\s]?)?1[3-9]\d{9}/)?.[0] ??
    text.match(/\+?\d[\d\s\-()]{7,}\d/)?.[0] ??
    ""
  );
}

function extractLikelyName(text: string) {
  const firstNonEmptyLine = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean);

  if (!firstNonEmptyLine || firstNonEmptyLine.length > 40) {
    return "";
  }

  return firstNonEmptyLine;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as ParseResumeRequest;
  const resumeText = body.resume_text?.trim() ?? "";

  if (!resumeText) {
    return NextResponse.json(
      { error: "resume_text is required" },
      { status: 400 },
    );
  }

  const profile: ResumeProfile = {
    ...emptyStudentProfile.resume,
    basic_info: {
      ...emptyStudentProfile.resume.basic_info,
      english_name: extractLikelyName(resumeText),
      email: extractEmail(resumeText),
      phone: extractPhone(resumeText),
    },
  };

  return NextResponse.json({
    profile,
    meta: {
      parser: "local-placeholder",
      confidence: "low",
      note: "This endpoint only extracts obvious contact fields. OCR/LLM parsing will replace it later.",
    },
  });
}


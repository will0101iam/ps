import {
  emptyStudentProfile,
  type ResumeProfile,
} from "@/lib/student-profile";

const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";

type DeepSeekMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type DeepSeekChatResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  error?: {
    message?: string;
  };
};

function getResumeSchemaInstruction() {
  return `Return only valid JSON matching this TypeScript shape:
{
  "basic_info": {
    "chinese_name": "",
    "english_name": "",
    "email": "",
    "phone": "",
    "current_school": "",
    "current_college": "",
    "current_major": "",
    "current_grade": "",
    "expected_graduation_date": "",
    "application_level": "",
    "application_track": "",
    "target_entry_year": ""
  },
  "education": [],
  "test_scores": [],
  "research_experiences": [],
  "project_experiences": [],
  "internship_work_experiences": [],
  "activities": [],
  "awards": [],
  "publications_and_works": [],
  "skills_detail": ""
}

Rules:
- Do not invent missing facts.
- Keep uncertain or missing fields as empty strings.
- Use arrays for repeated sections.
- Merge club, volunteer, social practice, campus activity, and leadership activity into activities.
- Put research/project/work/activity details into the detail field instead of splitting them into many fields.
- skills_detail must be one string.
- application_level may be undergraduate, master, or empty.
- application_track may be us_undergrad, uk_undergrad, us_master, commonwealth_master, or empty.`;
}

function buildMessages(resumeText: string): DeepSeekMessage[] {
  return [
    {
      role: "system",
      content:
        "You extract structured student resume data for an admissions essay workflow. You are conservative and never fabricate details.",
    },
    {
      role: "user",
      content: `${getResumeSchemaInstruction()}\n\nResume text:\n${resumeText}`,
    },
  ];
}

function parseJsonObject(content: string): unknown {
  const trimmed = content.trim();

  if (trimmed.startsWith("{")) {
    return JSON.parse(trimmed);
  }

  const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (match?.[1]) {
    return JSON.parse(match[1]);
  }

  throw new Error("DeepSeek response did not contain a JSON object");
}

function withDefaults(profile: Partial<ResumeProfile>): ResumeProfile {
  return {
    ...emptyStudentProfile.resume,
    ...profile,
    basic_info: {
      ...emptyStudentProfile.resume.basic_info,
      ...profile.basic_info,
    },
    education: Array.isArray(profile.education) ? profile.education : [],
    test_scores: Array.isArray(profile.test_scores) ? profile.test_scores : [],
    research_experiences: Array.isArray(profile.research_experiences)
      ? profile.research_experiences
      : [],
    project_experiences: Array.isArray(profile.project_experiences)
      ? profile.project_experiences
      : [],
    internship_work_experiences: Array.isArray(
      profile.internship_work_experiences,
    )
      ? profile.internship_work_experiences
      : [],
    activities: Array.isArray(profile.activities) ? profile.activities : [],
    awards: Array.isArray(profile.awards) ? profile.awards : [],
    publications_and_works: Array.isArray(profile.publications_and_works)
      ? profile.publications_and_works
      : [],
    skills_detail:
      typeof profile.skills_detail === "string" ? profile.skills_detail : "",
  };
}

export async function parseResumeWithDeepSeek(resumeText: string) {
  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    throw new Error("DEEPSEEK_API_KEY is not configured");
  }

  const response = await fetch(DEEPSEEK_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.DEEPSEEK_MODEL ?? "deepseek-v4-flash",
      messages: buildMessages(resumeText),
      response_format: { type: "json_object" },
      temperature: 0.1,
    }),
  });

  const data = (await response.json()) as DeepSeekChatResponse;

  if (!response.ok) {
    throw new Error(data.error?.message ?? "DeepSeek request failed");
  }

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("DeepSeek response was empty");
  }

  return withDefaults(parseJsonObject(content) as Partial<ResumeProfile>);
}


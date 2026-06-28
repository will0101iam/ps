"use client";

import { useMemo, useState } from "react";
import {
  activityFields,
  awardFields,
  basicInfoFields,
  createEmptyStudentProfile,
  educationFields,
  emptyActivity,
  emptyAward,
  emptyEducation,
  emptyInternshipWorkExperience,
  emptyProjectExperience,
  emptyPublicationOrWork,
  emptyResearchExperience,
  emptyTestScore,
  internshipFields,
  mergeResumeProfile,
  projectFields,
  publicationFields,
  researchFields,
  testScoreFields,
  type Activity,
  type Award,
  type BasicInfo,
  type Education,
  type FieldDefinition,
  type InternshipWorkExperience,
  type ProjectExperience,
  type PublicationOrWork,
  type ResearchExperience,
  type ResumeProfile,
  type StudentProfile,
  type TestScore,
} from "@/lib/student-profile";

type ParseResponse = {
  profile: ResumeProfile;
  meta: {
    parser: string;
    confidence: string;
    note: string;
  };
};

type RepeatableSectionProps<T extends object> = {
  title: string;
  items: T[];
  fields: FieldDefinition<T>[];
  emptyItem: T;
  addLabel: string;
  onChange: (items: T[]) => void;
};

function TextField({
  label,
  value,
  multiline,
  onChange,
}: {
  label: string;
  value: string;
  multiline?: boolean;
  onChange: (value: string) => void;
}) {
  const inputClass =
    "mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-950 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100";

  return (
    <label className={multiline ? "md:col-span-2" : undefined}>
      <span className="text-xs font-medium text-slate-600">{label}</span>
      {multiline ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputClass} min-h-28 resize-y leading-6`}
        />
      ) : (
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
        />
      )}
    </label>
  );
}

function Section({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="border-t border-slate-200 py-8">
      <div className="mb-5 flex min-h-10 items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function RepeatableSection<T extends object>({
  title,
  items,
  fields,
  emptyItem,
  addLabel,
  onChange,
}: RepeatableSectionProps<T>) {
  return (
    <Section
      title={title}
      action={
        <button
          type="button"
          onClick={() => onChange([...items, structuredClone(emptyItem)])}
          className="h-9 rounded-md bg-slate-950 px-3 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          {addLabel}
        </button>
      }
    >
      {items.length === 0 ? (
        <div className="rounded-md border border-dashed border-slate-300 px-4 py-5 text-sm text-slate-500">
          暂无记录
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item, index) => (
            <div
              key={index}
              className="rounded-md border border-slate-200 bg-white p-4"
            >
              <div className="mb-4 flex items-center justify-between gap-4">
                <p className="font-mono text-xs text-slate-500">
                  #{String(index + 1).padStart(2, "0")}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onChange(items.filter((_, itemIndex) => itemIndex !== index))
                  }
                  className="h-8 rounded-md border border-slate-200 px-3 text-sm text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  删除
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {fields.map((field) => (
                  <TextField
                    key={String(field.key)}
                    label={field.label}
                    multiline={field.multiline}
                    value={String(item[field.key] ?? "")}
                    onChange={(value) => {
                      const nextItems = [...items];
                      nextItems[index] = {
                        ...item,
                        [field.key]: value,
                      };
                      onChange(nextItems);
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}

function updateBasicInfo(
  profile: StudentProfile,
  key: keyof BasicInfo,
  value: string,
): StudentProfile {
  return {
    ...profile,
    resume: {
      ...profile.resume,
      basic_info: {
        ...profile.resume.basic_info,
        [key]: value,
      },
    },
  };
}

export function StudentProfileWorkspace() {
  const [profile, setProfile] = useState<StudentProfile>(() =>
    createEmptyStudentProfile(),
  );
  const [resumeText, setResumeText] = useState("");
  const [parseStatus, setParseStatus] = useState<
    "idle" | "parsing" | "parsed" | "failed"
  >("idle");
  const [parseMessage, setParseMessage] = useState("");

  const profileJson = useMemo(() => JSON.stringify(profile, null, 2), [profile]);

  async function parseResume() {
    setParseStatus("parsing");
    setParseMessage("");

    const response = await fetch("/api/resume/parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume_text: resumeText }),
    });

    if (!response.ok) {
      setParseStatus("failed");
      setParseMessage("简历文本为空或解析失败");
      return;
    }

    const data = (await response.json()) as ParseResponse;
    setProfile((current) => mergeResumeProfile(current, data.profile));
    setParseStatus("parsed");
    setParseMessage(`${data.meta.parser} · ${data.meta.confidence}`);
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 py-6 lg:px-8">
        <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-teal-700">
              Profile MVP
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-normal text-slate-950">
              学生档案工作台
            </h1>
          </div>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div className="rounded-md border border-slate-200 bg-white px-4 py-3">
              <p className="text-slate-500">教育</p>
              <p className="mt-1 font-mono text-lg">
                {profile.resume.education.length}
              </p>
            </div>
            <div className="rounded-md border border-slate-200 bg-white px-4 py-3">
              <p className="text-slate-500">经历</p>
              <p className="mt-1 font-mono text-lg">
                {profile.resume.research_experiences.length +
                  profile.resume.project_experiences.length +
                  profile.resume.internship_work_experiences.length +
                  profile.resume.activities.length}
              </p>
            </div>
            <div className="rounded-md border border-slate-200 bg-white px-4 py-3">
              <p className="text-slate-500">脑暴</p>
              <p className="mt-1 font-mono text-lg">
                {profile.brainstorm.raw_text.length}
              </p>
            </div>
          </div>
        </header>

        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            <Section
              title="简历原文"
              action={
                <button
                  type="button"
                  data-testid="parse-resume-button"
                  onClick={parseResume}
                  disabled={parseStatus === "parsing"}
                  className="h-9 rounded-md bg-teal-700 px-4 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {parseStatus === "parsing" ? "解析中" : "解析简历"}
                </button>
              }
            >
              <textarea
                data-testid="resume-textarea"
                value={resumeText}
                onChange={(event) => setResumeText(event.target.value)}
                className="min-h-52 w-full resize-y rounded-md border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-950 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              />
              {parseMessage ? (
                <p className="mt-3 font-mono text-xs text-slate-500">
                  {parseMessage}
                </p>
              ) : null}
            </Section>

            <Section title="基础信息">
              <div className="grid gap-4 md:grid-cols-2">
                {basicInfoFields.map((field) => (
                  <TextField
                    key={String(field.key)}
                    label={field.label}
                    value={String(profile.resume.basic_info[field.key] ?? "")}
                    onChange={(value) =>
                      setProfile((current) =>
                        updateBasicInfo(current, field.key, value),
                      )
                    }
                  />
                ))}
              </div>
            </Section>

            <RepeatableSection<Education>
              title="教育背景"
              items={profile.resume.education}
              fields={educationFields}
              emptyItem={emptyEducation}
              addLabel="新增教育"
              onChange={(education) =>
                setProfile((current) => ({
                  ...current,
                  resume: { ...current.resume, education },
                }))
              }
            />

            <RepeatableSection<TestScore>
              title="标化考试和语言成绩"
              items={profile.resume.test_scores}
              fields={testScoreFields}
              emptyItem={emptyTestScore}
              addLabel="新增考试"
              onChange={(test_scores) =>
                setProfile((current) => ({
                  ...current,
                  resume: { ...current.resume, test_scores },
                }))
              }
            />

            <RepeatableSection<ResearchExperience>
              title="科研经历"
              items={profile.resume.research_experiences}
              fields={researchFields}
              emptyItem={emptyResearchExperience}
              addLabel="新增科研"
              onChange={(research_experiences) =>
                setProfile((current) => ({
                  ...current,
                  resume: { ...current.resume, research_experiences },
                }))
              }
            />

            <RepeatableSection<ProjectExperience>
              title="项目经历"
              items={profile.resume.project_experiences}
              fields={projectFields}
              emptyItem={emptyProjectExperience}
              addLabel="新增项目"
              onChange={(project_experiences) =>
                setProfile((current) => ({
                  ...current,
                  resume: { ...current.resume, project_experiences },
                }))
              }
            />

            <RepeatableSection<InternshipWorkExperience>
              title="实习/工作经历"
              items={profile.resume.internship_work_experiences}
              fields={internshipFields}
              emptyItem={emptyInternshipWorkExperience}
              addLabel="新增实习"
              onChange={(internship_work_experiences) =>
                setProfile((current) => ({
                  ...current,
                  resume: { ...current.resume, internship_work_experiences },
                }))
              }
            />

            <RepeatableSection<Activity>
              title="活动/社团/志愿服务/社会实践"
              items={profile.resume.activities}
              fields={activityFields}
              emptyItem={emptyActivity}
              addLabel="新增活动"
              onChange={(activities) =>
                setProfile((current) => ({
                  ...current,
                  resume: { ...current.resume, activities },
                }))
              }
            />

            <RepeatableSection<Award>
              title="竞赛和奖项"
              items={profile.resume.awards}
              fields={awardFields}
              emptyItem={emptyAward}
              addLabel="新增奖项"
              onChange={(awards) =>
                setProfile((current) => ({
                  ...current,
                  resume: { ...current.resume, awards },
                }))
              }
            />

            <RepeatableSection<PublicationOrWork>
              title="论文、出版和作品"
              items={profile.resume.publications_and_works}
              fields={publicationFields}
              emptyItem={emptyPublicationOrWork}
              addLabel="新增作品"
              onChange={(publications_and_works) =>
                setProfile((current) => ({
                  ...current,
                  resume: { ...current.resume, publications_and_works },
                }))
              }
            />

            <Section title="技能">
              <TextField
                label="技能详情"
                value={profile.resume.skills_detail}
                multiline
                onChange={(skills_detail) =>
                  setProfile((current) => ({
                    ...current,
                    resume: { ...current.resume, skills_detail },
                  }))
                }
              />
            </Section>

            <Section title="脑暴素材">
              <textarea
                value={profile.brainstorm.raw_text}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    brainstorm: {
                      ...current.brainstorm,
                      raw_text: event.target.value,
                    },
                  }))
                }
                className="min-h-80 w-full resize-y rounded-md border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-950 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              />
            </Section>
          </div>

          <aside className="xl:sticky xl:top-6 xl:h-[calc(100vh-3rem)]">
            <div className="flex h-full flex-col rounded-md border border-slate-200 bg-slate-950 text-slate-50">
              <div className="border-b border-slate-800 px-4 py-3">
                <h2 className="text-sm font-semibold">结构化 JSON</h2>
              </div>
              <pre
                data-testid="profile-json"
                className="min-h-0 flex-1 overflow-auto p-4 text-xs leading-5 text-slate-200"
              >
                {profileJson}
              </pre>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

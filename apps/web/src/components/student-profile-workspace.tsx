"use client";

import { useEffect, useMemo, useState } from "react";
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
import type { StudentDetail } from "@/lib/api-types";
import { SaasShell, ShellButton } from "./saas-shell";

type ParseResponse = {
  profile: ResumeProfile;
  meta: {
    parser: string;
    confidence: string;
    note: string;
  };
};

type SaveStatus = "idle" | "loading" | "saving" | "saved" | "failed";

type RepeatableSectionProps<T extends object> = {
  title: string;
  items: T[];
  fields: FieldDefinition<T>[];
  emptyItem: T;
  addLabel: string;
  onChange: (items: T[]) => void;
};

const inputClass =
  "mt-2 w-full border-0 border-b border-[var(--border-visible)] bg-transparent px-0 py-2 font-mono text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--text-display)]";

function Field({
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
  return (
    <label className={multiline ? "md:col-span-2" : undefined}>
      <span className="font-mono text-[11px] uppercase text-[var(--text-secondary)]">
        {label}
      </span>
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
    <section className="border-t border-[var(--border)] py-8">
      <div className="mb-6 flex min-h-11 items-center justify-between gap-4">
        <h2 className="text-2xl font-medium text-[var(--text-display)]">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Button({
  children,
  onClick,
  disabled,
  variant = "primary",
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "ghost";
  type?: "button" | "submit";
}) {
  const variants = {
    primary:
      "border-transparent bg-[var(--text-display)] text-[var(--black)] hover:opacity-80",
    secondary:
      "border-[var(--border-visible)] bg-transparent text-[var(--text-primary)] hover:border-[var(--text-display)]",
    ghost:
      "border-transparent bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-display)]",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`min-h-11 rounded-full border px-5 font-mono text-xs uppercase transition disabled:cursor-not-allowed disabled:opacity-40 ${variants[variant]}`}
    >
      {children}
    </button>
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
        <Button
          variant="secondary"
          onClick={() => onChange([...items, structuredClone(emptyItem)])}
        >
          {addLabel}
        </Button>
      }
    >
      {items.length === 0 ? (
        <div className="border border-dashed border-[var(--border-visible)] px-4 py-8 font-mono text-xs uppercase text-[var(--text-disabled)]">
          [EMPTY]
        </div>
      ) : (
        <div className="space-y-6">
          {items.map((item, index) => (
            <div
              key={index}
              className="border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <div className="mb-6 flex items-center justify-between gap-4">
                <p className="font-mono text-xs text-[var(--text-secondary)]">
                  #{String(index + 1).padStart(2, "0")}
                </p>
                <Button
                  variant="ghost"
                  onClick={() =>
                    onChange(items.filter((_, itemIndex) => itemIndex !== index))
                  }
                >
                  删除
                </Button>
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                {fields.map((field) => (
                  <Field
                    key={String(field.key)}
                    label={field.label}
                    multiline={field.multiline}
                    value={String(item[field.key] ?? "")}
                    onChange={(value) => {
                      const nextItems = [...items];
                      nextItems[index] = { ...item, [field.key]: value };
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

export function StudentProfileWorkspace({ studentId }: { studentId: string }) {
  const [profile, setProfile] = useState<StudentProfile>(() =>
    createEmptyStudentProfile(),
  );
  const [student, setStudent] = useState<StudentDetail | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [status, setStatus] = useState<SaveStatus>("loading");
  const [inlineMessage, setInlineMessage] = useState("[LOADING]");
  const [uploadKind, setUploadKind] = useState("resume");
  const [targetDraft, setTargetDraft] = useState({
    schoolName: "",
    programName: "",
    degree: "",
    major: "",
    deadline: "",
    essayRequirements: "",
  });

  const profileJson = useMemo(() => JSON.stringify(profile, null, 2), [profile]);
  const experienceCount =
    profile.resume.research_experiences.length +
    profile.resume.project_experiences.length +
    profile.resume.internship_work_experiences.length +
    profile.resume.activities.length;

  useEffect(() => {
    let mounted = true;

    async function loadStudent() {
      setStatus("loading");
      const response = await fetch(`/api/students/${studentId}`);
      if (!response.ok) {
        if (mounted) {
          setStatus("failed");
          setInlineMessage("[ERROR: DATABASE]");
        }
        return;
      }

      const data = (await response.json()) as { student: StudentDetail };
      if (mounted) {
        setStudent(data.student);
        setProfile(data.student.latestProfile);
        setStatus("idle");
        setInlineMessage("[READY]");
      }
    }

    void loadStudent();
    return () => {
      mounted = false;
    };
  }, [studentId]);

  async function parseResume() {
    setInlineMessage("[PARSING]");
    const response = await fetch("/api/resume/parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume_text: resumeText }),
    });

    if (!response.ok) {
      setInlineMessage("[ERROR: PARSE]");
      return;
    }

    const data = (await response.json()) as ParseResponse;
    setProfile((current) => mergeResumeProfile(current, data.profile));
    setInlineMessage(`[PARSED: ${data.meta.parser.toUpperCase()}]`);
  }

  async function saveProfile() {
    setStatus("saving");
    setInlineMessage("[SAVING]");

    const response = await fetch(`/api/students/${studentId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profile }),
    });

    if (!response.ok) {
      setStatus("failed");
      setInlineMessage("[ERROR: SAVE]");
      return;
    }

    const data = (await response.json()) as { student: StudentDetail };
    setStudent(data.student);
    setProfile(data.student.latestProfile);
    setStatus("saved");
    setInlineMessage("[SAVED]");
  }

  async function uploadFile(file: File | null) {
    if (!file) return;

    setInlineMessage("[UPLOADING]");
    const formData = new FormData();
    formData.append("kind", uploadKind);
    formData.append("file", file);

    const response = await fetch(`/api/students/${studentId}/files`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      setInlineMessage("[ERROR: UPLOAD]");
      return;
    }

    const data = (await response.json()) as {
      file: { extractedText?: string; status: string };
    };

    if (data.file.extractedText) {
      setResumeText(data.file.extractedText);
    }

    const reload = await fetch(`/api/students/${studentId}`);
    if (reload.ok) {
      const detail = (await reload.json()) as { student: StudentDetail };
      setStudent(detail.student);
    }

    setInlineMessage(`[FILE: ${data.file.status.toUpperCase()}]`);
  }

  async function createTarget() {
    if (!targetDraft.schoolName.trim() || !targetDraft.programName.trim()) {
      setInlineMessage("[ERROR: TARGET]");
      return;
    }

    setInlineMessage("[TARGET: SAVING]");
    const response = await fetch(`/api/students/${studentId}/targets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(targetDraft),
    });

    if (!response.ok) {
      setInlineMessage("[ERROR: TARGET]");
      return;
    }

    const reload = await fetch(`/api/students/${studentId}`);
    if (reload.ok) {
      const detail = (await reload.json()) as { student: StudentDetail };
      setStudent(detail.student);
    }

    setTargetDraft({
      schoolName: "",
      programName: "",
      degree: "",
      major: "",
      deadline: "",
      essayRequirements: "",
    });
    setInlineMessage("[TARGET: SAVED]");
  }

  const applicationTargets = student?.applicationTargets ?? [];
  const works = student?.works ?? [];

  return (
    <SaasShell
      active="students"
      title={student?.name ?? "学生档案"}
      status={inlineMessage}
      actions={
        <>
          <ShellButton onClick={saveProfile} disabled={status === "saving"}>
            保存档案
          </ShellButton>
          <ShellButton variant="secondary" onClick={parseResume}>
            解析简历
          </ShellButton>
        </>
      }
    >
      <div className="grid w-full gap-6 p-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div
          id="profile"
          className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6"
        >
          <nav
            aria-label="学生详情导航"
            className="sticky top-0 z-10 -mx-6 mb-2 flex gap-1 border-b border-[var(--border)] bg-[var(--surface)] px-6 py-3 text-sm"
          >
            {[
              { label: "档案", href: "#profile" },
              { label: "来源材料", href: "#materials" },
              { label: "申请目标", href: "#targets" },
              { label: "学生作品", href: "#works" },
            ].map((item, index) => (
              <a
                key={item.label}
                href={item.href}
                className={`rounded-lg px-3 py-2 ${
                  index === 0
                    ? "bg-[var(--text-display)] text-[var(--black)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-raised)]"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <Section title="来源材料">
            <div id="materials" />
            <div className="mb-8 grid gap-4 md:grid-cols-[180px_minmax(0,1fr)]">
              <label>
                <span className="font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                  文件类型
                </span>
                <select
                  value={uploadKind}
                  onChange={(event) => setUploadKind(event.target.value)}
                  className={inputClass}
                >
                  <option value="resume">resume</option>
                  <option value="brainstorm">brainstorm</option>
                  <option value="transcript">transcript</option>
                  <option value="writing_sample">writing_sample</option>
                  <option value="other">other</option>
                </select>
              </label>
              <label>
                <span className="font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                  本地上传
                </span>
                <input
                  type="file"
                  onChange={(event) =>
                    void uploadFile(event.currentTarget.files?.[0] ?? null)
                  }
                  className={inputClass}
                />
              </label>
            </div>
            <textarea
              data-testid="resume-textarea"
              value={resumeText}
              onChange={(event) => setResumeText(event.target.value)}
              className={`${inputClass} min-h-52 resize-y leading-6`}
            />
          </Section>

          <Section title="基础信息">
            <div className="grid gap-5 md:grid-cols-2">
              {basicInfoFields.map((field) => (
                <Field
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
            <Field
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
              className={`${inputClass} min-h-80 resize-y leading-6`}
            />
          </Section>

          <Section title="申请目标">
            <div id="targets" />
            <div className="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--black)] p-4 md:grid-cols-2">
              <Field
                label="学校"
                value={targetDraft.schoolName}
                onChange={(schoolName) =>
                  setTargetDraft((current) => ({ ...current, schoolName }))
                }
              />
              <Field
                label="项目"
                value={targetDraft.programName}
                onChange={(programName) =>
                  setTargetDraft((current) => ({ ...current, programName }))
                }
              />
              <Field
                label="学位"
                value={targetDraft.degree}
                onChange={(degree) =>
                  setTargetDraft((current) => ({ ...current, degree }))
                }
              />
              <Field
                label="专业"
                value={targetDraft.major}
                onChange={(major) =>
                  setTargetDraft((current) => ({ ...current, major }))
                }
              />
              <Field
                label="截止日期"
                value={targetDraft.deadline}
                onChange={(deadline) =>
                  setTargetDraft((current) => ({ ...current, deadline }))
                }
              />
              <Field
                label="文书要求"
                value={targetDraft.essayRequirements}
                multiline
                onChange={(essayRequirements) =>
                  setTargetDraft((current) => ({
                    ...current,
                    essayRequirements,
                  }))
                }
              />
              <div className="md:col-span-2">
                <ShellButton onClick={createTarget}>新增申请目标</ShellButton>
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              {applicationTargets.length === 0 ? (
                <p className="font-mono text-xs uppercase text-[var(--text-disabled)]">
                  [NO TARGETS]
                </p>
              ) : (
                applicationTargets.map((target) => (
                  <div
                    key={target.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--black)] p-4"
                  >
                    <p className="font-medium text-[var(--text-display)]">
                      {target.schoolName} / {target.programName}
                    </p>
                    <p className="mt-2 text-sm text-[var(--text-secondary)]">
                      {target.degree || "学位未填"} · {target.major || "专业未填"}
                    </p>
                    {target.essayRequirements ? (
                      <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
                        {target.essayRequirements}
                      </p>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </Section>

          <Section title="学生作品">
            <div id="works" />
            <div className="grid gap-3">
              {works.length === 0 ? (
                <p className="font-mono text-xs uppercase text-[var(--text-disabled)]">
                  [NO WORKS]
                </p>
              ) : (
                works.map((work) => (
                  <div
                    key={work.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--black)] p-4"
                  >
                    <p className="font-medium text-[var(--text-display)]">
                      {work.title}
                    </p>
                    <p className="mt-1 font-mono text-xs uppercase text-[var(--text-secondary)]">
                      {work.type} · {work.status} · {work.wordCount} words
                    </p>
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-[var(--text-secondary)]">
                      {work.content || "暂无内容"}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Section>
        </div>

        <aside className="grid content-start gap-6">
          <section
            id="generation"
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
              文书生成
            </p>
            <h2 className="mt-3 text-xl font-semibold text-[var(--text-display)]">
              文书生成前填写申请目标
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
              学校、专业、项目链接、文书要求和截止日期会作为生成上下文，先沉淀在学生详情页里。
            </p>
            <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--black)] p-4 text-sm text-[var(--text-secondary)]">
              已有 {applicationTargets.length} 个申请目标，可进入文书生成页创建作品。
            </div>
          </section>
          <div className="grid gap-6">
            <div className="border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
                profile
              </p>
              <p className="mt-5 font-mono text-5xl text-[var(--text-display)]">
                {experienceCount}
              </p>
              <p className="mt-2 font-mono text-xs uppercase text-[var(--text-secondary)]">
                experiences
              </p>
            </div>
            <div className="border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
                works
              </p>
              <p className="mt-5 font-mono text-5xl text-[var(--text-display)]">
                {works.length}
              </p>
              <p className="mt-2 font-mono text-xs uppercase text-[var(--text-secondary)]">
                documents
              </p>
            </div>
            <div className="border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
                source files
              </p>
              <div className="mt-5 space-y-3">
                {student?.sourceFiles.length ? (
                  student.sourceFiles.map((file) => (
                    <div
                      key={file.id}
                      className="border-t border-[var(--border)] pt-3"
                    >
                      <p className="truncate font-mono text-xs text-[var(--text-primary)]">
                        {file.originalName}
                      </p>
                      <p className="mt-1 font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                        [{file.status}]
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="font-mono text-xs uppercase text-[var(--text-disabled)]">
                    [NO FILES]
                  </p>
                )}
              </div>
            </div>
            <div className="border border-[var(--border)] bg-[#000] p-5 text-white">
              <p className="font-mono text-xs uppercase text-[#999]">json</p>
              <pre
                data-testid="profile-json"
                className="mt-5 max-h-[46vh] overflow-auto font-mono text-[11px] leading-5 text-[#e8e8e8]"
              >
                {profileJson}
              </pre>
            </div>
          </div>
        </aside>
      </div>
    </SaasShell>
  );
}

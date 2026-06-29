"use client";

import { useEffect, useMemo, useState } from "react";
import type {
  StudentApplicationTarget,
  StudentDetail,
  StudentListItem,
} from "@/lib/api-types";
import { SaasShell, ShellButton } from "./saas-shell";

const workTypes = [
  { value: "ps", label: "PS" },
  { value: "cv", label: "CV" },
  { value: "recommendation", label: "推荐信" },
  { value: "essay", label: "Essay" },
  { value: "free_write", label: "自由创作" },
];

export function GenerationWorkspace() {
  const [students, setStudents] = useState<StudentListItem[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<StudentDetail | null>(null);
  const [targetId, setTargetId] = useState("");
  const [type, setType] = useState("ps");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("[LOADING]");

  useEffect(() => {
    async function loadStudents() {
      const response = await fetch("/api/students");
      if (!response.ok) {
        setMessage("[ERROR: STUDENTS]");
        return;
      }

      const data = (await response.json()) as { students: StudentListItem[] };
      setStudents(data.students);
      setMessage("[READY]");
    }

    void loadStudents();
  }, []);

  useEffect(() => {
    async function loadStudentDetail() {
      if (!selectedStudentId) {
        setSelectedStudent(null);
        return;
      }

      setMessage("[LOADING: STUDENT]");
      const response = await fetch(`/api/students/${selectedStudentId}`);
      if (!response.ok) {
        setMessage("[ERROR: STUDENT]");
        return;
      }

      const data = (await response.json()) as { student: StudentDetail };
      setSelectedStudent(data.student);
      setTargetId(data.student.applicationTargets[0]?.id ?? "");
      setTitle(`${data.student.name}的${workTypes.find((item) => item.value === type)?.label ?? "作品"}初稿`);
      setMessage("[READY]");
    }

    void loadStudentDetail();
  }, [selectedStudentId, type]);

  const targets = useMemo<StudentApplicationTarget[]>(
    () => selectedStudent?.applicationTargets ?? [],
    [selectedStudent],
  );

  const selectedTarget = targets.find((target) => target.id === targetId);

  async function createWork() {
    if (!selectedStudentId || !title.trim() || !content.trim()) {
      setMessage("[ERROR: WORK]");
      return;
    }

    setMessage("[WORK: SAVING]");
    const response = await fetch("/api/works", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: selectedStudentId,
        targetId: targetId || null,
        type,
        title,
        content,
      }),
    });

    if (!response.ok) {
      setMessage("[ERROR: WORK]");
      return;
    }

    setMessage("[WORK: SAVED]");
  }

  return (
    <SaasShell active="generation" title="文书生成" status={message}>
      <div className="grid gap-6 p-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
            workflow
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-[var(--text-display)]">
            选择学生、申请目标和文书类型
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
            这里先做 MVP：把写作上下文保存成学生作品草稿。后续 PS 可以升级为“生成大纲 → 编辑大纲 → 生成正文 → 编辑正文”。
          </p>

          <div className="mt-6 grid gap-5">
            <label>
              <span className="font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                选择学生
              </span>
              <select
                aria-label="选择学生"
                value={selectedStudentId}
                onChange={(event) => setSelectedStudentId(event.target.value)}
                className="mt-2 w-full rounded-lg border border-[var(--border)] bg-[var(--black)] px-3 py-3 text-sm outline-none"
              >
                <option value="">请选择学生</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                申请目标
              </span>
              <select
                aria-label="申请目标"
                value={targetId}
                onChange={(event) => setTargetId(event.target.value)}
                className="mt-2 w-full rounded-lg border border-[var(--border)] bg-[var(--black)] px-3 py-3 text-sm outline-none"
              >
                <option value="">不关联申请目标</option>
                {targets.map((target) => (
                  <option key={target.id} value={target.id}>
                    {target.schoolName} / {target.programName}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                作品类型
              </span>
              <select
                aria-label="作品类型"
                value={type}
                onChange={(event) => setType(event.target.value)}
                className="mt-2 w-full rounded-lg border border-[var(--border)] bg-[var(--black)] px-3 py-3 text-sm outline-none"
              >
                {workTypes.map((workType) => (
                  <option key={workType.value} value={workType.value}>
                    {workType.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                标题
              </span>
              <input
                aria-label="标题"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="mt-2 w-full rounded-lg border border-[var(--border)] bg-[var(--black)] px-3 py-3 text-sm outline-none"
              />
            </label>

            <label>
              <span className="font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                写作指引和草稿内容
              </span>
              <textarea
                aria-label="写作指引和草稿内容"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="先写入写作指引、素材摘要或手动草稿。后续这里会接入 AI 生成。"
                className="mt-2 min-h-52 w-full resize-y rounded-lg border border-[var(--border)] bg-[var(--black)] px-3 py-3 text-sm leading-6 outline-none"
              />
            </label>

            <ShellButton onClick={createWork}>保存为学生作品</ShellButton>
          </div>
        </section>

        <aside className="grid content-start gap-6">
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
              context
            </p>
            <h2 className="mt-3 text-xl font-semibold text-[var(--text-display)]">
              当前上下文
            </h2>
            <div className="mt-5 grid gap-4 text-sm text-[var(--text-secondary)]">
              <p>学生：{selectedStudent?.name ?? "未选择"}</p>
              <p>
                申请目标：
                {selectedTarget
                  ? `${selectedTarget.schoolName} / ${selectedTarget.programName}`
                  : "未关联"}
              </p>
              <p>文书要求：{selectedTarget?.essayRequirements || "未填写"}</p>
              <p>来源材料：{selectedStudent?.sourceFileCount ?? 0} 份</p>
              <p>已有作品：{selectedStudent?.workCount ?? 0} 篇</p>
            </div>
          </section>
        </aside>
      </div>
    </SaasShell>
  );
}

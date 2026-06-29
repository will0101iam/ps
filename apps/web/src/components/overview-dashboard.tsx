"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { StudentListItem } from "@/lib/api-types";
import { SaasShell, ShellButton, type NavKey } from "./saas-shell";

type LoadState = "loading" | "ready" | "failed" | "creating";

function Metric({
  label,
  value,
  unit,
}: {
  label: string;
  value: string | number;
  unit: string;
}) {
  return (
    <div className="border-t border-[var(--border)] pt-4">
      <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
        {label}
      </p>
      <div className="mt-4 flex items-end gap-2">
        <p className="font-mono text-5xl text-[var(--text-display)]">{value}</p>
        <p className="pb-2 font-mono text-xs uppercase text-[var(--text-secondary)]">
          {unit}
        </p>
      </div>
    </div>
  );
}

export function OverviewDashboard({
  active = "dashboard",
  title = "工作台",
}: {
  active?: Extract<NavKey, "dashboard" | "students">;
  title?: string;
}) {
  const router = useRouter();
  const [students, setStudents] = useState<StudentListItem[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [message, setMessage] = useState("[LOADING]");
  const [query, setQuery] = useState("");

  const sourceFileCount = useMemo(
    () => students.reduce((sum, student) => sum + student.sourceFileCount, 0),
    [students],
  );
  const filteredStudents = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return students;
    return students.filter((student) =>
      [student.name, student.currentSchool, student.applicationTrack]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(keyword)),
    );
  }, [query, students]);

  useEffect(() => {
    async function loadStudents() {
      const response = await fetch("/api/students");
      if (!response.ok) {
        setState("failed");
        setMessage("[ERROR: DATABASE]");
        return;
      }

      const data = (await response.json()) as { students: StudentListItem[] };
      setStudents(data.students);
      setState("ready");
      setMessage("[READY]");
    }

    void loadStudents();
  }, []);

  async function createStudent() {
    setState("creating");
    setMessage("[CREATING]");
    const response = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      setState("failed");
      setMessage("[ERROR: CREATE]");
      return;
    }

    const data = (await response.json()) as { student: StudentListItem };
    router.push(`/students/${data.student.id}`);
  }

  return (
    <SaasShell
      active={active}
      title={title}
      status={message}
      actions={
        <>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索学生、学校、专业"
            className="h-10 w-72 rounded-lg border border-[var(--border)] bg-[var(--black)] px-3 text-sm outline-none transition focus:border-[var(--text-display)]"
          />
          <ShellButton onClick={createStudent} disabled={state === "creating"}>
            新建学生
          </ShellButton>
        </>
      }
    >
          <div className="grid gap-6 p-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Metric label="学生" value={students.length} unit="人" />
              <Metric label="来源文件" value={sourceFileCount} unit="份" />
              <Metric label="下一步" value="文书" unit="生成" />
            </div>

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
              <section
                id="students"
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
              >
                <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
                  <div>
                    <h2 className="text-lg font-semibold text-[var(--text-display)]">
                      学生列表
                    </h2>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      管理学生档案、材料和后续文书生成入口。
                    </p>
                  </div>
                  <ShellButton variant="secondary" onClick={createStudent}>
                    新建学生
                  </ShellButton>
                </div>

                <table aria-label="学生列表" className="w-full text-left text-sm">
                  <thead className="border-b border-[var(--border)] text-xs text-[var(--text-secondary)]">
                    <tr>
                      <th className="px-5 py-3 font-medium">学生</th>
                      <th className="px-5 py-3 font-medium">学校</th>
                      <th className="px-5 py-3 font-medium">申请方向</th>
                      <th className="px-5 py-3 font-medium">材料</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-5 py-12 text-center font-mono text-xs uppercase text-[var(--text-disabled)]"
                        >
                          [NO STUDENTS]
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((student) => (
                        <tr
                          key={student.id}
                          className="border-b border-[var(--border)] last:border-0"
                        >
                          <td className="px-5 py-4">
                            <Link
                              href={`/students/${student.id}`}
                              className="font-medium text-[var(--text-display)] hover:underline"
                            >
                              {student.name}
                            </Link>
                          </td>
                          <td className="px-5 py-4 text-[var(--text-secondary)]">
                            {student.currentSchool || "未填写"}
                          </td>
                          <td className="px-5 py-4 font-mono text-xs uppercase text-[var(--text-secondary)]">
                            {student.applicationTrack || "未设置"}
                          </td>
                          <td className="px-5 py-4 text-[var(--text-secondary)]">
                            {student.sourceFileCount} 份
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </section>

              <aside className="grid gap-6">
                <section
                  id="generation"
                  role="region"
                  aria-label="文书生成"
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
                >
                  <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
                    文书生成
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold text-[var(--text-display)]">
                    从档案到初稿
                  </h2>
                  <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--black)] p-4">
                    <p className="font-medium text-[var(--text-display)]">
                      申请目标
                    </p>
                    <p className="mt-2 text-sm text-[var(--text-secondary)]">
                      学校 / 专业 / 项目要求会在生成前填写
                    </p>
                  </div>
                  <div className="mt-5">
                    <ShellButton variant="secondary" disabled>
                      待接入生成流程
                    </ShellButton>
                  </div>
                </section>

                <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                  <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
                    工作流
                  </p>
                  <div className="mt-4 grid gap-3 text-sm">
                    <p className="text-[var(--text-display)]">01 / 学生档案</p>
                    <p className="text-[var(--text-secondary)]">
                      02 / 文书生成前填写申请目标
                    </p>
                    <p className="text-[var(--text-secondary)]">
                      03 / 保存版本与复制导出
                    </p>
                  </div>
                </section>
              </aside>
            </div>
          </div>
    </SaasShell>
  );
}

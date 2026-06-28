"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { StudentListItem } from "@/lib/api-types";

type LoadState = "loading" | "ready" | "failed" | "creating";

function Button({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="min-h-11 rounded-full border border-transparent bg-[var(--text-display)] px-5 font-mono text-xs uppercase text-[var(--black)] transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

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

export function OverviewDashboard() {
  const router = useRouter();
  const [students, setStudents] = useState<StudentListItem[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [message, setMessage] = useState("[LOADING]");

  const sourceFileCount = useMemo(
    () => students.reduce((sum, student) => sum + student.sourceFileCount, 0),
    [students],
  );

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
    <main className="min-h-screen bg-[var(--black)] text-[var(--text-primary)]">
      <div className="mx-auto grid min-h-screen w-full max-w-[1440px] gap-10 px-5 py-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:px-8">
        <section className="flex flex-col">
          <header className="border-b border-[var(--border)] pb-12">
            <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
              {message}
            </p>
            <h1 className="mt-4 max-w-4xl font-[family-name:var(--font-doto)] text-6xl text-[var(--text-display)] md:text-8xl">
              PS WORKBENCH
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-8 text-[var(--text-secondary)]">
              学生档案是文书生成的事实底座。先把简历、脑暴素材和来源文件整理干净，再进入申请目标和文书生成。
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button onClick={createStudent} disabled={state === "creating"}>
                新建学生
              </Button>
              <Link
                href="/#students"
                className="flex min-h-11 items-center rounded-full border border-[var(--border-visible)] px-5 font-mono text-xs uppercase text-[var(--text-primary)] transition hover:border-[var(--text-display)]"
              >
                查看列表
              </Link>
            </div>
          </header>

          <div className="grid gap-8 py-12 md:grid-cols-3">
            <Metric label="students" value={students.length} unit="total" />
            <Metric label="source files" value={sourceFileCount} unit="local" />
            <Metric
              label="next module"
              value="02"
              unit="application targets"
            />
          </div>

          <section id="students" className="border-t border-[var(--border)] py-8">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-medium text-[var(--text-display)]">
                最近学生
              </h2>
              <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
                {students.length} records
              </p>
            </div>
            {students.length === 0 ? (
              <div className="border border-dashed border-[var(--border-visible)] px-4 py-16 font-mono text-xs uppercase text-[var(--text-disabled)]">
                [NO STUDENTS]
              </div>
            ) : (
              <div className="border-t border-[var(--border)]">
                {students.map((student) => (
                  <Link
                    key={student.id}
                    href={`/students/${student.id}`}
                    className="grid gap-4 border-b border-[var(--border)] py-5 transition hover:bg-[var(--surface)] md:grid-cols-[minmax(0,1fr)_180px_160px]"
                  >
                    <div>
                      <p className="text-lg text-[var(--text-display)]">
                        {student.name}
                      </p>
                      <p className="mt-1 font-mono text-xs uppercase text-[var(--text-secondary)]">
                        {student.currentSchool || "school unknown"}
                      </p>
                    </div>
                    <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
                      {student.applicationTrack || "track unset"}
                    </p>
                    <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
                      {student.sourceFileCount} files
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </section>

        <aside className="border-l border-[var(--border)] pl-8">
          <div className="sticky top-6 grid gap-8">
            <div>
              <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
                modules
              </p>
              <div className="mt-6 space-y-4 font-mono text-xs uppercase">
                <p className="text-[var(--text-display)]">01 / 学生档案</p>
                <p className="text-[var(--text-disabled)]">02 / 申请目标</p>
                <p className="text-[var(--text-disabled)]">03 / 文书生成</p>
                <p className="text-[var(--text-disabled)]">04 / 账户管理</p>
              </div>
            </div>
            <div className="border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
                design mode
              </p>
              <p className="mt-6 text-2xl text-[var(--text-display)]">
                LIGHT / TECHNICAL
              </p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}


"use client";

import { useEffect, useMemo, useState } from "react";
import type { StudentWork } from "@/lib/api-types";
import { SaasShell } from "./saas-shell";

type LoadState = "loading" | "ready" | "failed";

const workTypeLabels: Record<string, string> = {
  ps: "PS",
  cv: "CV",
  recommendation: "推荐信",
  essay: "Essay",
  free_write: "自由创作",
};

export function StudentWorksPage() {
  const [works, setWorks] = useState<StudentWork[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [query, setQuery] = useState("");

  useEffect(() => {
    async function loadWorks() {
      const response = await fetch("/api/works");
      if (!response.ok) {
        setState("failed");
        return;
      }

      const data = (await response.json()) as { works: StudentWork[] };
      setWorks(data.works);
      setState("ready");
    }

    void loadWorks();
  }, []);

  const filteredWorks = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return works;
    return works.filter((work) =>
      [work.title, work.studentName, work.targetName, work.type]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(keyword)),
    );
  }, [query, works]);

  return (
    <SaasShell
      active="works"
      title="学生作品"
      status={state === "loading" ? "[LOADING]" : state === "failed" ? "[ERROR]" : "[READY]"}
      actions={
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜索作品、学生、申请目标"
          className="h-10 w-72 rounded-lg border border-[var(--border)] bg-[var(--black)] px-3 text-sm outline-none transition focus:border-[var(--text-display)]"
        />
      }
    >
      <div className="grid gap-6 p-6">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
            deliverables
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-[var(--text-display)]">
            从学生档案生成的交付物
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            PS、CV、推荐信、Essay 和自由创作都沉淀在这里，素材库只负责原始材料。
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredWorks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-visible)] p-8 font-mono text-xs uppercase text-[var(--text-disabled)]">
              [NO WORKS]
            </div>
          ) : (
            filteredWorks.map((work) => (
              <article
                key={work.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-[var(--black)] px-3 py-1 font-mono text-xs text-[var(--text-secondary)]">
                    {workTypeLabels[work.type] ?? work.type}
                  </span>
                  <span className="font-mono text-xs uppercase text-[var(--text-secondary)]">
                    {work.status}
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-semibold text-[var(--text-display)]">
                  {work.title}
                </h2>
                <div className="mt-3 grid gap-1 text-sm text-[var(--text-secondary)]">
                  <p>{work.studentName || "未关联学生"}</p>
                  <p>{work.targetName || "未关联申请目标"}</p>
                </div>
                <p className="mt-4 line-clamp-5 text-sm leading-6 text-[var(--text-secondary)]">
                  {work.content || "暂无内容"}
                </p>
              </article>
            ))
          )}
        </section>
      </div>
    </SaasShell>
  );
}

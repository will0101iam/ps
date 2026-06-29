import "@testing-library/jest-dom/vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createEmptyStudentProfile } from "../lib/student-profile";
import { StudentProfileWorkspace } from "./student-profile-workspace";

describe("StudentProfileWorkspace", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          student: {
            id: "s1",
            name: "王同学",
            applicationLevel: null,
            applicationTrack: "us_master",
            currentSchool: "复旦大学",
            currentMajor: null,
            targetEntryYear: null,
            updatedAt: "2026-06-29T00:00:00.000Z",
            latestProfile: createEmptyStudentProfile(),
            sourceFileCount: 0,
            applicationTargetCount: 1,
            workCount: 1,
            sourceFiles: [],
            applicationTargets: [
              {
                id: "t1",
                studentId: "s1",
                schoolName: "NYU",
                programName: "MSCS",
                degree: "Master",
                major: "Computer Science",
                deadline: null,
                essayRequirements: "PS 1000 words",
                status: "planning",
                notes: null,
                createdAt: "2026-06-29T00:00:00.000Z",
                updatedAt: "2026-06-29T00:00:00.000Z",
              },
            ],
            works: [
              {
                id: "w1",
                studentId: "s1",
                targetId: "t1",
                type: "ps",
                title: "王同学的 PS 初稿",
                content: "This is a draft personal statement.",
                status: "draft",
                wordCount: 6,
                createdAt: "2026-06-29T00:00:00.000Z",
                updatedAt: "2026-06-29T00:00:00.000Z",
              },
            ],
          },
        }),
      }),
    );
  });

  it("uses the same B2B SaaS shell as the workbench", async () => {
    render(<StudentProfileWorkspace studentId="s1" />);

    const mainNav = screen.getByRole("navigation", { name: "主导航" });
    expect(mainNav).toBeInTheDocument();
    expect(within(mainNav).getByRole("link", { name: "总览" })).toHaveAttribute("href", "/");
    expect(within(mainNav).getByRole("link", { name: "学生档案" })).toHaveAttribute("href", "/students");
    expect(within(mainNav).getByRole("link", { name: "文书生成" })).toHaveAttribute("href", "/generation");
    expect(within(mainNav).getByRole("link", { name: "学生作品" })).toHaveAttribute("href", "/works");
    expect(within(mainNav).getByRole("link", { name: "用量" })).toHaveAttribute("href", "/usage");
    expect(within(mainNav).getByRole("link", { name: "设置" })).toHaveAttribute("href", "/settings");
    expect(within(mainNav).queryByRole("link", { name: "素材库" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "[ OVERVIEW ]" })).not.toBeInTheDocument();

    await waitFor(() => expect(screen.getByRole("heading", { name: "王同学" })).toBeInTheDocument());
    expect(screen.getByText("[READY]")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "保存档案" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "解析简历" })).toBeInTheDocument();
    const detailNav = screen.getByRole("navigation", { name: "学生详情导航" });
    expect(within(detailNav).getByRole("link", { name: "档案" })).toBeInTheDocument();
    expect(within(detailNav).getByRole("link", { name: "来源材料" })).toBeInTheDocument();
    expect(within(detailNav).getByRole("link", { name: "申请目标" })).toBeInTheDocument();
    expect(within(detailNav).getByRole("link", { name: "学生作品" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "申请目标" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "学生作品" })).toBeInTheDocument();
    expect(screen.getByText("NYU / MSCS")).toBeInTheDocument();
    expect(screen.getByText("王同学的 PS 初稿")).toBeInTheDocument();
  });
});

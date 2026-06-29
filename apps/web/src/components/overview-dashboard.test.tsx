import "@testing-library/jest-dom/vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OverviewDashboard } from "./overview-dashboard";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

describe("OverviewDashboard", () => {
  beforeEach(() => {
    push.mockReset();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          students: [
            {
              id: "s1",
              name: "王同学",
              currentSchool: "复旦大学",
              applicationTrack: "us_master",
              sourceFileCount: 2,
              updatedAt: "2026-06-29T00:00:00.000Z",
            },
          ],
        }),
      }),
    );
  });

  it("renders a B2B SaaS workbench shell instead of a poster dashboard", async () => {
    render(<OverviewDashboard />);

    expect(screen.getByRole("navigation", { name: "主导航" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "总览" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "学生档案" })).toHaveAttribute("href", "/students");
    expect(screen.getByRole("link", { name: "文书生成" })).toHaveAttribute("href", "/generation");
    expect(screen.getByRole("link", { name: "学生作品" })).toHaveAttribute("href", "/works");
    expect(screen.getByRole("link", { name: "用量" })).toHaveAttribute("href", "/usage");
    expect(screen.getByRole("link", { name: "设置" })).toHaveAttribute("href", "/settings");
    expect(screen.queryByRole("link", { name: "素材库" })).not.toBeInTheDocument();
    expect(screen.queryByText("PS WORKBENCH")).not.toBeInTheDocument();

    expect(screen.getByRole("heading", { name: "工作台" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("搜索学生、学校、专业")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "新建学生" }).length).toBeGreaterThan(0);

    const studentTable = screen.getByRole("table", { name: "学生列表" });
    expect(within(studentTable).getByText("学生")).toBeInTheDocument();
    await waitFor(() => expect(within(studentTable).getByText("王同学")).toBeInTheDocument());
    expect(within(studentTable).getByText("复旦大学")).toBeInTheDocument();

    const generationPanel = screen.getByRole("region", { name: "文书生成" });
    expect(within(generationPanel).getByText("申请目标")).toBeInTheDocument();
    expect(within(generationPanel).getByText("学校 / 专业 / 项目要求会在生成前填写")).toBeInTheDocument();
  });
});

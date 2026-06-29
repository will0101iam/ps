import "@testing-library/jest-dom/vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StudentWorksPage } from "./student-works-page";

describe("StudentWorksPage", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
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
              studentName: "王同学",
              targetName: "NYU / MSCS",
              createdAt: "2026-06-29T00:00:00.000Z",
              updatedAt: "2026-06-29T00:00:00.000Z",
            },
          ],
        }),
      }),
    );
  });

  it("shows generated student works as deliverables", async () => {
    render(<StudentWorksPage />);

    expect(screen.getByRole("heading", { name: "学生作品" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("王同学的 PS 初稿")).toBeInTheDocument());
    expect(screen.getByText("王同学")).toBeInTheDocument();
    expect(screen.getByText("NYU / MSCS")).toBeInTheDocument();
    expect(screen.getByText("This is a draft personal statement.")).toBeInTheDocument();
  });
});

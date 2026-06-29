import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createEmptyStudentProfile } from "../lib/student-profile";
import { GenerationWorkspace } from "./generation-workspace";

const fetchMock = vi.fn();

describe("GenerationWorkspace", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockImplementation((input: RequestInfo | URL) => {
      const url = String(input);

      if (url === "/api/students") {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            students: [
              {
                id: "s1",
                name: "王同学",
                currentSchool: "复旦大学",
                applicationTrack: "us_master",
                sourceFileCount: 2,
                applicationTargetCount: 1,
                workCount: 0,
                latestProfile: createEmptyStudentProfile(),
                updatedAt: "2026-06-29T00:00:00.000Z",
              },
            ],
          }),
        });
      }

      if (url === "/api/students/s1") {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            student: {
              id: "s1",
              name: "王同学",
              latestProfile: createEmptyStudentProfile(),
              sourceFileCount: 2,
              applicationTargetCount: 1,
              workCount: 0,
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
              works: [],
              updatedAt: "2026-06-29T00:00:00.000Z",
            },
          }),
        });
      }

      if (url === "/api/works") {
        return Promise.resolve({
          ok: true,
          json: async () => ({ work: { id: "w1" } }),
        });
      }

      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });

    vi.stubGlobal("fetch", fetchMock);
  });

  it("creates a draft work from a student and application target", async () => {
    render(<GenerationWorkspace />);

    await waitFor(() => expect(screen.getByLabelText("选择学生")).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText("选择学生"), {
      target: { value: "s1" },
    });

    await waitFor(() => expect(screen.getByLabelText("申请目标")).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText("申请目标"), {
      target: { value: "t1" },
    });
    fireEvent.change(screen.getByLabelText("作品类型"), {
      target: { value: "ps" },
    });
    fireEvent.change(screen.getByLabelText("标题"), {
      target: { value: "王同学的 PS 初稿" },
    });
    fireEvent.change(screen.getByLabelText("写作指引和草稿内容"), {
      target: { value: "Use the NYU MSCS target context." },
    });
    fireEvent.click(screen.getByRole("button", { name: "保存为学生作品" }));

    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/works",
        expect.objectContaining({ method: "POST" }),
      ),
    );
    expect(screen.getByText("[WORK: SAVED]")).toBeInTheDocument();
  });
});

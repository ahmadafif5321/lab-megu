import { describe, it, expect, beforeEach, vi } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

vi.mock("../lib/telegram", () => ({
  sendTelegramNotification: vi.fn().mockResolvedValue(true),
}));

function buildFormData(overrides: Record<string, string> = {}): FormData {
  const fd = new FormData();
  const base = {
    name: "Aina",
    email: "a@b.com",
    company: "Klinik Sihat",
    problem: "Reports take hours every week to prepare.",
    currentTools: "Excel",
    desiredOutcome: "One dashboard",
    website: "",
    startedAt: String(Date.now() - 10_000),
  };
  const fields = { ...base, ...overrides };
  for (const [key, value] of Object.entries(fields)) {
    fd.set(key, value);
  }
  return fd;
}

describe("submitProblem", () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.DATABASE_PATH = join(mkdtempSync(join(tmpdir(), "labmegu-")), "test.db");
  });

  it("valid submission (startedAt 10s past) returns success and writes a readable DB row", async () => {
    const { submitProblem } = await import("../app/actions/submit-problem");
    const { getDb } = await import("../lib/db");

    const result = await submitProblem({ status: "idle" }, buildFormData());

    expect(result.status).toBe("success");
    const row = getDb().prepare("SELECT * FROM submissions WHERE email = ?").get("a@b.com") as Record<
      string,
      unknown
    >;
    expect(row.name).toBe("Aina");
    expect(row.problem).toBe("Reports take hours every week to prepare.");
  });

  it("honeypot filled returns error", async () => {
    const { submitProblem } = await import("../app/actions/submit-problem");

    const result = await submitProblem({ status: "idle" }, buildFormData({ website: "http://spam.example" }));

    expect(result.status).toBe("error");
  });

  it("startedAt 1s ago (too fast) returns error", async () => {
    const { submitProblem } = await import("../app/actions/submit-problem");

    const result = await submitProblem(
      { status: "idle" },
      buildFormData({ startedAt: String(Date.now() - 1_000) })
    );

    expect(result.status).toBe("error");
  });

  it("still succeeds when telegram notification returns false", async () => {
    const telegram = await import("../lib/telegram");
    vi.mocked(telegram.sendTelegramNotification).mockResolvedValueOnce(false);
    const { submitProblem } = await import("../app/actions/submit-problem");

    const result = await submitProblem({ status: "idle" }, buildFormData({ email: "c@d.com" }));

    expect(result.status).toBe("success");
  });

  it("db insert failure returns error instead of throwing", async () => {
    vi.doMock("../lib/db", () => ({
      insertSubmission: vi.fn(() => {
        throw new Error("disk I/O error");
      }),
    }));
    const { submitProblem } = await import("../app/actions/submit-problem");

    const result = await submitProblem({ status: "idle" }, buildFormData({ email: "e@f.com" }));

    expect(result).toEqual({
      status: "error",
      message: "Something went wrong. Please try again, or email us directly.",
    });

    vi.doUnmock("../lib/db");
  });
});

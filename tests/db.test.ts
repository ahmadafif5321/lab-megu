import { describe, it, expect, beforeEach, vi } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("insertSubmission", () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.DATABASE_PATH = join(mkdtempSync(join(tmpdir(), "labmegu-")), "test.db");
  });
  it("inserts and returns a uuid, row is readable", async () => {
    const { insertSubmission, getDb } = await import("../lib/db");
    const { id } = insertSubmission({
      name: "Aina", email: "a@b.com", company: "", problem: "Reports take hours every week.",
      currentTools: "Excel", desiredOutcome: "", website: "", startedAt: 0,
    });
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    const row = getDb().prepare("SELECT * FROM submissions WHERE id = ?").get(id) as Record<string, unknown>;
    expect(row.name).toBe("Aina");
    expect(row.source).toBe("lab.megu.my");
    expect(row.created_at).toBeTruthy();
  });
});

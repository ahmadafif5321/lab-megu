import { describe, it, expect } from "vitest";
import { submissionSchema } from "../lib/validation";

const valid = {
  name: "Aina", email: "aina@example.com", company: "",
  problem: "Weekly report takes 3 hours of copy-paste.",
  currentTools: "", desiredOutcome: "", website: "", startedAt: 1000,
};

describe("submissionSchema", () => {
  it("accepts a valid submission", () => {
    expect(submissionSchema.safeParse(valid).success).toBe(true);
  });
  it("rejects bad email", () => {
    expect(submissionSchema.safeParse({ ...valid, email: "nope" }).success).toBe(false);
  });
  it("rejects problem under 10 chars", () => {
    expect(submissionSchema.safeParse({ ...valid, problem: "short" }).success).toBe(false);
  });
  it("rejects filled honeypot", () => {
    expect(submissionSchema.safeParse({ ...valid, website: "spam.com" }).success).toBe(false);
  });
  it("allows missing optional fields", () => {
    const requiredOnly = {
      name: valid.name,
      email: valid.email,
      problem: valid.problem,
      startedAt: valid.startedAt,
    };
    expect(submissionSchema.safeParse(requiredOnly).success).toBe(true);
  });
});

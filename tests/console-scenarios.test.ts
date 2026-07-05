import { describe, it, expect } from "vitest";
import { consoleScenarios } from "../lib/console-scenarios";

describe("consoleScenarios", () => {
  it("has exactly 6 scenarios with unique ids", () => {
    expect(consoleScenarios).toHaveLength(6);
    expect(new Set(consoleScenarios.map(s => s.id)).size).toBe(6);
  });
  it("every scenario has all five output fields non-empty", () => {
    for (const s of consoleScenarios) {
      for (const k of ["detectedProblem","possibleBuild","workflowShape","firstMvp","nextStep"] as const)
        expect(s[k].length, `${s.id}.${k}`).toBeGreaterThan(3);
    }
  });
  it("workflow shapes use arrow notation", () => {
    for (const s of consoleScenarios) expect(s.workflowShape).toContain("→");
  });
});

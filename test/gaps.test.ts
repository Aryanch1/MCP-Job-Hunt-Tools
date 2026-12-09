import { describe, it, expect } from "vitest";
import { findSkillGaps } from "../src/tools/gaps.js";
import { SAMPLE_JD, SAMPLE_RESUME } from "./fixtures.js";

describe("findSkillGaps", () => {
  it("matches the overlapping skills", () => {
    const r = findSkillGaps({ jobDescription: SAMPLE_JD, resume: SAMPLE_RESUME });
    for (const s of ["Java", "Spring Boot", "PostgreSQL", "AWS", "Redis", "RAG"]) expect(r.matched).toContain(s);
  });
  it("names the missing skills", () => {
    const r = findSkillGaps({ jobDescription: SAMPLE_JD, resume: SAMPLE_RESUME });
    expect(r.missing).toContain("Kubernetes");
    expect(r.missing).toContain("Kafka");
  });
  it("computes a percentage between 0 and 100", () => {
    const r = findSkillGaps({ jobDescription: SAMPLE_JD, resume: SAMPLE_RESUME });
    expect(r.matchPercent).toBeGreaterThan(40);
    expect(r.matchPercent).toBeLessThanOrEqual(100);
  });
  it("returns 0 percent and advice when the JD has no recognized skills", () => {
    const r = findSkillGaps({ jobDescription: "We need a great person.", resume: SAMPLE_RESUME });
    expect(r.matchPercent).toBe(0);
    expect(r.advice.length).toBeGreaterThan(0);
  });
  it("never advises inventing experience", () => {
    const r = findSkillGaps({ jobDescription: SAMPLE_JD, resume: SAMPLE_RESUME });
    expect(r.advice.join(" ").toLowerCase()).toContain("never invent");
  });
});

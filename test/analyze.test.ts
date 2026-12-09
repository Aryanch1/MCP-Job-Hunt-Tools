import { describe, it, expect } from "vitest";
import { analyzeJobDescription } from "../src/tools/analyze.js";
import { SAMPLE_JD } from "./fixtures.js";

describe("analyzeJobDescription", () => {
  it("finds the core skills", () => {
    const r = analyzeJobDescription({ text: SAMPLE_JD });
    for (const s of ["Java", "Spring Boot", "PostgreSQL", "Docker", "Kubernetes", "AWS", "Kafka", "Redis", "RAG"]) {
      expect(r.skills).toContain(s);
    }
  });
  it("reads the top of the years range", () => {
    expect(analyzeJobDescription({ text: SAMPLE_JD }).yearsRequired).toBe(5);
  });
  it("detects remote work", () => {
    expect(analyzeJobDescription({ text: SAMPLE_JD }).remote).toBe("remote");
  });
  it("flags the no sponsorship wording", () => {
    const r = analyzeJobDescription({ text: SAMPLE_JD });
    expect(r.flags.some((f) => f.toLowerCase().includes("sponsorship"))).toBe(true);
  });
  it("marks a senior staff posting as senior with signals", () => {
    const r = analyzeJobDescription({ text: "Senior Staff Engineer, 10+ years experience, lead the platform team. Python and AWS." });
    expect(r.level).toBe("senior");
    expect(r.senioritySignals).toContain("senior");
    expect(r.yearsRequired).toBe(10);
  });
  it("flags citizenship and clearance requirements", () => {
    const r = analyzeJobDescription({ text: "US citizen only. Active security clearance required. Java." });
    expect(r.flags.length).toBeGreaterThanOrEqual(2);
  });
  it("handles empty-ish text without crashing", () => {
    const r = analyzeJobDescription({ text: "Hello world" });
    expect(r.skills).toEqual([]);
    expect(r.level).toBe("unknown");
  });
});

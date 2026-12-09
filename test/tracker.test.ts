import { describe, it, expect, beforeEach } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addApplication, listApplications, updateApplication } from "../src/tools/tracker.js";

let file: string;
beforeEach(() => { file = join(mkdtempSync(join(tmpdir(), "jh-")), "apps.json"); });

describe("application tracker", () => {
  it("adds and lists an application", () => {
    const a = addApplication(file, { company: "Acme", role: "Backend Engineer", status: "applied", appliedOn: "2026-12-09" });
    expect(a.id).toBe("acme-backend-engineer");
    const list = listApplications(file);
    expect(list.count).toBe(1);
    expect(list.byStatus.applied).toBe(1);
  });
  it("gives duplicate company and role pairs unique ids", () => {
    addApplication(file, { company: "Acme", role: "Backend Engineer" });
    const b = addApplication(file, { company: "Acme", role: "Backend Engineer" });
    expect(b.id).toBe("acme-backend-engineer-2");
  });
  it("updates status and notes", () => {
    const a = addApplication(file, { company: "Acme", role: "SWE" });
    const u = updateApplication(file, { id: a.id, status: "interview", notes: "Panel on Friday" });
    expect(u.status).toBe("interview");
    expect(u.notes).toBe("Panel on Friday");
  });
  it("filters by status", () => {
    addApplication(file, { company: "A", role: "SWE", status: "applied" });
    addApplication(file, { company: "B", role: "SWE", status: "saved" });
    expect(listApplications(file, { status: "applied" }).count).toBe(1);
  });
  it("throws a clear error for an unknown id", () => {
    expect(() => updateApplication(file, { id: "nope", status: "offer" })).toThrow(/No application with id/);
  });
  it("lists an empty tracker for a missing file", () => {
    expect(listApplications(file).count).toBe(0);
  });
});

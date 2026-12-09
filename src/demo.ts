import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { analyzeJobDescription } from "./tools/analyze.js";
import { findSkillGaps } from "./tools/gaps.js";
import { addApplication, listApplications, updateApplication } from "./tools/tracker.js";
import { SAMPLE_JD, SAMPLE_RESUME } from "./lib/samples.js";

console.log("=== analyze_job_description ===");
console.log(JSON.stringify(analyzeJobDescription({ text: SAMPLE_JD }), null, 2));
console.log("\n=== find_skill_gaps ===");
console.log(JSON.stringify(findSkillGaps({ jobDescription: SAMPLE_JD, resume: SAMPLE_RESUME }), null, 2));

const file = join(mkdtempSync(join(tmpdir(), "jobhunt-")), "applications.json");
const added = addApplication(file, {
  company: "Example Corp",
  role: "Backend Engineer",
  status: "applied",
  appliedOn: "2026-12-09",
});
updateApplication(file, { id: added.id, status: "screening", notes: "Recruiter screen booked." });
console.log("\n=== tracker ===");
console.log(JSON.stringify(listApplications(file), null, 2));

import { findSkills } from "../lib/skills.js";

export interface SkillGapReport {
  jdSkills: string[];
  resumeSkills: string[];
  matched: string[];
  missing: string[];
  extra: string[];
  matchPercent: number;
  advice: string[];
}

export function findSkillGaps(input: { jobDescription: string; resume: string }): SkillGapReport {
  const jdSkills = findSkills(input.jobDescription ?? "");
  const resumeSkills = findSkills(input.resume ?? "");
  const resumeSet = new Set(resumeSkills);
  const jdSet = new Set(jdSkills);

  const matched = jdSkills.filter((s) => resumeSet.has(s));
  const missing = jdSkills.filter((s) => !resumeSet.has(s));
  const extra = resumeSkills.filter((s) => !jdSet.has(s));
  const matchPercent = jdSkills.length === 0 ? 0 : Math.round((matched.length / jdSkills.length) * 100);

  const advice: string[] = [];
  if (jdSkills.length === 0)
    advice.push("No recognized skills were found in the job description. Paste the full posting text, including the requirements section.");
  if (missing.length > 0)
    advice.push(
      `The resume does not mention: ${missing.join(", ")}. Add only the ones you can honestly defend with real experience; name the rest as gaps, never invent experience.`,
    );
  if (matchPercent >= 80 && jdSkills.length > 0)
    advice.push("Strong overlap. Tailor the summary and bullets to mirror the posting's own words for the matched skills.");
  if (matchPercent > 0 && matchPercent < 50)
    advice.push("Low overlap. Check the level and the core stack before spending time on this application.");
  if (extra.length > 0)
    advice.push(`Resume skills the posting does not ask for (${extra.join(", ")}) can be trimmed from a tailored version to keep it focused.`);

  return { jdSkills, resumeSkills, matched, missing, extra, matchPercent, advice };
}

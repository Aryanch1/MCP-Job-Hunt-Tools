import { findSkills } from "../lib/skills.js";

export interface JdAnalysis {
  skills: string[];
  yearsRequired: number | null;
  senioritySignals: string[];
  level: "entry" | "mid" | "senior" | "unknown";
  remote: "remote" | "hybrid" | "onsite" | "unknown";
  flags: string[];
  summary: string;
}

const SENIOR_WORDS = ["senior", "staff", "principal", "lead", "architect", "manager"];

export function analyzeJobDescription(input: { text: string }): JdAnalysis {
  const text = input.text ?? "";
  const lower = text.toLowerCase();
  const skills = findSkills(text);

  const yearsMatch =
    lower.match(/(\d{1,2})\s*\+?\s*(?:to|-)\s*(\d{1,2})\s*\+?\s*years?/) ??
    lower.match(/(\d{1,2})\s*\+\s*years?/) ??
    lower.match(/(\d{1,2})\s*\+?\s*years?\s+(?:of\s+)?experience/);
  let yearsRequired: number | null = null;
  if (yearsMatch) {
    yearsRequired = yearsMatch[2]
      ? Math.max(parseInt(yearsMatch[1], 10), parseInt(yearsMatch[2], 10))
      : parseInt(yearsMatch[1], 10);
  }

  const senioritySignals = SENIOR_WORDS.filter((w) =>
    new RegExp(`\\b${w}\\b`, "i").test(lower),
  );
  let level: JdAnalysis["level"] = "unknown";
  if (senioritySignals.length > 0 || (yearsRequired !== null && yearsRequired >= 6)) level = "senior";
  else if (yearsRequired !== null && yearsRequired <= 2) level = "entry";
  else if (yearsRequired !== null) level = "mid";

  const remote: JdAnalysis["remote"] = /\bremote\b/.test(lower)
    ? "remote"
    : /\bhybrid\b/.test(lower)
      ? "hybrid"
      : /\bon[- ]?site\b|\bin[- ]?office\b/.test(lower)
        ? "onsite"
        : "unknown";

  const flags: string[] = [];
  if (/u\.?s\.?\s*citizen|us citizen|citizenship required/.test(lower))
    flags.push("Requires US citizenship");
  if (/security clearance|secret clearance|ts\/sci/.test(lower))
    flags.push("Requires a security clearance");
  if (/no sponsorship|not provide sponsorship|unable to sponsor|without sponsorship/.test(lower))
    flags.push("States no visa sponsorship");
  if (/green card|permanent resident/.test(lower)) flags.push("Mentions Green Card / permanent residency");
  if (yearsRequired !== null && yearsRequired >= 8)
    flags.push(`Asks for ${yearsRequired} years of experience (senior-level bar)`);

  const summary =
    `${level === "unknown" ? "Level not stated" : `${level[0].toUpperCase()}${level.slice(1)} level`}; ` +
    `${remote} work; ${skills.length} recognized skills` +
    (yearsRequired !== null ? `; up to ${yearsRequired} years of experience asked` : "") +
    (flags.length ? `; flags: ${flags.join("; ")}` : "; no eligibility flags found") +
    ".";

  return { skills, yearsRequired, senioritySignals, level, remote, flags, summary };
}

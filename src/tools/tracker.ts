import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

export const STATUSES = [
  "saved",
  "applied",
  "screening",
  "interview",
  "offer",
  "rejected",
  "withdrawn",
] as const;
export type ApplicationStatus = (typeof STATUSES)[number];

export interface Application {
  id: string;
  company: string;
  role: string;
  url?: string;
  status: ApplicationStatus;
  appliedOn?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

function load(file: string): Application[] {
  if (!existsSync(file)) return [];
  const raw = readFileSync(file, "utf8").trim();
  if (!raw) return [];
  const parsed = JSON.parse(raw) as Application[];
  if (!Array.isArray(parsed)) throw new Error(`Tracker file ${file} does not hold a JSON array.`);
  return parsed;
}

function save(file: string, apps: Application[]): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(apps, null, 2) + "\n", "utf8");
}

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "app";
}

export function addApplication(
  file: string,
  input: { company: string; role: string; url?: string; status?: ApplicationStatus; appliedOn?: string; notes?: string },
): Application {
  const apps = load(file);
  const now = new Date().toISOString();
  const base = `${slug(input.company)}-${slug(input.role)}`;
  let id = base;
  let n = 2;
  while (apps.some((a) => a.id === id)) id = `${base}-${n++}`;
  const app: Application = {
    id,
    company: input.company,
    role: input.role,
    url: input.url,
    status: input.status ?? "saved",
    appliedOn: input.appliedOn,
    notes: input.notes,
    createdAt: now,
    updatedAt: now,
  };
  apps.push(app);
  save(file, apps);
  return app;
}

export function listApplications(
  file: string,
  filter?: { status?: ApplicationStatus },
): { count: number; byStatus: Record<string, number>; applications: Application[] } {
  const all = load(file);
  const byStatus: Record<string, number> = {};
  for (const a of all) byStatus[a.status] = (byStatus[a.status] ?? 0) + 1;
  const applications = filter?.status ? all.filter((a) => a.status === filter.status) : all;
  return { count: applications.length, byStatus, applications };
}

export function updateApplication(
  file: string,
  input: { id: string; status?: ApplicationStatus; notes?: string; appliedOn?: string },
): Application {
  const apps = load(file);
  const app = apps.find((a) => a.id === input.id);
  if (!app) throw new Error(`No application with id "${input.id}". Use list_applications to see the ids.`);
  if (input.status) app.status = input.status;
  if (input.notes !== undefined) app.notes = input.notes;
  if (input.appliedOn !== undefined) app.appliedOn = input.appliedOn;
  app.updatedAt = new Date().toISOString();
  save(file, apps);
  return app;
}

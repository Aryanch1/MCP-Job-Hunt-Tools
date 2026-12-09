#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { analyzeJobDescription } from "./tools/analyze.js";
import { findSkillGaps } from "./tools/gaps.js";
import { addApplication, listApplications, updateApplication, STATUSES } from "./tools/tracker.js";

function asText(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] };
}

const server = new McpServer({ name: "mcp-job-hunt-tools", version: "1.0.0" });

server.registerTool(
  "analyze_job_description",
  {
    title: "Analyze Job Description",
    description:
      "Analyze a job posting: recognized skills, years of experience asked, seniority signals and level, work mode (remote/hybrid/onsite), and eligibility flags (citizenship, clearance, sponsorship wording).",
    inputSchema: { text: z.string().min(1).describe("The full job description text.") },
  },
  async ({ text }) => asText(analyzeJobDescription({ text })),
);

server.registerTool(
  "find_skill_gaps",
  {
    title: "Find Skill Gaps",
    description:
      "Compare a resume against a job description: matched skills, missing skills, extra resume skills, an overlap percentage, and honest tailoring advice.",
    inputSchema: {
      jobDescription: z.string().min(1).describe("The full job description text."),
      resume: z.string().min(1).describe("The resume text."),
    },
  },
  async ({ jobDescription, resume }) => asText(findSkillGaps({ jobDescription, resume })),
);

const statusSchema = z.enum(STATUSES);

server.registerTool(
  "add_application",
  {
    title: "Add Application",
    description: "Add a job application to the local tracker file (JSON). Returns the stored record with its id.",
    inputSchema: {
      file: z.string().min(1).describe("Path to the tracker JSON file, for example ./applications.json."),
      company: z.string().min(1),
      role: z.string().min(1),
      url: z.string().optional(),
      status: statusSchema.optional(),
      appliedOn: z.string().optional().describe("Date applied, YYYY-MM-DD."),
      notes: z.string().optional(),
    },
  },
  async ({ file, ...rest }) => asText(addApplication(file, rest)),
);

server.registerTool(
  "list_applications",
  {
    title: "List Applications",
    description: "List tracked applications, optionally filtered by status, with counts per status.",
    inputSchema: {
      file: z.string().min(1).describe("Path to the tracker JSON file."),
      status: statusSchema.optional(),
    },
  },
  async ({ file, status }) => asText(listApplications(file, status ? { status } : undefined)),
);

server.registerTool(
  "update_application",
  {
    title: "Update Application",
    description: "Update the status, notes, or applied date of a tracked application by its id.",
    inputSchema: {
      file: z.string().min(1).describe("Path to the tracker JSON file."),
      id: z.string().min(1).describe("The application id returned by add_application."),
      status: statusSchema.optional(),
      notes: z.string().optional(),
      appliedOn: z.string().optional(),
    },
  },
  async ({ file, ...rest }) => asText(updateApplication(file, rest)),
);

const transport = new StdioServerTransport();
await server.connect(transport);

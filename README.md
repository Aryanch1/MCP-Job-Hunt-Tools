# MCP Job Hunt Tools

A Model Context Protocol (MCP) server that helps with the practical side of a
job hunt: reading a job description properly, comparing it honestly against a
resume, and keeping track of applications. It runs locally over stdio, needs
no API key, and never sends your resume anywhere.

Built by Aryanmouli Cherupalli.

## Tools

| Tool | What it does |
| --- | --- |
| `analyze_job_description` | Recognized skills, years of experience asked, seniority signals and level, work mode (remote / hybrid / onsite), and eligibility flags (citizenship, security clearance, sponsorship wording). |
| `find_skill_gaps` | Compares a resume with a job description: matched skills, missing skills, extra resume skills, an overlap percentage, and tailoring advice that never invents experience. |
| `add_application` | Adds an application to a local JSON tracker file and returns its id. |
| `list_applications` | Lists tracked applications, optionally filtered by status, with counts per status. |
| `update_application` | Updates the status, notes, or applied date of a tracked application. |

Application statuses: `saved`, `applied`, `screening`, `interview`, `offer`,
`rejected`, `withdrawn`.

## Install and run

```bash
npm install
npm run build
npm start          # starts the MCP server on stdio
```

Use it from any MCP client, for example:

```json
{
  "mcpServers": {
    "job-hunt-tools": {
      "command": "node",
      "args": ["/path/to/mcp-job-hunt-tools/dist/index.js"]
    }
  }
}
```

## Demo

```bash
npm run demo
```

Real output on the sample posting in `src/lib/samples.ts`:

```text
=== analyze_job_description ===
level: mid; remote: remote; yearsRequired: 5
skills: Java, SQL, Spring Boot, REST APIs, PostgreSQL, Redis, AWS, Docker,
        Kubernetes, LLMs, RAG, Kafka
flags: States no visa sponsorship

=== find_skill_gaps ===
matchPercent: 75 (9 of 12 posting skills are on the resume)
missing: SQL, Kubernetes, Kafka
advice includes: add only the skills you can honestly defend with real
experience; name the rest as gaps, never invent experience.
```

## How it works

- `src/lib/skills.ts` holds a skill lexicon (languages, frameworks, cloud,
  data, and AI skills) with aliases. Matching is case-insensitive and
  word-boundary aware, so "Go" does not match inside other words and a skill
  at the end of a sentence still counts.
- The analyzer reads year ranges ("3 to 5 years" reads as up to 5), seniority
  words (senior, staff, principal, lead), work-mode wording, and eligibility
  phrases, and turns them into a plain summary line.
- The tracker is a plain JSON file you choose with the `file` argument, so
  your application history stays on your machine and is easy to back up.

## Tests

```bash
npm test
```

18 tests across the analyzer, the gap finder, and the tracker, all passing.
A live MCP protocol smoke test (initialize, then tools/list over stdio)
returns all five tools.

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli. See [LICENSE](LICENSE).

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Mission

Keystone is a CLI tool that drops a complete **Instruction Suite** into a target directory, disciplining the AI agents that will work inside it. It does **not** write application code. It encodes principal-engineer judgment as artifacts that prevent context collapse and spaghetti vibe-coding.

Two commands:
- `keystone init --stack <name>` — green-field: creates the Instruction Suite in a new or empty directory.
- `keystone assimilate [targetDir]` — retrofit: detects the stack automatically, backs up existing instruction files, merges Keystone's sections in, and audits the project for gaps.

Both produce the same suite: `ARCHITECTURE.md`, `CLAUDE.md`, `.cursorrules`, `AGENTS.md`, `prompts/`, `memory/`, and `CONTEXT.md`.

---

## The Dogfood Rule (Non-Negotiable)

Keystone is built using its own methodology. Order is fixed:

1. `ARCHITECTURE.md` defines the contract — data flow, tech stack, API boundaries, explicit "do not cross" lines.
2. The Instruction Suite for *this* repo is generated/maintained (`CLAUDE.md`, `.cursorrules`, `AGENTS.md`, `memory/`).
3. All work executes via `prompts/` — numbered sequential tasks (`01_*.md`, `02_*.md`, …). One session = one prompt.

**If code is about to be written that is not traceable to a numbered prompt and to `ARCHITECTURE.md`, stop and update the contract first.**

---

## Tech Stack

- **Runtime:** Node.js + TypeScript
- **CLI engine:** Commander.js
- **Templating:** Handlebars (`{{project_name}}`, `{{stack}}`, `{{year}}`, `{{author}}`)
- **Blueprint source:** `src/blueprints/` — one subdirectory per stack
- **Primary command:** `keystone init --stack <name>` (zero-config beyond the stack flag)
- **Distribution:** npm package (`npx keystone init …`)

---

## Commands

```bash
# Install dependencies
npm install

# Build TypeScript → dist/
npm run build

# Run CLI from source (ts-node)
npx ts-node src/index.ts init --stack typescript-web ./tmp-test
npx ts-node src/index.ts assimilate ./existing-project

# Run compiled CLI
node dist/index.js init --stack typescript-web ./tmp-test
node dist/index.js assimilate ./existing-project

# Run tests
npm test

# Run a single test file
npx jest src/__tests__/blueprintEngine.test.ts

# Type-check without emitting
npx tsc --noEmit
```

---

## Repository Layout

```
src/
  index.ts              # CLI entry point (Commander setup)
  commands/
    init.ts             # `keystone init` implementation
    assimilate.ts       # `keystone assimilate` orchestration
  assimilate/
    detectStack.ts      # Auto-detects stack from package.json / pyproject.toml / go.mod / etc.
    backup.ts           # Copies touched files to .keystone-backup/<ISO-timestamp>/
    merge.ts            # Appends/replaces <!-- keystone:begin|end --> blocks in existing files
    audit.ts            # Checks present/missing files and required sections per stack
  blueprints/           # Blueprint copy+render engine
    engine.ts           # Walks blueprint dir, pipes through Handlebars
    typescript-web/     # Gold-standard blueprint (first target)
    fastapi-py/         # (planned)
    cli-py/             # (planned)
prompts/                # Numbered sequential task files (01_*.md, 02_*.md, …)
memory/
  MEMORY.md             # Index — one line per memory file, < 200 lines
  build_progress.md     # Checkbox list of phases; verified against reality each session
  decisions.md          # Append-only ADR-lite; latest 3 read at session start
  archive/              # Older decisions; read only when revisiting foundations
ARCHITECTURE.md         # The contract — read before making structural changes
CONTEXT.md              # Volatile resume hint (< 20 lines); updated at session end
```

---

## Architecture Invariants

- **Blueprint engine is the only writer.** All file emission goes through `src/blueprints/engine.ts`. Nothing calls `fs.writeFile` directly outside this module — including `assimilate`.
- **Commander owns CLI parsing.** No `process.argv` access outside `src/index.ts`.
- **Handlebars is the only templating layer.** No string interpolation or `replace()` hacks in blueprints.
- **Blueprints are pure data.** Blueprint directories contain only template files — no executable logic.
- **Assimilate is always safe to re-run.** The merge step is idempotent: a second run replaces the existing `<!-- keystone:begin|end -->` block rather than appending a second one.
- **Backups are never skipped.** `backup.ts` runs before any file is written or merged, even if the file will only be appended to.

---

## Memory & Context Protocol

At the **start of every session**:
1. Read `CONTEXT.md` for the volatile resume hint.
2. Read the latest 3 entries in `memory/decisions.md`.
3. Check `memory/build_progress.md` checkboxes against reality (run the smoke test for the current prompt).

At **session end**, update `CONTEXT.md` with three sections only:
- **Current Task** (one sentence)
- **Key Decisions** (max 3 bullets)
- **Next Steps** (max 3 bullets)

Keep `CONTEXT.md` under 20 lines. Append new decisions to `memory/decisions.md`; never overwrite.

---

## Model Routing

- **Haiku** — file lookups, grep tasks, short summarisations.
- **Sonnet** — implementation within a prompt (default).
- **Opus** — architectural calls: changes to `ARCHITECTURE.md`, new blueprint design, cross-stack decisions.

---

## Strategic Guardrails

- **Zero-config.** Resist flag proliferation. One command, one result.
- **Judgment over config.** If a decision could be a flag *or* a baked-in opinion, bake it in.
- **Artifacts first.** Do not build CI guardrails, blocking hooks, or plugin systems until artifacts are validated by real use.
- **Surgical changes.** Each commit traces to one numbered prompt. No drive-by refactors.
- **Verifiable success.** Every prompt ends with a smoke test covering the happy path and at least one failure mode.

---

## Out of Scope for v0

- CI/CD guardrails or blocking pre-commit hooks
- Plugin system or remote blueprint registry
- Telemetry
- `keystone cleanup-memory` command (planned for post-v0)

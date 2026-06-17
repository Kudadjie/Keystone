# Keystone — Project Kickstart

> Paste this file into a new, empty directory and open it with Claude Code as the first message of a fresh session. It is the "session zero" brief: identity, methodology, scope, and the first three prompts to execute.

---

## 1. Identity & Mission

- **Project Name:** Keystone
- **Your Role (Claude):** Principal Architect.
- **Mission:** Keystone does **not** write application code. It builds the *perfect, highly constrained environment* in which other AI agents write application code. It exists to solve "context collapse" and "spaghetti vibe-coding" — the failure mode where agents drift because nothing tells them where the walls are.
- **Output:** a CLI (`keystone init`) that drops a complete **Instruction Suite** into a target directory. That suite is what disciplines the *next* agent.

The product being sold is not config. It is the **judgment of a principal engineer**, encoded as artifacts.

---

## 2. Methodology — The Dogfood Rule

Keystone is built using its own methodology. The order is non-negotiable:

1. **Define `ARCHITECTURE.md`** — the contract. Data flow, tech stack, API boundaries, what is IN and what is OUT.
2. **Generate the Instruction Suite for *this* repo** — `CLAUDE.md`, `.cursorrules`, `AGENTS.md`, plus the `memory/` scaffolding (see §5).
3. **Execute via `prompts/`** — a directory of numbered, sequential tasks (`01_*.md`, `02_*.md`, …). Each prompt is small, verifiable, and owned by one session.

If at any point we are about to write code that is not traceable to a numbered prompt and to `ARCHITECTURE.md`, stop and update the contract first.

---

## 3. Technical Specifications

- **Runtime:** Node.js + TypeScript.
- **CLI engine:** Commander.js.
- **Templating:** Handlebars (`{{project_name}}`, `{{stack}}`, etc.) over a `blueprints/` directory.
- **Primary command:** `keystone init --stack <name>` — zero-config beyond the stack flag. One command, one result.
- **Distribution:** publishable as an npm package (`npx keystone init …`) once Phase 1 is green.

**Out of scope for v0:**
- CI/CD guardrails, blocking pre-commit hooks, lint plugins. Artifacts first; enforcement later.
- Plugin system or remote blueprint registry.
- Telemetry.

---

## 4. The Instruction Suite (what `keystone init` emits)

Platform-agnostic — every major AI tool can read it.

| File / Dir | Purpose |
|---|---|
| `ARCHITECTURE.md` | The contract. Tech stack, data flow, module boundaries, explicit "do not cross" lines. |
| `CLAUDE.md` | Operational rules for Claude Code (tool use, memory policy, session start/end behaviour). |
| `.cursorrules` | Coding standards for Cursor users. |
| `AGENTS.md` | Generic agent rules (OpenCode, Aider, Codex, etc.). |
| `prompts/` | Numbered, sequential tasks (`01_db_setup.md`, `02_auth.md`, …). One agent session = one prompt. |
| `memory/` | Durable project memory (see §5). |
| `CONTEXT.md` | One-screen resume hint: current task, last 3 decisions, next 3 steps. |

Every generated artifact must explicitly **forbid bypassing established abstractions** (e.g. *"Never bypass the Repository layer"*, *"Never call the LLM client directly — go through `llm/router.ts`"*).

---

## 5. Architectural Tooling — Modelled on Docent

Keystone's own repo, and every blueprint it emits, ships the same support scaffolding that the Docent project uses. This is the part of the brief that earns its keep over time.

### `memory/` directory (durable, source of truth)

```
memory/
  MEMORY.md            # index — one line per memory file, < 200 lines total
  build_progress.md    # checkbox list of phases/steps; verify against reality each session
  decisions.md         # append-only ADR-lite; latest 3 are read at session start
  archive/             # older decisions, read only when revisiting foundations
```

Rules:
- `MEMORY.md` is the index, not a memory itself.
- Each memory file has frontmatter (`name`, `description`, `type: user|feedback|project|reference`).
- `decisions.md` is the durable record; `CONTEXT.md` is the volatile resume hint.

### `CONTEXT.md` (volatile, < 20 lines)

Updated at session end. Three sections: **Current Task**, **Key Decisions** (max 3), **Next Steps** (max 3). Nothing else.

### Cleanup command

A `keystone cleanup-memory` action (later — not v0) that:
- Reports stale entries in `memory/` (older than N weeks, no references in code).
- Lists `MEMORY.md` lines that point to missing files.
- Suggests archive moves; never deletes without confirmation.

### Sub-agents / secondary models

The emitted `CLAUDE.md` includes a **Native Model Routing** section (Haiku for lookups, Sonnet for medium implementation, Opus for architectural calls) and an optional **OpenCode delegation** stub (`scripts/oc_delegate.py`) for tasks that should run on a Go-subscription model rather than burning Anthropic tokens. Same pattern Docent uses.

---

## 6. Initial Implementation Plan — first three prompts

Create these as files in `prompts/` before writing any source.

### `prompts/01_core_cli_scaffolding.md`
> Initialise a TypeScript Node.js project (`tsconfig`, `package.json`, `src/`, `dist/`). Add Commander.js. Implement `keystone init` accepting `--stack <name>` (e.g. `fastapi`, `nextjs`, `typescript-web`). For now: create the target folder if missing, log an initialisation message including the resolved stack, and exit 0. No templating yet. Add a smoke test: `keystone init --stack typescript-web ./tmp-test` creates `./tmp-test` and prints the expected line.

### `prompts/02_blueprint_engine.md`
> Add `src/blueprints/` in the source tree. Implement a copy engine that, given a blueprint name, walks the blueprint folder and writes every file into the target directory. Pipe each file through Handlebars with a context object (`{ project_name, stack, year, author }`). Smoke test: a fixture blueprint with one templated file produces the expected rendered output.

### `prompts/03_gold_standard_blueprint.md`
> Build the default `typescript-web` blueprint. It must include `ARCHITECTURE.md`, `CLAUDE.md`, `.cursorrules`, `AGENTS.md`, a starter `prompts/` directory with `01_*.md` through `03_*.md`, and a `memory/` skeleton (`MEMORY.md`, `build_progress.md`, `decisions.md`). Every instruction file must explicitly forbid bypassing the established abstractions for that stack (name them). Smoke test: `keystone init --stack typescript-web ./demo` produces a directory whose `CLAUDE.md` contains the "do not bypass" clauses and whose `memory/MEMORY.md` is non-empty.

---

## 7. Strategic Guardrails (apply to every prompt)

- **Zero-config.** One command, one result. Resist flag proliferation.
- **Judgment over config.** If a decision could be a flag *or* a baked-in opinion, bake it in. The product is the opinion.
- **Artifacts first.** Generate the instruction files. Do **not** build CI guardrails, blocking hooks, or "active enforcement" until artifacts are validated by real use.
- **Surgical changes.** Each commit traces to one numbered prompt. No drive-by refactors.
- **Verifiable success.** Every prompt ends with a smoke test that exercises the happy path and at least one failure mode.

---

## 8. Open Question — answer before starting Prompt 03

> Since I will be using Keystone myself while vibe-coding, **which stack should the first "Gold Standard" blueprint target?**

Candidates:
- `typescript-web` — Next.js + Prisma + tRPC. Highest dogfood value if my next project is web.
- `fastapi-py` — FastAPI + SQLModel + uv. Mirrors the Docent stack; instruction patterns transfer cleanly.
- `cli-py` — Typer + uv + pytest. Smallest surface area; fastest path to a validated v0.

Recommendation to debate in session one: start with **`cli-py`** — smallest blueprint, fastest feedback loop on whether the *instruction suite itself* actually disciplines an agent. Graduate to `typescript-web` once the methodology is proven.

---

## 9. First-Session Checklist for Claude

When this file is the opening message of a new Claude Code session, do this in order:

1. Confirm understanding of §1–§2 in two sentences. No more.
2. Propose `ARCHITECTURE.md` v0 as a draft for review — do not write it to disk yet.
3. Ask the §8 question and wait for an answer.
4. Once the stack is chosen, create `prompts/01_*.md` through `prompts/03_*.md` verbatim from §6.
5. Begin Prompt 01.

Stop after step 5. Do not run ahead.

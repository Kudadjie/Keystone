# Prompt 03 — Gold Standard Blueprint (typescript-web)

## Objective
Build the `typescript-web` blueprint — the reference Instruction Suite that proves the methodology works end-to-end.

## Tasks

1. Create `src/blueprints/typescript-web/` with the following files (all Handlebars-templated where appropriate):

   - `ARCHITECTURE.md` — defines the contract for a Next.js + Prisma + tRPC project. Must include: tech stack, data-flow diagram (ASCII), module boundaries, and an explicit "do not cross" section (e.g. *"Never call Prisma directly from a React component — go through the tRPC router"*).
   - `CLAUDE.md` — operational rules for Claude Code. Must include: session start/end protocol, model routing (Haiku/Sonnet/Opus), and at least three "do not bypass" clauses naming the specific abstractions in this stack.
   - `.cursorrules` — coding standards for Cursor. Must repeat the "do not bypass" clauses and add formatting/naming rules.
   - `AGENTS.md` — generic agent rules (works for Aider, Codex, OpenCode). Must include the abstraction boundaries and the numbered-prompt execution model.
   - `prompts/01_project_bootstrap.md` — starter prompt for the consumer project.
   - `prompts/02_database_schema.md` — starter prompt for the consumer project.
   - `prompts/03_auth.md` — starter prompt for the consumer project.
   - `memory/MEMORY.md` — non-empty index (at least two placeholder memory file entries).
   - `memory/build_progress.md` — checkbox list covering the three starter prompts.
   - `memory/decisions.md` — one seed ADR entry explaining why this stack was chosen.
   - `CONTEXT.md` — template with the three required sections (Current Task, Key Decisions, Next Steps), all blank.

2. Every instruction file must use `{{project_name}}` and `{{stack}}` where it references the project by name.

## Smoke Test

```bash
npx ts-node src/index.ts init --stack typescript-web ./demo
# Assert:
grep -q "do not bypass\|Never bypass\|Never call" ./demo/CLAUDE.md
grep -q "{{" ./demo/CLAUDE.md       # should be empty — variables rendered
test -s ./demo/memory/MEMORY.md     # non-empty
test -f ./demo/CONTEXT.md
```

## Done When
- All smoke-test assertions pass.
- `npx tsc --noEmit` exits 0.
- Every instruction file contains at least one "do not bypass" clause naming a concrete abstraction.

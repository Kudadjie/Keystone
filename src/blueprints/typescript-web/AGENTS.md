# {{project_name}} — Agent Rules

Applies to: Aider, Codex, OpenCode, and any other AI coding agent working in this repository.

## Execution Model

All work executes via numbered prompt files in `prompts/`. The rule is simple:

1. Identify the active prompt (`prompts/01_*.md`, `prompts/02_*.md`, …).
2. Read it fully before touching any file.
3. Implement only what the prompt specifies — no scope creep, no drive-by refactors.
4. Run the smoke test at the end of the prompt to verify success.
5. Append a decision entry to `memory/decisions.md` for any non-obvious choice made.
6. Update `memory/build_progress.md` checkboxes.
7. Update `CONTEXT.md` before ending the session.

**If no prompt covers the work you are about to do — stop. Add a prompt file first.**

## Abstraction Boundaries

The following boundaries are non-negotiable. Crossing them is a defect, not a shortcut:

- **Never call Prisma from `src/app/` or `src/components/`** — the tRPC router is the only database gateway.
- **Never skip the NextAuth session check in a protected tRPC procedure** — `ctx.session` must be verified before any mutation or privileged query.
- **Never import server-only modules into Client Component trees** — files marked `import 'server-only'` must stay server-side.
- **Never write files using string interpolation or `replace()` hacks** — all code generation goes through the Handlebars template engine.

## Commit Discipline

- One commit per prompt. Commit message format: `prompt-NN: <short description>`.
- `npx tsc --noEmit` must exit 0 before committing.
- `npm test` must pass before committing.
- Do not amend published commits.

## Memory Protocol

- Read `memory/decisions.md` (latest 3 entries) before starting any session.
- Append — never overwrite — new decisions to `memory/decisions.md`.
- Keep `CONTEXT.md` under 20 lines.

## Stack: {{stack}} | Project: {{project_name}}

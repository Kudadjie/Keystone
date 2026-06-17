# {{project_name}} — Claude Code Rules

## Session Start Protocol

At the start of every session:
1. Read `CONTEXT.md` for the volatile resume hint.
2. Read the latest 3 entries in `memory/decisions.md`.
3. Check `memory/build_progress.md` — run the smoke test for the current prompt to verify reality matches checkboxes.
4. Confirm the active prompt file in `prompts/` before writing any code.

## Session End Protocol

Before ending every session, update `CONTEXT.md` with exactly three sections:
- **Current Task** — one sentence on what was being worked on.
- **Key Decisions** — bullet list, max 3 items.
- **Next Steps** — bullet list, max 3 items.

Keep `CONTEXT.md` under 20 lines. Append new decisions to `memory/decisions.md`; never overwrite.

## Model Routing

| Task type                                           | Model  |
|-----------------------------------------------------|--------|
| File lookups, grep tasks, short summaries           | Haiku  |
| Feature implementation within a single prompt       | Sonnet |
| Changes to ARCHITECTURE.md, new module design,      |        |
| cross-cutting refactors, stack-level decisions      | Opus   |

Default to **Sonnet**. Escalate to **Opus** when the change touches the boundaries defined in `ARCHITECTURE.md`.

## Do Not Bypass

- **Do not bypass the tRPC router** — never import `src/server/db.ts` or call Prisma from inside `src/app/` or `src/components/`. If a component needs data, add a tRPC procedure.
- **Do not bypass NextAuth session checks** — never skip the `ctx.session` guard in protected tRPC procedures. An unchecked procedure is a security hole, not a shortcut.
- **Do not bypass Handlebars for template rendering** — never use string concatenation or `replace()` to inject values into generated files. All variable substitution goes through the template engine.
- **Do not bypass the numbered-prompt execution model** — do not write code that is not traceable to an active prompt file in `prompts/`. If the work is not in a prompt, update `prompts/` first.

## Constraints

- Surgical changes only — each commit traces to one numbered prompt. No drive-by refactors.
- Zero `as any` without an explanatory comment.
- No direct `fs.writeFile` calls outside `src/blueprints/engine.ts`.
- Every PR must pass `npx tsc --noEmit` and `npm test`.

## Project: {{project_name}} | Stack: {{stack}} | Year: {{year}}

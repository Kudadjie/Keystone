---
description: Project-aware code review against this project's invariants and general code quality.
argument-hint: '[file-or-diff]'
---

Review the staged git diff or a specific file against this project's invariants and general code quality standards.

**Operating principle: invariant-first.** Check project-specific invariants before general quality. Flag real violations, not style preferences.

## Invocation

- `/code-reviewer` — review currently staged git diff (`git diff --cached`)
- `/code-reviewer <file>` — review a specific file or set of files

## Review checklist

Apply these checks in order. The invariants below come from `CLAUDE.md` and `ARCHITECTURE.md` — read those first if anything is ambiguous.

### 1. Project invariants

**Do not bypass the data layer:** Components and pages must not import the database client or call the ORM directly. Data access goes through the defined API boundary (e.g. a tRPC procedure / route handler). Flag any direct DB import from `src/app/` or `src/components/`.

**Do not bypass auth/session checks:** Protected procedures and route handlers must keep their session guard. Flag any protected endpoint that reads user-scoped data without checking the session context.

**Do not bypass the templating layer:** Generated/templated output must go through the project's template engine — never string concatenation or `replace()` hacks for value injection.

**Numbered-prompt traceability:** New code should trace to an active prompt file in `prompts/` and to a contract in `ARCHITECTURE.md`. Flag substantial code with no traceable prompt.

**Type hygiene:** Flag any `as any` without an explanatory comment. Flag new code that won't pass `npx tsc --noEmit`.

### 2. General code quality

**Logic correctness:** Obvious bugs, off-by-one errors, missed edge cases?

**Error handling:** Are failure modes handled at system boundaries (user input, external APIs)? Don't flag missing error handling for internal invariants.

**Test coverage:** Are new public functions covered by tests? Flag untested happy paths or obvious failure modes.

## Output format

```
## Code Review

### Project invariants
- PASS / FAIL: <finding>

### General quality
- <finding>

### Verdict
PASS | NEEDS CHANGES
```

If there are no issues, say PASS clearly. Don't invent nitpicks.

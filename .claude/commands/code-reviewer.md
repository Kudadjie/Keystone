---
description: Review changes against Keystone's architecture invariants and general code quality.
argument-hint: '[file-or-diff]'
---

Review the staged git diff or a specific file against Keystone's invariants and general code quality standards.

**Operating principle: invariant-first.** Check Keystone-specific invariants before general quality. Flag real violations, not style preferences.

## Invocation

- `/code-reviewer` — review currently staged git diff (`git diff --cached`)
- `/code-reviewer <file>` — review a specific file or set of files

## Review checklist

Apply these checks in order. The invariants come from `CLAUDE.md` and `ARCHITECTURE.md` — read those if anything is ambiguous.

### 1. Keystone architecture invariants

**Engine is the only writer.** All file emission goes through `src/blueprints/engine.ts`. Flag any `fs.writeFile` / `fs.writeFileSync` / `fs.cpSync` / `fs.mkdirSync`-then-write outside that module — including in `assimilate`. (Build tooling that packages blueprints is exempt, but flag it for a human to confirm.)

**Commander owns CLI parsing.** No `process.argv` access outside `src/index.ts`.

**Handlebars is the only templating layer.** No string concatenation or `replace()` hacks to inject values into generated files. All variable substitution goes through `Handlebars.compile`.

**Blueprints are pure data.** Blueprint directories under `src/blueprints/<stack>/` must contain only template files — no executable logic.

**Assimilate stays safe and idempotent.** The merge step must replace an existing `<!-- keystone:begin|end -->` block, never append a second. Backups in `backup.ts` must run before any write, never skipped.

**Numbered-prompt traceability.** Substantial new code should trace to an active prompt in `prompts/` and a contract in `ARCHITECTURE.md`. Flag drive-by work with no traceable prompt.

### 2. General code quality

**Logic correctness:** Obvious bugs, off-by-one errors, missed edge cases (especially around path joins and dotfile handling)?

**Error handling:** Are failure modes handled at boundaries (missing blueprint, malformed package.json, unwritable target dir)?

**Type hygiene:** Flag any `as any` without an explanatory comment, and code that won't pass `npx tsc --noEmit`.

**Test coverage:** Are new functions covered? Flag untested happy paths or obvious failure modes — every prompt is supposed to end with a smoke test plus one failure mode.

## Output format

```
## Code Review

### Keystone invariants
- PASS / FAIL: <finding>

### General quality
- <finding>

### Verdict
PASS | NEEDS CHANGES
```

If there are no issues, say PASS clearly. Don't invent nitpicks.

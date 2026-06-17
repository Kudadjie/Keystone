---
description: Walk the memory/ directory, verify each entry against current code/git state, and propose prunes / merges / archives.
argument-hint: '[--dry-run]'
disable-model-invocation: true
---

Walk `memory/` and reconcile it with reality. Memory drifts: claims rot, duplicates accumulate, append-only files grow past usefulness. This command is the periodic clean-up.

**Operating principle: verify-then-flag.** Never propose a prune based only on reading the memory entry. Verify the claim against current code, git history, or the file system first. A memory that says "X.ts exists" or "function Y was renamed" is a claim about the world that can be checked.

**Operating principle: judgment-driven, not deterministic.** Surface candidates with evidence; the user decides. Never delete, merge, or rewrite a memory file without confirmation.

## Phase 1 — Inventory

1. Read `memory/MEMORY.md` (the index).
2. List every file under `memory/` (not `memory/archive/`). For each, note: name, type (from frontmatter), description, mtime, size.
3. Check that every file is indexed in `MEMORY.md` and every `MEMORY.md` entry points to a file that exists. Report orphans both ways.

## Phase 2 — Drift detection (verify each load-bearing claim)

For each non-archive memory file, identify load-bearing claims — things like:

- "File `X` exists at path P" → check it.
- "Function/symbol `Y` lives in `M`" → grep for it.
- "Step N is in progress / next" → cross-check `build_progress.md` and the latest commits with `git log`.
- "Decision D is still load-bearing" → verify the code still reflects it.
- "Config key / env var `K` exists" → grep the relevant config file or `.env.example`.
- Dated references ("as of YYYY-MM-DD") older than ~30 days deserve a re-check even if not obviously stale.

For each claim that doesn't survive verification, record: file, the exact line, what you checked, what you found, recommended action (update / delete / archive).

Do **not** verify every line in every file — focus on:
- `build_progress.md` (status drifts fastest)
- `CONTEXT.md` (resume hint, almost always stale by definition)
- The most recent 3–5 entries in `decisions.md`
- Any `step_*` or `*_findings` files (often single-use, ripe for archive once the work shipped)

## Phase 3 — Duplicate / overlap detection

Across feedback files, gotchas, and `decisions.md`, look for the same rule stated twice. Common shapes:

- A feedback rule restated as a gotcha.
- A decision whose rationale is duplicated in a feedback file.
- Two feedback files covering the same domain that should merge.

Report: the duplicate pairs, which file should be the canonical home, and the suggested merge.

## Phase 4 — Append-only file hygiene

Some files grow unbounded:

- `decisions.md` — if > ~20KB or has entries older than ~3 months that aren't load-bearing for current work, propose archiving the oldest section to `memory/archive/decisions-YYYY-MM-<topic>.md` (matching the existing pattern under `archive/`).
- Per-step `*_findings.md` / `*_review_*.md` files — if the step shipped and the findings are folded into `decisions.md` or the code, propose archive or delete.

## Phase 5 — Index hygiene

After Phases 1–4, check `MEMORY.md`:

- Every entry concise (one line per memory file).
- No content lives in `MEMORY.md` itself — only pointers.
- Grouped semantically (not chronologically).

Propose any rewrites needed.

## Phase 6 — Report and confirm

Produce a single summary in this shape:

```
## memory-cleanup report

### Drift (N)
- file: <path> — <claim> — verified: <what you found> — proposed: <action>

### Duplicates (N)
- <file A> + <file B> — <overlap> — proposed: <merge plan>

### Archive candidates (N)
- <file or section> — <why> — proposed: <archive path>

### Index issues (N)
- <issue> — proposed: <fix>

### No-op
<files checked and clean>
```

Then **stop and ask** for confirmation, item by item or as a batch — user's call. Do not edit any memory file before confirmation.

## Flags

- `--dry-run` — perform Phases 1–5 and produce the report, but make no edits even after confirmation. Useful for periodic audits.

## What NOT to do

- Don't propose deletes without verification evidence.
- Don't rewrite an entry's prose for "clarity" — only for accuracy.
- Don't touch `memory/archive/` — that's cold storage, by definition out of scope.
- Don't compress or summarise `decisions.md` entries; archive whole entries instead so the durable record stays intact.

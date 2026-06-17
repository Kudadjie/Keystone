# Prompt 04 — `keystone assimilate` Command

## Objective
Add `keystone assimilate [targetDir]` — a subcommand that retrofits the Keystone Instruction Suite into an already-started project. Unlike `init`, it does not assume a blank slate: it detects the stack automatically, backs up any files it will touch, merges its content into existing instruction files, and audits what's already there for gaps.

## Behaviour Contract

### 1. Stack Detection (`src/assimilate/detectStack.ts`)
Export `detectStack(targetDir: string): string` that returns a canonical stack name by inspecting the project in priority order:

| Signal | Stack returned |
|---|---|
| `package.json` with `"next"` in dependencies | `typescript-web` |
| `package.json` without `"next"` | `typescript-node` |
| `pyproject.toml` or `setup.py` with `fastapi` | `fastapi-py` |
| `pyproject.toml` or `setup.py` without `fastapi` | `cli-py` |
| `go.mod` | `go-service` |
| `Cargo.toml` | `rust-service` |
| None of the above | throw `UnknownStackError` with a message listing what was checked |

Detection must be synchronous and pure (no network, no spawning processes).

### 2. Backup (`src/assimilate/backup.ts`)
Export `backupFiles(targetDir: string, files: string[]): string` that:
- Creates `.keystone-backup/<ISO-timestamp>/` inside `targetDir`.
- Copies each existing file from `files` into that directory, preserving relative paths.
- Returns the backup directory path.
- Only backs up files that already exist — skips missing ones silently.
- Prints: `Keystone: backed up N file(s) → <backupPath>`.

### 3. Merge (`src/assimilate/merge.ts`)
Export `mergeFile(existingPath: string, keystoneSections: string): void` that:
- If the file does not exist: write `keystoneSections` directly (no merge needed).
- If the file exists: append a clearly marked block to the end:
  ```
  
  ---
  <!-- keystone:begin -->
  <keystoneSections content>
  <!-- keystone:end -->
  ```
- If the file already contains a `<!-- keystone:begin -->` block: replace only that block (idempotent re-run).

### 4. Audit (`src/assimilate/audit.ts`)
Export `auditProject(targetDir: string, stack: string): AuditReport` where:
```ts
interface AuditReport {
  present: string[];   // instruction files found
  missing: string[];   // files Keystone expects but are absent
  gaps: Gap[];         // files present but missing required sections
}
interface Gap {
  file: string;
  missingSections: string[];  // e.g. ["do-not-bypass clauses", "model routing"]
}
```
The required file list and required sections per file are defined in a static map keyed by stack name. At minimum, check for:
- `ARCHITECTURE.md` — must contain "do not" or "never" (abstraction boundary clause)
- `CLAUDE.md` — must contain "session start", "session end", and a model routing section
- `AGENTS.md` — present or absent
- `memory/MEMORY.md` — present or absent
- `CONTEXT.md` — present or absent

### 5. Orchestration (`src/commands/assimilate.ts`)
Wire the above in order:
1. Detect stack — print `Keystone: detected stack → <stack>`. Abort with a friendly message on `UnknownStackError`.
2. Determine which instruction files will be written/merged.
3. Backup all of them.
4. Run audit — print a structured report (present ✓, missing ✗, gaps ⚠).
5. For each missing file: render from the blueprint (call `renderBlueprint`).
6. For each gap: merge the missing sections using `mergeFile`.
7. Print a summary: files added, files merged, backup location.

Register this as `program.command('assimilate [targetDir]')` in `src/index.ts`.

## File Layout

```
src/
  commands/
    assimilate.ts       # orchestration
  assimilate/
    detectStack.ts
    backup.ts
    merge.ts
    audit.ts
```

## Tests (`src/__tests__/assimilate/`)

- `detectStack.test.ts` — fixture directories for each signal; assert correct stack name; assert `UnknownStackError` for empty dir.
- `backup.test.ts` — backup a set of temp files; assert they appear under `.keystone-backup/`; assert original files untouched.
- `merge.test.ts` — three cases: new file, existing file (append), existing file with prior keystone block (replace).
- `audit.test.ts` — fixture project with partial instruction suite; assert correct `present`, `missing`, and `gaps`.

## Smoke Test

```bash
# Against a real Next.js project dir (or mock one):
mkdir ./existing-project
echo '{"dependencies":{"next":"^14.0.0"}}' > ./existing-project/package.json
echo "# My existing CLAUDE.md" > ./existing-project/CLAUDE.md

npx ts-node src/index.ts assimilate ./existing-project
# Expected:
# - Detects typescript-web
# - Backs up CLAUDE.md to .keystone-backup/<timestamp>/CLAUDE.md
# - Prints audit: CLAUDE.md present but missing sections, ARCHITECTURE.md missing, etc.
# - Merges keystone sections into CLAUDE.md (original content preserved above the block)
# - Adds ARCHITECTURE.md, AGENTS.md, memory/, CONTEXT.md

cat ./existing-project/CLAUDE.md
# Expected: "My existing CLAUDE.md" followed by <!-- keystone:begin --> block

# Idempotency — run again:
npx ts-node src/index.ts assimilate ./existing-project
# Expected: only ONE keystone block in CLAUDE.md (replaced, not appended again)
```

## Done When
- All four test suites pass.
- `npx tsc --noEmit` exits 0.
- Smoke test assertions hold.
- Re-running assimilate on the same directory is idempotent.
- `.keystone-backup/` is added to the generated `.gitignore` in every blueprint.

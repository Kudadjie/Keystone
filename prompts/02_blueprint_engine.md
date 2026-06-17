# Prompt 02 — Blueprint Engine

## Objective
Implement the file copy-and-render engine that powers `keystone init`. All file emission must flow through this module — nothing else calls `fs.writeFile` directly.

## Tasks

1. Install `handlebars` and `@types/handlebars` (or `handlebars` ships its own types).

2. Create `src/blueprints/engine.ts`:
   - Export a single function: `renderBlueprint(blueprintName: string, targetDir: string, context: BlueprintContext): Promise<void>`.
   - `BlueprintContext` shape: `{ project_name: string; stack: string; year: number; author: string }`.
   - Resolve the blueprint source path as `path.join(__dirname, '../blueprints', blueprintName)`.
   - Walk the source tree recursively (use `fs.readdirSync` + recursion, no extra deps).
   - For each file: read as UTF-8, compile through Handlebars with `context`, write to the mirrored path under `targetDir` (creating subdirectories as needed).
   - Skip files whose names start with `_` (reserved for engine internals).

3. Update `src/commands/init.ts` to call `renderBlueprint` after the directory is created. Pass a `BlueprintContext` derived from CLI input (use `process.env.USER` or `os.userInfo().username` for `author`, `new Date().getFullYear()` for `year`, the resolved directory basename for `project_name`).

4. Create `src/blueprints/fixture/` — a minimal fixture blueprint for testing:
   - `index.md`: content `# {{project_name}} ({{stack}}, {{year}})` — one Handlebars variable per line.
   - `nested/note.txt`: content `Author: {{author}}`.

5. Write a Jest test at `src/__tests__/blueprintEngine.test.ts`:
   - Render the `fixture` blueprint into a temp directory (`os.tmpdir()`).
   - Assert that `index.md` contains the resolved project name, stack, and year.
   - Assert that `nested/note.txt` contains the resolved author.
   - Clean up the temp directory after the test.

## Smoke Test

```bash
npx ts-node src/index.ts init --stack fixture ./tmp-test
# Expected: ./tmp-test/index.md contains rendered content, ./tmp-test/nested/note.txt exists

npm test
# Expected: blueprintEngine test suite passes
```

## Done When
- Smoke tests pass.
- `npx tsc --noEmit` exits 0.
- No `fs.writeFile` calls exist outside `src/blueprints/engine.ts`.

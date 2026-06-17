# Prompt 01 — Core CLI Scaffolding

## Objective
Bootstrap the TypeScript Node.js project and wire up the primary `keystone init` command with zero logic beyond folder creation and a confirmation message.

## Tasks

1. Initialise the project:
   - `package.json` with `name: "keystone"`, `bin: { "keystone": "dist/index.js" }`, and scripts: `build`, `dev`, `test`.
   - `tsconfig.json` targeting Node 18+, `outDir: dist`, strict mode on.
   - Install runtime deps: `commander`, `chalk`.
   - Install dev deps: `typescript`, `ts-node`, `@types/node`, `jest`, `ts-jest`, `@types/jest`.

2. Create `src/index.ts` as the sole CLI entry point. Register the `init` subcommand via Commander. Accept `--stack <name>` (required). Do nothing else — delegate to `src/commands/init.ts`.

3. Create `src/commands/init.ts`:
   - Accept `targetDir` (positional, defaults to `.`) and `stack` option.
   - Resolve the absolute path of `targetDir`.
   - Create the directory if it does not exist (`fs.mkdirSync` with `recursive: true`).
   - Print: `Keystone: initialising <stack> suite in <resolvedPath>` using chalk.
   - Exit 0.

4. Add `.gitignore` (node_modules, dist, tmp-test).

## Smoke Test

```bash
npx ts-node src/index.ts init --stack typescript-web ./tmp-test
# Expected: directory ./tmp-test created, message printed, exit 0

npx ts-node src/index.ts init --stack typescript-web ./tmp-test
# Expected: runs cleanly even if directory already exists

npx ts-node src/index.ts init
# Expected: Commander error — missing required option --stack
```

## Done When
- All three smoke tests pass.
- `npx tsc --noEmit` exits 0.
- No logic outside the listed files.

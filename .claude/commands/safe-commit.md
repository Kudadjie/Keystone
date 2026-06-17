---
description: Run tests, scan for secrets, check staged files, draft commit message, and commit safely.
argument-hint: '[message]'
---

Run the test suite, scan staged changes for secrets and dev-only files, draft a conventional commit message, and commit after confirmation.

## Step 1 — Verify the build and run tests

Run `npx tsc --noEmit` then `npm test`. If type-checking or any test fails, report the failures and **stop**. Do not proceed to commit.

## Step 2 — Secrets check on staged/changed files

Run `git diff --cached --name-only` and `git status --porcelain` to get the list of staged/changed files.

Scan the diff content (`git diff --cached`) for:

1. **Sensitive file patterns**: `.env`, `*.env`, `*.key`, `*.pem`, `*.secret`
2. **API key patterns**: `sk-ant-`, `AKIA`, or `ghp_`

If any match is found, **stop** and warn the user:

```
⚠️ Potential secret detected in staged changes:
- <file>: <pattern matched>

Remove the sensitive content or add the file to .gitignore before committing.
```

## Step 3 — Check for accidentally staged dev-only files

Warn if any of these are staged (build artifacts and local-only files):

- `node_modules/` (any file under this directory)
- `dist/`, `.next/`, `out/`
- `.keystone-backup/` (any file under this directory)
- `*.log`
- `.env`, `.env.local`

If found, warn:

```
⚠️ Dev-only / build files staged (these belong in .gitignore):
- <list of files>

These are artifacts. Continue anyway? [y/N]
```

## Step 4 — Draft a commit message

Follow conventional commits style: `type(scope): short description`

**Types**: `feat`, `fix`, `chore`, `docs`, `test`, `refactor`

If the user passed a `[message]` hint, incorporate it into the description. Otherwise, infer the type and scope from the staged files:

- `src/` → `feat` or `fix`
- test files → `test`
- `docs/` or `.md` files → `docs`
- config files → `chore`

Draft message format:
```
<type>(<scope>): <short description>
```

## Step 5 — Show summary and confirm

Display:

```
## Staged changes
<output of git diff --cached --stat>

## Draft commit message
<drafted message>

Commit with this message? [Y/n] or edit with [e]
```

If the user confirms, run:
```
git commit -m "<drafted message>"
```

If the user wants to edit, let them provide a new message.

## Flags

- `[message]` — Optional hint for the commit message description. Example: `/safe-commit add session timeout guard`

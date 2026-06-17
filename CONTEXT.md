# Context

**Current Task:** Connected repo to GitHub (Kudadjie/keystone) and ported Docent's generic methodology commands into the typescript-web blueprint.

**Key Decisions:**
- Build now copies src/blueprints → dist/blueprints (cpSync); the compiled/published CLI was previously broken because tsc never emitted template files
- Docent commands brought in (blueprints only, generic set): audit-memory, memory-cleanup, safe-commit, code-reviewer, test-engineer, ui-spec-writer — retargeted to tRPC/NextAuth/Handlebars invariants
- ClaudeMap-coupled Docent commands intentionally excluded (depend on claudemap-runtime)

**Next Steps:**
- npm publish (dist packaging now verified working via dist smoke test)
- fastapi-py / cli-py blueprints (detectStack already routes to them; dirs don't exist yet)
- Consider dogfooding the new commands into Keystone's own .claude/

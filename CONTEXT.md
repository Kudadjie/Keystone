# Context

**Current Task:** All four prompts complete — Keystone v0 is fully implemented.

**Key Decisions:**
- chalk downgraded v5→v4 (v5 is ESM-only, incompatible with Jest's CommonJS transform)
- renderBlueprint gained skipExisting option so assimilate never clobbers existing files
- merge.ts idempotency: second run finds and replaces the existing keystone block, not appends

**Next Steps:**
- Add .keystone-backup/ to typescript-web blueprint's .gitignore (Prompt 04 requirement gap)
- Consider npm publish / npx smoke test against a real Next.js project
- Consider fastapi-py and cli-py blueprints (post-v0)

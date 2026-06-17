# Prompt 02 — Database Schema

## Objective

Expand the Prisma schema for {{project_name}} with the core domain models, run migrations, and generate typed helpers.

## Tasks

1. Define models in `prisma/schema.prisma`:
   - `User` — id, email (unique), name, createdAt, updatedAt, relation to `Post`.
   - `Post` — id, title, body, published (default false), authorId (FK → User), createdAt, updatedAt.
   - `Session` / `Account` — required by NextAuth PrismaAdapter (use the official template).

2. Run migration:
   ```bash
   npx prisma migrate dev --name add-post-model
   ```

3. Add tRPC procedures in `src/server/routers/post.ts`:
   - `post.list` — public, returns all published posts (id, title, createdAt, author name).
   - `post.byId` — public, takes `id: z.string()`, returns full post or throws `NOT_FOUND`.
   - `post.create` — protected, takes `title: z.string()`, `body: z.string()`, creates post for `ctx.session.user.id`.

4. Register `postRouter` in `src/server/routers/index.ts`.

5. Write a Jest integration test (`src/__tests__/post.router.test.ts`) using a test database (set `TEST_DATABASE_URL` in `.env.test`). Assert that `post.list` returns an empty array on a clean database and that `post.create` + `post.list` round-trips correctly.

## Smoke Test

```bash
npx prisma studio
# Expected: User and Post tables visible with correct columns

npm test
# Expected: post router integration tests pass

npx tsc --noEmit
# Expected: exit 0
```

## Done When

- Migration applied cleanly.
- All three `post.*` procedures exist and are registered.
- Integration tests pass.
- `npx tsc --noEmit` exits 0.

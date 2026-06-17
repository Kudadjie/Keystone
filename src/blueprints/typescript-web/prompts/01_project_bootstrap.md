# Prompt 01 — Project Bootstrap

## Objective

Initialise the {{project_name}} repository with the full {{stack}} stack: Next.js 14 (App Router), tRPC v11, Prisma 5, NextAuth.js v5, Tailwind CSS, and PostgreSQL.

## Tasks

1. Scaffold the Next.js project:
   - `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"`
   - Remove the default demo content from `src/app/page.tsx`.

2. Install additional dependencies:
   - `@trpc/server @trpc/client @trpc/next @tanstack/react-query`
   - `@prisma/client prisma`
   - `next-auth@beta @auth/prisma-adapter`

3. Configure Prisma:
   - Run `npx prisma init --datasource-provider postgresql`.
   - Set `DATABASE_URL` in `.env` (use a local dev database).
   - Add a minimal `User` model to `prisma/schema.prisma`.
   - Run `npx prisma migrate dev --name init`.

4. Wire up tRPC:
   - Create `src/server/db.ts` — single `PrismaClient` instance, exported as `db`.
   - Create `src/server/trpc.ts` — initialise tRPC, export `router`, `publicProcedure`, `protectedProcedure`.
   - Create `src/server/routers/index.ts` — empty `appRouter` with a `healthcheck` procedure returning `{ ok: true }`.
   - Create `src/app/api/trpc/[trpc]/route.ts` — Next.js route handler wiring `appRouter`.

5. Configure NextAuth:
   - Create `src/app/api/auth/[...nextauth]/route.ts`.
   - Add `NEXTAUTH_SECRET` and `NEXTAUTH_URL` to `.env`.

6. Add `src/lib/trpc/client.ts` — typed tRPC React Query client.

## Smoke Test

```bash
npm run dev
# Expected: dev server starts, http://localhost:3000 returns 200

curl http://localhost:3000/api/trpc/healthcheck
# Expected: {"result":{"data":{"ok":true}}}

npx tsc --noEmit
# Expected: exit 0
```

## Done When

- Dev server starts without errors.
- `healthcheck` tRPC procedure responds correctly.
- `npx tsc --noEmit` exits 0.
- Prisma `User` model is migrated.

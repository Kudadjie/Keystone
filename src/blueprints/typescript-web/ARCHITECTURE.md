# {{project_name}} — Architecture

## Stack

| Layer      | Technology              |
|------------|-------------------------|
| Frontend   | Next.js 14 (App Router) |
| API        | tRPC v11                |
| ORM        | Prisma 5                |
| Database   | PostgreSQL              |
| Auth       | NextAuth.js v5          |
| Styling    | Tailwind CSS            |

## Data Flow

```
Browser
  │
  ▼
Next.js App Router (RSC + Client Components)
  │
  ├──▶ tRPC Router  (src/server/routers/)
  │         │
  │         ▼
  │    Prisma Client  (src/server/db.ts)
  │         │
  │         ▼
  │    PostgreSQL
  │
  └──▶ NextAuth.js  (src/app/api/auth/)
            │
            ▼
       Session / JWT
```

## Module Boundaries

| Directory              | Allowed to call            | Forbidden from calling           |
|------------------------|----------------------------|----------------------------------|
| `src/app/`             | tRPC hooks, NextAuth       | `src/server/db.ts`, Prisma       |
| `src/server/routers/`  | `src/server/db.ts`         | `src/app/`, React                |
| `src/server/db.ts`     | Prisma Client              | Everything else                  |
| `src/components/`      | React, Tailwind, `src/lib` | Prisma, tRPC, NextAuth           |
| `src/lib/`             | Node built-ins             | Database, auth, framework APIs   |

## Do Not Cross

- **Never call Prisma directly from a React component** — all database access flows through the tRPC router. Any component that imports `db` from `src/server/db.ts` is a bug.
- **Never bypass NextAuth session checks in tRPC procedures** — every protected procedure must read `ctx.session` and throw `TRPCError({ code: 'UNAUTHORIZED' })` if it is null or missing the required role.
- **Never import server-only modules in Client Components** — files that import `'server-only'` must never be placed in `'use client'` trees. The build will fail loudly; do not add workarounds.
- **Never use `as any` to silence a TypeScript error** — fix the type or add an explicit comment explaining the invariant that makes the cast safe. Unexcused `any` will be rejected in PR review.

## Stack: {{stack}}

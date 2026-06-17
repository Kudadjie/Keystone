# Decisions — {{project_name}}

## {{year}} — Stack selection: Next.js + tRPC + Prisma

Chose the {{stack}} stack for {{project_name}}. Next.js App Router provides RSC-first rendering with minimal client bundle. tRPC gives end-to-end type safety without a schema file — the TypeScript types on the server are the contract. Prisma was chosen over Drizzle for its mature migration tooling and the quality of its generated types. NextAuth v5 integrates cleanly with the Prisma adapter and supports the full OAuth lifecycle without custom JWT management.

Trade-off accepted: tRPC procedures must live server-side, which adds one indirection layer compared to direct Prisma calls in RSCs. This cost is paid deliberately to keep the data-access boundary explicit and testable.

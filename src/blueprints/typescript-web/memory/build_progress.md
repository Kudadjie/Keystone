# Build Progress — {{project_name}}

## Prompt 01 — Project Bootstrap
- [ ] Next.js app scaffolded
- [ ] tRPC wired (appRouter, healthcheck procedure)
- [ ] Prisma initialised, User model migrated
- [ ] NextAuth configured
- [ ] Dev server starts, healthcheck responds
- [ ] npx tsc --noEmit exits 0

## Prompt 02 — Database Schema
- [ ] Post model added and migrated
- [ ] post.list, post.byId, post.create procedures
- [ ] postRouter registered in appRouter
- [ ] Integration tests pass
- [ ] npx tsc --noEmit exits 0

## Prompt 03 — Authentication
- [ ] NextAuth v5 wired with GitHub provider and Prisma adapter
- [ ] Session propagated into tRPC context
- [ ] protectedProcedure throws UNAUTHORIZED when session absent
- [ ] /dashboard redirects unauthenticated users
- [ ] Authenticated user name displayed on /dashboard
- [ ] npx tsc --noEmit exits 0

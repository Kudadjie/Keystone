# Prompt 03 — Authentication

## Objective

Wire up NextAuth.js v5 for {{project_name}}: GitHub OAuth provider, Prisma session adapter, session propagation into tRPC context, and a protected route.

## Tasks

1. Configure NextAuth in `src/auth.ts`:
   - Use `@auth/prisma-adapter` with the `db` instance from `src/server/db.ts`.
   - Add GitHub provider (read `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` from env).
   - Expose `auth`, `handlers`, `signIn`, `signOut`.

2. Mount handlers in `src/app/api/auth/[...nextauth]/route.ts`:
   ```ts
   export { GET, POST } from '@/auth';
   ```

3. Propagate session into tRPC context (`src/server/trpc.ts`):
   - Call `auth()` inside the context factory.
   - Attach `session` to `ctx`.
   - `protectedProcedure` middleware must throw `UNAUTHORIZED` if `ctx.session` is null.

4. Add a `src/app/(protected)/dashboard/page.tsx`:
   - Server Component — call `auth()` at the top.
   - Redirect to `/` if no session (use `redirect` from `next/navigation`).
   - Display the signed-in user's name and email.

5. Add sign-in / sign-out buttons in `src/components/auth-buttons.tsx` (Client Component).

6. Add to `.env`:
   - `GITHUB_CLIENT_ID`
   - `GITHUB_CLIENT_SECRET`

## Smoke Test

```bash
npm run dev
# Navigate to http://localhost:3000/dashboard — expect redirect to sign-in (unauthenticated)
# Sign in with GitHub — expect redirect back to /dashboard with name displayed
# Sign out — expect redirect to /

npx tsc --noEmit
# Expected: exit 0
```

## Done When

- Unauthenticated request to `/dashboard` redirects to sign-in.
- Authenticated request shows the user's name from the database.
- `protectedProcedure` rejects requests with no session.
- `npx tsc --noEmit` exits 0.

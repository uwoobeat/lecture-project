<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project instructions: personal task board

### Product decisions

- This is a private, Korean-language personal task board. Login is required to open the board. Sign-up is currently available; every signed-in account sees and manages only its own tasks. Do not add invite-only or single-account restrictions unless requested.
- Use a Kanban board with these columns, in this order: `시작 전`, `진행 중`, `완료`. Tasks move between columns by drag and drop.
- A task has a title and importance only. Importance is `높음` or `보통`; new tasks default to `보통`.
- Do not sort tasks automatically by importance. Keep the current order behavior unless the user asks to change it.
- Keep the interface simple and desktop-first, while preserving usable responsive behavior. Do not add due dates, notes, collaboration, or other task fields unless requested.

### Authentication, data, and privacy

- The app uses the user's existing Supabase project for auth and persistent task data. Keep data server-backed so a user's tasks are available after signing in from another device.
- `public.tasks` is protected by Row Level Security. Its ownership key is `user_id`; every read or write policy must restrict rows to `auth.uid() = user_id`. Preserve the current authenticated-only grants and all four owner-scoped policies (select, insert, update, delete).
- Keep the protected board's server-side auth check. Use the Supabase SSR helpers in `lib/supabase/server.ts`, `lib/supabase/client.ts`, and `lib/supabase/proxy.ts` as appropriate. Never put a service-role key in browser code or bypass RLS for convenience.
- Put schema changes in new ordered files under `supabase/migrations/`. Do not edit or remove deployed data/schema without a concrete user request and a reviewed migration.
- `.env.local` and `.env.test.local` are local-only and ignored by Git. Never print, commit, or deploy their contents. Vercel production receives `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` as project environment variables; do not put their values in this file.
- `.env.test.local` contains two test accounts. Use them only for explicit verification, do not show their identifiers or passwords, and remove test tasks after verification.

### Code map and workflow

- `app/page.tsx` protects the board and loads the signed-in user's tasks.
- `components/task-board.tsx` implements task creation, editing, deletion, importance, and drag-and-drop status changes.
- `supabase/migrations/` defines the task table, grants, and RLS policies.
- `README.md` still contains upstream starter-kit documentation; use this file and the current app implementation as the source of truth for board requirements.
- Before changing Next.js behavior, follow the generated Next.js instruction above and consult the installed Next.js documentation for the exact version in `node_modules/next/dist/docs/`.
- For Supabase changes, follow the Supabase project skill and the Postgres best-practices skill when changing database schema or SQL policies.
- Use `npm run dev` for local development, `npm run lint` for linting, and `npm run build` for a production build. Run verification when the user asks for it; test the relevant login, ownership, and task flow, not just the static routes.
- Port 3000 was already occupied at the last local check, so the app ran on port 3001. Check which process owns a port before stopping it.

### Repository and deployment

- The public GitHub repository is `https://github.com/uwoobeat/lecture-project`, with `main` as the production branch.
- The Vercel project is `lecture-project`. Its canonical Production address is `https://board.uwoobeat.com`, and the earlier `https://lecture-project-r3.vercel.app` stays attached to the same Production deployment. Pushing to `main` triggers the connected production deployment.
- Do not push to `main` or deploy to Production unless the user explicitly asks to publish the current changes. For a requested release, inspect the diff first, keep local env files out, wait for Vercel to reach Ready, then verify the live routes and the requested signed-in data flow.

### Last verified state

- The private task board is deployed at the Vercel URL above, and the production Supabase URL and publishable key matched the local project settings at the last check.
- With two test accounts, Account A's task remained after signing out and signing in through a separate session. Account B could not read, update, or delete Account A's task.
- The temporary verification task was removed; the task table was empty at the last check. Do not assume there is existing user task data.

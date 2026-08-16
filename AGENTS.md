<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Cursor Cloud specific instructions

Notarik is a single Next.js 16 app (App Router, npm). Standard scripts live in `package.json` (`dev`, `build`, `start`, `lint`); there is no automated test suite. Setup dependencies are refreshed by the startup update script (`npm install`).

- PostgreSQL is required — every page and API route is gated by auth, and `/api/transactions`, `/api/budget`, `/api/import` persist to Postgres (schema auto-creates via `ensureDb()` in `lib/db.ts`, no migrations). Postgres is installed in the VM snapshot but is not auto-started on boot; start it before running the app with `sudo pg_ctlcluster 16 main start`. The dev role/db are `notarik`/`notarik` (password `notarik`), matching the default `DATABASE_URL`.
- `.env.local` (gitignored, lives only in the VM snapshot) holds the required `AUTH_USERNAME`, `AUTH_PASSWORD`, `AUTH_SECRET`, and `DATABASE_URL`. All three `AUTH_*` vars are mandatory — without `AUTH_SECRET`, session verification always fails and you can never get past `/login`. Dev login is `admin` / `notarik-dev`. If `.env.local` is missing, recreate it from `.env.example`.
- `OPENROUTER_API_KEY` is optional and only powers the AI features: receipt-scan (`/api/extract`) and AI Excel-column import (`/api/import`). Manual expense entry, recap, budget, projection, transactions, and Excel export all work without it. Add it as a secret to exercise the scan/import flows.
- The `README.md` claim that "data lives in the browser's local storage" is outdated — data is persisted to Postgres. Trust the code.
- `docker-compose.yml` is deploy-oriented (Traefik labels, external `notarik` network); it is not needed for local dev. Run `npm run dev` against a local Postgres instead.
- The `middleware`-deprecation warning during `dev`/`build` is benign for this version.

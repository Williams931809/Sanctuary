# Sanctuary Unity Attendance

A Cloudflare-native, mobile-first unit meeting and membership management application. No Sunday service attendance, sample members, Lovable, or client-side database.

## Features
- One-time private administrator activation; no public administrator signup.
- Member self-registration with independent open/closed control and optional approval. Signed-in members never see a registration button.
- Admin member directory, editing, approval/rejection, one-time password recovery, registration settings and audit log.
- Meeting scheduling in Africa/Lagos (WAT), location/notes, configurable late grace period, and upcoming meeting edit/cancel.
- Server-enforced clock-in window, duplicate prevention, per-meeting eligibility roster, late arrivals, attendance corrections with reason, scheduled automatic clock-in, administrator-opened clock-out, individual member clock-out and administrator-assisted attendance.
- Real attendance statistics, individual history, attendance register, CSV export (Excel compatible), print/PDF via browser print.
- Birthday sharing opt-in (day and month only shared), in-app meeting and birthday reminders.
- Installable PWA, private session cookies, password hashing, role checks, input validation, basic auth rate limits and security headers. No private API responses are cached by the service worker.

## Development
Node 24+. No runtime npm dependencies.
`npm run build` generates assets.js from HTML/CSS/JS and the base64-encoded app icon data.
`npm run check` checks JavaScript syntax.
`npm test` runs the Worker API against an in-memory SQLite D1-compatible test adapter.

## Cloudflare release
This repository uses the Cloudflare Workers multipart module REST API (no Lovable). Existing deployment: sanctuary-unity-attendance. The Worker requires a D1 binding named DB and a * * * * * cron trigger. Upload worker.js and generated assets.js as ES modules. Configure Workers observability. For a new database, apply schema.sql, migration.sql and migration-3.sql once; the migration adds columns and tables to the original schema. Do not apply the ALTER statements twice. Existing production schema has the same original table/column names.

For initial administrator activation, generate a high entropy one-time setup code and store only its SHA-256 hex digest in setup_keys(id=1, token_hash). The setup screen is enabled only before an admin exists and deletes the key when used. Never commit setup codes or passwords. Registration starts closed. The administrator can open registration after setup.

A separate email/SMS/push service is not connected. Recovery codes are issued by the administrator and must be shared privately. If an administrator loses their own password, an authorized infrastructure operator can generate a one-time recovery code by storing its digest, user ID and expiration in reset_codes. In-app notifications are generated from meeting/registration/birthday state. No location verification is collected.

## Deployment validation
Run local API tests, verify the Cloudflare D1 schema, worker deployment, cron schedule, and live public health endpoint (if reachable). Before real onboarding, the administrator should perform acceptance testing with a test member.

## Attendance lifecycle (v3)
Meeting start automatically opens clock-in. Expected end time is informational. The administrator can select a scheduled meeting and adjust its clock-in opening, open clock-out for an active meeting, and finish attendance after members depart. Each member records their own clock-out; missing departures remain missing. Administrators can record clock-in/out for individual attendees and corrections are audited.
Netlify runs `npm run build`, publishes `public`, and routes `/api/*` through the secure Cloudflare proxy. Apply migration-3.sql once before deploying the v3 Worker. The migration preserves already-completed meeting history.

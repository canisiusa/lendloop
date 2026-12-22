# LendLoop

*Borrow what you need. Lend what you don't.*

A neighborhood tool-lending board: Next.js (App Router), Clerk, Convex, n8n, TypeScript.

## Local setup

Requirements: Node.js 22+, Docker, a free Clerk account. A Convex account is not needed.

**1. Clerk**

- Create an application (e-mail and Google sign-in).
- Activate the [Convex integration](https://dashboard.clerk.com/apps/setup/convex) and copy the *Frontend API URL*.
- In **Sessions → Customize session token**, keep `aud` and add the name and e-mail. Notifications need the e-mail: without it, the Convex logs show a warning.

```json
{ "aud": "convex", "name": "{{user.full_name}}", "email": "{{user.primary_email_address}}" }
```

**2. App and Convex**

This is a monorepo (npm workspaces): `apps/web` is the site, `apps/backend` is Convex. One `npm install` at the root covers both.

```bash
npm install
npm run dev:backend   # choose to run locally; writes apps/backend/.env.local
```

The first run may stop on the missing `CLERK_JWT_ISSUER_DOMAIN`. In a second terminal:

```bash
cd apps/backend   # every `npx convex` command runs from here
npx convex env set CLERK_JWT_ISSUER_DOMAIN https://<your-app>.clerk.accounts.dev
```

Copy `apps/web/.env.example` to `apps/web/.env.local` and add your two Clerk keys. Then stop the backend, and from now on start both with one command, from the root:

```bash
npm run dev   # site and backend, http://localhost:3000
```

`npm run dev:web` and `npm run dev:backend` start them separately.

Optional sample tools, from `apps/backend`, once you have signed in on the site (they belong to that account; borrow them with a second one):

```bash
npx convex run modules/tools/internal:seed '{"ownerEmail":"you@example.com"}'
```

**3. n8n** (from the root)

```bash
echo "N8N_WEBHOOK_SECRET=$(openssl rand -hex 32)" > .env
(cd apps/backend && npx convex env set N8N_WEBHOOK_SECRET "$(cut -d= -f2 ../../.env)")
(cd apps/backend && npx convex env set N8N_WEBHOOK_URL http://localhost:5678/webhook/lendloop-notify)
docker compose up -d --wait   # waits until n8n has finished preparing its database
docker compose exec n8n n8n import:credentials --input=/credentials/smtp.json
docker compose exec n8n n8n import:workflow --separate --input=/workflows
for id in lendloopErrors01 lendloopEmail01 lendloopNotify01 lendloopOverdue1; do
  docker compose exec n8n n8n publish:workflow --id=$id
done
docker compose restart n8n   # activates the published workflows
```

n8n sends real e-mails over SMTP to Mailpit, a local inbox: read them at http://localhost:8026. Nothing leaves your machine. On Linux, add `extra_hosts: ["host.docker.internal:host-gateway"]` to the n8n service.

**4. Become admin** (sign in once first, then from `apps/backend`)

```bash
npx convex data users
npx convex run modules/users/internal:makeAdmin '{"userId":"<_id>"}'
```

The admin area is at `/admin`: all loans, tools, users (Trusted Lenders and admins are named there). Anyone else gets a 404 there (access to the data itself is refused by Convex).

**Checks,** from the root: `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` (access rules, date rules, request signatures, idempotent write-back, retries, logged errors).

## Environment variables

| Variable | Where | Secret |
|---|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `apps/web/.env.local` | no |
| `CLERK_SECRET_KEY` | `apps/web/.env.local` | yes |
| `NEXT_PUBLIC_CONVEX_URL` | `apps/web/.env.local` | no |
| `CONVEX_DEPLOYMENT` | `apps/backend/.env.local`, written by Convex | no |
| `CLERK_JWT_ISSUER_DOMAIN` | Convex | no |
| `N8N_WEBHOOK_URL` | Convex | no |
| `N8N_WEBHOOK_SECRET` | Convex and `.env` (Docker) | yes |
| `APP_URL` (optional) | `.env` (Docker), links in the e-mails, `http://localhost:3000` by default | no |

## Architecture

```
Browser → Next.js + Clerk → Convex ──signed webhook──→ n8n
                              ↑                         │
                              └──── signed HTTP ────────┘
```

| Path | Role |
|---|---|
| `apps/web/app/` | thin routes |
| `apps/web/features/` | one folder per domain (auth, tools, loans, admin), each with `pages/`, `components/`, `hooks/`, a `schema.ts` when it has a form (Zod with React Hook Form; the backend checks everything again) and a public `index.ts` |
| `apps/web/shared/` | code used by several features: `components/ui/` (one component per file), `hooks/`, `lib/` |
| `apps/backend/convex/modules/<name>/controller.ts` | everything the browser can call: checks the input and who is calling, then returns `{ data }` |
| `apps/backend/convex/modules/<name>/service.ts` | business rules and database access |
| `apps/backend/convex/modules/<name>/internal.ts` | commands the browser can never call (`makeAdmin`, `seed`) |
| `apps/backend/convex/modules/n8n/`, `http.ts` | outgoing notifications and overdue reminders, signed routes called by n8n |
| `apps/backend/convex/lib/` | the only identity/role check, and HMAC signing |
| `n8n/workflows/` | notifications, daily overdue reminders, the shared e-mail template, error reporting to Convex |
| `n8n/credentials/` | SMTP settings for the local inbox (Mailpit) |

**Notifications.** A loan change and its `events` row are written in one transaction, then a scheduled action calls n8n. Failures are retried after 10 s, 1 min, 5 min and 30 min, then marked `failed` and shown on the loan.

**Overdue reminders.** Every day at 08:00 (Africa/Porto-Novo) n8n fetches overdue loans in batches of 100, sends the reminders of a batch and writes their status back before it fetches the next one. There is one row per loan and day, and `sent` is never overwritten.

## Error handling

Every route uses the same shapes:

```ts
{ data: { _id: "..." } }                              // one item or an action (null if nothing to return)
{ page: [...], isDone: false, continueCursor: "..." } // a list, 20 items at a time

{ code: "TOOL_NOT_FOUND", path: "modules/tools/controller:update", timestamp: "2026-12-22T16:03:22.000Z" }
{ code: "VALIDATION_ERROR", path: "modules/tools/controller:create", timestamp: "...", fields: { name: "TOOL_NAME_INVALID" } }
```

- **Codes** live in `apps/backend/convex/lib/errors.ts`, their English text in `apps/web/shared/lib/errors.ts`. A code without a text fails the type check.
- **Expected errors** are thrown as `ConvexError`, so every write is rolled back. n8n gets the same body with a 4xx or 5xx status.
- **Background errors** are written as one JSON line each (`level`, `source`, `message`): failed or delayed notifications with their cause, rejected or malformed calls from outside, failed n8n workflows, and missing Clerk configuration. Messages contain no names or e-mail addresses.
- They appear in the `npm run dev` terminal and in the Convex dashboard under Logs, next to unexpected crashes. Convex adds the time.

## Security decisions

- Access control lives in Convex functions. Hiding a button is never the protection. Identity comes from the verified token, never from client arguments.
- Roles are stored in Convex. The first admin is named from the command line; admins then name others at `/admin/users`. Nobody can change their own role, so there is always at least one admin.
- Admins can remove any listing, see all loans and mark Trusted Lenders. They cannot edit another user's tool or approve on their behalf.
- Both directions are signed with HMAC-SHA256 over `timestamp.path.body`, with a 5-minute window and constant-time comparison. The path stops a signature from being reused on another endpoint.
- Retries are idempotent: event keys on the Convex side, sent keys remembered in n8n.
- The SMTP settings in `n8n/credentials/smtp.json` hold no secret: Mailpit needs no login. A real account must be entered in n8n, never in this file.
- Secrets are only in environment variables, never in code or workflow JSON. Code nodes are allowed to read the environment (`N8N_BLOCK_ENV_ACCESS_IN_NODE=false`), which is acceptable only because this n8n instance runs trusted workflows.
- n8n and Mailpit listen on localhost only.
- A person has one waiting request per tool and five in total, and a tool has 50 at most: each request sends an e-mail.
- The site cannot be framed by another site, and sends `nosniff` and a referrer policy.

## Data minimization

- The public list returns a tool's id, name and category, nothing about the owner.
- The admin users page and tool pages also show e-mail addresses, to contact them or investigate abuse.
- Signed-in users who are not admins see names, never full e-mail addresses or token identifiers. An account without a name is shown by the part of its e-mail before the `@`.
- A notification carries one recipient, the tool name, the dates, the event type and a key.
- Removed listings are hidden, not erased, so loan history stays consistent.

## What I would change for production

- **Delivery:** replace Mailpit with a real e-mail provider (change the SMTP credential in n8n, the sender address and `APP_URL`), with idempotency keys. Today a reminder can be sent twice if the send succeeds and the write-back fails.
- **n8n:** managed or self-hosted behind TLS, a database instead of SQLite, secrets in a secret manager or n8n credentials, block environment access again.
- **Monitoring:** set up error monitoring and alerts with a dedicated tool (Grafana, Sentry or Datadog) that collects the Convex logs (through a log stream) and n8n failures. Convex keeps its logs for a short time only. It stays outside the admin area, which is for running the board. Today these errors are read by hand in the Convex and n8n dashboards.
- **Time zones:** "today" is UTC. Store a time zone per neighborhood.
- **Privacy:** retention period, account deletion and data export, audit log for admin actions.
- **End-to-end tests:** a Playwright run of the main journey with two accounts (list a tool, request it, approve, mark returned), before going live. Today the automated tests cover the backend only.
- **Abuse:** a rate limit per account and a limit on listings. Today only waiting requests are capped, and one person can open several accounts.
- **Delivery pipeline:** CI running tests, type check and build; separate Clerk, Convex and n8n environments.

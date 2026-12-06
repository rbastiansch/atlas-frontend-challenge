# Nuxt Minimal Starter

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Local development with Docker

With Docker Compose and Make installed, run `make init` to build the local Docker
image. Then run `make up` and open `http://localhost:3000`. Edits to the local
source reload in the dev server. Run `make logs` to follow its output and
`make down` to stop it.

Re-run `make init` after changing dependencies or the Dockerfile. If the app
is running, run `make up` afterward to pick up the rebuilt image.

Run `make test`, `make lint`, `make typecheck`, or `make build` from the
repository root. Each command runs in Docker and can run without the dev server.
The production build writes to `.output/` in the repository.

## Local employee API

Copy `.env.example` to `.env`, build the local app image, and prepare the catalog:

```sh
cp .env.example .env
make init
make db-seed
make up
```

`make db-seed` waits for PostgreSQL, pushes the Drizzle schema, and upserts the
same 1,000 fictional employees by ID. Profiles use deterministic names, prices,
services, and OCI photo URLs mapped to IDs. Use `make db-push` to prepare the local schema
or `make db-up` to start only PostgreSQL. Compose reads `DATABASE_URL` from
`.env` and connects to `db:5432` over its internal network. PostgreSQL data
persists across `make down`.

For commands that run directly on the host, use the published port `55432`.
Set the host URL for that command only, since an exported `DATABASE_URL` takes
precedence over `.env` in Compose. Keep the URL private on the server.

The app uses Drizzle with the `node-postgres` driver in both Docker and the Vercel
Node.js runtime. On Vercel, set the private `DATABASE_URL` to the pooled Neon
connection URL. Use the direct Neon URL when running the schema and seed commands.

```sh
DATABASE_URL=postgresql://hirelocal:hirelocal@127.0.0.1:55432/hirelocal yarn test:server
```

Try the routes once the app is running:

```sh
curl 'http://localhost:3000/api/employees?q=eletricista&sort=price-asc&offset=0'
curl 'http://localhost:3000/api/employees/1'
```

The list returns `items`, `total`, and `nextOffset` in pages of 12. The details
route returns HTTP 404 for an unknown employee. The server suite uses Vitest to
start Nitro and exercise the HTTP endpoints against the seeded database.

## Code coverage

Run `yarn test:coverage` for the Nuxt application. With the local PostgreSQL
database seeded, run `yarn test:coverage:server` using the same local
`DATABASE_URL` as `yarn test:server`. The server command collects coverage from
the Nitro process started by the HTTP tests.

Each command requires 85% coverage for lines, statements, functions, and
branches. Both generate HTML and LCOV reports under `coverage/app/` or
`coverage/server/`, respectively, even when a threshold fails.

The pull request workflow runs both coverage commands with a seeded PostgreSQL
service. To enforce the result before merge, require the **Validate** status
check on the production branch in GitHub's branch protection settings.

## Observability

Set `NUXT_PUBLIC_POSTHOG_KEY` to the PostHog project token and
`NUXT_PUBLIC_POSTHOG_HOST` to its ingestion host (for example,
`https://us.i.posthog.com` or `https://eu.i.posthog.com`). Configure these as
Vercel environment variables and redeploy. Telemetry is disabled without a
project token or ingestion host.

Filter logs by the `deployment.environment` resource attribute. When
`VERCEL_ENV` is available, logs use its value.

PostHog receives browser actions, API outcomes and unexpected browser/Nitro
exceptions. Filter the Logs view by `hirelocal-browser` or `hirelocal-nitro`.
Application log fields use route templates, status and duration. They exclude
raw search terms, request bodies and database credentials. Browser autocapture
and session replay are disabled.

- `catalog.filters_changed` records the wait before sending the search, including
  debounce. `catalog.search_completed` measures from the last filter change to
  the Vue results update. `catalog.request` measures the browser request through
  response parsing, and `catalog.request_failed` measures network failures.
- `catalog.api.response` records when Nitro received and sent the response, the
  total duration, and the database start offset and duration when a query ran.
  Database timing includes connection checkout and the full query or transaction.

## Setup

For development outside Docker, use Node.js 26 and Yarn Classic. If you use
nvm, run `nvm install` to select the version from `.nvmrc`.

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

## Accessibility and performance

The catalog and profile render route-specific titles and descriptions on the server.
The keyboard skip link targets the main content, and the catalog exposes the cards
as a list with a separate status for the result count.

The first catalog batch is rendered on the server and reused during hydration.
Later batches load as users scroll, and text searches are debounced. Nuxt Image
serves profile photos in fixed 80 × 80 slots with 1× and 2× densities. The first
catalog photo and the profile photo load eagerly. Remaining catalog photos use
native lazy loading.

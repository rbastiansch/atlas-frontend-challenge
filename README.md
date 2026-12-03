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

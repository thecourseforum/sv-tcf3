# Deployment

sv-tcf3 ships as a Docker-built image running the SvelteKit adapter-node server, orchestrated via Docker Compose with Postgres, Varnish (cache), and cognito-local (auth emulator).

## SST AWS deployment

The root `sst.config.ts` is the production AWS deployment path. It provisions a
two-AZ VPC with one SST-managed `t4g.nano` NAT instance per AZ, a private
single-AZ `db.t4g.micro` RDS PostgreSQL instance, Cognito, and the SvelteKit
Lambda/CloudFront application at `thecourseforumtest.com`. The Docker Compose
deployment remains available as rollback infrastructure.

Create a disposable stage and deploy it with:

```sh
pnpm sst:deploy --stage review
```

Use the returned database endpoint (or the linked `Resource.Database` values)
to run fresh migrations. SST's Postgres component can use a local database in
`sst dev`:

```sh
pnpm sst:dev
DATABASE_URL=postgres://postgres:password@localhost:5432/local pnpm db:migrate
```

Validate the disposable URL, auth flows, and migrations before deploying the
protected production stage:

```sh
pnpm sst:deploy --stage production
# Run migrations against the production RDS before serving traffic.
DATABASE_URL='postgres://...' pnpm db:migrate
```

Production never restores `latest.dump` or runs the seed script automatically.
`CACHE_PURGE_BACKEND=none` preserves cache headers/tags while omitting Varnish.

---

## Building the Docker Image

Docker builds the app image from `Dockerfile`. The build stage installs
dependencies with pnpm, builds the SvelteKit adapter-node output, and prunes
development dependencies. The runtime stage contains Node.js 22, the build
output, and production dependencies.

### Image Details

| Property     | Value                                            |
| ------------ | ------------------------------------------------ |
| Tag          | `sv-tcf3:latest`                                 |
| Entrypoint   | `node /app/build/index.js`                       |
| Working dir  | `/app`                                           |
| Exposed port | 3000                                             |
| Base         | `node:22-slim`                                   |
| ENV defaults | `NODE_ENV=production PORT=3000 HOST=0.0.0.0`     |

```bash
docker compose build app
```

---

## Running the Stack

### Quick Start (Development)

```bash
# Start everything; Compose builds the app image if needed.
docker compose up -d

# Wait for migrate service to complete (~10s)
docker compose logs -f migrate

# Access the app
#    Direct:  http://localhost:3000
#    Varnish: http://localhost:8080
```

### Services

| Service         | Image                   | Port | Purpose                         |
| --------------- | ----------------------- | ---- | ------------------------------- |
| `db`            | postgres:17             | 5432 | PostgreSQL database             |
| `migrate`       | node:22-slim            | —    | One-shot: migrations + seed     |
| `cognito-local` | jagregory/cognito-local | 9229 | Cognito emulator for local auth |
| `varnish`       | varnish:7.6             | 8080 | Cache layer with xkey purging   |
| `app`           | sv-tcf3:latest          | 3000 | SvelteKit application           |

### Bootstrap Flow

On `docker compose up`:

1. `db` starts and becomes healthy (pg_isready).
2. `migrate` runs `scripts/compose-init.sh`:
    - Applies migrations 0000–0003 (schema-only, no production dump).
    - Seeds with synthetic dev data (~25 courses, ~130 reviews).
    - Idempotent — skips if already initialized.
3. `app` starts after migrate completes.
4. `varnish` starts after app.
5. `cognito-local` starts independently.

### Cognito Setup (Post-Start)

The cognito-local service needs a pool + client + test user. After `docker compose up`:

```bash
# Run the setup script (requires aws CLI)
COGNITO_ENDPOINT=http://localhost:9229 ./scripts/cognito-local-setup.sh
```

This outputs `COGNITO_USER_POOL_ID` and `COGNITO_CLIENT_ID`. The compose.yaml uses placeholder values (`us-east-1_LOCAL` / `local-client-id`). For actual login to work, update the app environment with the real values from the setup script output.

---

## Varnish Cache

The Varnish service sits in front of the app on port 8080. It:

- Caches public GET requests by URL (cookies stripped for public routes).
- Tags cached objects via the `xkey` response header from the backend.
- Passes `/me`, `/api/*`, `/auth/*`, `/profile`, `/reviews/new` directly to the app.
- Honors PURGE requests with `xkey-purge` header for tag-based invalidation.
- Refuses to cache responses with `Set-Cookie` (donut-hole safety).

VCL config: `ops/varnish/default.vcl`

The app purges via:

- `CACHE_PURGE_BACKEND=varnish`
- `VARNISH_PURGE_URL=http://varnish:80`

---

## Environment Variables

See `.env.example` for the full list. Key variables for compose:

| Variable                | Compose Default                  | Production                |
| ----------------------- | -------------------------------- | ------------------------- |
| `DATABASE_URL`          | `postgres://tcf:tcf@db:5432/tcf` | Real connection string    |
| `COGNITO_ENDPOINT`      | `http://cognito-local:9229`      | _(unset — uses real AWS)_ |
| `COGNITO_USER_POOL_ID`  | `us-east-1_LOCAL`                | Real pool ID              |
| `COGNITO_CLIENT_ID`     | `local-client-id`                | Real client ID            |
| `SESSION_COOKIE_SECURE` | `false`                          | `true`                    |
| `CACHE_PURGE_BACKEND`   | `varnish`                        | `cloudflare` or `fastly`  |
| `VARNISH_PURGE_URL`     | `http://varnish:80`              | _(unset when using CDN)_  |

---

## Production Deployment

Use the production override to disable local services and switch to real AWS/CDN:

```bash
# Create a .env.prod with real values:
#   POSTGRES_USER, POSTGRES_PASSWORD, COGNITO_USER_POOL_ID,
#   COGNITO_CLIENT_ID, COGNITO_CLIENT_SECRET, SESSION_COOKIE_DOMAIN,
#   CACHE_PURGE_BACKEND, CLOUDFLARE_ZONE_ID, CLOUDFLARE_API_TOKEN

docker compose -f compose.yaml -f compose.prod.yaml --env-file .env.prod up -d
```

The production override (`compose.prod.yaml`):

- Removes cognito-local and Varnish (use real AWS Cognito + CDN).
- Unsets `COGNITO_ENDPOINT` so the SDK connects to real AWS.
- Sets `SESSION_COOKIE_SECURE=true`.
- Removes exposed DB port.
- Injects secrets from environment.

---

## Tearing Down

```bash
# Stop and remove containers + volumes
docker compose down -v
```

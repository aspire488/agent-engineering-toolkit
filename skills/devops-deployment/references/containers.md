# Containers reference

Load before writing or reviewing a Dockerfile or compose file. Only containerize if the target needs it (Fly, Render, Railway, Cloud Run, VPS, Kubernetes) or the user asks. Static sites and Vercel/Netlify/Cloudflare apps usually do not need one.

## Principles

1. Small: minimal base image, only runtime dependencies in the final stage.
2. Reproducible: pin base image tags to a specific version (digest for high assurance), install from lockfiles.
3. Safe: non-root user, no secrets in layers, read-only filesystem when feasible.
4. Cache-friendly: copy dependency manifests first, source later.

Check the current supported base image versions on the image registry; do not assume a version from memory.

## Multi-stage example (Node, adapt per stack)

```dockerfile
# syntax=docker/dockerfile:1
FROM node:<lts>-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS build
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:<lts>-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node package.json ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD node -e "fetch('http://127.0.0.1:3000/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/server.js"]
```

Stack notes:
- Go/Rust: build static binary, final stage `scratch` or distroless; copy CA certs if making TLS calls.
- Python: slim base, `pip install --no-cache-dir -r requirements.txt` (or `uv sync --frozen`), set `PYTHONUNBUFFERED=1`, run via gunicorn/uvicorn as non-root.
- Static front end: build stage then serve with nginx-unprivileged or Caddy; or skip containers and use a static host.
- Alpine is small but uses musl; prefer slim/distroless if native modules misbehave.

## .dockerignore (always)

```
.git
node_modules
.env*
!.env.example
dist
coverage
*.log
Dockerfile
.github
```

Excluding `.env*` stops secrets entering the build context.

## Non-root and hardening

- Create or use an unprivileged user; `USER` before `CMD`. Ports above 1024.
- Do not install curl, build tools, or shells in the final stage unless needed.
- `docker run --read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges` as a target posture.
- Scan images (Trivy, Grype, Docker Scout) in CI; triage by exploitability, not raw count.

## Secrets

- Never `COPY .env` or `ARG`/`ENV` real secrets; they persist in history.
- Build-time secrets: `RUN --mount=type=secret,id=npm_token ...`.
- Runtime secrets: injected by the platform as env vars or mounted files.

## Build speed and size

- Order layers least-to-most changing. Combine `apt-get update && install && rm -rf /var/lib/apt/lists/*` in one `RUN`.
- BuildKit cache mounts for package managers: `RUN --mount=type=cache,target=/root/.npm npm ci`.
- Report `docker images` size; investigate with `docker history` or `dive` if surprising.

## Signals and lifecycle

- Exec-form `CMD ["..."]` so the app receives SIGTERM; handle it to drain connections.
- One process per container. Use `tini`/`--init` if the app spawns children.
- Log to stdout/stderr.

## Compose for local dev

- Services: app, database, cache. Named volumes for data; bind mounts for source in dev only.
- Use healthchecks and `depends_on: condition: service_healthy`.
- Keep compose dev files separate from production deploy config.

## Registry and tags

- Tag with git SHA (immutable) plus a moving tag (`main`, `latest`) only for convenience; deploy by SHA.
- Push to GHCR/Docker Hub/cloud registry from CI with least-privilege tokens or OIDC.
- Pushing an image is an outward action: confirm with the user before the first push.

## Verify checklist

`docker build` passes; container starts and `/healthz` answers; `docker run --rm IMAGE id` shows non-root; no `.env` or `.git` in the image (`docker run --rm IMAGE ls -a /app`); size reported.

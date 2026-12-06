# Convex starter: tasks

Vite + React + TypeScript app on Convex. Tasks are per-user; ownership is enforced inside Convex functions.

## Architecture
- `convex/schema.ts`: `tasks` table (`owner`, `title`, `done`), index `by_owner`.
- `convex/tasks.ts`: `list`, `add`, `setDone`, `remove`; all use `v.*` argument validators and call `ctx.auth.getUserIdentity()` via `requireOwner`.
- `convex/lib.ts`: pure `cleanTitle` helper.
- `convex/_generated/*`: hand-written stand-ins so the repo builds without a deployment. `npx convex dev` overwrites them with the real generated files.
- `src/`: React UI. Without an authenticated user it shows a message instead of data.

## Prerequisites
Node 20+. To run: `npx convex dev` (choose "Start without an account" for a local deployment, or log in for cloud) and an auth provider (see below). No account is needed for build/tests.

## Setup
```
npm install
npm test && npm run build
npx convex dev     # separate terminal; writes .env.local with VITE_CONVEX_URL
npm run dev
```

## Auth
No auth provider is configured. Per https://docs.convex.dev/auth choose Convex Auth, Clerk, WorkOS AuthKit, Auth0 or a custom OIDC provider, add `convex/auth.config.ts`, and wrap `ConvexProvider` with the provider's integration (e.g. `ConvexProviderWithClerk`). Until then every function throws "Unauthenticated" and the UI shows a sign-in notice; no fake data is shown.

## How data is protected
Clients can call any public function, so each one checks `ctx.auth.getUserIdentity()` and scopes reads/writes to `identity.tokenIdentifier`. Mutations on an id re-check `task.owner`; other users get "Not found". The client never supplies an owner.

## Verified vs NOT verified
Verified locally: `npm run build` and `npm test` (4 tests): `cleanTitle`, plus `convex-test` runs of the real functions with mocked identities (unauthenticated rejection, cross-user isolation, validation).
NOT verified: no real Convex deployment, real JWT validation, or auth provider was used; the React UI was not exercised in a browser; `_generated` files are stand-ins; `convex-test` is an in-memory mock, not the production runtime.

## Deploy
`npx convex deploy` (requires an account/login) for the backend; build `dist/` with `npm run build` and host statically with `VITE_CONVEX_URL` set to the production deployment URL. Configure the auth provider's production issuer/domain on the Convex deployment.

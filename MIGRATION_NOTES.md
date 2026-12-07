# Cloudflare Workers migration notes (additive)

All pre-existing Vercel/Next scripts, sources, deps and configs are kept.
New files: `cloudflare.config.ts` (Worker name exactly `stacx`, entrypoint
`vinext/server/fetch-handler`, ASSETS binding), `vite.config.mts`,
`react18-compat.cjs`, `react18-compat.ts`. New scripts: `dev:vinext`,
`build:vinext`, `start:vinext`, `deploy:vinext`. React/react-dom bumped to
19.x (vinext requirement); React 18.3.1 retained additively as
`react18`/`react-dom18` aliases. `.gitignore` gained `/dist/`, `/.vinext/`,
`/.cloudflare/`.

## React 18/19 bridge

`@grapesjs/react@1.0.0` ships a React-18 JSX runtime: it reads the legacy
`__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED` shape (removed in
React 19) and tags elements with `Symbol.for("react.element")` instead of
`Symbol.for("react.transitional.element")`.

- Next build: `next.config.mjs` preloads `react18-compat.cjs` in every
  build worker via `NODE_OPTIONS=--require`.
- vinext/Workers build: `react18-compat.ts` (ESM twin) is imported first by
  `pages/_app.tsx` and `pages/index.tsx`. Without it, workerd validation
  fails at startup: `Cannot read properties of undefined (reading
  'ReactCurrentOwner')`.

## Verification (2026-12-07)

- `bun run build` EXIT 0; `bun run build:vinext` EXIT 0;
  `bunx tsc --noEmit` EXIT 0; `bun run lint` EXIT 0 (pre-existing warnings).
- Deployed with `cf deploy --prebuilt` (wrangler OAuth token sourced into
  env only); Worker `stacx` live at https://stacx.marban.workers.dev —
  HTTP 200.

No secret values are stored in this repo; no service-role key is inlined
and no Sentry DSN binding is added.

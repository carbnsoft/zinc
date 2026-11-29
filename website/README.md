# Zinc documentation

The Zinc documentation site is built with Astro and Starlight.

```sh
npm install
npm run dev
```

The local site runs at <http://localhost:4321>. Documentation lives in
`src/content/docs`, the homepage's sections live in `src/components/home`, and
the sidebar is configured in `src/sidebar.mjs`.

The site is a two-colour print, cobalt `#1b46c6` and cream `#f3e9d2`, the same
as <https://carbonsoft.sh>. The theme lives in `src/styles/zinc.css`, and code
blocks use Rosé Pine Dawn in light and Tokyo Night in dark. The homepage's picture is
drawn in dots by `src/lib/stipple.ts` from the pictures in `public/hero`, which
`npm run build:hero` draws. Run `npm run build:brand` to rebuild the favicons
and the legacy spangle texture used by older benchmark dashboards.

Before publishing:

```sh
npm run check:site
npm run check:examples
npm run check:templ
```

## Cloudflare Workers

Cloudflare Workers Builds is connected to `carbnsoft/zinc`. Every push or merged
pull request to `dev` automatically builds and deploys the docs to
<https://zinc.carbonsoft.sh>. Other branches do not deploy to production.

The `zinc` Worker's build settings are:

- Production branch: `dev`
- Root directory: `website`
- Build command: `npm run check:site`
- Deploy command: the branch-tip check below, followed by `npx wrangler deploy`
- Build cache: enabled

The deploy command checks the remote `dev` tip immediately before publishing:

```sh
git fetch --no-tags https://github.com/carbnsoft/zinc.git dev && if [ "$(git rev-parse HEAD)" = "$(git rev-parse FETCH_HEAD)" ]; then npx wrangler deploy; else echo "Skipping stale docs build: dev has moved on."; fi
```

Keep this check in Cloudflare's deploy command so it also applies when an older
commit is rebuilt. Delayed push events can otherwise publish old docs after a
newer release has already deployed. A failed fetch prevents deployment; a build
whose commit is no longer the branch tip skips publishing. This checks freshness
at deployment start, so it does not serialize deployments already in progress.

The build must pass the source-doc, Astro build, and generated-link checks
before deployment. Cloudflare stores the deployment credential; GitHub Actions
and repository secrets are not required. Manage this connection in the
Cloudflare dashboard under **zinc → Settings → Builds**.

The documentation is deployed with Workers Static Assets from `dist`:

```sh
npm run deploy:dry-run
npm run deploy
```

Run `npm run check:site` before publishing; it validates the source docs, builds
all routes, and checks every generated internal link.

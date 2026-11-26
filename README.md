# AstraOS package repository

Static, content-addressed repository served by a Cloudflare Worker.

- `astra-index.json` — signed package index
- `objects/ab/cd/<sha256>.astpkg` — package archives
- `astra-release.pub` — release signing public key
- `changelogs/` — per-package changelogs

Configure AST with:

```toml
[[source]]
name = "astra-main"
url = "https://astra-repo.aditya7129p.workers.dev"
suite = "stable"
components = ["main"]
signing-key = "3577d076b84c8da1d84b910c8e3a2feec0c56445bcf6f28231d4fd40e134df62"
enabled = true
trusted = false
```

Deploy with `npm install && npx wrangler deploy`.

## Auto-deploy on repository updates

The Worker exposes a GitHub webhook endpoint at `/deploy`. On a push to `main`
it triggers a new Cloudflare Pages deployment.

Set the secrets once (from this repository):

```bash
npx wrangler secret put GITHUB_WEBHOOK_SECRET
npx wrangler secret put CLOUDFLARE_API_TOKEN
npx wrangler secret put CLOUDFLARE_ACCOUNT_ID
npx wrangler secret put PAGES_PROJECT
```

The API token needs `Account → Cloudflare Pages → Edit` and
`Account → Account Settings → Read`.

In GitHub, add a webhook:

- Payload URL: `https://astra-repo.aditya7129p.workers.dev/deploy`
- Content type: `application/json`
- Secret: the same value as `GITHUB_WEBHOOK_SECRET`
- Events: **Just the push event**

Deploy the Worker with `npm install && npx wrangler deploy`.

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

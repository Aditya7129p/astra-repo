# AstraOS package repository

Signed, content-addressed AstraOS package repository, hosted with GitHub Pages.

## Layout

- `astra-index.json` — signed package index
- `objects/ab/cd/<sha256>.astpkg` — package archives
- `astra-release.pub` — release signing public key
- `changelogs/` — per-package changelogs

## Enable GitHub Pages

In **Settings → Pages**:

- Build and deployment: **Deploy from a branch**
- Branch: **`main`**
- Folder: **`/ (root)`**

Your repository URL will be:

```
https://aditya7129p.github.io/astra-repo/
```

## Use it from AST

```toml
[[source]]
name = "astra-main"
url = "https://aditya7129p.github.io/astra-repo"
suite = "stable"
components = ["main"]
signing-key = "3577d076b84c8da1d84b910c8e3a2feec0c56445bcf6f28231d4fd40e134df62"
priority = 500
enabled = true
trusted = false
```

GitHub Pages rebuilds automatically when `main` is updated.

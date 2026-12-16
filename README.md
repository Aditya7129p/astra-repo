# AstraOS package repository

Signed, content-addressed AstraOS package repository.

## Layout

- `astra-index.json` — signed package index (suite `stable`)
- `objects/ab/cd/<sha256>.astpkg` — package archives
- `astra-release.pub` — release signing public key
- `changelogs/` — per-package changelogs
- `CHANGELOG.md` — repository package changelog

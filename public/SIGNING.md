# AstraOS repository signing

- Release key: `astra-release` (Ed25519)
- Fingerprint: `3577d076b84c8da1`
- Public key: `astra-release.pub` in this repository
- `astra-index.json` is signed with `AST_REPO_KEY`
- Every `.astpkg` is signed with `AST_BUILD_KEY`

Private keys are stored outside this repository at
`/home/aditya/keys/astra-release.key` and must never be uploaded.

# AstraOS repository signing

- `astra-release.pub` — Ed25519 release public key in this repository
- `astra-index.json` is signed with `AST_REPO_KEY`
- Every `.astpkg` is signed with `AST_BUILD_KEY`

Private keys must be stored outside this repository and never uploaded.

# Pi Roam plugin conventions and repository decisions

English | [简体中文](pi-roam-conventions.zh-CN.md)

This page records the structure and distribution rationale of this repository. Research date: 2026-12-23; compared against installed 1.10.0 docs, official GitHub main docs and npm 1.11.0. main keeps changing; do not treat future plans as already implemented.

## Official sources

- [Writing plugins](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/writing-plugins.md): creation, dependencies, checks, source distribution and installation.
- [Plugins and kinds](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/plugins.md): manifest, layouts A–F, contracts, host packages.
- [Target API](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/target-api.md): plugin sources, updates and permissions; this is the target spec, and actual behavior must still be checked against the current implementation.
- [UI extension points](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/ui-extension-points.md): sidebar, title bar, composer and other extensions.

## Multi-plugin official layout E

Root `workspaces: ["packages/*"]` manages npm workspaces, and `chord.plugins: ["packages/*"]` lets Pi discover plugins from the repository. Each subdirectory contains a complete plugin:

```text
packages/<slug>/
  package.json         # npm package identity, peer, dev dependencies, published file allowlist
  plugin.json          # Pi plugin identity, version, title, description
  plugin.ts            # maker for the same plugin name
  web.tsx / server.ts / worker.ts  # provided as needed; all three are not required
  contract*.ts         # added only when a public API is genuinely needed
  test/
  README.md / CHANGELOG.md / LICENSE
```

This repository has no root-level `plugin.json`, to avoid being treated as another plugin. The root npm package stays private.

## Don't confuse the names

| Item | Current value | Independent? |
| --- | --- | --- |
| Display title | `Conversation Toolkit` | Adjustable; does not change stored identity |
| GitHub repository | `jerrywu001/pi-roam-plugins` | Shared by multiple plugins |
| Workspace directory | `packages/conversation-nav` | One per plugin |
| Pi plugin identity | `wuchao.conversation-nav` | Stable once published |
| npm package | `@wc57242263/pi-roam-conversation-toolkit` | One per plugin; verify npm scope permissions before first release |

Renaming the repository or npm package does not require changing the Pi identity. `pi.` and `earendil.` are reserved namespaces. Manifest and package versions must match; source manifests and README live inside the plugin directory.

## Dependencies and source distribution

- ESM: `type: module`.
- Pi SDK is peer + devDependency, not a regular dependency; host packages such as React, React DOM and Elanor are not bundled with the plugin.
- Imports from Pi use `/v1*` public entry points, not internal checkout paths.
- Publish TS / TSX / CSS source without a dist build; `exports` exposes only contracts that actually exist, not own files. Current UI plugins declare no external contract exports.
- tsconfig / Biome inherit SDK config; SDK dev dependencies are pinned and the lockfile is committed.
- Package metadata uses the `pi-roam-plugin` keyword, and the repository adds the same topic; MIT license ships with each plugin package.

## Actual SDK version findings

1.10.0 is the version running locally, but querying npm for that exact version returns not found. npm provides 1.11.0. The public repository therefore uses the 1.11.0 dev dependency while keeping the peer range `^1.10.0` verified locally.

This repository runs a clean npm install, type checks and model tests; that is not equivalent to browser regression on every host version. Code that touches DOM markers still needs verification in the corresponding Pi version after SDK updates. Local workarounds that copied distribution dependencies historically did not enter this repository.

## Distribution decisions

- GitHub: code, conventions, development and release process are public now.
- Git source: installs the whole collection; preferred for desktop users. `main` updates but may change; pin a commit/tag for stability.
- npm: one package per plugin, requiring the Pi server to be able to invoke npm. npm working in a terminal is not necessarily visible to desktop Pi.
- Each plugin uses independent semver; Git tags use `<slug>/v<version>`. This is only a version tag; it does not make a Git source select just that plugin.
- Do not claim an unverified "official marketplace review listing" process exists. Verified installation entry points are Plugins → Add plugin and `pi-roam plugin install`.

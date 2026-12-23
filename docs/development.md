# Multi-plugin development guide

English | [简体中文](development.zh-CN.md)

Each `packages/<slug>` is an independent plugin package. Adding a plugin does not require rewriting or splitting existing plugins.

## Local setup

Use Node ≥26.15.1. Run `npm ci --ignore-scripts` in the repository root. Do not link node_modules to a Pi checkout, and do not commit local distribution dependencies, absolute file paths, account files, screenshots, background videos or browser export data.

```sh
npm run check
npm test
npm run pack:plugin -- conversation-nav
```

To check only Conversation Toolkit, use `npm run check --workspace @wc57242263/pi-roam-conversation-toolkit` and `npm test --workspace @wc57242263/pi-roam-conversation-toolkit`.

Checks include manifest identity and version, host dependency rules, TypeScript, Biome and `pi-roam plugin check`. A dash in a name may trigger a Pi hint about underscores in agent tool names; that is not a reason to change an already published identity.

## New plugin

```sh
npm run plugin:new -- my-tool "My Tool" "A short description."
npm install --ignore-scripts
npm run format
npm run check
npm test
```

The generator only creates files and does not modify the running Pi; new plugins are off by default. Add features, English / Simplified Chinese / German copy, corresponding tests and a README before deciding to enable it by default. Prefer public registry/component tokens over DOM adaptation; when DOM adaptation is needed, record the markers and the host regression scope.

Keep every plugin self-contained at first. Extract shared code only when multiple plugins genuinely share one implementation; do not start with a large shared package that must be released in lockstep. Independently published plugins cannot reference files under `../../shared` outside the npm package unless the shared code is distributed as a real dependency.

## Versions and storage

```sh
npm run version:plugin -- my-tool 0.2.0
npm install --package-lock-only --ignore-scripts
```

The script syncs package.json and plugin.json; then update CHANGELOG. Only maintain the plugin's own version; other plugins do not need to be bumped together.

Once there is user data, storage changes must follow Pi's version/migration rules and test old data; changing TS types alone is not enough. Browser data also needs compatible parsing and lifecycle cleanup. A new version number does not mean the migration is done.

## Security and privacy

- Use the published SDK as peer/dev; do not put the host or React/Elanor into dependencies.
- User drafts, bookmarks, backgrounds and the like stay out of Git and are not used as public test fixtures.
- Fixtures use synthetic data. The published package allowlist includes only source, manifests, docs, license and explicit assets.
- Server facets have host privileges; document where data lives, what network requests are made and what configuration affects.
- Page events, observers, timers and Blob URLs must be cleaned up; verify behavior after closing panels, disabling the plugin and applying changes.
- Do not write GitHub / npm tokens into source or workflows, and do not ask users to send verification codes or tokens into chat.

## CI and packaging

CI runs a clean install, check, test and packaging safety checks for every plugin. The manual Package workflow only produces a tgz for review; it does not publish to npm.

Before releasing, do at least one browser regression on the corresponding host version, especially for DOM markers, native menus, shortcuts, file selection and CSP; model unit tests are not a substitute for these tests.

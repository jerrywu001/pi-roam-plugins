# Independent plugin release process

English | [简体中文](releasing.zh-CN.md)

A public GitHub repository, a generated source package and an npm release are three separate things. Conversation Toolkit `@wc57242263/pi-roam-conversation-toolkit@0.1.0` is already published; GitHub Actions still does not publish to npm automatically. The steps below describe releases for later versions.

## 1. Pre-release checks

- Confirm the target plugin, scope of changes, version and changelog.
- npm name and Pi name differ; before a first release, confirm publishing rights for the `@wc57242263` npm scope. If the npm account differs, decide the real scope first and update the installation docs; do not change an existing Pi identity.
- The repository owner has confirmed the MIT license, and both the root and plugin packages include LICENSE.
- There is evidence for SDK and host version support, and any necessary storage migrations are tested.
- The development folder on the current 1.10.0 host still exists separately; releasing does not switch this Pi's source automatically.

```sh
npm ci --ignore-scripts
npm run check
npm test
npm run pack:plugin -- conversation-nav
```

`pack:plugin` checks manifest and package versions, license and the package file list, writing to the gitignored `artifacts/`. Then check:

```sh
tar -tzf artifacts/wc57242263-pi-roam-conversation-toolkit-0.1.0.tgz
```

It should not contain node_modules, test directories, debug screenshots, background files, .env, .npmrc or local config. Source needs no dist build. GitHub Actions' Package workflow only runs these checks and saves the artifact; it does not publish.

## 2. Version commit

`0.1.0` is published. For later changes choose a new version, for example:

```sh
npm run version:plugin -- conversation-nav 0.1.1
npm install --package-lock-only --ignore-scripts
npm run format
npm run check
npm test
# update the plugin CHANGELOG, then commit
```

Published npm versions cannot be reused. Tags should look like `conversation-toolkit/v0.1.0`, incremented per plugin. A tag points at a whole-repository snapshot and does not change the fact that Git source installs the whole collection.

## 3. Sign in and publish to npm

Someone with permissions performs this step. **Do not commit npm tokens, and do not send verification codes to assistants.**

```sh
npm login
npm whoami
npm publish --workspace packages/conversation-nav --access public
```

Accounts requiring 2FA follow npm's browser/code prompts. After publishing, verify:

```sh
npm view @wc57242263/pi-roam-conversation-toolkit version
```

Only once the newly published version is returned should the README's "not published" status change to published.

## 4. GitHub release

After version checks pass and are committed, create the corresponding tag/release, for example for the first release:

```sh
git tag conversation-toolkit/v0.1.0
git push origin conversation-toolkit/v0.1.0
gh release create conversation-toolkit/v0.1.0 --title "Conversation Toolkit 0.1.0" --notes-file <prepared-release-notes.md>
```

Angle brackets are placeholders. Release notes should describe features, compatibility, storage changes and verified installation commands. You may attach the tgz for review, but Pi's officially verified source formats are Git/npm/folder; do not promise installing directly from a release tarball URL.

## 5. User installation and updates

After publishing, verify the registry version and Pi's **Add plugin → Look up** result separately. Having the package in the registry does not mean every Pi can install it via npm. Desktop users are advised to add the Git source in the app; offer single-plugin npm installation only when the server running Pi can use npm. Do not ask users to uninstall a working version just to test a new source. See [Installation and troubleshooting](installation.md).

## Automated publishing later

Prefer npm Trusted Publishing / GitHub OIDC over long-lived npm tokens. Package owners must configure trusted repositories, workflows and environments on npm; until the first release and permissions are configured, do not wire up "push a tag to publish" automation.

Published tarballs cannot be overwritten. Later GitHub README fixes do not automatically rewrite docs inside the published npm 0.1.0 package; ship those doc updates with the next version.

# Installation, updates and troubleshooting

English | [简体中文](installation.zh-CN.md)

On desktop, add a Git source inside Pi Roam. Users who already installed it can update directly on the **Plugins** page; there is no need to switch to the npm version.

## Install in the app

Open **Plugins → Add plugin**, paste one of the sources below into the **Source** field and click **Look up**. The preview should list `Conversation Toolkit`. The plugin's server code has host privileges, so verify the source and permissions before confirming installation.

### Git: install the plugin collection in the repository

```text
git:github.com/jerrywu001/pi-roam-plugins@main
```

Pi must be able to use Git and reach GitHub. It discovers every plugin in the repository, each of which can be switched on or off separately. `main` follows branch updates; to pin a snapshot, replace `main` with a verified full 40-character commit hash or an existing tag. A tag points at the whole repository, not a single subdirectory.

### npm: install only Conversation Toolkit

Only applies where **the server running Pi can use npm**. The package is published on [npm](https://www.npmjs.com/package/@wc57242263/pi-roam-conversation-toolkit).

```text
npm:@wc57242263/pi-roam-conversation-toolkit
```

To pin a version, use `npm:@wc57242263/pi-roam-conversation-toolkit@0.1.0`. A plain `npm install` does not register the package as a Pi plugin.

## Common errors

| Where you see it | Message | What to do |
| --- | --- | --- |
| Pi's Add plugin window | `npm isn't available to this Pi` | Switch to the Git source above and click Look up again. Keep using the Git version if you already have it. |
| Terminal | `zsh: command not found: pi-roam` | The terminal cannot find the Pi CLI. Add the Git source in the app instead; do not paste the whole terminal command into Source. |
| Adding a new source | Plugin name or identity conflict | First check whether it is already installed; to upgrade, update the existing source directly. |

In a verified Pi Roam 1.10.0 desktop environment, the server looks for `npm-cli.js` in the Node installation directory it runs from at startup. If it cannot find it, the source is rejected before querying the npm registry. Even if `npm` works in another terminal, signing in again, switching mirrors or adding a version to the package name will not fix this error. Changing Pi's runtime directory is not required.

## Updating or switching sources

Check for updates on the **Plugins** page, then update the corresponding source. Sources pinned to a commit, tag or exact npm version do not switch automatically to other versions. Applying plugin changes (Apply) is not the same as reloading the browser page; only reload the whole page after saving drafts when the page reports that the media security policy is stale.

**Do not uninstall a working plugin before switching.** First record the old source, keep the development folder and confirm the new source works. A Git source may contain multiple plugins in the future; removing it affects the whole collection. To update a version, no switch is needed.

When a switch is truly needed and the new source has been verified, remove the old source record, then add the new source. Do not delete the Pi database or clear browser site data. After installing, check settings, bookmarks and backgrounds; if it fails, add the original source back. Different browsers and domains do not share this local data.

## Official command line

`pi-roam plugin install` supports **Git and npm**. Start the target Pi first and confirm the terminal can run `pi-roam --version`. Below are three alternatives; **run only one of them**. After the terminal shows the preview, confirm the source, plugin name and permissions, then type `y`.

**Git full URL**

```sh
pi-roam plugin install git:https://github.com/jerrywu001/pi-roam-plugins@main
```

**Git shorthand** (the same source as the full URL)

```sh
pi-roam plugin install git:github.com/jerrywu001/pi-roam-plugins@main
```

**npm single plugin** (requires the server running Pi to be able to invoke npm)

```sh
pi-roam plugin install npm:@wc57242263/pi-roam-conversation-toolkit
```

After installing, run `pi-roam plugin sources` to see sources and `pi-roam plugin list` to see plugin status. Use `pi-roam plugin check-updates` to check for updates. To update one source, use `pi-roam plugin update` followed by the source identifier listed by `sources`.

### Installation test results

| Environment | Git | npm |
| --- | --- | --- |
| Pi Roam 1.11.0, Node 26.15.1 with npm 11.21.3 | Full URL and shorthand both loaded | 0.1.0 loaded |
| Pi Roam 1.10.0, Node 26.15.1 with npm | Not tested | 0.1.0 installed successfully |
| Pi Roam 1.10.0, desktop-bundled Node without npm | Shorthand installed successfully | Lookup reports `npm isn't available to this Pi` |

Tested in isolated temporary instances on macOS using `--dir` to separate data. All three 1.11.0 installations confirmed source state `ready` and plugin state `loaded`. Both Git forms point at the same commit `c250c77` on this repository's `main`; the branch will change over time.

### Terminal cannot find pi-roam

The desktop app and the terminal command are two separate things. Without the CLI you can install directly in the app. If you have cloned this repository and run `npm ci` as below, you can use the local CLI from the repository root without a global install:

```sh
# macOS / Linux, in a terminal with Node.js ≥26.15.1 enabled
./node_modules/.bin/pi-roam --version
```

Replace `pi-roam` at the start of the install command above with `./node_modules/.bin/pi-roam`. The CLI still asks the target Pi to perform the install; using a different CLI does not give the running desktop service npm. Do not paste the terminal `pi-roam plugin install` prefix into the app's Source field.

## Local development folder

Developers need Node.js ≥26.15.1, then run:

```sh
git clone https://github.com/jerrywu001/pi-roam-plugins.git
cd pi-roam-plugins
npm ci --ignore-scripts
```

In **Add plugin**, enter the absolute path of `packages/conversation-nav`; for the whole collection, enter the repository root path. Dependencies for folder sources are installed by the developer. Apply after changing code; reinstall dependencies first after changing dependencies.

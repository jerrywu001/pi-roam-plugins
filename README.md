# Pi Roam Plugins

English | [简体中文](README.zh-CN.md)

<p>
  <picture>
    <source media="(max-width: 640px)" srcset="https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/en/cover-mobile.webp">
    <img src="packages/conversation-nav/assets/en/cover.webp" alt="Pi Roam Conversation Toolkit: timeline navigation, conversation search, message bookmarks, stash and shortcuts, image and video backgrounds" width="100%">
  </picture>
</p>

Use **Conversation Toolkit** to find the key answers in long conversations. Need to ask a quick question mid-draft? Press <kbd>Ctrl + S</kbd> to stash your draft, then keep writing after you send.

[Install](#installation)　[Settings entry](#settings-entry)　[Guide](packages/conversation-nav/)　[Shortcuts](packages/conversation-nav/#shortcuts)　[Image and video backgrounds](packages/conversation-nav/#desktop-background)　[Troubleshooting](docs/installation.md)

## Demo

[![Conversation Toolkit with an aurora video background](docs/media/conversation-toolkit-en.webp)](docs/media/conversation-toolkit-en.mp4)

[Watch the English demo](docs/media/conversation-toolkit-en.mp4) (53 seconds, no sound): search, timeline previews, bookmarks, draft stash and a video background.

## Installation

**In-app install · Git**　Open **Plugins → Add plugin** in Pi Roam, paste the line below into **Source**, and click **Look up**. Confirm it is `Conversation Toolkit`, review the permissions, then install.

```text
git:github.com/jerrywu001/pi-roam-plugins@main
```

**Official command line · Git**　If your terminal can run `pi-roam --version`, you can also use the Git command below. Either method is enough.

```sh
pi-roam plugin install git:https://github.com/jerrywu001/pi-roam-plugins@main
```

<details>
<summary>npm single-plugin install · in-app source and official command (requires the Pi server to support npm)</summary>

Git installs every plugin in the repository; npm installs only [Conversation Toolkit](https://www.npmjs.com/package/@wc57242263/pi-roam-conversation-toolkit). Using npm requires that **the server running Pi can invoke npm**.

Enter this in the app's **Source** field:

```text
npm:@wc57242263/pi-roam-conversation-toolkit
```

Or run this in a terminal:

```sh
pi-roam plugin install npm:@wc57242263/pi-roam-conversation-toolkit
```

If it says `npm isn't available to this Pi`, use Git instead. Even when npm works in your terminal, the desktop Pi may not be able to use it.

</details>

Already installed the Git version? Update it directly on the **Plugins** page; there is no need to uninstall it or install the npm version. [Command-line test results and common errors](https://github.com/jerrywu001/pi-roam-plugins/blob/main/docs/installation.md#official-command-line)

## Settings entry

**Coding left sidebar → Conversation Toolkit settings, under Search**. No conversation needs to be open first.

![Conversation Toolkit settings in the Coding sidebar](packages/conversation-nav/assets/en/screenshots/settings-entry.webp)

Under **General** you can change shortcuts, toggle prompt history and adjust the timeline node count. **Background** appears on desktop only and supports images and muted looping MP4. [See other entry points and settings screenshots](packages/conversation-nav/#settings-entry)

## Try these first

| Want to | How |
| --- | --- |
| [Return to an earlier turn](packages/conversation-nav/#timeline-navigation) | Hover the timeline to preview a summary, click to jump back to the original message. |
| [Search a keyword or code name](packages/conversation-nav/#search-and-bookmarks) | Press <kbd>Ctrl</kbd> + <kbd>F</kbd>, type a keyword, press <kbd>Enter</kbd> to jump. |
| [Bookmark important replies](packages/conversation-nav/#search-and-bookmarks) | Click the bookmark icon beside a preview or search result, then search only bookmarked messages. |
| [Reuse prompts or stash a draft](packages/conversation-nav/#composer) | Press <kbd>↑</kbd> in an empty composer for your previous prompt; press <kbd>Ctrl</kbd> + <kbd>S</kbd> mid-draft to stash it. |
| [Change the image or video background](packages/conversation-nav/#desktop-background) | Upload an image or MP4 under **Background** and drag the sliders to preview the effect. |

Ctrl on Mac means **Control**, not Command. For everything else, see [the guide and shortcut table](packages/conversation-nav/).

[Development guide](docs/development.md) · [Release process](docs/releasing.md) · [Plugin conventions](docs/pi-roam-conventions.md) · [MIT license](LICENSE)

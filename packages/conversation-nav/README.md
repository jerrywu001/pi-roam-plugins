# Conversation Toolkit

English | [简体中文](README.zh-CN.md)

Conversation Toolkit is a native Pi Roam plugin. Use the timeline, search and bookmarks to find the original message; reuse prompts and stash drafts in the composer; set an image or video background on desktop.

<p>
  <picture>
    <source media="(max-width: 640px)" srcset="https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/en/cover-mobile.webp">
    <img src="https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/en/cover.webp" alt="Pi Roam Conversation Toolkit: timeline navigation, conversation search, message bookmarks, stash and shortcuts, image and video backgrounds" width="100%">
  </picture>
</p>

[Install](#installation) [Settings](#settings-entry) [Navigation](#timeline-navigation) [Search and bookmarks](#search-and-bookmarks) [Composer](#composer) [Shortcuts](#shortcuts) [Background](#desktop-background)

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

**Coding → expand the left sidebar → click Conversation Toolkit settings under Search**. It works even when no conversation is open.

![Conversation Toolkit settings in the Coding sidebar](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/en/screenshots/settings-entry.webp)

In a conversation, hover over the timeline and click the gear that appears above the magnifier. In other apps, open account settings and choose Conversation Toolkit under **Your preferences**.

- **General**: adjust the timeline node count, toggle prompt history and change shortcuts.
- **Background**: upload an image or MP4, set opacity and blur. Shown on desktop only.

<details>
<summary>See the account-settings entry and both tabs</summary>

![Conversation Toolkit selected in the personal settings sidebar, with General and Background on the right](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/en/screenshots/settings-panel.webp)

</details>

## Timeline navigation

Choose **General → Navigation window → Navigation position → Left or Right** (default: Left). The change is saved immediately.

Remember roughly which turn it was? Hover over the timeline beside the conversation to preview the prompt, time and reply summary, then click to jump. Keyboard focus on the timeline also previews. The target message flashes with a blue background for about 2 seconds; long messages are shown from their beginning.

![Hover over the timeline on the left to preview a turn](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/en/screenshots/navigation.webp)

Each tick corresponds to one turn, and the brighter tick marks your current reading position. Long conversations show only a contiguous window of nearby turns that follows scrolling and stays fixed while hovering. **General → Navigation window** defaults to a minimum of 10 and maximum of 40; both can be set from 3 to 120. The number of ticks does not affect search scope.

## Search and bookmarks

Only remember a keyword? Press <kbd>Ctrl</kbd> + <kbd>F</kbd> or click the magnifier. For example, type `aurora exposure` to see only messages containing both words. Type the beginning of a code name and press <kbd>Tab</kbd> to complete the last word. Use <kbd>↑</kbd> / <kbd>↓</kbd> to select a result and <kbd>Enter</kbd> to jump back to the original message.

**Bookmark replies**: click the bookmark icon in a search result or turn preview. Switch to **Bookmarks** to search only bookmarked messages; click the icon again to remove the bookmark.

| Search for “aurora” | Search “aurora” in bookmarks |
| :---: | :---: |
| ![Five keyword matches in the current conversation](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/en/screenshots/search.webp) | ![Only two matches among bookmarks](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/en/screenshots/bookmarks.webp) |

<details>
<summary>Search scope, completion and history</summary>

- Searches only prompts and visible text replies in the current main conversation, not tool output, hidden thinking or compaction summaries. Earlier messages are indexed in batches, and at most 80 matches are shown.
- Completion words come from Chinese, English and code identifiers in the current conversation. Indexing and matching happen in the page, without calling an external search service or model.
- A search term is recorded only when you click or press Enter on a result. Typing alone, a miss or clicking a suggestion does not record it. **Search history** keeps the 40 most recent distinct terms per conversation and moves repeated terms to the front. Clicking a history term only fills the search box.
- Bookmarks store only message IDs, not message bodies. Bookmarks and search history are kept in the current browser.

</details>

## Composer

**Image references.** In a session, image files appear above the draft and your sent messages, with `[Image #1]`, `[Image #2]` at their original positions. Remove a draft image with × or open a sent thumbnail for the native preview. Upload progress, unreadable files and other attachments keep their native chips. Only the display changes; numbering starts over for each message.

**Mid-draft and want to ask a short question first?** Press <kbd>Ctrl</kbd> + <kbd>S</kbd> to stash the long draft and clear the composer. After you send the temporary question, the original draft comes back automatically. If you change your mind, press the shortcut again in the empty composer to restore it.

A failed send does not lose stashed content. If you have already started a new draft, click **Restore** to insert the stashed content before the new draft. An existing stash is never overwritten. While attachments are uploading, the plugin prevents stashing or deleting the uploading attachments.

**Want to rewrite your previous prompt?** Press <kbd>↑</kbd> in an empty composer; use the arrow keys on the first or last line to move through history. Press <kbd>Esc</kbd>, or <kbd>↓</kbd> after the latest entry, to return to your original draft. Leaving history browsing after editing does not send automatically or reattach old files.

## Shortcuts

On Mac, press **Control**, not Command. Alt in the table below is Option on Mac.

| Where | Default keys | Action |
| --- | --- | --- |
| Conversation | `Ctrl + F` or `Alt + K` | Open search; the latter also closes the panel |
| Search box | `Tab` | Complete the last word with a suggestion |
| Search box | `↑` / `↓` · `Enter` · `Esc` | Select a result, jump, close the panel |
| Composer | `↑` / `↓` · `Esc` | Recall or switch through prompt history, exit history |
| Composer | `Ctrl + S` | Stash, or restore in an empty composer |
| Composer | `Ctrl + U` | Delete the current logical line; automatic wrapping does not count as a new line |
| Composer | `Ctrl + W` | Delete the word before the cursor |
| Composer | `Ctrl + Y` | Restore the most recent shortcut deletion at the cursor, once |

Both delete actions prefer deleting the selection. Restore does not use the system clipboard, and you can restore again only after deleting again.

**Note: some browsers close tabs with Ctrl + W.** Consider changing the shortcut first. Under **General → Composer shortcuts**, click **Change**, press the new combination, then click **Save**. The search shortcut, stash, delete line, delete previous word and restore can be changed. A duplicate binding reports a conflict; press Esc to cancel recording.

<details>
<summary>See shortcut settings and resetting to defaults</summary>

![Five editable shortcuts](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/en/screenshots/shortcuts.webp)

</details>

## Desktop background

Open **Conversation Toolkit settings → Background → Choose media**. You can also choose an image or MP4 under **Media link**, paste a direct link and click **Apply link**. On HTTPS pages use an HTTPS direct link. Phones do not show the Background tab and do not load background media.

| Media | Local upload limit | Notes |
| --- | --- | --- |
| JPG, PNG, WebP, GIF | 12 MB | SVG upload is not supported |
| MP4 | 100 MB | Shorter H.264 videos are recommended; muted looping by default |

| Image preview | Video playback settings |
| :---: | :---: |
| ![Image upload and direct-link entry](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/en/screenshots/background-image.webp) | ![Video background switch and start playback button](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/en/screenshots/background-video.webp) |

If the background is too distracting, lower the media opacity first. If text is still hard to read, raise the mask or card opacity. Effects preview live and are saved automatically in the current browser.

<details>
<summary>Effect defaults, disabling, replacing and clearing</summary>

| Setting | Default |
| --- | --- |
| Media opacity | 16% |
| Mask | 22% |
| Card & composer opacity | 22% |
| Sidebar & header opacity (including conversation tabs) | 22% |
| Glass blur / wallpaper blur | 6 px / 0 px |
| Fit | Cover, switchable to Contain |

![Independent sliders for each background effect](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/en/screenshots/background-effects.webp)

**Reset effects** keeps the media. Disabling only turns off display; after a successful upload replacement, only the current cached file remains. Clearing the background removes the desktop background cache for the current account in this browser, but does not delete the original file on your computer.

</details>

<details>
<summary>Video not playing, or an “old media security policy” message?</summary>

“Video loaded” means saving succeeded. First turn on **Play video background**, then click **Start playback**. The browser must support the codec. Playback pauses while the page is hidden, and does not autoplay when reduced motion is enabled; leaving the Background tab or closing settings stops the preview.

If an orange legacy-policy notice appears, save your draft, click the refresh icon at the top right of the conversation and confirm a full page reload, then choose the media again. Applying plugin changes alone does not update the current page's media security policy.

</details>

## Data and compatibility

General preferences follow your Pi account. Bookmarks, search terms, stashed drafts and backgrounds stay in the browser and do not sync across devices. Uploaded backgrounds are stored in IndexedDB and are not sent as chat attachments; with external links, the browser requests the media directly from the provider.

Supports Simplified Chinese, English and German, and follows Pi's light and dark themes. Built with Pi Roam SDK 1.11.0, compatible with `^1.10.0`. Some features depend on host UI markers. Screenshots come from a demo conversation in an isolated environment.

[Installation and troubleshooting](https://github.com/jerrywu001/pi-roam-plugins/blob/main/docs/installation.md) · [Development guide](https://github.com/jerrywu001/pi-roam-plugins/blob/main/docs/development.md) · [Release process](https://github.com/jerrywu001/pi-roam-plugins/blob/main/docs/releasing.md) · [MIT license](https://github.com/jerrywu001/pi-roam-plugins/blob/main/LICENSE)

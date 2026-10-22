# ChatGPT Bookmarks

ChatGPT's history sidebar buries a conversation you want to come back to under everything newer. This Chrome extension adds a Bookmark button next to Share in a conversation's top bar. It also adds a Bookmarks section to the sidebar, above Chats.

It's plain JavaScript on Manifest V3, with no build step and no dependencies. It runs on `chatgpt.com` and `chat.openai.com`.

## Install

1. Clone this repo.
2. Open `chrome://extensions` and turn on Developer mode.
3. Click "Load unpacked" and pick the repo folder.

The extension ships without icons, so Chrome shows its default one. [ICONS.md](ICONS.md) covers adding your own.

## Use

- **Bookmark a chat.** Click Bookmark in the top bar. It saves the chat's title and URL. Click it again to remove the bookmark.
- **Open one.** Click it in the sidebar's Bookmarks section or in the toolbar popup.
- **Delete one.** Click the trash icon next to it, in either place.
- **Back up.** Export in the popup downloads every bookmark as a JSON file. Import reads one back and skips any URL you already have.

Bookmarks live in `chrome.storage.local` on your machine. Removing the extension deletes them, so export first.

## How it works

The content scripts find ChatGPT's Share button by its `aria-label` and the sidebar's Chats section by its heading. Then they insert the button and the section beside them. `MutationObserver`s put them back when the Share button reappears or you move to another chat. When ChatGPT changes its markup, those lookups are what break.

| File | Does |
|---|---|
| `content/bookmark-button.js` | the Bookmark button and saving or removing a bookmark |
| `content/bookmarks-sidebar.js` | the sidebar section |
| `content/utils.js` | reading the chat title and the confirmation toast |
| `content/content.js` | starts the rest, re-runs on navigation and refreshes when bookmarks change |
| `popup/` | the toolbar popup, with export and import |

## License

MIT. See [LICENSE](LICENSE).

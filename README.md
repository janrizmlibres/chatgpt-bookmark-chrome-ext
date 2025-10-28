# ChatGPT Bookmarks Extension

A simple Chrome extension to bookmark your favorite ChatGPT conversations.

## Features

- **Bookmark Button**: Adds a bookmark button next to the Share button in ChatGPT conversations
- **Sidebar Integration**: Bookmarks appear in a dedicated section in ChatGPT's sidebar (above "Chats")
- **Save Conversations**: Click the bookmark button to save the chat title and URL
- **Toggle Bookmarks**: Click the bookmark button again to remove the bookmark
- **Quick Access**: View bookmarks in the sidebar or click the extension icon
- **Easy Management**: Delete bookmarks with a single click from either the sidebar or popup
- **Export/Import**: Backup your bookmarks to a JSON file and restore them later

## Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked"
4. Select the folder containing this extension

## Usage

1. **Bookmark a Chat**: 
   - Open any ChatGPT conversation
   - Click the "Bookmark" button next to the "Share" button in the top bar
   - You'll see a confirmation notification
   - The bookmark will appear in the sidebar under "Bookmarks"

2. **View Bookmarks**:
   - In the sidebar: Look for the "Bookmarks" section above "Chats"
   - Via extension popup: Click the extension icon in your Chrome toolbar

3. **Open a Bookmarked Chat**:
   - Click on any bookmark in the sidebar or popup to navigate to it

4. **Remove a Bookmark**:
   - Method 1: Click the bookmark button again when viewing that chat
   - Method 2: Click the trash icon next to the bookmark in the sidebar or popup

5. **Export Bookmarks**:
   - Click the extension icon to open the popup
   - Click the "Export" button at the bottom
   - A JSON file will be downloaded with all your bookmarks

6. **Import Bookmarks**:
   - Click the extension icon to open the popup
   - Click the "Import" button at the bottom
   - Select a previously exported JSON file
   - Duplicate bookmarks (same URL) will be automatically skipped

## Technical Details

- Built with vanilla JavaScript (no frameworks)
- Uses Chrome Extension Manifest V3
- Uses `chrome.storage.local` for bookmark persistence
- Works on both `chatgpt.com` and `chat.openai.com`

## Development Notes

When developing the extension, your bookmarks will be cleared every time you reload the extension in Chrome's developer mode. To preserve your bookmarks during development:

1. **Export before reloading**: Click the Export button to save your bookmarks
2. **Import after reloading**: Click the Import button to restore them
3. **Alternative**: Instead of reloading the extension, just refresh the ChatGPT page


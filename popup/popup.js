// Load and display bookmarks when popup opens
document.addEventListener('DOMContentLoaded', async () => {
  await loadBookmarks();
});

async function loadBookmarks() {
  const data = await chrome.storage.local.get('bookmarks');
  const bookmarks = data.bookmarks || [];
  
  const bookmarksList = document.getElementById('bookmarks-list');
  const emptyState = document.getElementById('empty-state');
  
  if (bookmarks.length === 0) {
    bookmarksList.style.display = 'none';
    emptyState.style.display = 'flex';
    return;
  }
  
  bookmarksList.style.display = 'block';
  emptyState.style.display = 'none';
  bookmarksList.innerHTML = '';
  
  // Reverse to show newest first
  const reversedBookmarks = [...bookmarks].reverse();
  
  reversedBookmarks.forEach((bookmark, index) => {
    const actualIndex = bookmarks.length - 1 - index;
    const item = createBookmarkItem(bookmark, actualIndex);
    bookmarksList.appendChild(item);
  });
}

function createBookmarkItem(bookmark, index) {
  const item = document.createElement('div');
  item.className = 'bookmark-item';
  
  const content = document.createElement('div');
  content.className = 'bookmark-content';
  
  const title = document.createElement('div');
  title.className = 'bookmark-title';
  title.textContent = bookmark.title || 'ChatGPT Conversation';
  
  const url = document.createElement('div');
  url.className = 'bookmark-url';
  url.textContent = bookmark.url;
  
  content.appendChild(title);
  content.appendChild(url);
  
  // Make the content clickable to open the chat
  content.style.cursor = 'pointer';
  content.addEventListener('click', async () => {
    // Get current tab to position new tab next to it
    const [currentTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    chrome.tabs.create({ 
      url: bookmark.url,
      index: currentTab.index + 1
    });
  });
  
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-btn';
  deleteBtn.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      <line x1="10" y1="11" x2="10" y2="17"></line>
      <line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
  `;
  deleteBtn.title = 'Delete bookmark';
  deleteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    deleteBookmark(index);
  });
  
  item.appendChild(content);
  item.appendChild(deleteBtn);
  
  return item;
}

async function deleteBookmark(index) {
  const data = await chrome.storage.local.get('bookmarks');
  const bookmarks = data.bookmarks || [];
  
  bookmarks.splice(index, 1);
  
  await chrome.storage.local.set({ bookmarks });
  await loadBookmarks();
}

// Export bookmarks to JSON file
document.getElementById('export-btn').addEventListener('click', async () => {
  const data = await chrome.storage.local.get('bookmarks');
  const bookmarks = data.bookmarks || [];
  
  if (bookmarks.length === 0) {
    alert('No bookmarks to export');
    return;
  }
  
  const blob = new Blob([JSON.stringify(bookmarks, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `chatgpt-bookmarks-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

// Import bookmarks from JSON file
document.getElementById('import-btn').addEventListener('click', () => {
  document.getElementById('import-file').click();
});

document.getElementById('import-file').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  
  try {
    const text = await file.text();
    const importedBookmarks = JSON.parse(text);
    
    // Validate the imported data
    if (!Array.isArray(importedBookmarks)) {
      alert('Invalid bookmark file format');
      return;
    }
    
    // Merge with existing bookmarks (avoid duplicates by URL)
    const data = await chrome.storage.local.get('bookmarks');
    const existingBookmarks = data.bookmarks || [];
    const existingUrls = new Set(existingBookmarks.map(b => b.url));
    
    const newBookmarks = importedBookmarks.filter(b => b.url && !existingUrls.has(b.url));
    const mergedBookmarks = [...existingBookmarks, ...newBookmarks];
    
    await chrome.storage.local.set({ bookmarks: mergedBookmarks });
    await loadBookmarks();
    
    // Show feedback
    if (newBookmarks.length > 0) {
      alert(`Successfully imported ${newBookmarks.length} bookmark(s)`);
    } else {
      alert('No new bookmarks to import (all already exist)');
    }
  } catch (error) {
    alert('Error importing bookmarks: ' + error.message);
  }
  
  // Reset file input
  e.target.value = '';
});


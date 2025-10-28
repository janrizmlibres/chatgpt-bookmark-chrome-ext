// Main initialization and coordination for ChatGPT Bookmark extension
// This file imports and coordinates all the extension modules

/**
 * Initializes the extension by injecting the bookmark button and sidebar section
 */
function init() {
  // Initialize bookmark button in top bar
  initBookmarkButton();
  
  // Initialize bookmarks section in sidebar
  injectBookmarksSidebar();
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Re-inject button and update sidebar when navigating between chats (SPA behavior)
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    setTimeout(init, 500);
    setTimeout(() => {
      // Update button state for the new page
      const button = document.getElementById('chatgpt-bookmark-btn');
      if (button) {
        updateBookmarkButtonState(button);
      }
    }, 600);
  }
}).observe(document, { subtree: true, childList: true });

// Listen for storage changes to update sidebar and button in real-time
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.bookmarks) {
    updateBookmarksSidebar();
    
    // Update button state for current page
    const button = document.getElementById('chatgpt-bookmark-btn');
    if (button) {
      updateBookmarkButtonState(button);
    }
  }
});

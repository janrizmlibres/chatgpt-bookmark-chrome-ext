// Bookmark button functionality for the top bar

/**
 * Finds the Share button in the top bar
 * @returns {HTMLElement|null} The Share button element
 */
function findShareButton() {
  // ChatGPT's Share button has aria-label="Share"
  return document.querySelector('button[aria-label="Share"]');
}

/**
 * Injects the bookmark button next to the Share button
 * @param {HTMLElement} shareButton - The Share button element
 */
function injectBookmarkButton(shareButton) {
  // Check if button already exists
  if (document.getElementById('chatgpt-bookmark-btn')) {
    return;
  }
  
  // Create bookmark button
  const bookmarkBtn = document.createElement('button');
  bookmarkBtn.id = 'chatgpt-bookmark-btn';
  bookmarkBtn.className = shareButton.className; // Copy classes from Share button
  
  // Create bookmark icon (simple SVG star)
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('width', '20');
  icon.setAttribute('height', '20');
  icon.setAttribute('viewBox', '0 0 20 20');
  icon.setAttribute('fill', 'none');
  icon.setAttribute('stroke', 'currentColor');
  icon.setAttribute('stroke-width', '2');
  icon.setAttribute('class', '-ms-0.5 icon');
  
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M10 1.667l2.575 5.217L18.333 7.725l-4.167 4.058.983 5.734L10 14.808l-5.15 2.709.983-5.734-4.166-4.058 5.758-.841L10 1.667z');
  
  icon.appendChild(path);
  
  // Wrap icon and text in a div like the Share button
  const wrapper = document.createElement('div');
  wrapper.className = 'flex w-full items-center justify-center gap-1.5';
  wrapper.appendChild(icon);
  wrapper.appendChild(document.createTextNode('Bookmark'));
  
  bookmarkBtn.appendChild(wrapper);
  
  // Check if current chat is already bookmarked
  updateBookmarkButtonState(bookmarkBtn);
  
  // Add click handler
  bookmarkBtn.addEventListener('click', handleBookmarkClick);
  
  // Insert the button after the Share button
  shareButton.parentNode.insertBefore(bookmarkBtn, shareButton.nextSibling);
}

/**
 * Updates the bookmark button state based on whether the current page is bookmarked
 * @param {HTMLElement} button - The bookmark button element
 */
async function updateBookmarkButtonState(button) {
  const currentUrl = window.location.href;
  const data = await chrome.storage.local.get('bookmarks');
  const bookmarks = data.bookmarks || [];
  
  const isBookmarked = bookmarks.some(bookmark => bookmark.url === currentUrl);
  
  const icon = button.querySelector('path');
  
  if (isBookmarked) {
    button.style.opacity = '0.6';
    if (icon) {
      icon.setAttribute('fill', 'currentColor');
    }
  } else {
    // Reset to unbookmarked state
    button.style.opacity = '1';
    if (icon) {
      icon.setAttribute('fill', 'none');
    }
  }
}

/**
 * Handles bookmark button click - adds or removes bookmark
 * @param {Event} e - The click event
 */
async function handleBookmarkClick(e) {
  e.preventDefault();
  e.stopPropagation();
  
  const currentUrl = window.location.href;
  const chatTitle = getChatTitle();
  
  // Get existing bookmarks
  const data = await chrome.storage.local.get('bookmarks');
  const bookmarks = data.bookmarks || [];
  
  // Check if already bookmarked
  const existingIndex = bookmarks.findIndex(bookmark => bookmark.url === currentUrl);
  
  const button = document.getElementById('chatgpt-bookmark-btn');
  const icon = button.querySelector('path');
  
  if (existingIndex === -1) {
    // Add new bookmark
    bookmarks.push({
      title: chatTitle,
      url: currentUrl
    });
    
    await chrome.storage.local.set({ bookmarks });
    
    // Update button state to show it's bookmarked
    button.style.opacity = '0.6';
    if (icon) {
      icon.setAttribute('fill', 'currentColor');
    }
    
    // Show feedback
    showNotification('Bookmark added!');
    
    // Update sidebar
    updateBookmarksSidebar();
  } else {
    // Remove existing bookmark
    bookmarks.splice(existingIndex, 1);
    
    await chrome.storage.local.set({ bookmarks });
    
    // Update button state to show it's not bookmarked
    button.style.opacity = '1';
    if (icon) {
      icon.setAttribute('fill', 'none');
    }
    
    // Show feedback
    showNotification('Bookmark removed!');
    
    // Update sidebar
    updateBookmarksSidebar();
  }
}

/**
 * Initializes the bookmark button by finding the Share button and injecting
 */
function initBookmarkButton() {
  // Try to inject immediately
  const shareButton = findShareButton();
  if (shareButton) {
    injectBookmarkButton(shareButton);
  }
  
  // Also watch for the Share button appearing dynamically
  // This handles cases where the button loads late or reappears after navigation
  if (!window.bookmarkButtonObserver) {
    let checkTimeout;
    
    window.bookmarkButtonObserver = new MutationObserver(() => {
      // Throttle the check to avoid excessive calls
      clearTimeout(checkTimeout);
      checkTimeout = setTimeout(() => {
        const shareButton = findShareButton();
        if (shareButton && !document.getElementById('chatgpt-bookmark-btn')) {
          injectBookmarkButton(shareButton);
        }
      }, 100);
    });
    
    // Observe the entire document for changes
    window.bookmarkButtonObserver.observe(document.body, {
      childList: true,
      subtree: true
    });
  }
}



// Bookmarks sidebar section functionality

/**
 * Finds the Chats section in the sidebar
 * @returns {HTMLElement|null} The Chats section element
 */
function findChatsSection() {
  // Find the section that contains "Chats" header
  const headers = document.querySelectorAll('h2.__menu-label');
  for (const header of headers) {
    if (header.textContent.trim() === 'Chats') {
      // Return the parent section
      return header.closest('.group\\/sidebar-expando-section');
    }
  }
  return null;
}

/**
 * Creates the bookmarks section element
 * @returns {HTMLElement} The bookmarks section element
 */
function createBookmarksSection() {
  const section = document.createElement('div');
  section.id = 'bookmarks-section';
  section.className = 'group/sidebar-expando-section mb-[var(--sidebar-expanded-section-margin-bottom)]';
  
  // Create section header
  const header = document.createElement('div');
  header.tabIndex = 0;
  header.setAttribute('data-fill', '');
  header.className = 'group __menu-item hoverable';
  header.setAttribute('aria-expanded', 'true');
  header.setAttribute('aria-label', 'Collapse section');
  header.setAttribute('data-no-hover-bg', 'true');
  header.setAttribute('data-no-contents-gap', 'true');
  
  const headerContent = document.createElement('div');
  headerContent.className = 'text-token-text-tertiary flex w-full items-center justify-start gap-0.5';
  
  const headerTitle = document.createElement('h2');
  headerTitle.className = '__menu-label';
  headerTitle.setAttribute('data-no-spacing', 'true');
  headerTitle.textContent = 'Bookmarks';
  
  // Chevron icon
  const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  chevron.setAttribute('width', '16');
  chevron.setAttribute('height', '16');
  chevron.setAttribute('viewBox', '0 0 16 16');
  chevron.setAttribute('fill', 'currentColor');
  chevron.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  chevron.className = 'hidden h-3 w-3 group-hover/sidebar-expando-section:block';
  
  const chevronPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  chevronPath.setAttribute('d', 'M12.1338 5.94433C12.3919 5.77382 12.7434 5.80202 12.9707 6.02929C13.1979 6.25656 13.2261 6.60807 13.0556 6.8662L12.9707 6.9707L8.47067 11.4707C8.21097 11.7304 7.78896 11.7304 7.52926 11.4707L3.02926 6.9707L2.9443 6.8662C2.77379 6.60807 2.80199 6.25656 3.02926 6.02929C3.25653 5.80202 3.60804 5.77382 3.86617 5.94433L3.97067 6.02929L7.99996 10.0586L12.0293 6.02929L12.1338 5.94433Z');
  
  chevron.appendChild(chevronPath);
  headerContent.appendChild(headerTitle);
  headerContent.appendChild(chevron);
  header.appendChild(headerContent);
  
  // Add click handler to toggle collapse
  header.addEventListener('click', (e) => {
    e.preventDefault();
    const bookmarksList = document.getElementById('bookmarks-list-sidebar');
    const isExpanded = header.getAttribute('aria-expanded') === 'true';
    
    if (isExpanded) {
      header.setAttribute('aria-expanded', 'false');
      header.setAttribute('aria-label', 'Expand section');
      bookmarksList.style.display = 'none';
      chevron.style.transform = 'rotate(-90deg)';
    } else {
      header.setAttribute('aria-expanded', 'true');
      header.setAttribute('aria-label', 'Collapse section');
      bookmarksList.style.display = 'block';
      chevron.style.transform = 'rotate(0deg)';
    }
  });
  
  // Create bookmarks list container
  const bookmarksList = document.createElement('div');
  bookmarksList.id = 'bookmarks-list-sidebar';
  
  section.appendChild(header);
  section.appendChild(bookmarksList);
  
  return section;
}

/**
 * Injects the bookmarks section into the sidebar
 * @param {number} retryCount - Number of retries remaining
 */
async function injectBookmarksSidebar(retryCount = 10) {
  // Find the Chats section in the sidebar
  const chatsSection = findChatsSection();
  
  if (!chatsSection) {
    // Retry after a delay if sidebar not ready
    if (retryCount > 0) {
      setTimeout(() => injectBookmarksSidebar(retryCount - 1), 1000);
    }
    return;
  }
  
  // Check if bookmarks section already exists
  if (document.getElementById('bookmarks-section')) {
    return;
  }
  
  // Create bookmarks section
  const bookmarksSection = createBookmarksSection();
  
  // Insert before the Chats section
  chatsSection.parentNode.insertBefore(bookmarksSection, chatsSection);
  
  // Load and display bookmarks
  await updateBookmarksSidebar();
}

/**
 * Updates the bookmarks list in the sidebar
 */
async function updateBookmarksSidebar() {
  const bookmarksList = document.getElementById('bookmarks-list-sidebar');
  
  if (!bookmarksList) {
    return;
  }
  
  // Get bookmarks from storage
  const data = await chrome.storage.local.get('bookmarks');
  const bookmarks = data.bookmarks || [];
  
  // Clear existing list
  bookmarksList.innerHTML = '';
  
  // Get header to manage collapsed state
  const section = document.getElementById('bookmarks-section');
  const header = section?.querySelector('[aria-expanded]');
  
  if (bookmarks.length === 0) {
    // Collapse section when empty
    if (header) {
      header.setAttribute('aria-expanded', 'false');
      header.setAttribute('aria-label', 'Expand section');
      bookmarksList.style.display = 'none';
      const chevron = header.querySelector('svg');
      if (chevron) {
        chevron.style.transform = 'rotate(-90deg)';
      }
    }
    return;
  }
  
  // Expand section when there are bookmarks (if it was collapsed due to being empty)
  if (header && header.getAttribute('aria-expanded') === 'false') {
    header.setAttribute('aria-expanded', 'true');
    header.setAttribute('aria-label', 'Collapse section');
    bookmarksList.style.display = 'block';
    const chevron = header.querySelector('svg');
    if (chevron) {
      chevron.style.transform = 'rotate(0deg)';
    }
  }
  
  // Create bookmark items (newest first)
  const reversedBookmarks = [...bookmarks].reverse();
  reversedBookmarks.forEach((bookmark, index) => {
    const item = createSidebarBookmarkItem(bookmark, bookmarks.length - 1 - index);
    bookmarksList.appendChild(item);
  });
}

/**
 * Creates a bookmark item element for the sidebar
 * @param {Object} bookmark - The bookmark object with title and url
 * @param {number} index - The index of the bookmark in the array
 * @returns {HTMLElement} The bookmark item element
 */
function createSidebarBookmarkItem(bookmark, index) {
  const item = document.createElement('a');
  item.tabIndex = 0;
  item.setAttribute('data-fill', '');
  item.className = 'group __menu-item hoverable';
  item.setAttribute('draggable', 'true');
  item.href = bookmark.url;
  item.setAttribute('data-discover', 'true');
  
  const contentDiv = document.createElement('div');
  contentDiv.className = 'flex min-w-0 grow items-center gap-2.5 group-data-no-contents-gap:gap-0';
  
  const textDiv = document.createElement('div');
  textDiv.className = 'truncate';
  
  const span = document.createElement('span');
  span.dir = 'auto';
  span.textContent = bookmark.title || 'Untitled';
  
  textDiv.appendChild(span);
  contentDiv.appendChild(textDiv);
  
  // Trailing container for delete button
  const trailingPair = document.createElement('div');
  trailingPair.className = 'trailing-pair';
  
  const trailing = document.createElement('div');
  trailing.className = 'trailing highlight text-token-text-tertiary';
  
  const deleteBtn = document.createElement('button');
  deleteBtn.tabIndex = 0;
  deleteBtn.setAttribute('data-trailing-button', '');
  deleteBtn.className = '__menu-item-trailing-btn';
  deleteBtn.setAttribute('aria-label', 'Remove bookmark');
  deleteBtn.type = 'button';
  
  // Delete icon
  const deleteIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  deleteIcon.setAttribute('width', '20');
  deleteIcon.setAttribute('height', '20');
  deleteIcon.setAttribute('viewBox', '0 0 20 20');
  deleteIcon.setAttribute('fill', 'currentColor');
  deleteIcon.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  deleteIcon.className = 'icon';
  
  const iconPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  iconPath.setAttribute('d', 'M6.83333 4.16667H6.66667C6.75833 4.16667 6.83333 4.09167 6.83333 4V4.16667H13.1667V4C13.1667 4.09167 13.2417 4.16667 13.3333 4.16667H13.1667V5.83333H14.8333V4C14.8333 3.16667 14.1667 2.5 13.3333 2.5H6.66667C5.83333 2.5 5.16667 3.16667 5.16667 4V5.83333H6.83333V4.16667ZM16.6667 5.83333H3.33333C2.91667 5.83333 2.5 6.25 2.5 6.66667V7.5C2.5 7.59167 2.575 7.66667 2.66667 7.66667H4.05L4.58333 16.7583C4.61667 17.5667 5.28333 18.3333 6.09167 18.3333H13.9083C14.7167 18.3333 15.3833 17.5667 15.4167 16.7583L15.95 7.66667H17.3333C17.425 7.66667 17.5 7.59167 17.5 7.5V6.66667C17.5 6.25 17.0833 5.83333 16.6667 5.83333ZM13.7583 16.6667H6.24167L5.71667 7.66667H14.2833L13.7583 16.6667Z');
  
  deleteIcon.appendChild(iconPath);
  deleteBtn.appendChild(deleteIcon);
  
  // Handle delete click
  deleteBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Remove bookmark
    const data = await chrome.storage.local.get('bookmarks');
    const bookmarks = data.bookmarks || [];
    bookmarks.splice(index, 1);
    await chrome.storage.local.set({ bookmarks });
    
    // Update sidebar
    updateBookmarksSidebar();
    
    // Update button state if we're on this page
    const currentUrl = window.location.href;
    if (bookmark.url === currentUrl) {
      const button = document.getElementById('chatgpt-bookmark-btn');
      if (button) {
        button.style.opacity = '1';
        const icon = button.querySelector('path');
        if (icon) {
          icon.setAttribute('fill', 'none');
        }
      }
    }
    
    showNotification('Bookmark removed!');
  });
  
  trailing.appendChild(deleteBtn);
  trailingPair.appendChild(trailing);
  
  item.appendChild(contentDiv);
  item.appendChild(trailingPair);
  
  return item;
}


// Utility functions for the ChatGPT Bookmark extension

/**
 * Gets the title of the current chat
 * @returns {string} The chat title
 */
function getChatTitle() {
  // Try to get the chat title from the page
  // ChatGPT typically shows the title in the sidebar or page title
  const titleElement = document.querySelector('title');
  let title = titleElement ? titleElement.textContent : 'ChatGPT Conversation';
  
  // Remove " | ChatGPT" suffix if present
  title = title.replace(/\s*\|\s*ChatGPT\s*$/, '').trim();
  
  // If title is empty or generic, try to get first message
  if (!title || title === 'ChatGPT' || title === 'New chat') {
    const firstMessage = document.querySelector('[data-message-author-role="user"]');
    if (firstMessage) {
      title = firstMessage.textContent.substring(0, 50).trim();
      if (firstMessage.textContent.length > 50) {
        title += '...';
      }
    }
  }
  
  return title || 'ChatGPT Conversation';
}

/**
 * Shows a notification message
 * @param {string} message - The message to display
 */
function showNotification(message) {
  const notification = document.createElement('div');
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #10a37f;
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    z-index: 10000;
    font-family: sans-serif;
    font-size: 14px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    animation: slideIn 0.3s ease-out;
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => notification.remove(), 300);
  }, 2000);
}

/**
 * Injects CSS animations for notifications
 */
function injectStyles() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    
    @keyframes slideOut {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(400px);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);
}

// Inject styles when loaded
injectStyles();


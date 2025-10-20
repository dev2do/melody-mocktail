/**
 * Custom hook for chat time formatting utilities
 * Provides consistent time formatting across chat components
 */

export const useChatTimeFormatters = () => {
  /**
   * Format last seen timestamp into human-readable format
   * @param {number|null} timestamp - Unix timestamp in milliseconds
   * @param {boolean} isOnline - Whether the user is currently online
   * @returns {string} Formatted last seen text
   */
  const formatLastSeen = (timestamp, isOnline) => {
    if (isOnline) return "Online";
    if (!timestamp) return "Never seen";

    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 5) {
      return "Just now";
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else if (diffInDays < 7) {
      return `${diffInDays}d ago`;
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  return {
    formatLastSeen,
  };
};

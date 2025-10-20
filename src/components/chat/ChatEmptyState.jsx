import React from "react";

/**
 * Empty state component for chat conversations
 * @param {string} type - Type of empty state: 'search' | 'empty'
 * @param {string} searchQuery - Search query (used for search type)
 */
export function ChatEmptyState({ type = "empty", searchQuery = "" }) {
  if (type === "search") {
    return (
      <div className="flex items-center justify-center">
        <div className="bg-white rounded-md p-2 shadow-sm border border-gray-100  text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-md flex items-center justify-center">
            <svg
              className="w-8 h-8 text-blue-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">No results found</h3>
          <p className="text-sm text-gray-500 mb-4">
            No chats match &quot;{searchQuery}&quot;
          </p>
          <div className="space-y-2">
            <p className="text-xs text-gray-400">Try searching for:</p>
            <div className="flex flex-wrap gap-1 justify-center">
              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                Names
              </span>
              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                Properties
              </span>
              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                Locations
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 max-w-xs mx-auto text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-full flex items-center justify-center">
          <svg
            className="w-8 h-8 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        </div>
        <h3 className="font-semibold text-gray-900 mb-2">
          No conversations yet
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          Start connecting with property owners and roommates
        </p>
        <div className="text-xs text-gray-400">
          Your active chats will appear here
        </div>
      </div>
    </div>
  );
}

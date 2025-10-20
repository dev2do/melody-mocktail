import React from "react";
import { cn } from "@/lib/utils";
import { AvatarWithBadge } from "./AvatarWithBadge";
import { useChatTimeFormatters } from "./hooks/useChatTimeFormatters";

/**
 * Individual chat conversation item component
 * @param {Object} chat - Chat object with user details, messages, etc.
 * @param {boolean} isSelected - Whether this chat is currently selected
 * @param {function} onClick - Callback when chat is clicked
 * @param {string} currentUserId - Current user's ID
 * @param {Object} userStatus - Online status for the user {online: boolean, lastSeen: timestamp}
 * @param {function} formatTime - Function to format chat list timestamp
 */
export function ChatConversationItem({
  chat,
  isSelected,
  onClick,
  currentUserId,
  userStatus,
  formatTime,
}) {
  const { formatLastSeen } = useChatTimeFormatters();

  const user = chat.other_user_details || {};
  const lastMessage = chat.last_message;
  const unreadCount = chat.unread_count || 0;
  const hasUnread = unreadCount > 0;

  // Check if chat is recently active (within last 5 minutes)
  const lastActivityTime =
    chat.last_message_timestamp || chat.last_message?.timestamp || 0;
  const isRecentlyActive =
    lastActivityTime > 0 && Date.now() - lastActivityTime < 5 * 60 * 1000;

  // Get user online status
  const isOnline = userStatus?.online || false;
  const lastSeen = userStatus?.lastSeen;

  // Handle last message display
  let lastMsg = "No messages yet";
  let isNewRequest = false;

  // Check if chat has new requests and if they're more recent than last message
  if (
    chat.has_new_requests &&
    chat.new_requests &&
    chat.new_requests.length > 0
  ) {
    const latestRequest = chat.new_requests.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];

    const requestTime = new Date(latestRequest.createdAt).getTime();
    const messageTime = lastMessage?.timestamp || 0;

    if (requestTime > messageTime) {
      isNewRequest = true;
      const requestType =
        latestRequest.type === "rental"
          ? "Property Request"
          : latestRequest.type === "companion"
          ? "Travel Companion Request"
          : "Request";
      lastMsg = `${requestType}: ${
        latestRequest.post_title ||
        latestRequest.travelcompanion_name ||
        "New request"
      }`;
    }
  }

  if (!isNewRequest && lastMessage && lastMessage.content) {
    const isMyMessage = lastMessage.sender_id === currentUserId;

    // Handle property content (system-generated messages)
    if (
      typeof lastMessage.content === "object" &&
      lastMessage.content.properties &&
      lastMessage.content.properties.length > 0
    ) {
      const property = lastMessage.content.properties[0];
      const prefix = isMyMessage ? "You shared: " : "Shared ";
      lastMsg = `${prefix}${property.title || "Property listing"}`;
    } else if (typeof lastMessage.content === "string") {
      // Handle regular text messages
      lastMsg = isMyMessage
        ? `You: ${lastMessage.content}`
        : lastMessage.content;
    }
  }

  // Format time properly - prefer Firebase timestamp
  const displayTimestamp = lastActivityTime || lastMessage?.timestamp;
  const lastMsgTime = formatTime(displayTimestamp);

  // Determine badge type for avatar
  let badgeType = "none";
  let badgeCount = 0;

  if (hasUnread) {
    badgeType = "unread";
    badgeCount = unreadCount;
  } else if (isNewRequest) {
    badgeType = "request";
    badgeCount = chat.new_requests?.length || 1;
  } else if (isOnline) {
    badgeType = "online";
  }

  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center gap-3 rounded-lg px-3 py-2 mb-1 text-left transition-all duration-200",
        "hover:bg-white hover:shadow-sm cursor-pointer group",
        isSelected && "bg-white shadow-sm ring-1 ring-gray-200",
        hasUnread &&
          !isSelected &&
          "bg-blue-50/50 border border-blue-100",
        isNewRequest &&
          !isSelected &&
          "bg-orange-50/50 border border-orange-100",
        isRecentlyActive &&
          !hasUnread &&
          !isNewRequest &&
          !isSelected &&
          "bg-green-50/30 border border-green-100/50"
      )}
      onClick={onClick}
    >
      <AvatarWithBadge
        user={user}
        badgeType={badgeType}
        badgeCount={badgeCount}
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-0.5">
          <p
            className={cn(
              "text-xs truncate",
              hasUnread
                ? "font-bold text-gray-900"
                : isNewRequest
                ? "font-bold text-orange-900"
                : "font-medium text-gray-900"
            )}
          >
            {user.name || "Unknown User"}
          </p>
          <div className="flex items-center gap-1 ml-1 flex-shrink-0">
            {isOnline ? (
              lastMsgTime && (
                <span
                  className={cn(
                    "text-xs",
                    hasUnread ? "text-blue-600 font-medium" : "text-gray-500"
                  )}
                >
                  {lastMsgTime}
                </span>
              )
            ) : (
              <span className="text-xs text-gray-400">
                {formatLastSeen(lastSeen, isOnline)}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p
            className={cn(
              "text-xs truncate flex-1",
              hasUnread
                ? "text-gray-900 font-medium"
                : isNewRequest
                ? "text-orange-900 font-medium"
                : "text-gray-600"
            )}
          >
            {lastMsg}
          </p>
          {hasUnread ? (
            <div className="ml-2 flex-shrink-0">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            </div>
          ) : isNewRequest ? (
            <div className="ml-2 flex-shrink-0">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
            </div>
          ) : null}
        </div>
      </div>
    </button>
  );
}

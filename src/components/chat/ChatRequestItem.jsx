import React from "react";
import { cn } from "@/lib/utils";
import { AvatarWithBadge } from "./AvatarWithBadge";

/**
 * Individual chat request item component
 * @param {Object} request - Request object with sender_details, post_title, etc.
 * @param {boolean} isSelected - Whether this request is currently selected
 * @param {function} onClick - Callback when request is clicked
 * @param {function} formatTime - Function to format timestamp
 */
export function ChatRequestItem({ request, isSelected, onClick, formatTime }) {
  const user = request.sender_details || {};
  const requestTime = formatTime(request.createdAt);

  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center gap-3 rounded-md px-3 py-2 mb-1 text-left transition-all duration-200 hover:bg-white hover:shadow-sm cursor-pointer group",
        isSelected && "bg-white shadow-sm ring-1 ring-gray-200",
        !isSelected && "bg-orange-50/30 border border-orange-100/50"
      )}
      onClick={onClick}
    >
      <AvatarWithBadge user={user} badgeType="request-indicator" />

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-0.5">
          <p className="text-xs font-medium text-gray-900 truncate">
            {user.name || "Unknown User"}
          </p>
          <div className="flex items-center gap-1 ml-1 flex-shrink-0">
            <span className="text-xs text-gray-500">
              {requestTime || "2h ago"}
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-600 truncate flex-1">
            {request.post_title ||
              request.travelCompanion_name ||
              "Property request"}
          </p>
          <div className="ml-2 flex-shrink-0">
            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
          </div>
        </div>
      </div>
    </button>
  );
}

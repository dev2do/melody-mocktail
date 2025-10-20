import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAvatarColor } from "@/lib/utils";

/**
 * Avatar component with status badge indicators
 * @param {Object} user - User object with avatar, name, email
 * @param {string} badgeType - Type of badge: 'unread' | 'request' | 'online' | 'none'
 * @param {number} badgeCount - Count to display in badge (for unread/request types)
 * @param {string} size - Avatar size: 'sm' | 'md' | 'lg' (default: 'md')
 */
export function AvatarWithBadge({
  user,
  badgeType = "none",
  badgeCount = 0,
  size = "md",
}) {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-9 w-9",
    lg: "h-12 w-12",
  };

  const renderBadge = () => {
    switch (badgeType) {
      case "unread":
        return (
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-white">
            {badgeCount > 99 ? "99+" : badgeCount}
          </div>
        );

      case "request":
        return (
          <div
            className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-white"
            title="New Request"
          >
            {badgeCount || 1}
          </div>
        );

      case "online":
        return (
          <div
            className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-1 border-white"
            title="Online"
          />
        );

      case "request-indicator":
        return (
          <div
            className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-orange-500 rounded-full border-1 border-white"
            title="Request"
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="relative">
      <Avatar className={`${sizeClasses[size]} ring-1 ring-white shadow-sm`}>
        <AvatarImage
          src={user?.avatar || undefined}
          alt={user?.name || "User"}
        />
        <AvatarFallback
          style={{
            backgroundColor: getAvatarColor(user?.email || user?.name),
            color: "#fff",
            fontSize: "12px",
            fontWeight: "600",
          }}
        >
          {user?.name ? user.name[0] : "?"}
        </AvatarFallback>
      </Avatar>
      {renderBadge()}
    </div>
  );
}

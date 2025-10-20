"use client"; // 👈 REQUIRED for using useRouter in App Router

import React from "react";
import { useRouter } from "next/navigation"; // 👈 App Router version
import { MessageSquareText } from "lucide-react";
import NotificationSlider from "../../userDashbord/NotificationSlider/NotificationSlider";
import UserProfilePopover from "../../UserDashboardHome/UserProfilePopover";

/**
 * Component for authenticated user menu
 * Displays user profile, notifications, and messages for logged-in users
 */
const AuthenticatedUserMenu = ({
  isMobile = false,
  className = "",
}) => {
  const router = useRouter();

  const handleMessageClick = () => {
    router.push("/user/chat");
  };

  if (isMobile) {
    return (
      <div className={`${className}`}>
        <UserProfilePopover />
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-end gap-x-2 ${className}`}>
      {/* Notification Bell */}
      <div>
        <NotificationSlider />
      </div>

      {/* Messages Icon */}
      <div>
        <MessageSquareText
          className="text-gray-600 cursor-pointer hover:text-[#EE436B] transition-colors"
          role="button"
          tabIndex={0}
          aria-label="Messages"
          onClick={handleMessageClick}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleMessageClick();
            }
          }}
        />
      </div>

      {/* User Profile Dropdown */}
      <div>
        <UserProfilePopover />
      </div>
    </div>
  );
};

export default AuthenticatedUserMenu;

"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/store/useAuth2Store";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export default function UserProfileDrawer({ open, onOpenChange }) {
  const { user, dashboardStats, fetchingStats, logout, fetchDashboardStats } =
    useAuth();

  useEffect(() => {
    if (
      open &&
      !fetchingStats &&
      (!dashboardStats || !dashboardStats.userInfo)
    ) {
      fetchDashboardStats();
    }
  }, [open, dashboardStats, fetchingStats, fetchDashboardStats]);

  const handleLogout = () => {
    logout();
    onOpenChange(false);
    window.location.replace("/");
  };

  const userData = {
    name: user?.name || dashboardStats?.userInfo?.name || "User",
    email: user?.email || dashboardStats?.userInfo?.email || "",
  };

  const wishlistCount = dashboardStats?.totalWishlist || 0;
  const isLoadingUserData = fetchingStats && !dashboardStats?.userInfo;

  const handleLinkClick = () => {
    onOpenChange(false);
  };

  const NavItem = ({ href, icon, label, badge }) => (
    <Link
      href={href}
      onClick={handleLinkClick}
      className="flex items-center justify-between gap-2 py-2 px-2 rounded hover:bg-gray-100 transition-colors"
    >
      <div className="flex items-center gap-2">
        <Image src={icon} alt={label} width={20} height={20} />
        <span className="text-xs text-[#637381]">{label}</span>
      </div>
      {badge > 0 && (
        <span className="bg-[#FF563029] text-[#B71D18] text-[10px] min-w-[20px] h-5 px-1 flex items-center justify-center rounded">
          {badge}
        </span>
      )}
    </Link>
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="p-0 w-[260px] flex flex-col">
        <div className="flex flex-col h-full">
          {/* Header */}
          <SheetHeader className="p-2 pb-1">
            <div className="flex flex-col items-center">
              <div className="relative border border-[#EE436B] rounded-full mb-2">
                <Image
                  src="/svg/account.svg"
                  alt="User"
                  width={60}
                  height={60}
                  className="rounded-full border-2 border-white shadow-sm"
                />
              </div>
              {isLoadingUserData ? (
                <>
                  <div className="w-20 h-4 bg-gray-200 rounded animate-pulse mb-1" />
                  <div className="w-24 h-3 bg-gray-200 rounded animate-pulse" />
                </>
              ) : (
                <>
                  <SheetTitle className="text-xs font-semibold text-[#1C252E] mb-1">
                    {userData.name}
                  </SheetTitle>
                  <p className="text-[10px] text-[#637381]">{userData.email}</p>
                </>
              )}
            </div>
          </SheetHeader>

          {/* Nav */}
          <div className="flex-1 px-2 space-y-2 py-2">
            <NavItem href="/user/dashboard" icon="/svg/dashboard.svg" label="Dashboard" />
            <NavItem href="/user/profile" icon="/svg/user-custom.svg" label="Profile" />
            <NavItem
              href="/user/wishlist"
              icon="/svg/heart.svg"
              label="Wishlist"
              badge={wishlistCount}
            />
            <div className="flex items-center gap-2 py-2 px-2 rounded hover:bg-gray-100 transition-colors">
              <Image src="/svg/saveSearch.svg" alt="saved search" width={20} height={20} />
              <span className="text-xs text-[#637381]">Saved Search</span>
            </div>
          </div>

          {/* Logout */}
          <div className="p-2 pt-0">
            <button
              onClick={handleLogout}
              className="w-full py-2 rounded text-[#F54767] bg-[#EE436B0F] font-semibold text-xs hover:bg-[#EE436B1A] transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

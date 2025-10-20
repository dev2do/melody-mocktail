"use client";
import React, { useEffect, useState } from "react";
import { RxCross2 } from "react-icons/rx";
import Link from "next/link";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import Image from "next/image";
import { CreditCard } from "lucide-react";
import { useAuth } from "@/store/useAuth2Store";
import UserProfileDrawer from "../drawers/profile";

export default function UserProfilePopover() {
  const { user, dashboardStats, fetchingStats, logout, fetchDashboardStats } =
    useAuth();

  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile screen size
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);

    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  // Effect for scroll lock and data refresh
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";

    // Refresh stats when popover opens and we don't have recent data
    if (
      open &&
      !fetchingStats &&
      (!dashboardStats || !dashboardStats.userInfo)
    ) {
      fetchDashboardStats();
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [open, dashboardStats, fetchingStats, fetchDashboardStats]);

  const handleLogout = () => {
    logout();
    setOpen(false);
    window.location.replace("/");
  };

  // Get user data from store, fallback to dashboard stats if needed
  const userData = {
    name: user?.name || dashboardStats?.userInfo?.name || "User ",
    email: user?.email || dashboardStats?.userInfo?.email || "",
  };

  // Get wishlist count from dashboard stats
  const wishlistCount = dashboardStats?.totalWishlist || 0;

  // Loading state should only show while fetching and we have no data
  const isLoadingUserData = fetchingStats && !dashboardStats?.userInfo;

  // Render mobile drawer on mobile, popover on desktop
  if (isMobile) {
    return (
      <>
        <button
          onClick={() => setOpen(true)}
          className="w-9 h-9 rounded-full border-2 grid items-center overflow-hidden cursor-pointer"
          aria-label="Open user profile menu"
        >
          <Image
            src="/svg/account.svg"
            alt="User  profile avatar"
            width={36}
            height={36}
            className="object-cover w-full h-full"
          />
        </button>
        <UserProfileDrawer open={open} onOpenChange={setOpen} />
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className="w-9 h-9 rounded-full border-2 grid items-center  overflow-hidden cursor-pointer"
          aria-label="Open user profile menu"
        >
          <Image
            src="/svg/account.svg"
            alt="User  profile avatar"
            width={36}
            height={36}
            className="object-cover w-full h-full"
          />
        </button>
      </PopoverTrigger>

      <PopoverContent
        className="p-0 border-none w-[320px] -mr-5 z-50"
        align="end"
        sideOffset={10}
      >
        <div className="max-h-[80vh] overflow-y-auto flex flex-col justify-between bg-white shadow-lg">
          <div className="flex flex-col gap-2">
            <div className="p-4 flex flex-col items-center">
              <div className="w-full flex justify-end mb-4">
                <button
                  onClick={() => setOpen(false)}
                  className="text-[#EE436B] appearance-none border-none outline-none cursor-pointer focus:outline-none focus:ring-0"
                >
                  <RxCross2 className="w-6 h-6" />
                </button>
              </div>

              <div className="relative border-2 border-[#EE436B] rounded-full">
                <Image
                  src="/svg/account.svg"
                  alt="User  avatar"
                  width={92}
                  height={92}
                  className="rounded-full border-[3px] border-white shadow-md"
                />
              </div>

              {isLoadingUserData ? (
                <>
                  <div className="mt-2 w-24 h-6 bg-gray-200 rounded animate-pulse" />
                  <div className="mt-1 w-32 h-4 bg-gray-200 rounded animate-pulse" />
                </>
              ) : (
                <>
                  <h3 className="mt-2 font-semibold text-[#1C252E] text-lg">
                    {userData.name}
                  </h3>
                  <p className="text-sm text-[#637381]">{userData.email}</p>
                </>
              )}
            </div>

            {/* Credits Section */}
            <div className="px-6 flex justify-center">
              <div className="inline-flex items-center gap-2 rounded-lg px-3 py-2 border border-gray-200 bg-gray-50">
                <div className="w-5 h-5 bg-yellow-500 text-white rounded-full flex items-center justify-center flex-shrink-0">
                  <CreditCard className="h-3 w-3" />
                </div>
                <div className="flex items-center gap-1">
                    <div className="text-sm font-bold text-yellow-600">
                      {dashboardStats?.walletSummary?.credits || 0}
                    </div>
                  <p className="text-xs text-gray-600 leading-none">credits</p>
                </div>
              </div>
            </div>

            <div className="px-6 space-y-4 text-sm text-[#637381]">
              <Link
                href="/user/dashboard"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3"
              >
                <Image
                  src="/svg/dashboard.svg"
                  alt="Dashboard icon"
                  width={20}
                  height={20}
                  className="w-5 h-5"
                />
                <span>Dashboard</span>
              </Link>

              <Link
                href="/user/profile"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3"
              >
                <Image
                  src="/svg/user-custom.svg"
                  alt="Profile icon"
                  width={20}
                  height={20}
                  className="w-5 h-5"
                />
                <span>Profile</span>
              </Link>

              <Link
                href="/user/wishlist"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 relative"
              >
                <Image
                  src="/svg/heart.svg"
                  alt="Wishlist icon"
                  width={20}
                  height={20}
                  className="w-5 h-5"
                />
                <span>Wishlist</span>
                {wishlistCount > 0 && (
                  <div className="absolute -top-2 -right-2 bg-[#FF563029] text-[#B71D18] text-xs w-5 h-5 flex items-center justify-center rounded-[5px]">
                    {wishlistCount}
                  </div>
                )}
              </Link>

              <Link
                href="/user/saved-search"  // Assuming a route for Saved Search; adjust if needed
                onClick={() => setOpen(false)}
                className="flex items-center gap-3"
              >
                <Image
                  src="/svg/saveSearch.svg"
                  alt="Saved search icon"
                  width={20}
                  height={20}
                  className="w-5 h-5"
                />
                <span>Saved Search</span>
              </Link>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-[90%] mx-auto py-3 mt-10 mb-5 rounded-[10px] text-center text-[#F54767] bg-[#EE436B0F] font-semibold text-sm cursor-pointer"
          >
            Logout
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

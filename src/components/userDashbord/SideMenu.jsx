"use client";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import Link from "next/link";
import Cookies from "js-cookie";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import NotificationSlider from "./NotificationSlider/NotificationSlider";
import {
  LayoutDashboard,
  List,
  User,
  Heart,
  MessageSquare,
  CreditCard,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import Logo from "@/components/landing/logo2";

const navItems = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/user/dashboard",
    description: "Overview & stats",
  },
  {
    name: "My Listings",
    icon: List,
    path: "/user/listings/rentals?status=active",
    description: "Manage properties",
    badge: "3", // Example badge count
  },
  {
    name: "Profile",
    icon: User,
    path: "/user/profile",
    description: "Account settings",
  },
  {
    name: "Wishlist",
    icon: Heart,
    path: "/user/wishlist",
    description: "Saved properties",
    badge: "12",
  },
  {
    name: "Chat",
    icon: MessageSquare,
    path: "/user/chat",
    description: "Messages",
    badge: "2",
  },
  {
    name: "Payment History",
    icon: CreditCard,
    path: "/user/payment-history",
    description: "Transaction history",
  },
];

export default function SideMenu({ isMobile = false, onClose }) {
  const { setIsUserLoggedIn } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleLogout = () => {
    Cookies.remove("userToken");
    setIsUserLoggedIn(false);
    window.location.replace("/");
  };

  const handleNavigation = (path) => {
    router.push(path);
    if (isMobile && onClose) {
      onClose();
    }
  };
  return (
    <aside
      className={cn(
        "flex flex-col bg-gradient-to-b from-white via-gray-50/50 to-white border-r border-gray-200/80 shadow-xl backdrop-blur-sm transition-all duration-300 ease-in-out",
        isMobile ? "w-full h-full" : "w-full min-h-screen sticky top-0 z-30"
      )}
    >
      {/* Header */}
      <div className="px-6 py-6 border-b border-gray-100">
        {/* Mobile Header */}
        {isMobile && (
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Menu</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Logo */}
        <div className="flex items-center space-x-3 p-2 rounded-lg transition-all duration-200 hover:bg-gray-50">
          <div className="relative">
            <Logo />
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-6 py-4 overflow-y-auto">
        <nav className="space-y-1">
          {navItems.map((item, index) => {
            const IconComponent = item.icon;
            // Extract the base path without query parameters for comparison
            const itemBasePath = item.path.split('?')[0];
            const isActive =
              pathname === itemBasePath ||
              (item.name === "My Listings" && pathname.startsWith("/user/listings")) ||
              (pathname.startsWith(itemBasePath) &&
                itemBasePath !== "/user/dashboard");

            return (
              <div
                key={index}
                onClick={() => handleNavigation(item.path)}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-3 cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-sm",
                  isActive
                    ? "bg-gradient-to-r from-[#F91C5D]/10 via-[#F91C5D]/5 to-transparent text-[#F91C5D] shadow-sm border border-[#F91C5D]/20"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                {/* Active indicator */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-[#F91C5D] to-[#F91C5D]/70 rounded-r-full"></div>
                )}

                {/* Icon container */}
                <div
                  className={cn(
                    "relative flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-200",
                    isActive
                      ? "bg-[#F91C5D]/10 text-[#F91C5D] shadow-sm"
                      : "bg-gray-100 text-gray-500 group-hover:bg-gray-200 group-hover:text-gray-700"
                  )}
                >
                  <IconComponent className="w-5 h-5" />
                  {/* Pulse effect for active item */}
                  {isActive && (
                    <div className="absolute inset-0 rounded-lg bg-[#F91C5D]/20 animate-pulse"></div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "text-sm font-medium truncate transition-colors duration-200",
                          isActive ? "text-[#F91C5D]" : "text-gray-900"
                        )}
                      >
                        {item.name}
                      </p>
                      <p
                        className={cn(
                          "text-xs truncate transition-colors duration-200",
                          isActive ? "text-[#F91C5D]/70" : "text-gray-500"
                        )}
                      >
                        {item.description}
                      </p>
                    </div>

                    {/* Badge */}
                    {/* {item.badge && (
											<Badge 
												variant={isActive ? "default" : "secondary"}
												className={cn(
													"ml-2 h-5 px-2 text-xs font-medium",
													isActive 
														? "bg-[#F91C5D] text-white shadow-sm" 
														: "bg-gray-200 text-gray-600 group-hover:bg-gray-300"
												)}
											>
												{item.badge}
											</Badge>
										)} */}

                    {/* Chevron for active item */}
                    {isActive && (
                      <ChevronRight className="w-4 h-4 text-[#F91C5D]/70 ml-2" />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200/80 p-6 bg-gradient-to-r from-gray-50/50 to-white">
        <div className="space-y-3">
          {/* Notifications */}
          <div className="pb-2">
            <NotificationSlider title={"Notifications"} />
          </div>

          <Separator className="bg-gray-200" />

          {/* Logout */}
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full justify-start h-11 px-3 text-red-600 hover:bg-red-50 hover:text-red-700 transition-all duration-200 group"
          >
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-red-50 text-red-500 mr-3 group-hover:bg-red-100 transition-colors duration-200">
              <LogOut className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium">Sign Out</span>
          </Button>
        </div>
      </div>
    </aside>
  );
}

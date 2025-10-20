"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TbHome, TbList, TbBell, TbMessage, TbPlus } from "react-icons/tb";
import { useAuth } from "@/store/useAuth2Store";
import PostCreationModal from "@/components/modals/PostCreationModal";
import { useChatContext } from "@/contexts/ChatContext";
import MobileNotificationDrawer from "@/components/userDashbord/NotificationSlider/mobileNotificationDrawer";

const MobileBottomNavbar = () => {
  const pathname = usePathname();
  const { isAuthenticated, openAuthPopup } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = useState(false);
  const { isMobileChatOpen } = useChatContext();

  const navItems = [
    {
      name: "Home",
      icon: TbHome,
      href: "/",
      id: "home",
      requiresAuth: false,
    },
    {
      name: "My Listings",
      icon: TbList,
      href: "/user/listings",
      id: "listings",
      requiresAuth: true,
    },
    {
      name: "Add",
      icon: TbPlus,
      href: "/user/listings",
      id: "add",
      isCenter: true,
      requiresAuth: true,
    },
    {
      name: "Notifications",
      icon: TbBell,
      href: "/notifications",
      id: "notifications",
      requiresAuth: true,
    },
    {
      name: "Chat",
      icon: TbMessage,
      href: "/user/chat",
      id: "chat",
      requiresAuth: true,
    },
  ];

  const isActive = useMemo(() => {
    return (item) => {
      if (item.id === "notifications") {
        return isNotificationDrawerOpen;
      }
      if (item.href === "/") {
        return pathname === "/";
      }
      return pathname.startsWith(item.href);
    };
  }, [pathname, isNotificationDrawerOpen]);

  const handleNavigation = (item, e) => {
    if (item.requiresAuth && !isAuthenticated) {
      e.preventDefault();
      openAuthPopup();
      return;
    }

    if (item.id === "add") {
      e.preventDefault();
      setIsModalOpen(true);
      return;
    }

    if (item.id === "notifications") {
      e.preventDefault();
      setIsNotificationDrawerOpen((prev) => !prev);
      return;
    }
  };

  return (
    <>
      <div
        className={`fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 md:hidden h-16 transition-transform duration-300 ${
          isMobileChatOpen ? "translate-y-full" : "translate-y-0"
        }`}
        style={{
          // Promote to own layer to prevent flickering
          transform: isMobileChatOpen ? "translateY(100%) translateZ(0)" : "translateY(0) translateZ(0)",
          // Ensure no margin or padding collapse
          margin: 0,
          padding: 0,
        }}
      >
        <div className="flex items-center justify-around py-2 px-4 h-full">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);

            if (item.isCenter) {
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavigation(item, e)}
                  className="flex flex-col items-center justify-center -mt-6"
                >
                  <div className="bg-[#EE436B] p-3 rounded-full shadow-lg mb-1">
                    <Icon size={24} className="text-white" />
                  </div>
                  <span className="text-xs text-gray-600">{item.name}</span>
                </Link>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavigation(item, e)}
                className="flex flex-col items-center justify-center py-2 px-3 min-w-[60px]"
              >
                <Icon
                  size={20}
                  className={`mb-1 ${
                    active ? "text-[#EE436B]" : "text-gray-500"
                  }`}
                />
                <span
                  className={`text-xs ${
                    active ? "text-[#EE436B]" : "text-gray-600"
                  }`}
                >
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>

        <PostCreationModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      </div>

      <MobileNotificationDrawer
        open={isNotificationDrawerOpen}
        onOpenChange={setIsNotificationDrawerOpen}
      />
    </>
  );
};

export default MobileBottomNavbar;
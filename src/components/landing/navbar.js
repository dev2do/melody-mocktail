"use client";
import React, { useState, useEffect } from "react"; // Added useEffect for scroll prevention
import { TbBuildingCommunity, TbSearch, TbHome, TbUsers } from "react-icons/tb";
import { PiAirplaneTilt } from "react-icons/pi";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AdvertisePopup from "./AdvertisePopup";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

const navbar = [
  {
    name: "Rentals",
    icon: <TbBuildingCommunity />,
    path: "/rentals",
    submenu: [
      {
        name: "Find Rentals",
        icon: <TbSearch />,
        path: "/rentals/posting?view=list",
      },
      { name: "Find People", icon: <TbHome />, path: "/rentals/seeking" },
    ],
  },
  {
    name: "Travel",
    icon: <PiAirplaneTilt />,
    path: "/travel-companion",
    submenu: [
      {
        name: "Find Companions",
        icon: <TbUsers />,
        path: "/travel-companion/seeking",
      },
    ],
  },
  // other navbar items commented out...
];

const Navbar = ({ showAdvertisewithus = true, showNav = true }) => {
  const pathname = usePathname();
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  // Prevent background scroll when popup is open
  useEffect(() => {
    if (isPopupOpen) {
      document.body.classList.add("overflow-hidden"); // Lock body scroll
    } else {
      document.body.classList.remove("overflow-hidden"); // Unlock body scroll
    }

    // Cleanup on unmount
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [isPopupOpen]);

  const isActive = (path) => {
    return pathname.startsWith(path);
  };

  const openPopup = () => setIsPopupOpen(true);
  const closePopup = () => setIsPopupOpen(false);

  return (
    <>
      {/* Desktop Navigation */}
      <div className="w-full hidden md:flex items-center justify-between py-1 px-4 relative">
        {/* Navbar content aligned to the left */}
        {showNav && (
          <div className="flex justify-center items-center flex-grow">
            <NavigationMenu viewport={false}>
              <NavigationMenuList className="gap-1">
                {navbar.map((item, index) => (
                  <NavigationMenuItem key={index}>
                    <NavigationMenuTrigger
                      className={`flex items-center gap-1 transition-all cursor-pointer duration-300 ${
                        isActive(item.path)
                          ? "text-[#EE436B] bg-[#EE436B0F]"
                          : "text-[#525252] hover:text-[#EE436B]"
                      } h-auto p-0 px-3`}
                    >
                      {item.icon}
                      <span className="text-[14px]">{item.name}</span>
                    </NavigationMenuTrigger>

                    <NavigationMenuContent className="min-w-[200] max-w-4xl p-1 bg-white border border-grey-400 rounded-sm z-50 shadow-none">
                      <div className="flex flex-col flex-wrap">
                        {item.submenu.map((subItem, subIndex) => (
                          <NavigationMenuLink key={subIndex} asChild>
                            <Link
                              href={subItem.path}
                              className="flex items-start rounded-lg transition-all duration-200 cursor-pointer whitespace-nowrap group min-w-max w-full hover:text-black"
                            >
                              <div className="text-[11px] font-normal p-0 ">
                                {subItem.name}
                              </div>
                            </Link>
                          </NavigationMenuLink>
                        ))}
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
          </div>
        )}

        {/* "Advertise with us" aligned to the right with zoom animation */}
        {showAdvertisewithus && (
          <>
            <div
              className="absolute right-5 mt-5 text-[#525252] text-[11px] cursor-pointer whitespace-nowrap animate-zoomPulse select-none"
              title="Advertise with us"
              role="button" // Accessibility
              tabIndex={0} // Make focusable
              onClick={openPopup} // <-- UPDATED: Enable popup open
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openPopup();
                }
              }}
            >
              Advertise with us
            </div>
            
            {/* Advertise Popup Component */}
            <AdvertisePopup 
              isOpen={isPopupOpen}
              onClose={closePopup} // <-- UPDATED: Use local close handler
            />
          </>
        )}
      </div>

      {/* Animation styles */}
      <style jsx>{`
        @keyframes zoomPulse {
          0%, 100% {
            transform: scale(1);
            font-weight: 400;
            font-size: 11px;
            color: #525252;
          }
          50% {
            transform: scale(1.1);
            font-weight: 700;
            font-size: 13px;
            color: #ee436b;
          }
        }

        .animate-zoomPulse {
          animation: zoomPulse 3s ease-in-out infinite;
          transition: color 0.3s ease, font-weight 0.3s ease, font-size 0.3s ease;
        }

        .animate-zoomPulse:hover {
          animation-play-state: paused;
          color: #ee436b !important;
          font-weight: 700 !important;
          font-size: 13px !important;
        }
      `}</style>
    </>
  );
};

export default Navbar;

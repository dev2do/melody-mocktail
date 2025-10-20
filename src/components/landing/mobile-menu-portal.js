"use client";
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  TbBuildingCommunity,
  TbHome,
  TbSearch,
  TbUsers,
  TbX,
} from "react-icons/tb";
import { PiAirplaneTilt } from "react-icons/pi";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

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
];

const MobileMenuPortal = ({ isOpen, closeMobileMenu }) => {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Body scroll lock effect
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    // Cleanup function to restore scroll when component unmounts
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  const isActive = (path) => {
    return pathname.startsWith(path);
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 z-[9998]"
            onClick={closeMobileMenu}
          />

          {/* Mobile Menu */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="fixed top-0 left-0 h-full w-80 bg-white shadow-xl z-[9999] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Menu</h2>
              <button
                onClick={closeMobileMenu}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
              >
                <TbX size={20} className="text-gray-600" />
              </button>
            </div>

            {/* Menu Items */}
            <div className="p-4 space-y-1">
              {navbar.map((item, index) => (
                <div key={index} className="space-y-1">
                  {/* Main Category */}
                  <div
                    className={`flex items-center gap-3 p-3 rounded-lg transition-all cursor-pointer ${
                      isActive(item.path)
                        ? "text-[#EE436B] bg-[#EE436B]/10"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span className="font-medium">{item.name}</span>
                  </div>

                  {/* Submenu Items */}
                  <div className="ml-8 space-y-1">
                    {item.submenu.map((subItem, subIndex) => (
                      <Link
                        key={subIndex}
                        href={subItem.path}
                        onClick={closeMobileMenu}
                        className="flex items-center gap-3 p-2 rounded-lg text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-all"
                      >
                        <span className="text-base opacity-70">
                          {subItem.icon}
                        </span>
                        <span>{subItem.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default MobileMenuPortal;

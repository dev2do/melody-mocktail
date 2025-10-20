"use client";
import React, { useState } from "react";
import Logo from "./logo2";
import SearchBar from "./search-bar";
import UserInfo from "./user-info";
import Navbar from "@/components/landing/navbar";
import Banner from "@/components/landing/banner";
import MobileMenuPortal from "@/components/landing/mobile-menu-portal";
import { TbMenu2 } from "react-icons/tb";

const Header = ({ showSearchBar = false, isSticky = false }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };
  return (
      <div
        data-header
        className={`w-full header-container sticky top-0 z-header left-0 right-0  sticky-smooth transition-all duration-300 ease-out pb-2
          ${isSticky ? 'bg-white/95 backdrop-blur-md border-b border-gray-100' : 'bg-transparent'}`}
      >
      {/* Main Header Section */}
      <Banner />

      <div className="w-full flex flex-row items-center justify-between py-3 md:py-2 px-4 md:px-6 gap-2 md:gap-2">
        {/* Mobile Hamburger Menu - Only visible on mobile */}
        <div className="flex md:hidden w-auto items-center">
          <button
            onClick={toggleMobileMenu}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
          >
            <TbMenu2 size={20} className="text-gray-600" />
          </button>
        </div>

        <div className="w-auto flex-shrink-0 md:w-[30%]">
          <Logo />
        </div>
        <div className="flex-1 md:w-[40%] px-2 md:px-0">
          {showSearchBar && <SearchBar />}
        </div>
        <div className="w-auto flex-shrink-0 md:w-[30%] flex justify-end">
          <UserInfo />
        </div>
      </div>
      <Navbar showNav={isSticky} />

      {/* Mobile Menu Portal - renders outside header DOM */}
      <MobileMenuPortal
        isOpen={isMobileMenuOpen}
        closeMobileMenu={closeMobileMenu}
      />

      {/* Navbar Section - Full Width Below Header */}
      {/* {showSearchBar && (
        <div className="hidden w-full bg-white pb-2 px-2 md:px-0">
          <Navbar
            isMobileMenuOpen={isMobileMenuOpen}
            closeMobileMenu={closeMobileMenu}
          />
        </div>
      )} */}
    </div>
  );
};

export default Header;

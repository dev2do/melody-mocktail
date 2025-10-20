import React, { useEffect, useState, useRef } from "react";
import { useAuth } from "@/store/useAuth2Store";
import AuthenticatedUserMenu from "./UserInfo/AuthenticatedUserMenu";
import UnauthenticatedUserMenu from "./UserInfo/UnauthenticatedUserMenu";
import ListNeedsButton from "./UserInfo/ListNeedsButton";

import { TbHome, TbUsers } from "react-icons/tb";
import PostCreationDialog from "@/components/dialogs/PostCreationDialog";

const UserInfo = ({ className = "" }) => {
  const { isAuthenticated, openAuthPopup } = useAuth();

  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownOpen]);

  const handleListNeedsClick = () => {
    if (!isAuthenticated) {
      openAuthPopup();
      return;
    }
    setSelectedCategory(null);
    setDropdownOpen((prev) => !prev);
  };

  const handleOptionClick = (type) => {
    const categoryMap = {
      housing: "Housing",
      travel: "Travel Companion",
    };
    setSelectedCategory(categoryMap[type]);
    setDropdownOpen(false);
    setShowCategoryDialog(true);
  };

  const handleCreationDialogClose = () => {
    setShowCategoryDialog(false);
    setSelectedCategory(null);
  };

  const handleLogin = () => {
    openAuthPopup();
  };

  return (
    <div className={`flex items-center justify-end ${className}`}>
      {/* Desktop View */}
      <div className="hidden md:flex items-center cursor-pointer gap-2 relative">
        {/* Dropdown Trigger Button */}
        <ListNeedsButton
          onClick={handleListNeedsClick}
          className="bg-[#0f172a] text-white px-4 py-2 rounded-lg hover:bg-[#374151]"
          aria-haspopup="true"
          aria-expanded={dropdownOpen}
        />

        {/* Dropdown Menu with PostCreation options */}
        {dropdownOpen && (
          <div
            ref={dropdownRef}
            className="absolute top-full right-15 mt-2 w-80 bg-white rounded-2xl shadow-xl z-50 border border-gray-100"
          >
            {/* Options */}
            <div className="p-3 text-sm space-y-3 cursor-pointer">
              <button
                onClick={() => handleOptionClick("housing")}
                className="w-full p-3 bg-white border-2 cursor-pointer border-gray-200 rounded-xl hover:border-[#EE436B] hover:bg-pink-50 transition-all duration-200 flex items-center space-x-3 text-left"
              >
                <div className="w-10 h-10 bg-[#EE436B]/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <TbHome size={20} className="text-[#EE436B]" style={{ display: 'block' }} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 leading-5">Housing</h3>
                  <p className="text-xs text-gray-600">Post your property or find accommodation</p>
                </div>
              </button>

              <button
                onClick={() => handleOptionClick("travel")}
                className="w-full p-3 bg-white border-2 cursor-pointer border-gray-200 rounded-xl hover:border-[#EE436B] hover:bg-pink-50 transition-all duration-200 flex items-center space-x-3 text-left"
              >
                <div className="w-10 h-10 bg-[#EE436B]/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <TbUsers size={20} className="text-[#EE436B]" style={{ display: 'block' }} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 leading-5">Travel Companion</h3>
                  <p className="text-xs text-gray-600">Find buddies or offer to accompany</p>
                </div>
              </button>

              <button
                onClick={() => setDropdownOpen(false)}
                className="w-full mt-1 cursor-pointer p-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-700 font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end w-[6rem]">
          {isAuthenticated ? (
            <AuthenticatedUserMenu isMobile={false} />
          ) : (
            <UnauthenticatedUserMenu isMobile={false} onLoginClick={handleLogin} />
          )}
        </div>
      </div>

      {/* Follow-up Post Creation Dialog */}
      <PostCreationDialog
        isOpen={showCategoryDialog}
        onClose={handleCreationDialogClose}
        category={selectedCategory}
        defaultPostType="rental"
      />

      {/* Mobile View */}
      <div className="flex md:hidden">
        {isAuthenticated ? (
          <AuthenticatedUserMenu isMobile={true} />
        ) : (
          <UnauthenticatedUserMenu isMobile={true} onLoginClick={handleLogin} />
        )}
      </div>
    </div>
  );
};

export default UserInfo;

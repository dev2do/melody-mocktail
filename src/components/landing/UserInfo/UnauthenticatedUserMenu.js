import React from "react";
import { UserCircle2 } from "lucide-react";

/**
 * Component for unauthenticated user menu
 * Displays login button for non-logged-in users
 */
const UnauthenticatedUserMenu = ({ 
  isMobile = false, 
  onLoginClick,
  className = "" 
}) => {
  if (isMobile) {
    return (
      <div 
        onClick={onLoginClick}
        className={`cursor-pointer ${className}`}
        role="button"
        tabIndex={0}
        aria-label="Login to your account"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onLoginClick();
          }
        }}
      >
        <UserCircle2 
          size={40} 
          className="text-[#EE436B] hover:text-[#d63860] transition-colors" 
        />
      </div>
    );
  }

  return (
    <button
      onClick={onLoginClick}
      className={`border border-[#DDDDDD] bg-white text-[#EE436B] text-sm h-10 px-6 rounded-full hover:text-white hover:bg-[#EE436B] cursor-pointer flex items-center justify-center whitespace-nowrap transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#EE436B] focus:ring-opacity-50 ${className}`}
      aria-label="Login to your account"
    >
      Login
    </button>
  );
};

export default UnauthenticatedUserMenu;
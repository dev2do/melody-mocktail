import React from "react";
import Link from "next/link";
import { FaAnglesRight } from "react-icons/fa6";

const SeeMore = ({ 
  text = "See More", 
  href, 
  size = "small", 
  className = "", 
  onClick, // <- NEW
}) => {
  const sizeClasses = {
    small: "px-2 py-1 text-xs sm:px-4 sm:py-2 sm:text-sm",
    medium: "px-3 py-2 text-sm sm:px-6 sm:py-3 sm:text-base",
    large: "px-4 py-3 text-base sm:px-8 sm:py-4 sm:text-lg"
  };

  const selectedSizeClass = sizeClasses[size] || sizeClasses.medium;

  const buttonContent = (
    <div
      onClick={onClick}
      className={`flex items-center justify-center border-2 border-[#EE436B] ${selectedSizeClass} text-[#EE436B] font-medium transition-all duration-300 hover:scale-105 hover:bg-[#EE436B] hover:text-white cursor-pointer rounded-full ${className}`}
    >
      {text}
      <span className="ml-2">
        <FaAnglesRight />
      </span>
    </div>
  );

  if (href) {
    return (
      <Link href={href}>
        <div className="w-full flex justify-center">
          {buttonContent}
        </div>
      </Link>
    );
  }

  return (
    <div className="w-full flex justify-center">
      {buttonContent}
    </div>
  );
};

export default SeeMore;

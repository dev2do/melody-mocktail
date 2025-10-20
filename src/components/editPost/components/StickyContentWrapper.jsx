import React from "react";
import { useIsMobile } from "@/hooks/use-mobile";

const StickyContentWrapper = ({ 
  children, 
  headerOffset = "--edit-page-header-height", 
  additionalOffset = 0,
  zIndex = 40,
  backgroundColor = "bg-white",
  borderClasses = "border-t border-gray-100",
  className = ""
}) => {
  const isMobile = useIsMobile();

  const stickyTopStyle = {
    top: `calc(var(${headerOffset}, 64px) + ${additionalOffset}px)`
  };

  return (
    <div
      className={`sticky z-${zIndex} ${backgroundColor} ${borderClasses} pb-2 ${
        isMobile ? "pt-3 mb-1" : "pt-4"
      } ${className}`}
      style={stickyTopStyle}
    >
      {children}
    </div>
  );
};

export default StickyContentWrapper;
"use client";
import React from "react";
import { TbBuildingCommunity } from "react-icons/tb";
import { PiAirplaneTilt } from "react-icons/pi";
import { LuPartyPopper, LuMapPin, LuCalendarDays } from "react-icons/lu";
import { MdOutlineGavel } from "react-icons/md";

// Housing/Rental Loader
export const HousingLoader = ({ size = "md", message = "Finding your perfect home..." }) => {
  const sizeClasses = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-12 w-12",
    xl: "h-16 w-16"
  };

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div className="relative">
        <div className={`${sizeClasses[size]} animate-pulse text-[#EE436B]`}>
          <TbBuildingCommunity className="w-full h-full" />
        </div>
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#EE436B] rounded-full animate-ping"></div>
      </div>
      <div className="mt-4 flex items-center space-x-2">
        <div className="flex space-x-1">
          <div className="w-2 h-2 bg-[#EE436B] rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-[#EE436B] rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
          <div className="w-2 h-2 bg-[#EE436B] rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
        </div>
      </div>
      <p className="mt-2 text-sm text-gray-600">{message}</p>
    </div>
  );
};

// Travel Companion Loader
export const TravelLoader = ({ size = "md", message = "Finding your travel buddy..." }) => {
  const sizeClasses = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-12 w-12",
    xl: "h-16 w-16"
  };

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div className="relative">
        <div className={`${sizeClasses[size]} animate-spin text-[#EE436B]`}>
          <PiAirplaneTilt className="w-full h-full" />
        </div>
        <div className="absolute -bottom-1 -left-1 w-4 h-4 opacity-60">
          <LuMapPin className="w-full h-full text-[#EE436B] animate-pulse" />
        </div>
      </div>
      <div className="mt-4 flex items-center space-x-1">
        <div className="w-8 h-1 bg-[#EE436B] rounded-full animate-pulse"></div>
        <div className="w-4 h-1 bg-[#EE436B] rounded-full animate-pulse" style={{ animationDelay: "0.2s" }}></div>
        <div className="w-6 h-1 bg-[#EE436B] rounded-full animate-pulse" style={{ animationDelay: "0.4s" }}></div>
      </div>
      <p className="mt-2 text-sm text-gray-600">{message}</p>
    </div>
  );
};

// Legal Services Loader
export const LegalLoader = ({ size = "md", message = "Connecting you with legal experts..." }) => {
  const sizeClasses = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-12 w-12",
    xl: "h-16 w-16"
  };

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div className="relative">
        <div className={`${sizeClasses[size]} animate-bounce text-[#EE436B]`}>
          <MdOutlineGavel className="w-full h-full" />
        </div>
        <div className="absolute -top-2 -right-2 w-3 h-3 bg-gradient-to-r from-[#EE436B] to-[#FF6B8A] rounded-full animate-ping"></div>
      </div>
      <div className="mt-4 flex items-center space-x-2">
        <div className="w-6 h-6 border-2 border-[#EE436B] border-t-transparent rounded-full animate-spin"></div>
      </div>
      <p className="mt-2 text-sm text-gray-600">{message}</p>
    </div>
  );
};

// Events Loader
export const EventsLoader = ({ size = "md", message = "Loading amazing events..." }) => {
  const sizeClasses = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-12 w-12",
    xl: "h-16 w-16"
  };

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div className="relative">
        <div className={`${sizeClasses[size]} animate-pulse text-[#EE436B]`}>
          <LuPartyPopper className="w-full h-full" />
        </div>
        <div className="absolute -top-1 -left-1 w-3 h-3">
          <LuCalendarDays className="w-full h-full text-[#EE436B] animate-bounce" />
        </div>
      </div>
      <div className="mt-4 flex space-x-1">
        <div className="w-2 h-2 bg-[#EE436B] rounded-full animate-bounce"></div>
        <div className="w-2 h-2 bg-[#EE436B] rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
        <div className="w-2 h-2 bg-[#EE436B] rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
        <div className="w-2 h-2 bg-[#EE436B] rounded-full animate-bounce" style={{ animationDelay: "0.3s" }}></div>
      </div>
      <p className="mt-2 text-sm text-gray-600">{message}</p>
    </div>
  );
};

// General Platform Loader
export const PlatformLoader = ({ message = "Loading MelodyMocktail..." }) => {

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-[#EE436B] border-t-transparent rounded-full animate-spin"></div>
        <div className="absolute top-2 left-2 w-12 h-12 border-2 border-[#FF6B8A] border-b-transparent rounded-full animate-spin animate-reverse"></div>
      </div>
      <div className="mt-6 flex items-center space-x-2">
        <TbBuildingCommunity className="w-5 h-5 text-[#EE436B] animate-pulse" />
        <PiAirplaneTilt className="w-5 h-5 text-[#EE436B] animate-pulse" style={{ animationDelay: "0.2s" }} />
        <MdOutlineGavel className="w-5 h-5 text-[#EE436B] animate-pulse" style={{ animationDelay: "0.4s" }} />
        <LuPartyPopper className="w-5 h-5 text-[#EE436B] animate-pulse" style={{ animationDelay: "0.6s" }} />
      </div>
      <p className="mt-4 text-sm text-gray-600 font-medium">{message}</p>
    </div>
  );
};

// Card Skeleton Loader (for listing pages)
export const CardSkeletonLoader = ({ count = 6, type = "housing" }) => {
  const getIcon = () => {
    switch (type) {
      case "travel":
        return <PiAirplaneTilt className="w-6 h-6 text-[#EE436B]" />;
      case "legal":
        return <MdOutlineGavel className="w-6 h-6 text-[#EE436B]" />;
      case "events":
        return <LuPartyPopper className="w-6 h-6 text-[#EE436B]" />;
      default:
        return <TbBuildingCommunity className="w-6 h-6 text-[#EE436B]" />;
    }
  };

  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="w-full bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
          <div className="relative">
            <div className="w-full h-48 bg-gray-200 animate-pulse"></div>
            <div className="absolute top-4 left-4 flex items-center space-x-2">
              <div className="animate-pulse">{getIcon()}</div>
              <div className="w-16 h-4 bg-gray-300 rounded animate-pulse"></div>
            </div>
          </div>
          <div className="p-4 flex flex-col flex-1">
            <div className="flex justify-between items-start mb-2">
              <div className="w-3/4 h-5 bg-gray-300 rounded animate-pulse"></div>
              <div className="w-6 h-6 bg-gray-200 rounded-full animate-pulse"></div>
            </div>
            <div className="w-16 h-4 bg-blue-200 rounded-full animate-pulse mb-2"></div>
            <div className="w-full h-8 bg-gray-200 rounded animate-pulse mb-2"></div>
            <div className="w-2/3 h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
            <div className="flex flex-wrap gap-1 mb-3">
              <div className="w-12 h-5 bg-gray-200 rounded-full animate-pulse"></div>
              <div className="w-16 h-5 bg-gray-200 rounded-full animate-pulse"></div>
              <div className="w-14 h-5 bg-gray-200 rounded-full animate-pulse"></div>
              <div className="w-18 h-5 bg-gray-200 rounded-full animate-pulse"></div>
            </div>
            <div className="space-y-1 mb-3">
              <div className="w-3/4 h-3 bg-gray-200 rounded animate-pulse"></div>
              <div className="w-1/2 h-3 bg-gray-200 rounded animate-pulse"></div>
              <div className="w-2/3 h-3 bg-gray-200 rounded animate-pulse"></div>
            </div>
            <div className="mt-auto">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
                  <div className="w-16 h-8 bg-gray-200 rounded animate-pulse"></div>
                </div>
                <div className="w-12 h-8 bg-gray-200 rounded animate-pulse"></div>
              </div>
              <div className="w-full h-8 bg-[#EE436B] bg-opacity-20 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      ))}
    </>
  );
};

// Inline Spinner (for buttons and small spaces)
export const InlineSpinner = ({ size = "sm", color = "#EE436B" }) => {
  const sizeClasses = {
    xs: "h-3 w-3",
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8"
  };

  return (
    <div className={`${sizeClasses[size]} border-2 border-t-transparent rounded-full animate-spin`} 
         style={{ borderColor: `${color}40`, borderTopColor: color }}>
    </div>
  );
};

// Page Loader (full page loading)
export const PageLoader = ({ type = "general" }) => {
  const getLoader = () => {
    switch (type) {
      case "housing":
        return <HousingLoader size="xl" message="Loading housing options..." />;
      case "travel":
        return <TravelLoader size="xl" message="Finding travel companions..." />;
      case "legal":
        return <LegalLoader size="xl" message="Loading legal services..." />;
      case "events":
        return <EventsLoader size="xl" message="Loading events..." />;
      default:
        return <PlatformLoader size="xl" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-white bg-opacity-90 flex items-center justify-center z-50">
      <div className="text-center">
        {getLoader()}
      </div>
    </div>
  );
};
"use client";

import React, { useState } from "react";
import { MdFlight } from "react-icons/md";
import { Badge } from "@/components/ui/badge";
import {
  CardBadgesAndActions,
  CardFooterCTA,
} from "@/components/CTA/common-card-cta";

// Utility function to format date
const formatDate = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  const options = { month: "short", day: "numeric", year: "numeric" };
  return date.toLocaleDateString("en-US", options);
};

// Utility function to truncate posted by name
const truncatePostedBy = (name) => {
  if (!name) return "Unknown";
  return name.trim().split(/\s+/)[0];
};

// Utility function to display gender
const displayGender = (gender) => {
  return gender === "female" ? "F" : "M";
};

// Utility function to render preference tags
const PreferenceTag = ({ children, size = "small" }) => {
  const sizeConfig = {
    small: {
      fontSize: "0.65rem",
      padding: "px-1.5 py-0.5",
    },
    medium: {
      fontSize: "0.7rem",
      padding: "px-2 py-0.5",
    },
    large: {
      fontSize: "0.75rem",
      padding: "px-2 py-1",
    },
  };

  const config = sizeConfig[size];

  return (
    <Badge
      variant="secondary"
      className={` text-gray border-pink-200 ${config.padding}`}
      style={{ fontSize: config.fontSize }}
    >
      {children}
    </Badge>
  );
};

// Helper function to combine age and gender into a single tag
const getCombinedAgeGenderTag = (companion_preferences) => {
  const ageGroup = companion_preferences?.preferred_age_group;
  const gender = companion_preferences?.preferred_gender;

  if (ageGroup && gender) {
    const genderDisplay = gender.charAt(0).toUpperCase() + gender.slice(1);
    return `${ageGroup} ${genderDisplay}`;
  }

  if (ageGroup) return ageGroup;
  if (gender) return gender.charAt(0).toUpperCase() + gender.slice(1);

  return null;
};

// Helper function to get active companion preferences
const getActivePreferences = (companion_preferences) => {
  if (!companion_preferences) return [];

  const preferenceLabels = {
    share_luggage: "Share Luggage",
    elderly_assistance: "Elderly Assistance",
    general_companionship: "General Companionship",
    checkin_transit_help: "Check-in Help",
  };

  return Object.entries(companion_preferences)
    .filter(([key, value]) => value === true && preferenceLabels[key])
    .map(([key]) => preferenceLabels[key]);
};

export default function TravelCompanionCard({
  // Legacy data prop for backward compatibility
  data = {},

  onWishlistToggle = () => {},

  // New props system
  id = data.id || "",
  passenger_name = data.passenger_name || "",
  gender = data.gender || "",
  age = data.age || "",
  from = data.from || {},
  to = data.to || {},
  companion_preferences = data.companion_preferences || {},
  is_boosted = data.is_boosted || false,
  posted_by = data.posted_by || {},

  is_wishlisted = data.is_wishlisted || false,
  isNew = data.isNew || false,
  isPromoted = is_boosted,
  idvStatus = posted_by?.idvStatus,
  isWishlisted = is_wishlisted,
  redirectUrl = `/travel-companion/seeking/${id}`,
  openInNewTab = true,
  handleWishlist = onWishlistToggle,
  handleMoreDetails = null,
  size = "small",
  itemType = "travelCompanion",
  isHovered = false,
  isActive = false,
  user_id = data.user_id || "",

  status = ""
}) {
  const [localWishlistState, setLocalWishlistState] = useState(isWishlisted);

  // Handler for more details button
  

  const handleMoreDetailsClick = (e) => {
    e.stopPropagation();
    if (handleMoreDetails) {
      handleMoreDetails(e);
      return;
    }
    if (!redirectUrl) return;
    if (openInNewTab) {
      window.open(redirectUrl, "_blank", "noopener,noreferrer");
    } else {
      window.location.href = redirectUrl;
    }
  };

  const handleWishlistClick = (e) => {
    e.stopPropagation();
    handleWishlist(e);
  };

  // 👈 UPDATED: Now calls parent's handleWishlist after local update (triggers page refetch)
  const handleWishlistSuccess = (newWishlistState) => {
    setLocalWishlistState(newWishlistState);
    
    // 👈 NEW: Forward to parent to trigger refetch (e.g., in WishlistTravelCompanionsPage)
    if (handleWishlist) {
      handleWishlist(); // This calls the parent's callback (e.g., fetchWishlistTravelCompanions())
      console.log(`Wishlist success in TravelCompanionCard - calling parent refetch for ID: ${id}, New State: ${newWishlistState}`); // 👈 DEBUG: Remove in production
    }
  };

  const getSizeClasses = () => {
    const getContainerClasses = (baseClasses) => {
      let classes = baseClasses;

      if (isActive || isHovered) {
        classes += "shadow-2xl transform scale-[1.02]";
      } else {
        classes += " border border-transparent";
      }

      classes += " transition-all duration-200 ease-in-out";

      return classes;
    };

    switch (size) {
      case "medium":
        return {
          container: getContainerClasses(
            "bg-white rounded-lg overflow-hidden w-[22rem] h-[22rem] cursor-pointer flex flex-col mx-auto shadow-lg transition-shadow flex-shrink-0 relative"
          ),
          headerHeight: "h-[6rem]",
          fontSize: "0.7rem",
          padding: "p-[0.5rem] sm:p-[0.75rem] md:p-[1rem]",
          spacing: "space-y-1.5",
          contentLayout: "flex-1 flex flex-col justify-between",
        };
      case "large":
        return {
          container: getContainerClasses(
            "bg-white rounded-md overflow-hidden w-full max-w-[40rem] h-[13rem] cursor-pointer flex mx-auto border border-gray-200 shadow-sm relative"
          ),
          headerHeight: "h-full",
          fontSize: "0.7rem",
          padding: "w-1/2 p-[0.75rem]",
          spacing: "space-y-[0.5rem]",
          contentLayout: "flex flex-col justify-between",
        };
      default: // small
        return {
          container: getContainerClasses(
            "bg-white rounded-lg overflow-hidden w-[18rem] h-[19rem] cursor-pointer flex flex-col mx-auto shadow-md transition-shadow flex-shrink-0 relative"
          ),
          headerHeight: "h-[5rem]",
          fontSize: "0.68rem",
          padding: "p-[0.5rem]",
          spacing: "space-y-[0.375rem]",
          contentLayout: "",
        };
    }
  };

  const sizeClasses = getSizeClasses();

  return (
    <article
      className={sizeClasses.container}
      style={{ fontSize: sizeClasses.fontSize }}
    >
      {(status === "expired" || status === "disabled") && (
  <div className="absolute inset-0 bg-gray-400/30 flex  left-0 top-0 z-10 rounded-lg">
    <span className="text-gray-900 text-sm  bg-gray-400 px-2 py-0.5 h-6 rounded-br-[10px] w-auto">
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  </div>
)}

      {/* Header Section */}
      <div
        className={`relative ${sizeClasses.headerHeight} bg-gradient-to-br from-[#EE436B]/5 to-[#009CFF]/10 flex flex-col justify-center`}
      >
        <CardBadgesAndActions
          id={id}
          itemType={`${itemType}_id`}
          isWishlisted={localWishlistState}
          onWishlistSuccess={handleWishlistSuccess} // 👈 This forwards to WishlistComponent's onSuccess
          onWishlistClick={handleWishlistClick}
          shareUrl={redirectUrl}
          shareTitle={`${passenger_name} - Travel Companion`}
          isPromoted={isPromoted}
          isNew={isNew}
          size={size}
          idvStatus={idvStatus}
          status={status}
          postOwnerId={user_id}

        />

        {/* Traveler Info */}
        <div className={`${sizeClasses.padding} text-center`}>
          <p
            className={`${
              size === "medium" ? "text-[0.75rem]" : "text-[0.65rem]"
            } font-medium text-gray-600 mb-1`}
          >
            Traveler Name
          </p>
          <p
            className={`${
              size === "medium" ? "text-[1rem]" : "text-[0.9rem]"
            } font-bold text-black line-clamp-1`}
          >
            {passenger_name},{" "}
            <span className="font-normal">
              {age} {displayGender(gender)}
            </span>
          </p>
        </div>
      </div>

      {/* Content Section */}
      <div
        className={`${sizeClasses.padding} ${sizeClasses.spacing} ${
          sizeClasses.contentLayout || "flex-1 flex flex-col justify-between"
        }`}
      >
        {/* Flight Route */}
        <div className="flex-1">
          <div className="flex justify-between items-center mb-2">
            <span
              className={`${
                size === "medium" ? "text-[1rem]" : "text-[0.9rem]"
              } font-bold`}
            >
              ({from?.airport_code})
            </span>
            <div className="flex items-center gap-1 text-gray-500">
              <span className={`text-[0.7rem]`}>{">>>"}</span>
              <span className="text-black mx-2 rotate-90 text-[1.2rem]">
                <MdFlight />
              </span>
              <span className={`text-[0.7rem]`}>{">>>"}</span>
            </div>
            <span
              className={`${
                size === "medium" ? "text-[1rem]" : "text-[0.9rem]"
              } font-bold`}
            >
              ({to?.airport_code})
            </span>
          </div>

          <div className="flex justify-between mb-1">
            <p
              className={`${
                size === "medium" ? "text-[0.9rem]" : "text-[0.8rem]"
              } font-semibold line-clamp-1`}
            >
              {from?.city}
            </p>
            <p
              className={`${
                size === "medium" ? "text-[0.9rem]" : "text-[0.8rem]"
              } font-semibold line-clamp-1`}
            >
              {to?.city}
            </p>
          </div>

          <div className="flex justify-between text-gray-500">
            <p
              className={`${
                size === "medium" ? "text-[0.7rem]" : "text-[0.65rem]"
              } line-clamp-1`}
            >
              {formatDate(from?.date)}, {from?.time}
            </p>
            <p
              className={`${
                size === "medium" ? "text-[0.7rem]" : "text-[0.65rem]"
              } line-clamp-1`}
            >
              {formatDate(to?.date)}, {to?.time}
            </p>
          </div>
        </div>

        {/* Preferences Section */}
        {(getCombinedAgeGenderTag(companion_preferences) ||
          getActivePreferences(companion_preferences).length > 0) && (
          <div className="flex-1">
            <p
              className={`${
                size === "medium" ? "text-[0.75rem]" : "text-[0.7rem]"
              } font-medium text-gray-600 mb-2`}
            >
              Preferences
            </p>
            <div
              className="flex flex-wrap gap-1.5 overflow-hidden"
              style={{
                maxHeight:
                  size === "medium"
                    ? "3rem"
                    : size === "large"
                    ? "3.2rem"
                    : "2.9rem",
                lineHeight: "1.2",
              }}
            >
              {/* Combined Age and Gender Tag */}
              {getCombinedAgeGenderTag(companion_preferences) && (
                <PreferenceTag size={size}>
                  {getCombinedAgeGenderTag(companion_preferences)}
                </PreferenceTag>
              )}

              {/* Active Preferences Tags */}
              {getActivePreferences(companion_preferences).map(
                (preference, index) => (
                  <PreferenceTag key={index} size={size}>
                    {preference}
                  </PreferenceTag>
                )
              )}
            </div>
          </div>
        )}

        {/* Footer with CTA */}
        <div className="mt-auto">
          <CardFooterCTA
            postedBy={truncatePostedBy(posted_by?.name)}
            postedDate={formatDate(from?.date)}
            price=""
            onViewDetails={handleMoreDetailsClick}
            size={size}
            label="Published On"
            value={formatDate(from?.date)}
          />
        </div>
      </div>
    </article>
  );
}

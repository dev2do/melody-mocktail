"use client";

import React, { useState } from "react";
import { Calendar, Users, DollarSign, Home, MapPin } from "lucide-react";
import {
  CardBadgesAndActions,
  CardFooterCTA,
} from "@/components/CTA/common-card-cta";

// Utility function to format date
const formatDate = (date) => {
  if (!date || date === "N/A" || date === "") return "Not specified";
  return date;
};

// Utility function to format budget
const formatBudget = (budget) => {
  return `${budget}`;
};

// Utility function to get location names from locations array
const getLocationNames = (locations) => {
  if (!locations || !Array.isArray(locations.locations)) return "Not specified";
  const names = locations.locations.map(loc => loc.name).filter(Boolean);
  return names.length > 0 ? names.join(", ") : "Not specified";
};

export default function RentalSeekingCards({
  // Legacy data prop for backward compatibility
  data = {},
  onWishlistToggle = () => {},

  // New props system with fallback to data fields
  id = data.id || "",
  locations = data.preferred_location || {}, // updated to match API response structure
  moveInDate = data.preferred_move_in_date || "",
  gender = data.preferred_gender || "",
  roomType = data.room_type || "",
  budget = data.rent_budget || "",
  people = data.preferred_no_of_people || "",
  postedOn = data.published_at || "",
  isPromoted = data.is_boosted || false,
  idvStatus = data.posted_by?.idvStatus || "unverified",
  // Wishlist flags
  is_wishlisted = data.is_wishlisted || false,
  isWishlisted = data.isWishlisted || is_wishlisted || false,
  redirectUrl = `/rentals/seeking/${id}`,
  openInNewTab = true,
  handleWishlist = onWishlistToggle,
  handleMoreDetails = null,
  size = "small",
  idKey = "propertySeeking_id",
  status= "",
  user_id = data.user_id || "",
}) 
{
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
    
    // 👈 NEW: Forward to parent to trigger refetch (e.g., in WishlistSeekingPage)
    if (handleWishlist) {
      handleWishlist(); // This calls the parent's callback (e.g., fetchWishlistSeeking())
      console.log(`Wishlist success in RentalSeekingCards - calling parent refetch for ID: ${id}, New State: ${newWishlistState}`); // 👈 DEBUG: Remove in production
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case "medium":
        return {
          container:
            "bg-white rounded-lg overflow-hidden w-[22rem] h-[22rem] shadow-lg transition-shadow cursor-pointer flex flex-col mx-auto flex-shrink-0 relative",
          headerHeight: "h-[6rem]",
          fontSize: "0.7rem",
          padding: "p-[0.5rem] sm:p-[0.75rem] md:p-[1rem]",
          spacing: "space-y-1.5",
        };
      default: // small
        return {
          container:
            "bg-white rounded-lg overflow-hidden w-[18rem] h-[19rem] shadow-md transition-shadow cursor-pointer flex flex-col mx-auto flex-shrink-0 relative",
          headerHeight: "h-[5rem]",
          fontSize: "0.68rem",
          padding: "p-[0.5rem] sm:p-[0.75rem]",
          spacing: "space-y-1",
        };
    }
  };

  const sizeClasses = getSizeClasses();

  const propertyDetails = [
    { icon: Calendar, label: "Move in Date", value: formatDate(moveInDate) },
    { icon: Users, label: "Gender Preferance", value: gender || "Any" },
    { icon: DollarSign, label: "Budget", value: formatBudget(budget) },
    { icon: Users, label: "Sharing With", value: people || "Not specified" },
  ];

  const roomTypeDetail = {
    icon: Home,
    label: "Looking for",
    value: roomType || "Any",
  };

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
        className={`relative ${sizeClasses.headerHeight} bg-gradient-to-br from-[#EE436B]/5 to-[#009CFF]/10 flex items-center justify-center`}
      >
        <CardBadgesAndActions
          id={id}
          itemType={idKey}
          isWishlisted={localWishlistState}
          onWishlistSuccess={handleWishlistSuccess} // 👈 This forwards to WishlistComponent's onSuccess
          onWishlistClick={handleWishlistClick}
          shareUrl={redirectUrl}
          shareTitle={locations || "Rental Seeking Post"}
          isPromoted={isPromoted}
          size={size}
          idvStatus={idvStatus}
          status={status}
          postOwnerId={user_id}

        />

        {/* Title and Location */}
        <div className={`${sizeClasses.padding} text-center w-full`}>
          <div className="w-full">
            <p
              className={`${
                size === "medium" ? "text-[0.75rem]" : "text-[0.65rem]"
              } font-medium text-gray-600 mb-1`}
            >
              City
            </p>
            <p
              className={`${
                size === "medium" ? "text-[1rem]" : "text-[0.8rem]"
              } font-semibold text-gray-900 line-clamp-1 whitespace-nowrap overflow-hidden text-ellipsis`}
            >
              {locations.city || "Flexible"}
            </p>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div
        className={`${sizeClasses.padding} ${sizeClasses.spacing} flex-1 flex flex-col justify-between`}
      >
        {/* Room Type - Full Width */}
        <div className="flex items-center gap-1.5 mb-1.5">
          <div
            className={`${
              size === "medium" ? "w-[2rem] h-[2rem]" : "w-[1.5rem] h-[1.5rem]"
            } flex items-center justify-center bg-gray-100 rounded-full flex-shrink-0`}
          >
            <roomTypeDetail.icon
              className={`${
                size === "medium"
                  ? "h-[1rem] w-[1rem]"
                  : "h-[0.75rem] w-[0.75rem]"
              } text-gray-600`}
            />
          </div>
          <div className="min-w-0 flex-1">
            <p
              className={`${
                size === "medium" ? "text-[0.65rem]" : "text-[0.6rem]"
              } text-gray-500 leading-tight`}
            >
              {roomTypeDetail.label}
            </p>
            <p
              className={`${
                size === "medium" ? "text-[0.75rem]" : "text-[0.65rem]"
              } font-medium text-gray-900 line-clamp-1`}
            >
              {roomTypeDetail.value}
            </p>
          </div>
        </div>

        {/* Preferred Locations */}
        <div className="flex items-center gap-1 sm:gap-1.5 mb-1.5">
          <div
            className={`${
              size === "medium"
                ? "w-[2rem] h-[2rem]"
                : "w-[1.5rem] h-[1.5rem]"
            } flex items-center justify-center bg-gray-100 rounded-full flex-shrink-0`}
          >
            <MapPin
              className={`${
                size === "medium"
                  ? "h-[1rem] w-[1rem]"
                  : "h-[0.75rem] w-[0.75rem]"
              } text-gray-600`}
            />
          </div>
          <div className="min-w-0 flex-1">
            <p
              className={`${
                size === "medium" ? "text-[0.65rem]" : "text-[0.6rem]"
              } text-gray-500 leading-tight`}
            >
              Preferred Locations
            </p>
            <p
              className={`${
                size === "medium" ? "text-[0.75rem]" : "text-[0.65rem]"
              } font-medium text-gray-900 line-clamp-2`}
              title={getLocationNames(locations)}
            >
              {getLocationNames(locations)}
            </p>
          </div>
        </div>

        {/* Other Property Details Grid */}
        <div
          className={`grid grid-cols-2 gap-1 sm:gap-${
            size === "medium" ? "1.5" : "1"
          } md:gap-${size === "medium" ? "2" : "1.5"}`}
        >
          {propertyDetails.map(({ icon: Icon, label, value }, index) => (
            <div key={index} className="flex items-center gap-1 sm:gap-1.5">
              <div
                className={`${
                  size === "medium"
                    ? "w-[2rem] h-[2rem]"
                    : "w-[1.5rem] h-[1.5rem]"
                } flex items-center justify-center bg-gray-100 rounded-full flex-shrink-0`}
              >
                <Icon
                  className={`${
                    size === "medium"
                      ? "h-[1rem] w-[1rem]"
                      : "h-[0.75rem] w-[0.75rem]"
                  } text-gray-600`}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={`${
                    size === "medium" ? "text-[0.65rem]" : "text-[0.6rem]"
                  } text-gray-500 leading-tight`}
                >
                  {label}
                </p>
                <p
                  className={`${
                    size === "medium" ? "text-[0.75rem]" : "text-[0.65rem]"
                  } font-medium text-gray-900 line-clamp-1`}
                >
                  {value}
                </p>
              </div>
            </div>
          ))}
        </div>

        <CardFooterCTA
          postedDate={formatDate(postedOn)}
          onViewDetails={handleMoreDetailsClick}
          size={size}
          label="Published On"
          value={formatDate(postedOn)}
        />
      </div>
    </article>
  );
}

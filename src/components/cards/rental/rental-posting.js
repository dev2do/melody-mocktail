"use client";

import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Bed, Bath, Square } from "lucide-react";
import { IoCarOutline } from "react-icons/io5";
import { IoIosBicycle, IoIosWalk } from "react-icons/io";
import CardCarousel from "@/components/carousels/card-image-carousel";
import AmenityRenderer from "@/components/amenities/amenityrenderer";
import {
  CardBadgesAndActions,
  CardFooterCTA,
} from "@/components/CTA/common-card-cta";

// Utility function to format distance metrics
const formatDistanceMetric = (duration) => {
  if (!duration || duration === "N/A" || duration === "") return null;

  // Convert formats like "2 days 5 hours 6 minutes" to "2d 5h 6m"
  return duration
    .replace(/\b(\d+)\s*days?\b/g, "$1d")
    .replace(/\b(\d+)\s*hours?\b/g, "$1h")
    .replace(/\b(\d+)\s*minutes?\b/g, "$1m")
    .replace(/\b(\d+)\s*mins?\b/g, "$1m")
    .replace(/\s+/g, " ")
    .trim();
};

// Utility function to truncate title to maximum 2 words
const truncateTitle = (title, maxWords = 2) => {
  if (!title) return "";
  const words = title.trim().split(/\s+/);
  return words.slice(0, maxWords).join(" ");
};

// Utility function to format property and rental types
const formatPropertyType = (type) => {
  if (!type || type === "N/A" || type === "") return "Not specified";
  return type.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
};

export default function RentalCard({
  // Legacy data prop for backward compatibility
  data = {},
  onWishlistToggle = () => {},

  // New props system with enhanced rental type support
  images = [],
  title = "",
  distance = "",
  beds = 0,
  baths = 0,
  area = "",
  price = "",
  isPromoted = false,
  isNew = false,
  // Get from data prop - explicitly handle is_wishlisted from API data
  is_wishlisted = data.is_wishlisted || false,
  isWishlisted = data.isWishlisted || is_wishlisted || false,
  redirectUrl = "",
  openInNewTab = true,
  handleWishlist = onWishlistToggle,
  handleMoreDetails: handleMoreDetailsProp = null,
   idvStatus = data.idvStatus || data.posted_by?.idvStatus || "unverified",
  size = "small",
  amenities = [],
  postedBy = "",
  distanceMetrics = {
    car: "",
    bicycle: "",
    walk: "",
  },
  isHovered = false,
  isActive = false,
  id = "",
  itemType = "property_id",
  propertyType = "",
  rentalType = "",
  user_id = data.user_id || "",

  // Enhanced props for new unified schema
  transformedData = null, // Accept full transformed data object
  roomComposition = null,
  pricing = null,
  bedBathInfo = null,
  metadata = null,
  status =data.status
}) {
  const [localWishlistState, setLocalWishlistState] = useState(isWishlisted);
  const [shouldPrefetchImages, setShouldPrefetchImages] = useState(false);

  // Use transformedData if provided, otherwise use individual props
  const effectiveData = transformedData || {
    id, title, images, price, beds, baths, area, 
    rentalType, propertyType, amenities, postedBy,
    isPromoted, isNew, redirectUrl,
    roomComposition, pricing, bedBathInfo, metadata
  };
  
  // Extract enhanced data from transformedData if available
  const {
    roomComposition: roomComp = roomComposition,
    pricing: pricingData = pricing,
    bedBathInfo: bedBathData = bedBathInfo,
  } = effectiveData;
  

  // Determine display strategy based on rental type and room composition
  const getDisplayStrategy = () => {
    if (!effectiveData.rentalType) return "property";
    
    switch (effectiveData.rentalType) {
      case "entire_property":
        return "property";
      case "single_room":
        return roomComp?.isSharedProperty ? "shared_room" : "single_room";
      case "multiple_rooms":
        return roomComp?.isMixedProperty ? "mixed_rooms" : 
               (roomComp?.isSharedProperty ? "shared_rooms" : "single_rooms");
      default:
        return "property";
    }
  };
  
  const displayStrategy = getDisplayStrategy();

  // Determine CardFooterCTA label based on rental type and room configuration
  const getCardFooterLabel = () => {
    const rentalType = effectiveData.rentalType;
    
    switch (rentalType) {
      case "entire_property":
      case "entire_apartment":
        return "price";
      
      case "single_room":
        return "price";
      
      case "shared_room":
        // For shared rooms, check if there are multiple rooms
        const roomCount = roomComp?.totalRoomCount || 
                         bedBathData?.rooms?.total || 
                         (effectiveData.roomDetails && effectiveData.roomDetails.length) || 
                         1;
        return roomCount > 1 ? "starts from" : "price";
      
      case "multiple_rooms":
        return "starts from";
      
      default:
        return "price";
    }
  };

  const footerLabel = getCardFooterLabel();

  // Handler for more details button
  const handleMoreDetails = (e) => {
    e.stopPropagation();
    if (handleMoreDetailsProp) {
      handleMoreDetailsProp(e);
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
    
    // 👈 NEW: Forward to parent to trigger refetch (e.g., in WishlistRentalsPage)
    if (handleWishlist) {
      handleWishlist(); // This calls the parent's callback (e.g., fetchWishlistRentals())
      console.log(`Wishlist success in RentalCard - calling parent refetch for ID: ${id}, New State: ${newWishlistState}`); // 👈 DEBUG: Remove in production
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
            "bg-white rounded-lg overflow-hidden w-[22rem] h-[22rem] cursor-pointer flex flex-col mx-auto shadow-lg transition-shadow flex-shrink-0 relative "
          ),
          imageHeight: "h-[9rem] flex-shrink-0",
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
          imageHeight: "h-full",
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
          imageHeight: "h-[8rem]",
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
      onMouseEnter={() => setShouldPrefetchImages(true)}
    >
       {(status === "expired" || status === "disabled") && (
  <div className="absolute inset-0 bg-gray-400/30 flex  left-0 top-0 z-10 rounded-lg">
    <span className="text-gray-900 text-sm  bg-gray-400 px-2 py-0.5 h-6 rounded-br-[10px] w-auto">
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  </div>
)}
      {size === "large" ? (
        // Large Layout - Horizontal
        <>
          {/* Image Carousel Section - Large */}
          <div className="relative w-1/2">
            <div className={`relative ${sizeClasses.imageHeight}`}>
              <CardCarousel
                images={images}
                className="h-full"
                showIndicators={true}
                showNavigation={true}
                prefetchAllImages={shouldPrefetchImages}
              />

              <CardBadgesAndActions
                id={id}
                itemType={itemType}
                isWishlisted={localWishlistState}
                onWishlistSuccess={handleWishlistSuccess} // 👈 This forwards to WishlistComponent's onSuccess
                onWishlistClick={handleWishlistClick}
                shareUrl={redirectUrl}
                shareTitle={title}
                isPromoted={isPromoted}
                isNew={isNew}
                size={size}
                idvStatus ={idvStatus}
                status={status}
                postOwnerId={user_id}
              />
            </div>
          </div>

          {/* Content Section - Large */}
          <div className={sizeClasses.padding}>
            <div className={sizeClasses.spacing}>
              {/* Title and Location - Large */}
              <header>
                <h2 className="text-[0.9rem] font-semibold text-gray-900 line-clamp-1">
                  {title}
                </h2>

                <div className="flex items-center justify-between gap-[0.5rem] text-gray-500 text-[0.8rem]">
                  <p className="text-[0.7rem]">{distance}</p>
                  <div className="flex items-center gap-[0.75rem]">
                    {distanceMetrics?.car && distanceMetrics.car !== "N/A" && (
                      <div className="flex items-center gap-[0.25rem]">
                        <IoCarOutline size={16} />
                        <span className="text-[0.65rem]">
                          {distanceMetrics.car}
                        </span>
                      </div>
                    )}
                    {distanceMetrics?.walk &&
                      distanceMetrics.walk !== "N/A" && (
                        <div className="flex items-center gap-[0.25rem]">
                          <IoIosWalk size={16} />
                          <span className="text-[0.65rem]">
                            {distanceMetrics.walk}
                          </span>
                        </div>
                      )}
                  </div>
                </div>
              </header>

              {/* Enhanced Property Features - Large */}
              <div className="flex gap-[0.375rem] flex-wrap">
                {displayStrategy === "property" || displayStrategy === "single_room" ? (
                  // Standard bed/bath display for entire property or single room
                  <>
                    <Badge
                      variant="secondary"
                      className="bg-gray-100 text-gray-700 px-[0.5rem] py-[0.25rem] text-[0.65rem] rounded-full"
                    >
                      <Bed className="h-[0.7rem] w-[0.7rem] mr-[0.25rem]" />
                      {bedBathData?.beds || beds} {bedBathData?.beds === "varies" ? "" : "Beds"}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="bg-gray-100 text-gray-700 px-[0.5rem] py-[0.25rem] text-[0.65rem] rounded-full"
                    >
                      <Bath className="h-[0.7rem] w-[0.7rem] mr-[0.25rem]" />
                      {bedBathData?.baths || baths}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="bg-gray-100 text-gray-700 px-[0.5rem] py-[0.25rem] text-[0.65rem] rounded-full"
                    >
                      <Square className="h-[0.7rem] w-[0.7rem] mr-[0.25rem]" />
                      {bedBathData?.area || area}
                    </Badge>
                  </>
                ) : (
                  // Room count display for multiple rooms
                  <>
                    {bedBathData?.rooms && (
                      <>
                        <Badge
                          variant="secondary"
                          className="bg-blue-100 text-blue-700 px-[0.5rem] py-[0.25rem] text-[0.65rem] rounded-full"
                        >
                          {bedBathData.rooms.total} Rooms
                        </Badge>
                        {bedBathData.rooms.shared > 0 && (
                          <Badge
                            variant="secondary"
                            className="bg-orange-100 text-orange-700 px-[0.5rem] py-[0.25rem] text-[0.65rem] rounded-full"
                          >
                            {bedBathData.rooms.shared} Shared
                          </Badge>
                        )}
                        {bedBathData.rooms.single > 0 && (
                          <Badge
                            variant="secondary"
                            className="bg-green-100 text-green-700 px-[0.5rem] py-[0.25rem] text-[0.65rem] rounded-full"
                          >
                            {bedBathData.rooms.single} Single
                          </Badge>
                        )}
                      </>
                    )}
                    <Badge
                      variant="secondary"
                      className="bg-gray-100 text-gray-700 px-[0.5rem] py-[0.25rem] text-[0.65rem] rounded-full"
                    >
                      <Square className="h-[0.7rem] w-[0.7rem] mr-[0.25rem]" />
                      {bedBathData?.area || area}
                    </Badge>
                  </>
                )}
                
                {/* Special indicators for shared rooms */}
                {displayStrategy === "shared_room" && (
                  <Badge
                    variant="secondary"
                    className="bg-purple-100 text-purple-700 px-[0.5rem] py-[0.25rem] text-[0.65rem] rounded-full"
                  >
                    Shared Room
                  </Badge>
                )}
              </div>

              {/* Property Information Section - Large */}
              <div className="h-16  grid items-center">
                {(propertyType || rentalType) && (
                  <div className="bg-gray-50 p-2 rounded-lg mt-1">
                    <div className="grid grid-cols-2 gap-2">
                      {propertyType && (
                        <div>
                          <p className="text-[0.6rem] text-gray-500 font-medium">
                            Property Type
                          </p>
                          <p className="text-[0.7rem] font-semibold text-gray-900">
                            {formatPropertyType(propertyType)}
                          </p>
                        </div>
                      )}
                      {rentalType && (
                        <div>
                          <p className="text-[0.6rem] text-gray-500 font-medium">
                            Rental Type
                          </p>
                          <p className="text-[0.7rem] font-semibold text-gray-900">
                            {formatPropertyType(rentalType)}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              {/* Amenities - Large */}
              {/* {amenities && amenities.length > 0 && (
                <div className="flex gap-[0.375rem] flex-wrap">
                  {amenities.slice(0, 4).map((amenity, index) => (
                    <AmenityRenderer
                      key={index}
                      amenityKey={amenity}
                      size="medium"
                    />
                  ))}
                </div>
              )} */}
            </div>

            {/* Footer with Common CTA - Large */}
            <div className="mt-auto pt-2 ">
              <CardFooterCTA
                postedBy={postedBy || "Unknown"}
                postedDate={""}
                price={price}
                onViewDetails={handleMoreDetails}
                size="small"
                label={footerLabel}
                value={pricingData?.displayText || effectiveData.pricing?.displayText || price}
              />
            </div>
          </div>
        </>
      ) : (
        // Small & Medium Layout - Vertical
        <>
          {/* Image Carousel Section */}
          <div
            className={`relative ${sizeClasses.imageHeight} bg-gradient-to-br from-[#EE436B]/5 to-[#009CFF]/10`}
          >
            <CardCarousel
              images={images}
              className="h-full"
              showIndicators={true}
              showNavigation={true}
              prefetchAllImages={shouldPrefetchImages}
            />

            <CardBadgesAndActions
              id={id}
              itemType={itemType}
              isWishlisted={localWishlistState}
              onWishlistSuccess={handleWishlistSuccess} // 👈 This forwards to WishlistComponent's onSuccess
              onWishlistClick={handleWishlistClick}
              shareUrl={redirectUrl}
              shareTitle={title}
              isPromoted={isPromoted}
              isNew={isNew}
              size={size}
              idvStatus= {idvStatus}
              postOwnerId={user_id}
            />
          </div>

          {/* Content Section */}
          <div
            className={`${sizeClasses.padding} ${sizeClasses.spacing} ${
              sizeClasses.contentLayout || ""
            }`}
          >
            {/* Title and Location */}
            <header>
              <h2
                className={`${
                  size === "medium" ? "text-[1rem]" : "text-[0.8rem]"
                } font-semibold text-gray-900 line-clamp-1 whitespace-nowrap overflow-hidden text-ellipsis`}
              >
                {title}
              </h2>

              <div className="flex items-center justify-between gap-[0.25rem] p-[0.25rem] text-gray-500">
                <p className="text-[0.6rem] whitespace-nowrap overflow-hidden text-ellipsis">
                  {distance}
                </p>
              </div>
              <div className="flex items-center gap-[0.5rem]">
                {size === "medium" && (
                  <>
                    {formatDistanceMetric(distanceMetrics.car) && (
                      <div className="flex items-center gap-[0.25rem]">
                        <IoCarOutline size={18} />
                        <span className="text-[0.75rem] whitespace-nowrap">
                          {formatDistanceMetric(distanceMetrics.car)}
                        </span>
                      </div>
                    )}

                    {formatDistanceMetric(distanceMetrics.bicycle) && (
                      <div className="flex items-center gap-[0.25rem]">
                        <IoIosBicycle size={18} />
                        <span className="text-[0.75rem] whitespace-nowrap">
                          {formatDistanceMetric(distanceMetrics.bicycle)}
                        </span>
                      </div>
                    )}

                    {formatDistanceMetric(distanceMetrics.walk) && (
                      <div className="flex items-center gap-[0.25rem]">
                        <IoIosWalk size={18} />
                        <span className="text-[0.75rem] whitespace-nowrap">
                          {formatDistanceMetric(distanceMetrics.walk)}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </header>

            {/* Enhanced Property Features for Small/Medium */}
            <div className={size === "medium" ? "flex-1" : ""}>
              <div
                className={`flex ${
                  size === "medium" ? "gap-[0.375rem]" : "gap-[0.25rem]"
                } flex-wrap`}
              >
                {displayStrategy === "property" || displayStrategy === "single_room" ? (
                  // Standard bed/bath display
                  <>
                    <Badge
                      variant="secondary"
                      className={`bg-gray-100 text-gray-700 ${
                        size === "medium"
                          ? "px-[0.5rem] py-[0.25rem] text-[0.7rem]"
                          : "px-[0.375rem] py-[0.125rem] text-[0.65rem]"
                      } rounded-full`}
                    >
                      <Bed
                        className={`${
                          size === "medium"
                            ? "h-[0.7rem] w-[0.7rem] mr-[0.25rem]"
                            : "h-[0.625rem] w-[0.625rem] mr-[0.125rem]"
                        } rounded-full`}
                      />
                      {bedBathData?.beds || beds} {bedBathData?.beds === "varies" ? "" : "Beds"}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className={`bg-gray-100 text-gray-700 ${
                        size === "medium"
                          ? "px-[0.5rem] py-[0.25rem] text-[0.7rem]"
                          : "px-[0.375rem] py-[0.125rem] text-[0.65rem]"
                      } rounded-full`}
                    >
                      <Bath
                        className={`${
                          size === "medium"
                            ? "h-[0.7rem] w-[0.7rem] mr-[0.25rem]"
                            : "h-[0.625rem] w-[0.625rem] mr-[0.125rem]"
                        } rounded-full`}
                      />
                      {bedBathData?.baths || baths}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className={`bg-gray-100 text-gray-700 ${
                        size === "medium"
                          ? "px-[0.5rem] py-[0.25rem] text-[0.7rem]"
                          : "px-[0.375rem] py-[0.125rem] text-[0.65rem]"
                      } rounded-full`}
                    >
                      <Square
                        className={`${
                          size === "medium"
                            ? "h-[0.7rem] w-[0.7rem] mr-[0.25rem]"
                            : "h-[0.625rem] w-[0.625rem] mr-[0.125rem]"
                        }`}
                      />
                      {bedBathData?.area || area}
                    </Badge>
                  </>
                ) : (
                  // Room count display for multiple rooms
                  <>
                    {bedBathData?.rooms && (
                      <>
                        <Badge
                          variant="secondary"
                          className={`bg-blue-100 text-blue-700 ${
                            size === "medium"
                              ? "px-[0.5rem] py-[0.25rem] text-[0.7rem]"
                              : "px-[0.375rem] py-[0.125rem] text-[0.65rem]"
                          } rounded-full`}
                        >
                          {bedBathData.rooms.total} Rooms
                        </Badge>
                        {bedBathData.rooms.shared > 0 && (
                          <Badge
                            variant="secondary"
                            className={`bg-orange-100 text-orange-700 ${
                              size === "medium"
                                ? "px-[0.5rem] py-[0.25rem] text-[0.7rem]"
                                : "px-[0.375rem] py-[0.125rem] text-[0.65rem]"
                            } rounded-full`}
                          >
                            {bedBathData.rooms.shared} Shared
                          </Badge>
                        )}
                        {bedBathData.rooms.single > 0 && (
                          <Badge
                            variant="secondary"
                            className={`bg-green-100 text-green-700 ${
                              size === "medium"
                                ? "px-[0.5rem] py-[0.25rem] text-[0.7rem]"
                                : "px-[0.375rem] py-[0.125rem] text-[0.65rem]"
                            } rounded-full`}
                          >
                            {bedBathData.rooms.single} Single
                          </Badge>
                        )}
                      </>
                    )}
                    <Badge
                      variant="secondary"
                      className={`bg-gray-100 text-gray-700 ${
                        size === "medium"
                          ? "px-[0.5rem] py-[0.25rem] text-[0.7rem]"
                          : "px-[0.375rem] py-[0.125rem] text-[0.65rem]"
                      } rounded-full`}
                    >
                      <Square
                        className={`${
                          size === "medium"
                            ? "h-[0.7rem] w-[0.7rem] mr-[0.25rem]"
                            : "h-[0.625rem] w-[0.625rem] mr-[0.125rem]"
                        }`}
                      />
                      {bedBathData?.area || area}
                    </Badge>
                  </>
                )}
                
                {/* Special indicators */}
                {displayStrategy === "shared_room" && (
                  <Badge
                    variant="secondary"
                    className={`bg-purple-100 text-purple-700 ${
                      size === "medium"
                        ? "px-[0.5rem] py-[0.25rem] text-[0.7rem]"
                        : "px-[0.375rem] py-[0.125rem] text-[0.65rem]"
                    } rounded-full`}
                  >
                    Shared
                  </Badge>
                )}
              </div>

              <div className="h-12  grid items-center">
                {/* Property Information Section */}
                {(propertyType || rentalType) && (
                  <div className="bg-gray-50 p-1.5 rounded-lg ">
                    <div className="grid grid-cols-2 gap-1">
                      {propertyType && (
                        <div>
                          <p
                            className={`${
                              size === "medium"
                                ? "text-[0.6rem]"
                                : "text-[0.55rem]"
                            } text-gray-500 font-medium`}
                          >
                            Property Type
                          </p>
                          <p
                            className={`${
                              size === "medium"
                                ? "text-[0.7rem]"
                                : "text-[0.65rem]"
                            } font-semibold text-gray-900`}
                          >
                            {formatPropertyType(propertyType)}
                          </p>
                        </div>
                      )}
                      {rentalType && (
                        <div>
                          <p
                            className={`${
                              size === "medium"
                                ? "text-[0.6rem]"
                                : "text-[0.55rem]"
                            } text-gray-500 font-medium`}
                          >
                            Rental Type
                          </p>
                          <p
                            className={`${
                              size === "medium"
                                ? "text-[0.7rem]"
                                : "text-[0.65rem]"
                            } font-semibold text-gray-900`}
                          >
                            {formatPropertyType(rentalType)}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              {/* Amenities for Medium/Large */}
              {(size === "medium" || size === "large") &&
                amenities.length > 0 && (
                  <div className="flex gap-[0.25rem] flex-wrap pt-[0.25rem]">
                    {amenities.slice(0, 4).map((amenity, index) => (
                      <AmenityRenderer
                        key={index}
                        amenityKey={amenity}
                        size={size}
                      />
                    ))}
                  </div>
                )}
            </div>

            {/* Footer with Enhanced CTA */}
            <div className="mt-auto">
              <CardFooterCTA
                postedBy={truncateTitle(effectiveData.postedBy || postedBy, 1)}
                postedDate={""}
                price={pricingData?.displayText || effectiveData.pricing?.displayText || price}
                onViewDetails={handleMoreDetails}
                size={size}
                label={footerLabel}
                value={pricingData?.displayText || effectiveData.pricing?.displayText || price}
              />
            </div>
          </div>
        </>
      )}
    </article>
  );
}

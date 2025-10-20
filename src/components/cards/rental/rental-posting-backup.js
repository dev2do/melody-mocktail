"use client";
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
import { useState } from "react";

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

export default function RentalCard({
  images = [],
  title = "",
  distance = "",
  beds = 0,
  baths = 0,
  area = "",
  price = "",
  isPromoted = false,
  isNew = false,
  isWishlisted = false,
  redirectUrl = "",
  openInNewTab = true,
  handleWishlist = () => {},
  handleMoreDetails: handleMoreDetailsProp = null,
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
  itemType = "property",
}) {
  const [localWishlistState, setLocalWishlistState] = useState(isWishlisted);
  const [shouldPrefetchImages, setShouldPrefetchImages] = useState(false);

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

  const handleWishlistSuccess = (newWishlistState) => {
    setLocalWishlistState(newWishlistState);
  };

  const getSizeClasses = () => {
    const getContainerClasses = (baseClasses) => {
      let classes = baseClasses;

      if (isActive || isHovered) {
        classes +=
          " border-2 border-[#EE436B] shadow-2xl transform scale-[1.02]";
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
            "bg-white rounded-lg overflow-hidden w-[22rem] h-[22rem] cursor-pointer flex flex-col mx-auto shadow-lg transition-shadow flex-shrink-0"
          ),
          imageHeight: "h-[6rem] flex-shrink-0",
          fontSize: "0.7rem",
        };
      case "large":
        return {
          container: getContainerClasses(
            "bg-white rounded-md overflow-hidden w-full max-w-[40rem] h-[13rem] cursor-pointer flex mx-auto border border-gray-200 shadow-sm"
          ),
          imageHeight: "h-full",
          fontSize: "0.7rem",
        };
      default: // small
        return {
          container: getContainerClasses(
            "bg-white rounded-lg overflow-hidden w-[18rem] h-[19rem] cursor-pointer flex flex-col mx-auto shadow-md transition-shadow"
          ),
          imageHeight: "h-[5rem]",
          fontSize: "0.68rem",
        };
    }
  };

  const sizeClasses = getSizeClasses();

  if (size === "large") {
    return (
      <article
        className={sizeClasses.container}
        style={{ fontSize: sizeClasses.fontSize }}
        onMouseEnter={() => setShouldPrefetchImages(true)}
      >
        {/* Image Carousel Section */}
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
              onWishlistSuccess={handleWishlistSuccess}
              onWishlistClick={handleWishlistClick}
              shareUrl={redirectUrl}
              shareTitle={title}
              isPromoted={isPromoted}
              isNew={isNew}
              size={size}
            />
          </div>
        </div>

        {/* Content Section */}
        <div className="w-1/2 p-[0.75rem] flex flex-col justify-between">
          <div className="space-y-[0.5rem]">
            {/* Title and Location */}
            <header>
              <h2 className="text-[1rem] font-semibold text-gray-900 line-clamp-2">
                {title}
              </h2>

              <div className="flex items-center justify-between gap-[0.5rem] text-gray-500 text-[0.8rem]">
                <p className="text-[0.8rem]">{distance}</p>
                <div className="flex items-center gap-[0.75rem]">
                  {distanceMetrics?.car && distanceMetrics.car !== "N/A" && (
                    <div className="flex items-center gap-[0.25rem]">
                      <IoCarOutline size={16} />
                      <span className="text-[0.7rem]">
                        {distanceMetrics.car}
                      </span>
                    </div>
                  )}
                  {distanceMetrics?.walk && distanceMetrics.walk !== "N/A" && (
                    <div className="flex items-center gap-[0.25rem]">
                      <IoIosWalk size={16} />
                      <span className="text-[0.7rem]">
                        {distanceMetrics.walk}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </header>

            {/* Property Features */}
            <div className="flex gap-[0.375rem] flex-wrap">
              <Badge
                variant="secondary"
                className="bg-gray-100 text-gray-700 px-[0.5rem] py-[0.25rem] text-[0.7rem] rounded-full"
              >
                <Bed className="h-[0.7rem] w-[0.7rem] mr-[0.25rem]" />
                {beds} Beds
              </Badge>
              <Badge
                variant="secondary"
                className="bg-gray-100 text-gray-700 px-[0.5rem] py-[0.25rem] text-[0.7rem] rounded-full"
              >
                <Bath className="h-[0.7rem] w-[0.7rem] mr-[0.25rem]" />
                {baths}
              </Badge>
              <Badge
                variant="secondary"
                className="bg-gray-100 text-gray-700 px-[0.5rem] py-[0.25rem] text-[0.7rem] rounded-full"
              >
                <Square className="h-[0.7rem] w-[0.7rem] mr-[0.25rem]" />
                {area}
              </Badge>
            </div>

            {/* Amenities */}
            {amenities && amenities.length > 0 && (
              <div className="flex gap-[0.375rem] flex-wrap">
                {amenities.slice(0, 4).map((amenity, index) => (
                  <AmenityRenderer
                    key={index}
                    amenityKey={amenity}
                    size="large"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Footer with Common CTA */}
          <div className="mt-auto">
            <CardFooterCTA
              postedBy={postedBy || "Unknown"}
              postedDate={""}
              price={price}
              onViewDetails={handleMoreDetails}
              size="large"
            />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={sizeClasses.container}
      style={{ fontSize: sizeClasses.fontSize }}
      onMouseEnter={() => setShouldPrefetchImages(true)}
    >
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
          onWishlistSuccess={handleWishlistSuccess}
          onWishlistClick={handleWishlistClick}
          shareUrl={redirectUrl}
          shareTitle={title}
          isPromoted={isPromoted}
          isNew={isNew}
          size={size}
        />
      </div>

      {/* Content Section */}
      <div
        className={`${
          size === "medium"
            ? "p-[0.5rem] sm:p-[0.75rem] md:p-[1rem] space-y-1.5 flex-1 flex flex-col justify-between"
            : "p-[0.5rem] space-y-[0.375rem]"
        }`}
      >
        {/* Title and Location */}
        <header>
          <h2
            className={`${
              size === "medium" ? "text-[1rem]" : "text-[0.9rem]"
            } font-semibold text-gray-900 line-clamp-1 whitespace-nowrap overflow-hidden text-ellipsis`}
          >
            {title}
          </h2>

          <div className="flex items-center justify-between gap-[0.25rem] p-[0.25rem] text-gray-500">
            <p className="text-[0.8rem] whitespace-nowrap overflow-hidden text-ellipsis">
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

        {/* Property Features */}
        <div className={size === "medium" ? "flex-1" : ""}>
          <div
            className={`flex ${
              size === "medium" ? "gap-[0.375rem]" : "gap-[0.25rem]"
            } flex-wrap`}
          >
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
              {beds} Beds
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
              {baths}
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
              {area}
            </Badge>
          </div>

          {/* Amenities for Medium/Large */}
          {(size === "medium" || size === "large") && amenities.length > 0 && (
            <div className="flex gap-[0.25rem] flex-wrap pt-[0.25rem]">
              {amenities.slice(0, 4).map((amenity, index) => (
                <AmenityRenderer key={index} amenityKey={amenity} size={size} />
              ))}
            </div>
          )}
        </div>

        {/* Footer with Common CTA */}
        <div className="mt-auto">
          <CardFooterCTA
            postedBy={truncateTitle(postedBy, 1)}
            postedDate={""}
            price={price}
            onViewDetails={handleMoreDetails}
            size={size}
          />
        </div>
      </div>
    </article>
  );
}
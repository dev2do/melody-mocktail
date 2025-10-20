"use client";

import React from "react";

import {

  MapPin,
  User,
  Square,
  Users,
  Calendar,
  DollarSign,
  Home,
  Bed,
  CheckCircle, 
} from "lucide-react";
import ShareIcon from "@/components/share/share-icon.js";
import { Tag } from "@/components/tags/tags";
import SuggestYourProperty from "@/components/CTA/rental/seeking/suggest-your-property.js";
import {
  amenitiesOptions,
  getAmenityIcon,
} from "@/utils/configs/propertySeekingConfigs";
import WishlistComponent from "@/components/wishlist-new/wishlist"; 


const colors = {
  positive: {
    bg: "#FFFFFF",
    border: "#807F7F",
    text: "#525252",
  },
  negative: {
    bg: "#FFFFFF",
    border: "#807F7F",
    text: "#525252",
  },
  neutral: {
    bg: "#FFFFFF",
    border: "#807F7F",
    text: "#525252",
  },
};

const iconClasses = "size-8 p-3.5";
// Section Title Component
const SectionTitle = ({ children }) => (
  <h2 className="text-lg font-semibold text-gray-900 pb-2">{children}</h2>
);

const formatDate = (date) => {
  if (!date || date === "N/A" || date === "") return "Not specified";
  return date;
};

const formatBudget = (budget) => {
  return `${budget}`;
};

// Room type icon and label mapping
const getRoomTypeDisplay = (roomType) => {
  const typeMap = {
    single_room: { icon: Bed, label: "Single Room" },
    shared_room: { icon: Users, label: "Shared Room" },
    entire_property: { icon: Home, label: "Entire Property" },
    multiple_rooms: { icon: Square, label: "Multiple Rooms" },
  };

  return typeMap[roomType] || { icon: Home, label: roomType };
};

export default function RoomSeekingDetailCard({
  transformedData,
  propertySeekingId,
  postedByInfo,
  onWishlistToggle = () => {},
  className = "",
  seekingRequirements,
  dashboard = false,
}) {
  // Use the server-side transformed data directly
  if (!transformedData) {
    return null; // This should never happen with server-side data
  }

  const { idvStatus = null } = postedByInfo;
  const verified = idvStatus === "verified";
  // Extract data from transformed object
  const {
    title,
    location,
    overview,
    amenities,
    seekingTypes,
    moveInDate,
    leaseType,
    preferredTenant,
    paymentFrequency,
    budget,
    postedBy,
    isWishlisted,
    shareUrl,
    metadata = {},
    user_id,
  } = transformedData;

  const handleWishlistSuccess = () => {
    onWishlistToggle();
  };
  const propertyTypes = metadata.propertyTypes || [];

  return (
    <article
      className={`bg-white rounded-lg overflow-hidden w-full min-h-[400px] ${className} pt-2`}
    >
      {/* Header Section */}
      <div className="p-2 border-b border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
          <div className="flex-1 min-w-0 p-3">
            <h1 className="text-[1rem] sm:text-[1.125rem] font-semibold text-gray-900 mb-2 leading-tight">
              {title}
            </h1>
            <div className="flex items-center gap-2 text-gray-600">
              <MapPin className="h-4 w-4 flex-shrink-0" />
              <span className="text-[0.8125rem] truncate">{location}</span>
            </div>
          </div>

          {/* Action buttons */}

          {!dashboard && (
            <div className="flex gap-2 self-start">
              <ShareIcon
                shareUrl={shareUrl}
                title={title}
                className={iconClasses}
              />

              <WishlistComponent
                id={propertySeekingId}
                itemType="propertySeeking_id"
                isWishlisted={isWishlisted}
                title={title}
                size="large"
                className={iconClasses}
                onSuccess={handleWishlistSuccess}
                postOwnerId={user_id}
              />
            </div>
          )}
        </div>
      </div>

      {/* Posted By and Suggest Property Section */}

      {/* Overview Section */}
      <div className="p-2 border-b border-gray-100">
        <div className="w-full min-h-[60px] bg-gray-50 rounded-lg mb-4 mt-1">
          <div className="max-w-4xl px-6 py-4">
            <SectionTitle>Overview</SectionTitle>
            <p className="text-gray-700 text-sm leading-relaxed">
              {overview || ""}
            </p>
          </div>
        </div>
      </div>

      {/* Property Details Section */}
      <div className="p-2 border-b border-gray-100 ">
        <div className="w-full min-h-[70px] bg-gray-50 rounded-lg ">
          <div className=" px-6 py-4 ">
            <SectionTitle>Property Details</SectionTitle>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {/* Rental Type - Multiple Tags */}
              <div className="flex flex-col space-y-2">
                <span className="text-xs text-gray-500 font-medium">
                  Rental Type
                </span>
                <div className="flex flex-wrap gap-2">
                  {seekingTypes && seekingTypes.length > 0 ? (
                    seekingTypes.map((roomType, index) => {
                      const { icon: IconComponent, label } =
                        getRoomTypeDisplay(roomType);
                      return (
                        <Tag
                          key={index}
                          variant="outline"
                          icon={<IconComponent size={16} />}
                          text={label}
                          borderColor={colors.neutral.border}
                          textColor={colors.neutral.text}
                          backgroundColor={colors.neutral.bg}
                          size="sm"
                        />
                      );
                    })
                  ) : (
                    <Tag
                      variant="outline"
                      icon={<Users size={16} />}
                      text="Not specified"
                      borderColor={colors.neutral.border}
                      textColor={colors.neutral.text}
                      backgroundColor={colors.neutral.bg}
                      size="sm"
                    />
                  )}
                </div>
              </div>

              {/* Property Type */}
              {propertyTypes && propertyTypes.length > 0 && (
                <div className="flex flex-col space-y-2">
                  <span className="text-xs text-gray-500 font-medium">
                    Property Type
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {propertyTypes.map((type, index) => (
                      <Tag
                        key={index}
                        variant="outline"
                        icon={<Home size={16} />}
                        text={type
                          .replace(/_/g, " ")
                          .replace(/\b\w/g, (l) => l.toUpperCase())}
                        borderColor={colors.neutral.border}
                        textColor={colors.neutral.text}
                        backgroundColor={colors.neutral.bg}
                        size="sm"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Move In Date */}
              <div className="flex flex-col space-y-2">
                <span className="text-xs text-gray-500 font-medium">
                  Move In Date
                </span>
                <Tag
                  variant="outline"
                  icon={<Calendar size={16} />}
                  text={formatDate(moveInDate)}
                  borderColor={colors.neutral.border}
                  textColor={colors.neutral.text}
                  backgroundColor={colors.neutral.bg}
                  size="sm"
                />
              </div>

              {/* Budget */}
              <div className="flex flex-col space-y-2">
                <span className="text-xs text-gray-500 font-medium">
                  Budget
                </span>
                <Tag
                  variant="outline"
                  icon={<DollarSign size={16} />}
                  text={formatBudget(budget)}
                  borderColor={colors.neutral.border}
                  textColor={colors.neutral.text}
                  backgroundColor={colors.neutral.bg}
                  size="sm"
                />
              </div>

              {/* Preferred Tenant */}
              <div className="flex flex-col space-y-2">
                <span className="text-xs text-gray-500 font-medium">
                  Preferred Tenant
                </span>
                <Tag
                  variant="outline"
                  icon={<Users size={16} />}
                  text={preferredTenant || "Any"}
                  borderColor={colors.neutral.border}
                  textColor={colors.neutral.text}
                  backgroundColor={colors.neutral.bg}
                  size="sm"
                />
              </div>

              {/* Lease Type */}
              <div className="flex flex-col space-y-2">
                <span className="text-xs text-gray-500 font-medium">
                  Lease Type
                </span>
                <Tag
                  variant="outline"
                  icon={<Calendar size={16} />}
                  text={leaseType || "Not specified"}
                  borderColor={colors.neutral.border}
                  textColor={colors.neutral.text}
                  backgroundColor={colors.neutral.bg}
                  size="sm"
                />
              </div>

              {/* Payment Frequency */}
              <div className="flex flex-col space-y-2">
                <span className="text-xs text-gray-500 font-medium">
                  Payment Frequency
                </span>
                <Tag
                  variant="outline"
                  icon={<DollarSign size={16} />}
                  text={paymentFrequency || "Monthly"}
                  borderColor={colors.neutral.border}
                  textColor={colors.neutral.text}
                  backgroundColor={colors.neutral.bg}
                  size="sm"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Amenities Section */}
      {amenities && amenities.length > 0 && (
        <div className="p-2 border-b border-gray-100">
          <div className="w-full min-h-[100px] bg-gray-50 rounded-lg mb-4">
            <div className="max-w-4xl px-6 py-4">
              <SectionTitle>Amenities</SectionTitle>
              <div className="flex flex-wrap items-center gap-3">
                {amenities.map((amenity, index) => {
                  // Get amenity icon and label using the same logic as AmenitiesContent
                  const getAmenityDisplay = (amenityKey) => {
                    if (!amenityKey)
                      return { IconComponent: null, displayLabel: "" };

                    // First try to find exact match in amenitiesOptions
                    const exactMatch = amenitiesOptions.find(
                      (option) =>
                        option.value === amenityKey ||
                        option.label.toLowerCase() === amenityKey.toLowerCase()
                    );

                    if (exactMatch) {
                      return {
                        IconComponent: exactMatch.icon,
                        displayLabel: exactMatch.label,
                      };
                    }

                    // Fall back to fuzzy matching with getAmenityIcon and format the key as label
                    const fallbackIcon = getAmenityIcon(amenityKey);
                    const fallbackLabel = amenityKey
                      .replace(/_/g, " ")
                      .replace(/\b\w/g, (l) => l.toUpperCase());

                    return {
                      IconComponent: fallbackIcon,
                      displayLabel: fallbackLabel,
                    };
                  };

                  const { IconComponent, displayLabel } =
                    getAmenityDisplay(amenity);
                  if (!IconComponent) return null;

                  return (
                    <Tag
                      key={index}
                      variant="outline"
                      icon={<IconComponent size={16} />}
                      text={displayLabel}
                      borderColor={colors.positive.border}
                      textColor={colors.positive.text}
                      backgroundColor={colors.positive.bg}
                      size="sm"
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Posted By and Suggest Property Section */}
      {!dashboard && (
        <div className="p-2 border-b border-gray-100 px-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                <User className="h-5 w-5 text-gray-600" />
              </div>
              <div>
                <p className="text-[0.6875rem] text-gray-500">Posted By:</p>
                {/* 👈 FIXED: Use postedBy instead of undefined 'name'; Use CheckCircle for verified */}
                <div className="flex items-center gap-1">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {postedBy}
                  </p>
                  {verified && (
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                  )}
                </div>
              </div>
            </div>
            <SuggestYourProperty
              propertySeekingId={propertySeekingId}
              seekingRequirements={seekingRequirements}
              className="w-auto px-4 lg:block hidden" // w-auto for text-based width, px-4 for extra horizontal padding
              size="lg"
              currentStatus={transformedData?.status}
            />
          </div>
        </div>
      )}
    </article>
  );
}

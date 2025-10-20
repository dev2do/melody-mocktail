"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import AutoScrollTab from "@/components/tabs/auto-scroll-tab";
import AmenityRenderer from "@/components/amenities/amenityrenderer";
import { Tag } from "@/components/tags/tags";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import CheckAvailabilityCTA from "@/components/CTA/check-availability-cta";
import {
  getDurationLabel,
  getUserTypeLabel,
  amenitiesOptions,
  getAmenityIcon,
} from "@/utils/configs/propertySeekingConfigs";
import {
  Home,
  CigaretteOff,
  PawPrint,
  Ban,
  CheckCircle,
  XCircle,
  Droplets,
  Flame,
  Zap,
  Wifi,
  Wrench,
  Trash2,
  Tv,
  Sparkles,
  DollarSign,
  Users,
  Bed,
  Bath,
  Square,
  Calendar,
  Sofa,
  UserCheck,
} from "lucide-react";

import ExploreNeighborhood from "@/components/details/explore-neighborhood";

// Dual-tone color constants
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

// Utility functions for value formatting
const formatFurnishedStatus = (furnished) => {
  if (!furnished || furnished === "") return "Not Furnished";
  switch (furnished.toLowerCase()) {
    case "fully_furnished":
      return "Fully Furnished";
    case "partly_furnished":
      return "Partly Furnished";
    default:
      return "Not Furnished";
  }
};

// Helper functions for property details formatting
const formatUserRole = (userRole) => {
  if (!userRole) return "Owner";
  switch (userRole.toLowerCase()) {
    case "owner":
      return "Owner";
    case "tenant":
      return "Tenant";
    case "agent":
      return "Agent";
    default:
      return userRole.charAt(0).toUpperCase() + userRole.slice(1);
  }
};

const formatRentDuration = (duration) => {
  if (!duration) return "Flexible";
  const durationMap = {
    "1_month": "1 Month",
    "3_months": "3 Months",
    "6_months": "6 Months",
    "12_months": "12 Months",
    "1_year": "1 Year",
    "2_years": "2 Years",
    long_term: "Long Term",
    short_term: "Short Term",
    flexible: "Flexible",
  };
  return (
    durationMap[duration] ||
    duration.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())
  );
};

const formatPreferredTenant = (tenant) => {
  if (!tenant) return "Any";
  switch (tenant.toLowerCase()) {
    case "student":
      return "Students";
    case "working":
    case "working_professional":
      return "Working Professionals";
    case "family":
      return "Families";
    case "any":
      return "Any";
    default:
      return tenant.charAt(0).toUpperCase() + tenant.slice(1);
  }
};

// Map API value to config value so labels resolve correctly
const mapPreferredTenantValue = (value) => {
  if (!value) return "no_preference";
  const v = String(value).toLowerCase();
  if (v === "working" || v === "working_professional")
    return "working_professional";
  if (v === "student") return "student";
  return "no_preference";
};

const getPropertyDetailIcon = (category) => {
  const iconMap = {
    "Listed By": UserCheck,
    "Rent Amount": DollarSign,
    Size: Square,
    Bedrooms: Bed,
    Bathrooms: Bath,
    "Rent Duration": Calendar,
    "Preferred Tenant": Users,
    Furnishing: Sofa,
  };
  return iconMap[category] || Home;
};

const formatRoomType = (isShared, roomNumber) => {
  const type = isShared ? "Shared Room" : "Single Room";
  return roomNumber ? `${type} - ${roomNumber}` : type;
};

// Room Details Configuration - similar to amenitiesOptions
const roomDetailsConfig = [
  {
    key: "size",
    label: "Size",
    icon: Square,
    getValue: (room) => (room?.room_size ? `${room.room_size} sq ft` : "-"),
  },
  {
    key: "tenant",
    label: "Preferred Tenant",
    icon: Users,
    getValue: (room) =>
      getUserTypeLabel(mapPreferredTenantValue(room?.preferred_tenant)),
  },
  {
    key: "furnished",
    label: "Furnished",
    icon: Sofa,
    getValue: (room) => formatFurnishedStatus(room?.furnished),
  },
  {
    key: "duration",
    label: "Duration",
    icon: Calendar,
    getValue: (room) =>
      getDurationLabel(room?.rent_duration) ||
      room?.rentDuration ||
      room?.rent_duration ||
      "-",
  },
  {
    key: "available",
    label: "Available",
    icon: Calendar,
    getValue: (room) => room?.formattedDate || "-",
  },
  {
    key: "beds",
    label: "Beds",
    icon: Bed,
    getValue: (room) =>
      typeof room?.available_beds === "number" &&
      typeof room?.total_beds === "number"
        ? `${room.available_beds}/${room.total_beds}`
        : room?.total_beds ?? "-",
  },
];

// Clean Section Title Component
const SectionTitle = ({ children }) => (
  <h2 className="text-lg font-semibold text-gray-900 pb-2">{children}</h2>
);

// Room Card Component
const RoomCard = ({ room, propertyId, tenantQuestions = [] , dashboard, status = null, currentStatus = null}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const nextImage = () => {
    if (room.room_photos && room.room_photos.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % room.room_photos.length);
    }
  };

  const prevImage = () => {
    if (room.room_photos && room.room_photos.length > 1) {
      setCurrentImageIndex((prev) =>
        prev === 0 ? room.room_photos.length - 1 : prev - 1
      );
    }
  };

  const goToImage = (index) => {
    setCurrentImageIndex(index);
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row items-stretch w-full">
      {/* Image Section - Left Side */}
      <div className="relative w-full sm:w-[350px] h-36 sm:h-auto bg-gray-100 flex-shrink-0">
        {room.room_photos && room.room_photos.length > 0 ? (
          <>
            <Image
              src={room.room_photos[currentImageIndex]}
              alt={`Room ${room.room_number}`}
              fill
              sizes="(max-width: 640px) 100vw, 33vw"
              className="object-cover"
            />
            {/* Prev/Next Controls */}
            {room.room_photos.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={prevImage}
                  className="absolute top-1/2 -translate-y-1/2 left-2 h-7 w-7 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center"
                >
                  ‹
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={nextImage}
                  className="absolute top-1/2 -translate-y-1/2 right-2 h-7 w-7 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center"
                >
                  ›
                </button>
              </>
            )}

            {/* Enhanced Status Badges */}
            <div className="absolute top-2 right-2 flex flex-col gap-1">
              {room.promoted && (
                <Badge className="bg-orange-400 text-white text-xs font-medium px-2 py-1">
                  Promoted
                </Badge>
              )}
              {room.is_shared_room ? (
                <Badge className="bg-purple-500 text-white text-xs font-medium px-2 py-1">
                  Shared
                </Badge>
              ) : (
                <Badge className="bg-blue-500 text-white text-xs font-medium px-2 py-1">
                  Single
                </Badge>
              )}
              {room.is_shared_room &&
                typeof room.available_beds === "number" &&
                room.available_beds === 0 && (
                  <Badge className="bg-red-500 text-white text-xs font-medium px-2 py-1">
                    Full
                  </Badge>
                )}
            </div>

            {/* Image Navigation Dots */}
            {room.room_photos.length > 1 && (
              <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex gap-1">
                {room.room_photos.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToImage(index)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      currentImageIndex === index ? "bg-white" : "bg-white/50"
                    }`}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-200">
            <Home className="h-12 w-12 text-gray-400" />
          </div>
        )}
      </div>

      {/* Content Section - Right Side */}
      <div className="w-full sm:w-2/3 p-3 flex flex-col">
        {/* Top Section: Title and Amenities */}
        <div className="flex-1">
          {/* Room Title */}
          <div className="mb-2">
            <h3 className="font-semibold text-gray-900 text-sm">
              {formatRoomType(room.is_shared_room, room.room_number)}
            </h3>
          </div>

          {/* Room Details */}
          <div className="mb-3">
            <div className="grid grid-cols-2 lg:grid-cols-[0.8fr_1fr_1fr] gap-2">
              {roomDetailsConfig.slice(0, 6).map((detail) => {
                const IconComponent = detail.icon;
                return (
                  <div key={detail.key} className="flex flex-col space-y-1 min-w-0">
                    <span className="text-xs text-gray-500 font-medium">
                      {detail.label}
                    </span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="w-full">
                          <Tag
                            variant="outline"
                            icon={<IconComponent size={12} />}
                            text={detail.getValue(room)}
                            borderColor={colors.neutral.border}
                            textColor={colors.neutral.text}
                            backgroundColor={colors.neutral.bg}
                            size="xs"
                            className="max-w-full"
                          />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{detail.getValue(room)}</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Amenities */}
          <div className="mb-3">
            <h4 className="text-xs text-gray-500 font-medium mb-2">
              Amenities
            </h4>
            <div className="flex flex-wrap gap-1">
              {room.room_amenities &&
                room.room_amenities
                  .slice(0, 5)
                  .map((amenity, index) => (
                    <AmenityRenderer
                      key={index}
                      amenityKey={amenity}
                      size="small"
                    />
                  ))}
              {room.room_amenities && room.room_amenities.length > 5 && (
                <Badge variant="secondary" className="text-xs">
                  +{room.room_amenities.length - 5} more
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Section: Price and CTA */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div>
            <div className="text-lg font-bold text-gray-900">
              {room.formattedPrice}
            </div>
            <div className="text-xs text-gray-500">Per Month</div>
          </div>
          <CheckAvailabilityCTA
            disabled={dashboard}
            propertyId={propertyId}
            tenantQuestions={tenantQuestions}
            className="px-3 py-1.5 rounded-lg text-sm"
            size="sm"
            status={status}
            currentStatus={currentStatus}
            onSuccess={(response) => {
              console.log("Rental request successful:", response);
            }}
            onError={(error) => {
              console.error("Rental request failed:", error);
            }}
          />
        </div>
      </div>
    </div>
  );
};

// Enhanced Preference Tag Component
const PreferenceTag = ({ icon: Icon, text, type = "neutral" }) => {
  const colorScheme = colors[type];

  return (
    <Tag
      variant="outline"
      icon={<Icon size={16} />}
      text={text}
      borderColor={colorScheme.border}
      textColor={colorScheme.text}
      backgroundColor={colorScheme.bg}
      size="sm"
    />
  );
};

// Clean Overview Content Component
const OverviewContent = ({ propertyData }) => (
  <div className="w-full min-h-[100px] bg-gray-50 rounded-lg mb-4 mt-1">
    <div className="max-w-4xl px-6 py-4">
      <SectionTitle>Overview</SectionTitle>
      <p className="text-gray-700 text-sm leading-relaxed">
        {propertyData?.overview || ""}
      </p>
    </div>
  </div>
);

// Clean All Amenities Content Component
const AmenitiesContent = ({ propertyData }) => {
  const allAmenities =
    propertyData?.allAmenities || propertyData?.amenities || [];

  // Get amenity icon and label using the same logic as AmenityRenderer
  const getAmenityDisplay = (amenityKey) => {
    if (!amenityKey) return { IconComponent: null, displayLabel: "" };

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

  return (
    <div className="w-full min-h-[100px] bg-gray-50 rounded-lg mb-4">
      <div className="max-w-4xl px-6 py-4">
        <SectionTitle>Amenities</SectionTitle>
        <div className="flex flex-wrap items-center gap-3">
          {allAmenities.map((amenity, index) => {
            const { IconComponent, displayLabel } = getAmenityDisplay(amenity);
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
  );
};

// Clean Additional Information Content Component
const AdditionalInfoContent = ({ propertyData }) => {
  const preferences = propertyData?.preferences || {};

  // Normalize boolean/string allowed checks (accepts booleans or strings like 'allowed'/'not_allowed')
  const isAllowed = (val) => {
    if (typeof val === "boolean") return val;
    if (!val && val !== 0) return false;
    const v = String(val).toLowerCase();
    return v === "allowed" || v === "yes" || v === "true";
  };

  const getOccupantLabel = () => {
    const occ = preferences.occupantPreference || preferences.preferred_tenant;
    if (!occ) return null;
    const v = String(occ).toLowerCase();
    if (v === "working" || v === "working_professional") return "Working Professional";
    if (v === "student") return "Student";
    if (v === "family") return "Family";
    return occ.charAt(0).toUpperCase() + occ.slice(1);
  };

  const smokingAllowed = isAllowed(preferences.smoking);
  const drinkingAllowed = isAllowed(preferences.drinking ?? preferences.alcohol);
  const petAllowed = isAllowed(preferences.petPolicy);

  return (
    <div className="w-full min-h-[200px] bg-gray-50 rounded-lg mb-4">
      <div className="max-w-4xl px-6 py-4">
        <SectionTitle>Additional Information</SectionTitle>

        {/* Preferences */}
        <div className="mb-4">
          <h3 className="font-medium mb-2">Preferences:</h3>
          <div className="flex flex-wrap items-center gap-3 mb-3">
            {getOccupantLabel() && (
              <PreferenceTag
                icon={Home}
                text={getOccupantLabel()}
                type="neutral"
              />
            )}

            <PreferenceTag
              icon={smokingAllowed ? CheckCircle : CigaretteOff}
              text={smokingAllowed ? "Smoking Allowed" : "Smoking Not Allowed"}
              type={smokingAllowed ? "positive" : "negative"}
            />

            <PreferenceTag
              icon={drinkingAllowed ? CheckCircle : XCircle}
              text={drinkingAllowed ? "Alcohol Allowed" : "Alcohol Not Allowed"}
              type={drinkingAllowed ? "positive" : "negative"}
            />

            <PreferenceTag
              icon={petAllowed ? PawPrint : Ban}
              text={petAllowed ? "Pets Allowed" : "Pets Not Allowed"}
              type={petAllowed ? "positive" : "negative"}
            />
          </div>
        </div>

        {/* Key Information Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div>
            <h6 className="text-sm font-medium mb-2">Furnished</h6>
            <Tag
              variant="filled"
              icon={<Home size={16} />}
              text={formatFurnishedStatus(preferences.furnished)}
              borderColor={colors.neutral.border}
              textColor={colors.neutral.text}
              backgroundColor={colors.neutral.bg}
              size="sm"
            />
          </div>
          <div>
            <h6 className="text-sm font-medium mb-2">Sublease</h6>
            <Tag
              variant="filled"
              icon={
                propertyData?.sublease ? (
                  <CheckCircle size={16} />
                ) : (
                  <XCircle size={16} />
                )
              }
              text={propertyData?.sublease ? "Allowed" : "Not Available"}
              borderColor={
                propertyData?.sublease
                  ? colors.positive.border
                  : colors.negative.border
              }
              textColor={
                propertyData?.sublease
                  ? colors.positive.text
                  : colors.negative.text
              }
              backgroundColor={
                propertyData?.sublease ? colors.positive.bg : colors.negative.bg
              }
              size="sm"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// Clean Property Details Content Component (for entire_property rental type)
const PropertyDetailsContent = ({ propertyData }) => {
  // Extract property details from enhanced transformedData
  const {
    rawData: property = {},
    pricing = {},
    bedBathInfo = {},
  } = propertyData;

  // Prepare property details for display
  const propertyDetails = [
    {
      label: formatUserRole(property?.user_role),
      category: "Listed By",
    },
    {
      label: pricing?.displayText || "Contact for pricing",
      category: "Rent Amount",
    },
    {
      label: property?.property_size
        ? `${property.property_size} sq ft`
        : "Not specified",
      category: "Size",
    },
    {
      label: `${bedBathInfo?.beds || property?.total_bedrooms || 0} Bedrooms`,
      category: "Bedrooms",
    },
    {
      label: `${
        bedBathInfo?.baths || property?.total_washrooms || 0
      } Bathrooms`,
      category: "Bathrooms",
    },
    {
      label: formatRentDuration(property?.rent_duration),
      category: "Rent Duration",
    },
    {
      label: formatPreferredTenant(property?.preferred_tenant),
      category: "Preferred Tenant",
    },
    {
      label: formatFurnishedStatus(property?.preferences?.furnished),
      category: "Furnishing",
    },
  ];

  return (
    <div className="w-full min-h-[100px] bg-gray-50 rounded-lg mb-4">
      <div className="max-w-4xl px-6 py-4">
        <SectionTitle>Property Details</SectionTitle>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {propertyDetails.map((detail, index) => {
            const IconComponent = getPropertyDetailIcon(detail.category);
            return (
              <div key={index} className="flex flex-col space-y-2">
                <span className="text-xs text-gray-500 font-medium">
                  {detail.category}
                </span>
                <Tag
                  variant="outline"
                  icon={<IconComponent size={16} />}
                  text={detail.label}
                  borderColor={colors.neutral.border}
                  textColor={colors.neutral.text}
                  backgroundColor={colors.neutral.bg}
                  size="sm"
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Clean Bills Included Content Component
const BillsIncludedContent = ({ propertyData }) => {
  const billsIncluded = propertyData?.billsIncluded || [];

  const getBillIcon = (bill) => {
    const iconMap = {
      Water: Droplets,
      Gas: Flame,
      Electricity: Zap,
      Internet: Wifi,
      WiFi: Wifi,
      Maintenance: Wrench,
      Trash: Trash2,
      Cable: Tv,
      Cleaning: Sparkles,
      Utilities: Zap,
    };
    return iconMap[bill] || Home;
  };

  return (
    <div className="w-full min-h-[100px] bg-gray-50 rounded-lg mb-4">
      <div className="max-w-4xl px-6 py-4">
        <SectionTitle>Bills Included</SectionTitle>
        <div className="flex flex-wrap items-center gap-3">
          {billsIncluded.map((bill, index) => {
            const IconComponent = getBillIcon(bill);
            return (
              <Tag
                key={index}
                variant="outline"
                icon={<IconComponent size={16} />}
                text={bill}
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
  );
};

// Clean Explore Neighborhood Content Component
const ExploreNeighborhoodContent = ({ propertyData }) => {
  return (
    <div className="w-full min-h-[50px] bg-gray-50 rounded-lg mb-4">
      <div className="max-w-4xl px-6 py-4">
        <SectionTitle>Explore neighborhood</SectionTitle>
      </div>

      <div className=" pb-4">
        <ExploreNeighborhood
          nearbyPlaces={propertyData.nearbyPlaces}
          className="w-[100%]"
        />
      </div>
    </div>
  );
};

// Rooms Content Component
const RoomsContent = ({ propertyData,dashboard,status }) => {
  const [activeFilter, setActiveFilter] = useState("all");
  const rooms = propertyData?.roomDetails || [];
  const propertyId = propertyData?.id;
  const tenantQuestions = propertyData?.tenantQuestions || [];

  // Filter rooms based on active filter
  const filteredRooms = rooms.filter((room) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "shared") return room.is_shared_room;
    if (activeFilter === "single") return !room.is_shared_room;
    return true;
  });

  // Calculate counts for filter tabs
  const sharedCount = rooms.filter((room) => room.is_shared_room).length;
  const singleCount = rooms.filter((room) => !room.is_shared_room).length;

  const filterTabs = [
    { key: "all", label: "All", count: rooms.length },
    { key: "shared", label: `Shared(${sharedCount})`, count: sharedCount },
    { key: "single", label: `Single(${singleCount})`, count: singleCount },
  ];

  return (
    <div className="w-full min-h-[200px] bg-gray-50 rounded-lg mb-4">
      <div className=" md:px-6 md:py-4 ">
        <SectionTitle>Room Types</SectionTitle>

        {/* Filter Tabs */}
        <div className="flex gap-6 mb-6 border-b border-gray-200">
          {filterTabs.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveFilter(key)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                activeFilter === key
                  ? "text-[#EE436B] border-[#EE436B]"
                  : "text-gray-600 border-transparent hover:text-gray-900"
              }`}
            >
              {key === "all"
                ? label
                : key === "shared"
                ? `Shared(${sharedCount})`
                : `Single(${String(singleCount).padStart(2, "0")})`}
            </button>
          ))}
        </div>

        {/* Rooms Grid */}
        {filteredRooms.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {filteredRooms.map((room, index) => (
              <RoomCard
                key={`${room.room_number}-${index}`}
                room={room}
                propertyId={propertyId}
                tenantQuestions={tenantQuestions}
                dashboard={dashboard}
                status={status}
                currentStatus={propertyData.propertyStats.status}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Home className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>
              No {activeFilter !== "all" ? activeFilter : ""} rooms available
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const ScrollableTabsSection = ({ propertyData, dashboard, status = null }) => {
  const [isMobile, setIsMobile] = useState(false);

  // Simple responsive behavior
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Define the enhanced tabs configuration with conditional Property Details
  const tabsData = [
    {
      id: "overview",
      label: "Overview",
      content: <OverviewContent propertyData={propertyData} />,
    },
    // Property Details tab for entire_property rental type
    ...(propertyData.rentalType === "entire_property"
      ? [
          {
            id: "property-details",
            label: "Property Details",
            content: <PropertyDetailsContent propertyData={propertyData} />,
          },
        ]
      : []),
    // Rooms tab for other rental types (single_room, multiple_rooms, shared rooms)
    ...(propertyData.rentalType !== "entire_property"
      ? [
          {
            id: "rooms",
            label: "Rooms",
            content: <RoomsContent propertyData={propertyData} dashboard={dashboard} status={status} />,
          },
        ]
      : []),
    {
      id: "amenities",
      label: "Amenities",
      content: <AmenitiesContent propertyData={propertyData} />,
    },
    {
      id: "bills-included",
      label: "Bills Included",
      content: <BillsIncludedContent propertyData={propertyData} />,
    },
    {
      id: "additional-info",
      label: "Additional Information",
      content: <AdditionalInfoContent propertyData={propertyData} />,
    },
    {
      id: "explore-neighborhood",
      label: "Explore neighborhood",
      content: <ExploreNeighborhoodContent propertyData={propertyData} />,
    },
  ];

  // Simple, reliable fixed values
  const stickyTop = isMobile ? "90px" : "120px";
  const offsetTop = isMobile ? 120 : 140;

  return (
    <div className=" relative  md:pl-3 ">
      <AutoScrollTab
        tabs={tabsData}
        className="max-w-full"
        contentClassName="bg-white"
        stickyTop={stickyTop}
        offsetTop={offsetTop}
        indicatorColor="bg-[#EE436B]"
        dashboard={dashboard}
      />
    </div>
  );
};

export default ScrollableTabsSection;

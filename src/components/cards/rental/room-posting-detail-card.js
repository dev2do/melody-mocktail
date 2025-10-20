"use client";

import React from "react";
import Image from "next/image";
import { IoCarOutline, IoBicycleOutline } from "react-icons/io5";
import { IoIosWalk } from "react-icons/io";
import { Badge } from "@/components/ui/badge";
import ShareIcon from "@/components/share/share-icon";
import DetailPageImageCarousel from "@/components/carousels/details-page-image-carousel";
import { useProperty } from "@/api/hooks/useProperty";
import { transformPropertyPostingForCard } from "@/api/utils/transformers";
import Title from "@/components/details/title.jsx";
import WishlistComponent from "@/components/wishlist-new/wishlist";
import AvailableFrom from "@/components/details/available-from";
import ScrollableTabsSection from "@/components/details/scrollable-tab-section";
import { useState } from "react";
import { Home, User, CheckCircle, ChevronUp, ChevronDown } from "lucide-react";
import AmenityRenderer from "@/components/amenities/amenityrenderer";
import CheckAvailabilityCTA from "@/components/CTA/check-availability-cta";
import { useScrollVisibility } from "./ScrollVisibility";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
// ...existing code...
const iconClasses = "size-8 p-3.5";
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

const formatPreferredTenant = (tenant) => {
  if (!tenant || tenant === "") return "Any";
  return tenant.charAt(0).toUpperCase() + tenant.slice(1).toLowerCase();
};

const formatRoomType = (isShared, roomNumber) => {
  const type = isShared ? "Shared Room" : "Single Room";
  return roomNumber ? `${type} - ${roomNumber}` : type;
};

const RoomCard = ({ room, propertyId, tenantQuestions = [], status = null, currentStatus = null }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const goToImage = (index) => {
    setCurrentImageIndex(index);
  };



  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row h-auto sm:h-40">
      {/* Image Section - Left Side */}
      <div className="relative w-full sm:w-2/5 h-40 sm:h-full bg-gray-100 flex-shrink-0">
        {room.room_photos && room.room_photos.length > 0 ? (
          <>
            <Image
              src={room.room_photos[currentImageIndex]}
              alt={`Room ${room.room_number}`}
              fill
              sizes="(max-width: 640px) 100vw, 40vw"
              className="object-cover"
            />

            {/* Promoted Badge */}
            {room.promoted && (
              <div className="absolute top-3 right-3">
                <Badge className="bg-orange-400 text-white text-xs font-medium px-2 py-1">
                  Promoted
                </Badge>
              </div>
            )}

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
      <div className="w-full sm:w-3/5 p-4">
        {/* Room Title */}
        <div className="mb-3">
          <h3 className="font-semibold text-gray-900 text-base">
            {formatRoomType(room.is_shared_room, room.room_number)}
          </h3>
        </div>

        {/* Amenities */}
        <div className="flex flex-wrap gap-2 mb-3">
          {room.room_amenities &&
            room.room_amenities
              .slice(0, 4)
              .map((amenity, index) => (
                <AmenityRenderer
                  key={index}
                  amenityKey={amenity}
                  size="small"
                />
              ))}
          {room.room_amenities && room.room_amenities.length > 4 && (
            <Badge variant="secondary" className="text-xs">
              +{room.room_amenities.length - 4} more
            </Badge>
          )}
        </div>

        {/* Room Details Grid */}
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Room Size:</span>
            <span className="font-medium">{room.room_size}sq ft</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Preferred Tenant:</span>
            <span className="font-medium">
              {formatPreferredTenant(room.preferred_tenant)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Furnished:</span>
            <span className="font-medium">
              {formatFurnishedStatus(room.furnished)}
            </span>
          </div>
        </div>

        {/* Lease Info */}
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Lease Type:</span>
            <span className="font-medium">{room.rent_duration}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Available From:</span>
            <span className="font-medium">{room.formattedDate}</span>
          </div>
        </div>

        {/* Price and CTA */}
        <div className="flex items-center justify-between pt-2">
          <div>
            <div className="text-lg font-bold text-gray-900">
              {room.formattedPrice}
            </div>
            <div className="text-xs text-gray-500">Per Month</div>
          </div>
          <CheckAvailabilityCTA
            propertyId={propertyId}
            tenantQuestions={tenantQuestions}
            className="px-3 py-1.5 rounded text-sm"
            size="sm"
            status={status}
            currentStatus={currentStatus}
            onSuccess={(response) => {
              console.log("Rental request successful:", response);
              // You can add additional success handling here
            }}
            onError={(error) => {
              console.error("Rental request failed:", error);
              // You can add additional error handling here
            }}
          />
        </div>
      </div>
    </div>
  );
};

const RentalPostingDetailCard = ({
  propertySeekingId,
  transformedData: transformedDataProp = null,
  tenantQuestions = [],
  dashboard = false,
  disabled = false,
  status = null
}) => {
  const [isUserInfoSheetOpen, setIsUserInfoSheetOpen] = useState(false);

  const shouldFetch = !transformedDataProp && !!propertySeekingId;

  const {
    data: apiData,
    isLoading,
    error,
    refetch,
  } = useProperty(propertySeekingId, {
    enabled: shouldFetch,
  });

  const transformedData = transformedDataProp
    ? transformedDataProp
    : apiData
    ? transformPropertyPostingForCard(apiData)
    : null;

  const effectiveTenantQuestions =
    tenantQuestions && tenantQuestions.length > 0
      ? tenantQuestions
      : transformedData?.tenantQuestions || [];

  const mobileCTAVisibility = useScrollVisibility(2500);
  const showMobileCTA = !dashboard && !disabled && mobileCTAVisibility;

  // Enhanced sticky sidebar behavior
  // ...existing code...
  if (isLoading) {
    return (
      <div className="w-full flex justify-center">
        <div className="w-full flex flex-col justify-center px-8">
          <div className="animate-pulse">
            <div className="h-64 bg-gray-200 rounded-lg mb-6"></div>
            <div className="flex flex-col lg:flex-row lg:gap-6">
              <div className="w-full lg:w-[65%]">
                <div className="h-96 bg-gray-200 rounded-lg"></div>
              </div>
              <div className="w-full lg:w-[35%] lg:min-h-full">
                <div className="h-96 bg-gray-200 rounded-lg"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !transformedData) {
    return (
      <div className="w-full flex justify-center">
        <div className="w-full flex flex-col justify-center px-8">
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold mb-2">Property not found</h2>
            <p className="text-gray-600">
              The property you&apos;re looking for doesn&apos;t exist or has
              been removed.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      {disabled && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/80 backdrop-blur-sm px-6 text-center">
          <p className="text-sm font-medium text-gray-700">
            This listing is currently under review.
          </p>
        </div>
      )}
      <div
        className={`w-full flex-col justify-start pb-20 lg:pb-0 ${
          disabled ? "pointer-events-none opacity-60" : ""
        }`}
      >
        {/* Main content + Sidebar layout */}
        <div className="w-full flex flex-col lg:flex-row  ">
          {/* Left: Main content */}
          <div className="flex flex-col justify-start w-full lg:w-[100%] ">
            {/* Header Section */}
            <div
              data-property-header
              className="bg-[#fff] p-3 py-3 pl-3 md:pr-0 "
            >
              <DetailPageImageCarousel media={transformedData.photos} />
              <div className="w-full pt-2">
                <div className="flex flex-col gap-1 px-2 sm:px-3">
                  {/* Top row: Title on left, badges on right */}
                  <div className="flex items-start justify-between gap-2 sm:gap-4 min-w-0">
                    <div className="flex-1 min-w-0">
                      <AvailableFrom date={transformedData.availableFrom} />
                      <Title className="flex-1 min-w-0">
                        {transformedData.title}
                      </Title>
                    </div>

                    {!dashboard && (
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <ShareIcon
                          shareUrl={transformedData.shareUrl}
                          title={transformedData.title}
                          className={iconClasses}
                        />
                        <WishlistComponent
                          id={propertySeekingId}
                          itemType="property_id"
                          isWishlisted={transformedData.isWishlisted}
                          title={transformedData.title}
                          size="large"
                          className={iconClasses}
                          onSuccess={() => refetch()}
                          postOwnerId={transformedData.user_id}
                        />
                      </div>
                    )}
                  </div>

                  {/* Second row: Address, then distance and travel times */}
                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-4 md:gap-6 text-gray-600 pt-1 mb-[-5]">
                    <p className="text-sm text-[#5B5B5B]">
                      {transformedData.location}
                    </p>
                    {transformedData.cityCenterInfo && (
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                        <p className="text-xs text-gray-500">
                          {transformedData.cityCenterInfo.driving?.distance ||
                            transformedData.cityCenterInfo.walking?.distance ||
                            transformedData.cityCenterInfo.bicycling
                              ?.distance ||
                            ""}{" "}
                          from {transformedData.cityCenterInfo.label}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 sm:gap-2 md:gap-3">
                          {transformedData.cityCenterInfo.driving && (
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              <IoCarOutline size={14} />
                              {transformedData.cityCenterInfo.driving.duration}
                            </span>
                          )}
                          {transformedData.cityCenterInfo.walking && (
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              <IoIosWalk size={14} />
                              {transformedData.cityCenterInfo.walking.duration}
                            </span>
                          )}
                          {transformedData.cityCenterInfo.bicycling && (
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              <IoBicycleOutline size={14} />
                              {
                                transformedData.cityCenterInfo.bicycling
                                  .duration
                              }
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full">
              <ScrollableTabsSection propertyData={transformedData} dashboard={dashboard} status={status}/>
            </div>
          </div>

          {/* Right: Enhanced Sticky CTA + Poster info + Ads */}
          {/* <aside className="hidden lg:block w-full lg:w-[30%]   px-3 py-3 sticky top-[20em] ">
          <div className="w-full h-fit sticky top-[8rem]">
            <div className="">
              <div className="bg-white border  rounded-lg p-4 shadow-sm mb-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-gray-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-500 leading-none mb-0.5">
                        Posted by
                      </p>
                      <div className="flex items-center gap-1">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {transformedData.postedBy || "Property Owner"}
                        </p>
                        {transformedData.detailsVerified && (
                          <CheckCircle className="h-4 w-4 text-emerald-500" />
                        )}
                      </div>
                    </div>
                  </div>
                  
  
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <ShareIcon
                      shareUrl={transformedData.shareUrl}
                      title={transformedData.title}
                      className="size-6 p-1"
                    />
                    <WishlistComponent
                      id={propertySeekingId}
                      itemType="property_id"
                      isWishlisted={transformedData.isWishlisted}
                      title={transformedData.title}
                      size="medium"
                      className="border-gray-300"
                      onSuccess={() => refetch()}
                      postOwnerId={transformedData.user_id}
                    />
                  </div>
                </div>

                <CheckAvailabilityCTA
                  propertyId={transformedData.id}
                  tenantQuestions={transformedData.tenantQuestions || []}
                  className="w-full"
                  size="lg"
                  status={status}
                  onSuccess={(response) => {
                    console.log("Rental request successful:", response);
                  }}
                  onError={(error) => {
                    console.error("Rental request failed:", error);
                  }}
                />
              </div>

              <DetailPageAd />
            </div>
          </div>
        </aside> */}

          {/* Mobile-only CTA Section - 90% Check Availability + 10% User Info */}

          {showMobileCTA && (
            <div className="lg:hidden fixed bottom-18 left-0 right-0 border-gray-200 p-4 z-50 shadow-lg myx-2">
              <div className="flex gap-3 items-center">
                {/* Check Availability Button - 90% */}
                <div className="flex-1">
                  <CheckAvailabilityCTA
                    propertyId={transformedData.id}
                    tenantQuestions={effectiveTenantQuestions}
                    className="w-full"
                    size="lg"
                    disabled={dashboard}
                    status={status}
                    currentStatus={transformedData.propertyStats.status}
                    onSuccess={(response) => {
                      console.log("Rental request successful:", response);
                    }}
                    onError={(error) => {
                      console.error("Rental request failed:", error);
                    }}
                  />
                </div>

                {/* User Info Icon - 10% */}
                <Sheet
                  open={isUserInfoSheetOpen}
                  onOpenChange={setIsUserInfoSheetOpen}
                >
                  <SheetTrigger asChild>
                    <button className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors">
                      {isUserInfoSheetOpen ? (
                        <ChevronDown className="h-5 w-5 text-gray-600" />
                      ) : (
                        <ChevronUp className="h-5 w-5 text-gray-600" />
                      )}
                    </button>
                  </SheetTrigger>
                  <SheetContent side="bottom" className="rounded-t-xl">
                    <SheetHeader className="text-left pb-4">
                      <SheetTitle>Property Information</SheetTitle>
                    </SheetHeader>

                    {/* User Info Content */}
                    <div className="flex items-center gap-3 py-4">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-gray-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-gray-500 leading-none mb-1">
                          Posted by
                        </p>
                        <div className="flex items-center gap-2">
                          <p className="text-base font-medium text-gray-900">
                            {transformedData.postedBy || "Property Owner"}
                          </p>
                          {transformedData.detailsVerified && (
                            <CheckCircle className="h-4 w-4 text-emerald-500" />
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex-1">
                      <CheckAvailabilityCTA
                        propertyId={transformedData.id}
                        tenantQuestions={effectiveTenantQuestions}
                        className="w-full"
                        size="lg"
                        status={status}
                        currentStatus={transformedData.propertyStats.status}
                        onSuccess={(response) => {
                          console.log("Rental request successful:", response);
                        }}
                        onError={(error) => {
                          console.error("Rental request failed:", error);
                        }}
                      />
                    </div>

                    {/* Additional property details */}
                    <div className="pt-4 border-t">
                      <p className="text-sm text-gray-500">
                        Contact this property owner to check availability and
                        get more details.
                      </p>
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RentalPostingDetailCard;
export { RoomCard };

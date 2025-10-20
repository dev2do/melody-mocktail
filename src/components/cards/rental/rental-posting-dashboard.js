"use client"
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import CardCarousel from "@/components/carousels/card-image-carousel";

const sampleImages = [
]

export default function RentalCard({
  images = sampleImages,
  title = "Rental Home In Brandon, Florida",
  createdAt = new Date().toISOString(),
  price = "$350/mo",
  status = "Active",
  percentage = 75,

  // Enhanced props for new schema support
  transformedData = null,
  rentalType = null,
  roomComposition = null,
  bedBathInfo = null
}) {
  const [shouldPrefetchImages, setShouldPrefetchImages] = useState(false);

  // Format created date to human readable format
  const formatCreatedDate = (isoDateString) => {
    const date = new Date(isoDateString);
    const dateStr = date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const timeStr = date.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
    return `Created ${dateStr} at ${timeStr}`;
  };

  // Get status color based on status
  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-green-500 text-white';
      case 'Draft':
        return 'bg-blue-500 text-white';
      case 'Expired':
        return 'bg-orange-500 text-white';
      case 'Under review':
        return 'bg-purple-500 text-white';
      case 'Disabled':
        return 'bg-gray-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  // Get progress bar color based on percentage
  const getProgressColor = (percentage) => {
    if (percentage <= 25) return 'from-orange-500 to-orange-400';
    if (percentage <= 50) return 'from-yellow-500 to-yellow-400';
    if (percentage <= 75) return 'from-lime-500 to-lime-400';
    return 'from-green-500 to-green-400';
  };

  // Use transformedData if provided, otherwise use individual props
  const effectiveData = transformedData || {
    title, price, images, status, createdAt,
    rentalType, roomComposition, bedBathInfo
  };
  
  // Get rental type specific display info
  const getRentalTypeDisplay = () => {
    if (!effectiveData.rentalType) return null;
    
    switch (effectiveData.rentalType) {
      case "entire_property":
        return { type: "Entire Property", color: "bg-blue-500" };
      case "single_room":
        return effectiveData.roomComposition?.isSharedProperty 
          ? { type: "Shared Room", color: "bg-purple-500" }
          : { type: "Single Room", color: "bg-green-500" };
      case "multiple_rooms":
        if (effectiveData.roomComposition?.isMixedProperty) {
          return { type: "Mixed Rooms", color: "bg-orange-500" };
        }
        return effectiveData.roomComposition?.isSharedProperty
          ? { type: "Shared Rooms", color: "bg-purple-500" }
          : { type: "Single Rooms", color: "bg-green-500" };
      default:
        return { type: "Property", color: "bg-gray-500" };
    }
  };
  
  const rentalTypeInfo = getRentalTypeDisplay();

  return (
    <article
      className="bg-white rounded-md overflow-hidden w-full max-w-[280px] hover:shadow-lg transition-shadow cursor-pointer border-1"
      style={{ fontSize: '0.78rem' }}
      onMouseEnter={() => setShouldPrefetchImages(true)}
    >
      {/* Enhanced Image Carousel Section */}
      <div className="relative h-32">
        <CardCarousel
          images={effectiveData.images || images}
          className="h-full"
          showIndicators={true}
          showNavigation={true}
          prefetchAllImages={shouldPrefetchImages}
        />
        
        {/* Enhanced Status indicators */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          <Badge variant="default" className={`${getStatusColor(effectiveData.status || status)} px-1.5 py-0.5 text-[0.65rem] font-medium`}>
            {effectiveData.status || status}
          </Badge>
          
          {/* Rental type indicator */}
          {rentalTypeInfo && (
            <Badge variant="default" className={`${rentalTypeInfo.color} text-white px-1.5 py-0.5 text-[0.6rem] font-medium`}>
              {rentalTypeInfo.type}
            </Badge>
          )}
        </div>
        
        {/* Room count indicator for multiple rooms */}
        {effectiveData.roomComposition?.totalRoomCount > 1 && (
          <div className="absolute top-2 right-2">
            <Badge variant="default" className="bg-indigo-500 text-white px-1.5 py-0.5 text-[0.6rem] font-medium">
              {effectiveData.roomComposition.totalRoomCount} Rooms
            </Badge>
          </div>
        )}
      </div>

      {/* Enhanced Content Section */}
      <div className="p-2 space-y-2">
        {/* Title and Location */}
        <header>
          <h2 className="text-base font-semibold text-gray-900 line-clamp-1">
            {effectiveData.title || title}
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {formatCreatedDate(effectiveData.createdAt || createdAt)}
          </p>
        </header>

        {/* Enhanced Property Features */}
        {effectiveData.bedBathInfo && (
          <div className="flex gap-1 flex-wrap">
            {/* Show different info based on rental type */}
            {effectiveData.rentalType === "multiple_rooms" && effectiveData.bedBathInfo.rooms ? (
              <>
                <Badge variant="secondary" className="bg-blue-100 text-blue-700 px-1.5 py-0.5 text-[0.65rem]">
                  {effectiveData.bedBathInfo.rooms.total} Rooms
                </Badge>
                {effectiveData.bedBathInfo.rooms.shared > 0 && (
                  <Badge variant="secondary" className="bg-orange-100 text-orange-700 px-1.5 py-0.5 text-[0.65rem]">
                    {effectiveData.bedBathInfo.rooms.shared} Shared
                  </Badge>
                )}
                {effectiveData.bedBathInfo.rooms.single > 0 && (
                  <Badge variant="secondary" className="bg-green-100 text-green-700 px-1.5 py-0.5 text-[0.65rem]">
                    {effectiveData.bedBathInfo.rooms.single} Single
                  </Badge>
                )}
              </>
            ) : (
              <>
                {effectiveData.bedBathInfo.beds && effectiveData.bedBathInfo.beds !== "varies" && (
                  <Badge variant="secondary" className="bg-gray-100 text-gray-700 px-1.5 py-0.5 text-[0.65rem]">
                    {effectiveData.bedBathInfo.beds} Beds
                  </Badge>
                )}
                {effectiveData.bedBathInfo.baths && (
                  <Badge variant="secondary" className="bg-gray-100 text-gray-700 px-1.5 py-0.5 text-[0.65rem]">
                    {effectiveData.bedBathInfo.baths}
                  </Badge>
                )}
              </>
            )}
            
            {/* Special indicators */}
            {effectiveData.roomComposition?.isSharedProperty && effectiveData.rentalType === "single_room" && (
              <Badge variant="secondary" className="bg-purple-100 text-purple-700 px-1.5 py-0.5 text-[0.65rem]">
                Shared
              </Badge>
            )}
          </div>
        )}

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-600">Completion Progress</span>
            <span className="text-xs font-medium text-gray-900">{percentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full bg-gradient-to-r ${getProgressColor(percentage)} transition-all duration-300`}
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
        </div>

        {/* Enhanced Price with rental type context */}
        <footer className="pt-1">
          <div className="flex items-center justify-between">
            <p className="text-lg font-bold text-gray-900">
              {effectiveData.pricing?.displayText || effectiveData.price || price}
            </p>
            {effectiveData.pricing?.type === "starting_from" && (
              <span className="text-xs text-gray-500">Starting from</span>
            )}
          </div>
        </footer>
      </div>
    </article>
  );
}
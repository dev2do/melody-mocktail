"use client";

import React, { useState, useMemo } from "react";
import CarouselBase from "@/components/carousels/carousel-base";
import RentalCard from "@/components/cards/rental/rental-posting";
import RentalCardSkeleton from "@/components/cards/rental/seeking/rental-seeking-skeleton";
import { useProperties } from "@/api/hooks/useProperty";
import { transformPropertiesListForCards } from "@/api/utils/transformers";
import BlackGradientTitle from "@/components/titles/black-gradient-title";
import SeeMore from "@/components/CTA/see-more";

const tabNames = [
  "Single Rooms",
  "Entire Properties",
  "Shared Rooms",
  "Multiple Rooms",
];

const rentalTypes = [
  "single_room",
  "entire_property",
  "shared_room",
  "multiple_rooms",
];

// Custom hook for fetching properties by rental type
const usePropertiesByType = (rentalType) => {
  const filters = useMemo(
    () => ({
      rental_type: rentalType,
      sort_order: "desc",
      page: 1,
      limit: 10,
    }),
    [rentalType]
  );

  return useProperties(filters);
};

// Wrapper component to handle functions
const RentalCardWrapper = (props) => {
  const handleWishlist = () => {
    console.log(`Wishlist toggled for ${props.title}`);
  };

  const handleShare = () => {
    console.log(`Share ${props.title}`);
  };
  return (
    <RentalCard
      {...props}
      handleWishlist={handleWishlist}
      handleShare={handleShare}
    />
  );
};

export default function RentalTabs() {
  const [activeTab, setActiveTab] = useState(0);

  // Fetch properties for active tab
  const {
    data: propertiesResponse,
    isLoading,
    error,
  } = usePropertiesByType(rentalTypes[activeTab]);

  const rentalData = useMemo(() => {
    if (!propertiesResponse?.data?.properties) return [];
    // Pass the current rental type to handle shared rooms filtering
    const transformedData = transformPropertiesListForCards(
      propertiesResponse.data.properties,
      rentalTypes[activeTab]
    );
    // Limit to 10 results for display
    return transformedData.slice(0, 10);
  }, [propertiesResponse, activeTab]);

  const commonCardProps = {
    openInNewTab: true,
    size: "small",
  };

  return (
    <div className="bg-gradient-to-r from-[#EE436B08] to-[#009CFF08] w-full pt-6 pb-8 flex flex-col items-center ">
      <div className="w-full px-2  sm:px-6 max-w-7xl mx-auto overflow-hidden">
        {/* Header */}
        <div className="text-center ">
          <BlackGradientTitle variant="section-header">
            Find Rental Properties
          </BlackGradientTitle>
        </div>
        {/* Compact Tabs */}
        <div className="w-full max-w-full relative flex justify-center px-4 sm:px-6 md:px-0">
          <div className="flex items-center justify-start sm:justify-center overflow-x-auto gap-2 sm:gap-3 py-2 relative scrollbar-hide w-full">
            {tabNames.map((name, index) => (
              <button
                key={index}
                className={`py-1 px-2 sm:py-1.5 sm:px-3 text-center text-[0.85rem] sm:text-[0.95rem] cursor-pointer transition-all duration-300 whitespace-nowrap rounded-full
                  ${
                    activeTab === index
                      ? "bg-[#EE436B] text-white"
                      : "text-black font-normal hover:bg-gray-100"
                  }
                  ${index === 3 ? "inline-flex" : ""}
                `}
                onClick={() => setActiveTab(index)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        {/* Rental Cards */}
        <div className="w-full">
          {error ? (
            <div className="text-center h-[19rem] flex items-center justify-center  ">
              <div className="max-w-md mx-auto">
                <p className="text-red-500 text-lg font-medium mb-2">
                  Unable to load properties
                </p>
                <p className="text-gray-500 text-sm">Please try again later</p>
                <div className="mt-4">
                  <SeeMore text="View all rentals" href="/rentals/posting?view=list" />
                </div>
              </div>
            </div>
          ) : rentalData.length === 0 && !isLoading ? (
            <div className="text-center h-[19rem] flex items-center justify-center  ">
              <div className="max-w-md mx-auto">
                <p className="text-gray-600 text-lg font-medium mb-2">
                  No properties available
                </p>
                <p className="text-gray-500 text-sm">
                  Check back later for new listings
                </p>
                <div className="mt-4">
                  <SeeMore text="View all rentals" href="/rentals/posting?view=list" />
                </div>
              </div>
            </div>
          ) : (
            <div className=" mb-8 ">
              <CarouselBase
                isLoading={isLoading}
                data={rentalData}
                SkeletonComponent={RentalCardSkeleton}
                CardComponent={RentalCardWrapper}
                showNavigation={!isLoading}
                className="py-4 scrollbar-hide"
                itemsPerView={{ mobile: 1, tablet: 3, desktop: 4, xl: 4 }}
                skeletonCount={6}
                cardProps={commonCardProps}
              />

              <div className="flex justify-center">
                <SeeMore
                  text="View all rentals"
                  href="/rentals/posting?view=list"
                  showOnlyDesktop={true}
                />
              </div>
            </div>
          )}
        </div>

        {/* Desktop See More */}
      </div>
    </div>
  );
}

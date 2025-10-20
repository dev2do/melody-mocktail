"use client";
import React from "react";
import CarouselBase from "@/components/carousels/carousel-base";
import RentalCard from "@/components/cards/rental/rental-posting";
import RentalCardSkeleton from "@/components/cards/rental/seeking/rental-seeking-skeleton";
import { useDefaultProperties } from "@/api/hooks/useProperty";
import { transformPropertiesListForCards } from "@/api/utils/transformers";

// Wrapper component to handle functions
const RentalCardWrapper = (props) => {
  const handleWishlist = () => {
    console.log(`Wishlist toggled for ${props.title}`);
    // Implement wishlist logic here
  };

  const handleShare = () => {
    console.log(`Share ${props.title}`);
    // Implement share logic here
  };

  return (
    <RentalCard
      {...props}
      handleWishlist={handleWishlist}
      handleShare={handleShare}
    />
  );
};

const SingleRooms = () => {
  const { data: propertiesResponse, isLoading, error } = useDefaultProperties();

  const rentalData = React.useMemo(() => {
    if (!propertiesResponse) return [];
    return transformPropertiesListForCards(propertiesResponse);
  }, [propertiesResponse]);

  const commonCardProps = {
    openInNewTab: true,
    size: "small", // Can be "small", "medium", or "large"
  };




  // Show skeleton loading state
  if (isLoading) {
    return (
      <div className="w-full">
        <div className="px-4 py-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Single Rooms</h2>
          <CarouselBase
            isLoading={true}
            data={[]}
            SkeletonComponent={RentalCardSkeleton}
            CardComponent={RentalCardWrapper}
            showNavigation={false}
            className="py-4 scrollbar-hide"
            itemsPerView={{ mobile: 1, tablet: 2, desktop: 3, xl: 3 }}
            skeletonCount={6}
            cardProps={{ size: commonCardProps.size }}
          />
        </div>
      </div>
    );
  }

  // Determine which data to use
  const displayData = rentalData || [];

  return (
    <div className="w-full">
      {error && (
        <div className="px-4 py-2 mb-4 bg-yellow-50 border-l-4 border-yellow-400">
          <p className="text-yellow-700 text-sm">
            Unable to load latest properties. Showing sample data.
          </p>
        </div>
      )}
      <div className="px-4 py-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Single Rooms</h2>
        <CarouselBase
          isLoading={false}
          data={displayData}
          SkeletonComponent={RentalCardSkeleton}
          CardComponent={RentalCardWrapper}
          showNavigation={true}
          className="py-4 scrollbar-hide"
          itemsPerView={{ mobile: 1, tablet: 2, desktop: 3, xl: 3 }}
          skeletonCount={6}
          cardProps={commonCardProps}
        />
      </div>
    </div>
  );
};

export default SingleRooms;

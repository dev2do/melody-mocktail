"use client";

import React, { useEffect, useState } from "react";
import api from "@/lib/axios";
import CarouselBase from "@/components/carousels/carousel-base";
import RentalSeekingCards from "@/components/cards/rental/seeking/rental-seeking";
import RentalCardSkeleton from "@/components/cards/rental/seeking/rental-seeking-skeleton";
import SeeMore from "@/components/CTA/see-more";
import BlackGradientTitle from "@/components/titles/black-gradient-title";

// Wrapper component to handle functions and pass props
const RentalSeekingCardWrapper = (props) => {
  const handleWishlistToggle = (itemId, isWishlisted) => {
    if (props.onWishlistToggle) {
      props.onWishlistToggle(itemId, isWishlisted);
    }
  };

  return (
    <RentalSeekingCards
      {...props}
      data={props}
      onWishlistToggle={handleWishlistToggle}
      idvStatus={props.idvStatus}
      isPromoted={props.isPromoted}
    />
  );
};

const RentalSeekingCarousel = () => {
  const [rentalSeekingData, setRentalSeekingData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRentalSeekingData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/api/v1/property-seeking/get");
      const propertySeekings = response.data?.data?.propertySeekings || [];
      // Define seeking type labels mapping
      const seekingTypeLabels = {
        single_room: "Single Room",
        entire_property: "Entire Property",
        multiple_rooms: "Multiple Rooms",
      };
      // Map the API response to match RentalSeekingCards props
      const mappedData = propertySeekings.map((item) => ({
        id: item.id || item._id,
        title: item.title || "Rental Request",
        moveInDate: item.preferred_move_in_date
          ? new Date(item.preferred_move_in_date).toLocaleDateString()
          : "Flexible",
        gender: item.preferred_gender
          ? item.preferred_gender.charAt(0).toUpperCase() + item.preferred_gender.slice(1)
          : "Any",
        roomType: Array.isArray(item.seeking_type)
          ? item.seeking_type.map((type) => seekingTypeLabels[type] || type).join(", ")
          : seekingTypeLabels[item.seeking_type] || item.seeking_type || "Any room type",
        budget: item.rent_budget ? `$${item.rent_budget}` : "Budget not specified",
        people: item.preferred_no_of_people || "Not specified",
        leaseType: item.stay_duration || "Flexible",
        postedBy: item.posted_by?.name || "Anonymous",
        idvStatus: item.posted_by?.idvStatus || "unverified",
        postedOn: item.published_at
          ? new Date(item.published_at).toLocaleDateString()
          : item.seekingExpiryAt
          ? new Date(item.seekingExpiryAt).toLocaleDateString()
          : "Recently",
        isPromoted: item.is_boosted || false,
        is_wishlisted: item.is_wishlisted || false,
        ...item,
      }));

      setRentalSeekingData(mappedData);
    } catch (error) {
      console.error("Error fetching rental seeking data:", error);
      setError("Failed to load rental seeking requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRentalSeekingData();
  }, []);

  const handleWishlistToggle = (itemId, isWishlisted) => {
    setRentalSeekingData((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, is_wishlisted: !isWishlisted } : item
      )
    );
  };

  const commonCardProps = {
    size: "small",
    onWishlistToggle: handleWishlistToggle,
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-r from-[#EE436B08] to-[#009CFF08] w-full pt-2 flex flex-col items-center">
        <div className="w-full px-6 pt-2">
          <div className="text-center py-8">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-300 rounded w-64 mx-auto mb-4"></div>
              <div className="h-4 bg-gray-300 rounded w-48 mx-auto"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-r from-[#EE436B08] to-[#009CFF08] w-full pt-6 pb-8 flex flex-col items-center">
        <div className="w-full px-4 sm:px-6 max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <BlackGradientTitle variant="section-header">
              Rental Seekers
            </BlackGradientTitle>
            <p className="sm:text-md text-gray-700 px-4 mt-4 max-w-2xl mx-auto">
              Discover people looking for accommodations in your area
            </p>
          </div>

          {/* Error State */}
          <div className="mb-8">
            <div className="text-center h-[19rem] flex items-center justify-center bg-white rounded-lg shadow-sm border border-gray-100">
              <div className="max-w-md mx-auto">
                <p className="text-red-500 text-lg font-medium mb-2">
                  Unable to load rental seeking requests
                </p>
                <p className="text-gray-500 text-sm">Please try again later</p>
                <div className="mt-4">
                  <SeeMore
                    text="View All Rental Requests"
                    href="/rentals/seeking"
                    size="small"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-[#EE436B08] to-[#009CFF08] w-full pt-6 pb-6 flex flex-col items-center">
      <div className="w-full px-4 sm:px-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <BlackGradientTitle variant="section-header">
            Rental Seekers
          </BlackGradientTitle>
          <p className="sm:text-md text-gray-700 px-4 mt-4 max-w-2xl mx-auto">
            Discover people looking for accommodations in your area
          </p>
        </div>

        {/* Carousel */}
        <div>
          {rentalSeekingData.length > 0 ? (
            <div>
              <CarouselBase
                isLoading={loading}
                data={rentalSeekingData.slice(0, 5)}
                SkeletonComponent={RentalCardSkeleton}
                CardComponent={RentalSeekingCardWrapper}
                showNavigation={!loading}
                className="py-4 scrollbar-hide"
                itemsPerView={{ mobile: 1, tablet: 2, desktop: 4, xl: 4 }}
                skeletonCount={6}
                cardProps={commonCardProps}
              />
              <div className="flex justify-center">
                <SeeMore
                  text="View All Rental Requests"
                  href="/rentals/seeking"
                  size="small"
                />
              </div>
            </div>
          ) : (
            <div className="text-center h-[19rem] flex items-center justify-center">
              <div className="max-w-md mx-auto">
                <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                </div>
                <p className="text-gray-600 text-lg font-medium mb-2">
                  No rental seeking requests available
                </p>
                <p className="text-gray-500 text-sm">
                  Check back later for new requests
                </p>
                <div className="mt-4">
                  <SeeMore
                    text="View All Rental Requests"
                    href="/rentals/seeking"
                    size="small"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RentalSeekingCarousel;

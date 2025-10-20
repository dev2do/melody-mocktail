"use client";

import React, { useEffect, useState, useCallback } from "react";
import api from "@/lib/axios";
import CarouselBase from "@/components/carousels/carousel-base";
import RentalSeekingCards from "@/components/cards/rental/seeking/rental-seeking";
import RentalCardSkeleton from "@/components/cards/rental/seeking/rental-seeking-skeleton";
import Link from "next/link";
import { FaAnglesRight } from "react-icons/fa6";
import BlackGradientTitle from "../titles/black-gradient-title";

// Wrapper component to handle functions
const RentalSeekingCardWrapper = (props) => {
  const handleWishlistToggle = () => {
    console.log("Wishlist toggle for similar listings");
    if (props.onWishlistToggle) {
      props.onWishlistToggle();
    }
  };

  return (
    <RentalSeekingCards {...props} onWishlistToggle={handleWishlistToggle} />
  );
};

const SimilarListingsCarousel = ({ propertyId }) => {
  const [similarListingsData, setSimilarListingsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSimilarListingsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      if (!propertyId) {
        throw new Error("Property ID is required");
      }

      const response = await api.get(
        `/api/v1/property-seeking/similar/${propertyId}`
      );

      // Debug logging in development
      if (process.env.NODE_ENV === "development") {
        console.log("Similar listings API response:", response.data);
        console.log("Response data structure:", {
          status: response.data?.status,
          message: response.data?.message,
          data: response.data?.data,
          dataType: Array.isArray(response.data?.data)
            ? "array"
            : typeof response.data?.data,
        });
      }

      // Extract similar listings from the correct data path
      let similarListings = [];
      if (response.data?.data) {
        // Handle both array and object responses
        if (Array.isArray(response.data.data)) {
          similarListings = response.data.data;
        } else if (typeof response.data.data === "object") {
          // Check for common property names that might contain the array
          similarListings =
            response.data.data.similarPropertySeekings ||
            response.data.data.propertySeekings ||
            response.data.data.listings ||
            response.data.data.results ||
            Object.values(response.data.data).find((val) =>
              Array.isArray(val)
            ) ||
            [];
        }
      }

      // Define seeking type labels mapping
      const seekingTypeLabels = {
        shared_room: "Shared Room",
        single_room: "Single Room",
        entire_property: "Entire Property",
      };

      // Validate that we have data to work with
      if (!Array.isArray(similarListings) || similarListings.length === 0) {
        console.log("No similar listings found or invalid data format");
        setSimilarListingsData([]);
        return;
      }

      // Map the API response to match RentalSeekingCards props
      const mappedData = similarListings.map((item) => ({
        id: item.id || item._id,
        title: item.title || "Similar Rental Request",
        locations: Array.isArray(item.preferred_location)
          ? item.preferred_location.join(", ")
          : item.preferred_location || "Location not specified",
        moveInDate: item.preferred_move_in_date
          ? new Date(item.preferred_move_in_date).toLocaleDateString()
          : "Flexible",
        gender: item.preferred_gender
          ? item.preferred_gender.charAt(0).toUpperCase() +
            item.preferred_gender.slice(1)
          : "Any",
        roomType: Array.isArray(item.seeking_type)
          ? item.seeking_type
              .map((type) => seekingTypeLabels[type] || type)
              .join(", ")
          : seekingTypeLabels[item.seeking_type] ||
            item.seeking_type ||
            "Any room type",
        budget: item.rent_budget
          ? `$${item.rent_budget}`
          : "Budget not specified",
        people: item.preferred_no_of_people || "Not specified",
        leaseType: item.stay_duration || "Flexible",
        postedBy: item.posted_by?.name || "Anonymous",
        postedOn: item.posted_on
          ? new Date(item.posted_on).toLocaleDateString()
          : item.seekingExpiryAt
          ? new Date(item.seekingExpiryAt).toLocaleDateString()
          : "Recently",
        isBoosted: !item.is_boosted || false,
        is_wishlisted: item.is_wishlisted || false,
      }));

      setSimilarListingsData(mappedData);
    } catch (error) {
      console.error("Error fetching similar listings data:", error);

      // Provide more specific error messages
      if (error.response) {
        const status = error.response.status;
        if (status === 404) {
          setError("No similar listings found for this property");
        } else if (status === 500) {
          setError("Server error while fetching similar listings");
        } else {
          setError(`Failed to load similar listings (Error: ${status})`);
        }
      } else if (error.request) {
        setError("Network error - please check your connection");
      } else {
        setError(error.message || "Failed to load similar listings");
      }
    } finally {
      setLoading(false);
    }
  }, [propertyId]);

  useEffect(() => {
    fetchSimilarListingsData();
  }, [fetchSimilarListingsData]);

  const handleWishlistToggle = () => {
    console.log("Wishlist toggle for similar listings");
  };

  const commonCardProps = {
    size: "small",
    onWishlistToggle: handleWishlistToggle,
  };

  // We'll handle loading state in the main render using CarouselBase's isLoading prop
  if (loading) {
    return (
      <div className="bg-gradient-to-r from-[#EE436B08] to-[#009CFF08] w-full py-12">
        <div className="flex flex-col lg:items-center">
          {/* Header */}
          <div className="text-center mb-8">
             <BlackGradientTitle variant="section-header">
              Similar Rental Requests
      </BlackGradientTitle>
               <p className="text-base sm:text-lg text-gray-700 px-4 mt-4 max-w-2xl mx-auto">
              Discover similar accommodation requests in your area
            </p>
          </div>

          {/* Skeleton Carousel */}
          <div className="w-full max-w-[1232px] px-4">
            <CarouselBase
              isLoading={true}
              data={[]}
              SkeletonComponent={RentalCardSkeleton}
              CardComponent={RentalSeekingCardWrapper}
              showNavigation={false}
              className="py-4 scrollbar-hide"
              itemsPerView={{ mobile: 1, tablet: 2, desktop: 4, xl: 4 }}
              skeletonCount={6}
              cardProps={commonCardProps}
            />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-r from-[#EE436B08] to-[#009CFF08] w-full py-12">
        <div className="flex flex-col lg:items-center">
          <div className="text-center py-8 text-red-500">
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  // Handle the final render
  return (
    <div className="bg-gradient-to-r from-[#EE436B08] to-[#009CFF08] w-full py-12">
      <div className="flex flex-col lg:items-center">
        {/* Header */}
        <div className="text-center mb-8">
          <BlackGradientTitle variant="section-header">
              Similar Rental Requests
      </BlackGradientTitle>
               <p className="text-base sm:text-lg text-gray-700 px-4 mt-4 max-w-2xl mx-auto">
              Discover similar accommodation requests in your area
            </p>
        </div>
        {/* Carousel */}
        <div className="w-full max-w-[1232px] ">
          {similarListingsData.length > 0 || loading ? (
            <CarouselBase
              isLoading={loading}
              data={similarListingsData}
              SkeletonComponent={RentalCardSkeleton}
              CardComponent={RentalSeekingCardWrapper}
              showNavigation={!loading}
              className="py-4 scrollbar-hide"
              itemsPerView={{ mobile: 1, tablet: 2, desktop: 4, xl: 4 }}
              skeletonCount={6}
              cardProps={commonCardProps}
            />
          ) : (
            <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-100">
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
                  No similar listings available
                </p>
                <p className="text-gray-500 text-sm">
                  Check back later for new rental requests
                </p>
              </div>
            </div>
          )}
        </div>{" "}
        {/* See More Button - only show if there are listings */}
        {similarListingsData.length > 0 && (
          <Link href="/rentals/seeking">
            <div className="w-full flex justify-center mt-10">
              <div className="flex items-center justify-center border-2 border-[#EE436B] px-6 py-3 text-[#EE436B] text-base font-medium transition-all duration-300 hover:scale-105 hover:bg-[#EE436B] hover:text-white cursor-pointer rounded-full">
                View All Rental Requests
                <span className="ml-2">
                  <FaAnglesRight />
                </span>
              </div>
            </div>
          </Link>
        )}
      </div>
    </div>
  );
};

export default SimilarListingsCarousel;

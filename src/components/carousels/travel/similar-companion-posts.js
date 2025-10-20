"use client";

import React, { useEffect, useState, useCallback } from "react";
import api from "@/lib/axios";
import CarouselBase from "@/components/carousels/carousel-base";
import TravelCompanionCard from "@/components/cards/travel/travel-companion";
import TravelCompanionSkeleton from "@/components/cards/travel/travel-companion-skeleton";
import Link from "next/link";
import { FaAnglesRight } from "react-icons/fa6";
import BlackGradientTitle from "@/components/titles/black-gradient-title";

// Wrapper component to handle functions
const TravelCompanionCardWrapper = (props) => {
  const handleWishlistToggle = () => {
    console.log("Wishlist toggle for similar travel companions");
    if (props.onWishlistToggle) {
      props.onWishlistToggle();
    }
  };

  return (
    <TravelCompanionCard {...props} onWishlistToggle={handleWishlistToggle} />
  );
};

const SimilarTravelCompanionCarousel = ({ id }) => {
  const [similarCompanionsData, setSimilarCompanionsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSimilarCompanionsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      if (!id) {
        throw new Error("Travel companion ID is required");
      }

      const response = await api.get(`/api/v1/travel-companion/similar/${id}`);

      // Debug logging in development
      if (process.env.NODE_ENV === "development") {
        console.log("Similar companions API response:", response.data);
        console.log("Response data structure:", {
          status: response.data?.status,
          message: response.data?.message,
          data: response.data?.data,
          dataType: Array.isArray(response.data?.data)
            ? "array"
            : typeof response.data?.data,
        });
      }

      // Extract similar companions from the correct data path
      let similarCompanions = [];
      if (response.data?.data) {
        // Handle both array and object responses
        if (Array.isArray(response.data.data)) {
          similarCompanions = response.data.data;
        } else if (typeof response.data.data === "object") {
          // Check for common property names that might contain the array
          similarCompanions =
            response.data.data.similarTravelCompanions ||
            response.data.data.travelCompanions ||
            response.data.data.companions ||
            response.data.data.results ||
            Object.values(response.data.data).find((val) =>
              Array.isArray(val)
            ) ||
            [];
        }
      }

      // Validate that we have data to work with
      if (!Array.isArray(similarCompanions) || similarCompanions.length === 0) {
        console.log(
          "No similar travel companions found or invalid data format"
        );
        setSimilarCompanionsData([]);
        return;
      }

      // Map the API response to match TravelCompanionCard props
      const mappedData = similarCompanions.map((item) => ({
        id: item.id || item._id,
        passenger_name: item.passenger_name || "Anonymous Traveler",
        gender: item.gender || "unknown",
        age: item.age || "Not specified",
        from: {
          airport_code: item.from?.airport_code || item.departure_airport || "",
          city: item.from?.city || item.departure_city || "Unknown",
          date: item.from?.date || item.departure_date || "",
          time: item.from?.time || item.departure_time || "",
        },
        to: {
          airport_code: item.to?.airport_code || item.arrival_airport || "",
          city: item.to?.city || item.arrival_city || "Unknown",
          date: item.to?.date || item.arrival_date || "",
          time: item.to?.time || item.arrival_time || "",
        },
        companion_preferences: item.companion_preferences || {},
        is_boosted: item.is_boosted || false,
        posted_by: item.posted_by || { name: "Anonymous" },
        is_wishlisted: item.is_wishlisted || false,
        isNew: item.isNew || false,
      }));

      setSimilarCompanionsData(mappedData);
    } catch (error) {
      console.error("Error fetching similar travel companions data:", error);

      // Provide more specific error messages
      if (error.response) {
        const status = error.response.status;
        if (status === 404) {
          setError("No similar travel companions found");
        } else if (status === 500) {
          setError("Server error while fetching similar travel companions");
        } else {
          setError(
            `Failed to load similar travel companions (Error: ${status})`
          );
        }
      } else if (error.request) {
        setError("Network error - please check your connection");
      } else {
        setError(error.message || "Failed to load similar travel companions");
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchSimilarCompanionsData();
  }, [fetchSimilarCompanionsData]);

  const handleWishlistToggle = () => {
    console.log("Wishlist toggle for similar travel companions");
  };

  const commonCardProps = {
    size: "small",
    onWishlistToggle: handleWishlistToggle,
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-r from-[#EE436B08] to-[#009CFF08] w-full py-12">
        <div className="flex flex-col lg:items-center">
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
      <div className="bg-gradient-to-r from-[#EE436B08] to-[#009CFF08] w-full py-12">
        <div className="flex flex-col lg:items-center">
          <div className="text-center py-8 text-red-500">
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  // Don't render if no similar companions found
  if (!similarCompanionsData || similarCompanionsData.length === 0) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-[#EE436B08] to-[#009CFF08] w-full py-12">
      <div className="flex flex-col lg:items-center">
        {/* Header */}
        <div className="text-center mb-8">

          <BlackGradientTitle variant="section-header">
            Similar Travel Companions
          </BlackGradientTitle>
          <p className="sm:text-md text-gray-700 px-4 mt-4 max-w-2xl mx-auto">
            Discover similar travel companion requests for your journey
          </p>
        </div>

        {/* Carousel */}
        <div className="w-full max-w-[1232px] px-4">
          <CarouselBase
            isLoading={loading}
            data={similarCompanionsData}
            SkeletonComponent={TravelCompanionSkeleton}
            CardComponent={TravelCompanionCardWrapper}
            showNavigation={!loading}
            className="py-4 scrollbar-hide"
            itemsPerView={{ mobile: 1, tablet: 2, desktop: 4, xl: 4 }}
            skeletonCount={6}
            cardProps={commonCardProps}
          />
        </div>

        {/* See More Button */}
        <Link href="/travel-companion/seeking">
          <div className="w-full flex justify-center mt-10">
            <div className="flex items-center justify-center border-2 border-[#EE436B] px-6 py-3 text-[#EE436B] text-base font-medium transition-all duration-300 hover:scale-105 hover:bg-[#EE436B] hover:text-white cursor-pointer rounded-full">
              View All Travel Companions
              <span className="ml-2">
                <FaAnglesRight />
              </span>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default SimilarTravelCompanionCarousel;

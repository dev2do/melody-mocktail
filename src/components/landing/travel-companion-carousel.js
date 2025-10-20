"use client";

import React, { useEffect, useState } from "react";
import api from "@/lib/axios";
import CarouselBase from "@/components/carousels/carousel-base";
import TravelCompanionCard from "@/components/cards/travel/travel-companion";
import TravelCompanionSkeleton from "@/components/cards/travel/travel-companion-skeleton";
import SeeMore from "@/components/CTA/see-more";
import BlackGradientTitle from "@/components/titles/black-gradient-title";

// Wrapper component to handle functions
const TravelCompanionCardWrapper = (props) => {
  return <TravelCompanionCard {...props} />;
};

const TravelCompanionCarousel = () => {
  const [travelCompanions, setTravelCompanions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTravelCompanions = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/api/v1/travel-companion/get");
      const companions = response.data.data?.travelCompanions || [];

      // Use travel companion data directly for TravelCompanionCard
      setTravelCompanions(companions);
    } catch (error) {
      console.error("Error fetching travel companions:", error);
      setError("Failed to load travel companions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTravelCompanions();
  }, []);

  const commonCardProps = {};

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
              Find Your Travel Companion
            </BlackGradientTitle>
            <p className="text-base sm:text-lg text-gray-700 px-4 mt-4 max-w-2xl mx-auto">
              Connect with fellow travelers and explore the world together
            </p>
          </div>

          {/* Error State */}
          <div className="mb-8">
            <div className="text-center h-[22rem] flex items-center justify-center bg-white rounded-lg shadow-sm border border-gray-100">
              <div className="max-w-md mx-auto">
                <p className="text-red-500 text-lg font-medium mb-2">
                  Unable to load travel companions
                </p>
                <p className="text-gray-500 text-sm">Please try again later</p>
                <div className="mt-4">
                  <SeeMore
                    text="View All Travel Companions"
                    href="/travel-companion/seeking"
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
    <div className="bg-gradient-to-r from-[#EE436B08] to-[#009CFF08] w-full pt-6 pb-8 flex flex-col items-center">
      <div className="w-full px-4 sm:px-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <BlackGradientTitle variant="section-header">
            Find Your Travel Companion
          </BlackGradientTitle>
          <p className="text-base sm:text-lg text-gray-700 px-4 mt-4 max-w-2xl mx-auto">
            Connect with fellow travelers and explore the world together
          </p>
        </div>

        {/* Carousel */}
        <div className=" ">
          {travelCompanions.length > 0 || loading ? (
            <div>
              <CarouselBase
                isLoading={loading}
                data={travelCompanions}
                SkeletonComponent={TravelCompanionSkeleton}
                CardComponent={TravelCompanionCardWrapper}
                showNavigation={!loading}
                className="py-4 scrollbar-hide"
                itemsPerView={{ mobile: 1, tablet: 2, desktop: 4, xl: 4 }}
                skeletonCount={6}
                cardProps={commonCardProps}
              />
              <div className="flex justify-center">
                <SeeMore
                  text="View All Travel Companions"
                  href="/travel-companion/seeking"
                  size="small"
                />
              </div>
            </div>
          ) : (
            <div className="text-center h-[22rem] flex items-center justify-center ">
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
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                </div>
                <p className="text-gray-600 text-lg font-medium mb-2">
                  No travel companions available
                </p>
                <p className="text-gray-500 text-sm">
                  Check back later for new listings
                </p>
                <div className="mt-4">
                  <SeeMore
                    text="View All Travel Companions"
                    href="/travel-companion/seeking"
                    size="small"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Enhanced See More Button */}
      </div>
    </div>
  );
};

export default TravelCompanionCarousel;

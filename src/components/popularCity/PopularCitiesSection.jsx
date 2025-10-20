"use client";
import React, { useState } from "react";
import PopularCityCard from "../common/PopularCityCard";
import PopularCitySkeleton from "../cards/rental/popular-city-skeleton";

import { usePopularCities } from "@/api/hooks/useProperty";
import BlackGradientTitle from "@/components/titles/black-gradient-title";

const PopularCitiesSection = () => {
  const { data: popularCitiesResponse, isLoading, error } = usePopularCities();
  
  // Handle both API errors and service-level errors
  const hasError = error || popularCitiesResponse?.status === "error";
  const errorMessage =
    popularCitiesResponse?.message ||
    "Failed to load popular cities. Please try again later.";

  const popularCities = popularCitiesResponse?.data?.popularCities || [];
  // We're arranging all cities in a flex-wrap layout with fixed width for exactly 10 cards per row

  // Calculate fixed width for 10 cards: 10 * 160px + 9 * 24px (sm:gap-x-6 = 24px) = 1816px
  // This forces wrap after exactly 10 cards per row, even on mobile (with smaller gaps, extra space at row end)

  return (
    <div className="w-full pt-6 pb-4 flex flex-col items-center">
      <div className="w-full px-4 sm:px-6">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <BlackGradientTitle variant="section-header">
            Popular Cities
          </BlackGradientTitle>
          {/* View All Button */}
          {/* <Link href="/cities" className="hidden sm:block">
            <button className="text-[#EE436B] text-sm font-semibold hover:text-[#EE436B]/80 transition-colors duration-200">
              View All →
            </button>
          </Link> */}
        </div>
      </div>

      {/* Horizontal Scrollable Parent Container with max-w-7xl */}
   <div className=" w-[100%] xl:max-w-7xl px-4 overflow-hidden">
       <div className="w-full xl:max-w-7xl mx-auto  sm:px-6 overflow-x-auto scrollbar-hide">
        {/* Fixed-Width Flex-Wrap Container for Cards (forces 10 per row) */}
        {isLoading ? (
          <div className=" w-[1120px] xl:w-[1816px] flex flex-wrap gap-x-3 sm:gap-x-6 gap-y-6 py-4">
            {/* Show 10 skeletons for loading (one row) */}
            {Array.from({ length: 10 }).map((_, index) => (
              <div key={index} className=" w-[100px] xl:w-[160px] flex-none">
                <PopularCitySkeleton />
              </div>
            ))}
          </div>
        ) : hasError ? (
          <div className="w-full text-center text-red-500 py-8">
            {errorMessage}
          </div>
        ) : popularCities.length > 0 ? (
        <div className=" w-[1120px] xl:w-[1816px] flex flex-wrap gap-x-3 sm:gap-x-3 gap-y-3 py-4">
            {/* Render all cards; flex-wrap will create rows of exactly 10 */}
            {popularCities.map((item, index) => (
              <div key={index} className="w-[100px] lg:w-[160px] flex-none">
                <PopularCityCard data={item} />
              </div>
            ))}
          </div>
        ) : (
          <div className="w-full text-center py-8 text-gray-500">
            No popular cities available.
          </div>
        )}
      </div>
   </div>
    </div>
  );
};

export default PopularCitiesSection;
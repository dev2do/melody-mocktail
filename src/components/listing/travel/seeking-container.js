"use client";
import React, { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useTravelCompanions } from "@/api/hooks/useTravelCompanion";
import ListView from "@/components/views/ListView";
import TravelCompanionCard from "@/components/cards/travel/travel-companion";
import TravelCompanionCardSkeleton from "@/components/ui/travel-companion-card-skeleton";
import InlineAdCard from "@/components/ads/InlineAdCard";
import HorizontalBanner from "@/components/ads/HorizontalBanner";
import DetailsTitle from "@/components/titles/details-title";
import Pagination from "@/components/common/pagination";

const TravelCompanionSeekingContainer = ({ cardSize = "small" }) => {
  const searchParams = useSearchParams();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10; // Default API limit

  // Extract filters from URL parameters
  const filters = useMemo(() => {
    const filterObj = {};

    // Extract all filter parameters from URL
    const gender = searchParams.get("gender");
    const fromAirportCode = searchParams.get("from_airport_code");
    const toAirportCode = searchParams.get("to_airport_code");
    const fromDate = searchParams.get("from_date");
    const toDate = searchParams.get("to_date");
    const minAge = searchParams.get("min_age");
    const maxAge = searchParams.get("max_age");
    const languagesKnown = searchParams.get("languages_known");
    const favouritesOnly = searchParams.get("favourites_only");
    const toCity = searchParams.get('to_city')
    const fromCity=searchParams.get('from_city')

    // Add parameters to filter object if they exist
    if (gender) filterObj.gender = gender;
    if (fromAirportCode) filterObj.from_airport_code = fromAirportCode;
    if (toAirportCode) filterObj.to_airport_code = toAirportCode;
    if (fromDate) filterObj.from_date = fromDate;
    if (toDate) filterObj.to_date = toDate;
    if (minAge) filterObj.min_age = minAge;
    if (maxAge) filterObj.max_age = maxAge;
    if (languagesKnown) filterObj.languages_known = languagesKnown;
    if (favouritesOnly) filterObj.favourites_only = favouritesOnly;
    if (toCity) filterObj.to_city = toCity
    if (fromCity) filterObj.from_city = fromCity

    // Set pagination parameters
    filterObj.page = currentPage;
    filterObj.limit = itemsPerPage;

    return filterObj;
  }, [searchParams, currentPage]);
  
  // Make API call with filters for current page data
  const {
    data: travelCompanions,
    isLoading,
    isError,
    error,
  } = useTravelCompanions(filters);

  

  // Transform API response to match TravelCompanionCard expected format
  const transformTravelCompanion = (companion) => {
    const {
      id,
      passenger_name,
      gender,
      age,
      from = {},
      to = {},
      is_boosted = false,
      posted_by = {},
      is_wishlisted = false,
      companion_preferences,
      user_id
    } = companion;

    return {
      id,
      passenger_name,
      gender,
      age,
      from,
      to,
      is_boosted,
      posted_by,
      is_wishlisted,
      companion_preferences,
      user_id
    };
  };

  // Create ad components for travel companion seeking page
  const createInlineAd = () => {
    const variants = ["default", "premium", "services", "insurance"];
    const randomVariant = variants[Math.floor(Math.random() * variants.length)];
    const InlineAd = () => (
      <InlineAdCard
        variant={randomVariant}
        size={cardSize}
        type="travel-companion"
      />
    );
    InlineAd.displayName = "InlineAd";
    return InlineAd;
  };

  const createHorizontalBanner = () => {
    const variants = ["default", "premium", "services", "financial"];
    const randomVariant = variants[Math.floor(Math.random() * variants.length)];
    const HorizontalAd = () => <HorizontalBanner variant={randomVariant} />;
    HorizontalAd.displayName = "HorizontalAd";
    return HorizontalAd;
  };

  // Ad configuration for ListView
  const adConfig = {
    enabled: true,
    InlineAdComponent: createInlineAd(),
    HorizontalBannerComponent: createHorizontalBanner(),
    inlineAdInterval: { min: 3, max: 5 },
    bannerInterval: 3,
  };

    // Update total items count for pagination using the total count from meta data
  useEffect(() => {
    if (travelCompanions?.meta?.pagination?.total) {
      // Use the total from the meta.pagination object
      setTotalItems(travelCompanions.meta.pagination.total);
    } else if (travelCompanions?.data?.count) {
      // Fallback to data.count if available
      setTotalItems(travelCompanions.data.count);
    }
  }, [travelCompanions]);

  // Transform data for ListView
  const transformedCards = useMemo(() => {
    if (!travelCompanions?.data?.travelCompanions) return [];
    return travelCompanions.data.travelCompanions.map(transformTravelCompanion);
  }, [travelCompanions]);
  
  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
    // Scroll to top when changing pages
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };


  return (
    <div className="flex flex-col">
      <DetailsTitle
        headerTitle="Travel Companion Seekers"
        count={transformedCards.length}
        isLoading={isLoading}
        showFilterBar={false}
      />
      <ListView
        cards={transformedCards}
        CardComponent={TravelCompanionCard}
        SkeletonComponent={TravelCompanionCardSkeleton}
        isLoading={isLoading}
        isError={isError}
        error={error}
        headerTitle="Travel Companion Seekers"
        columnsConfig={{ mobile: 1, desktop: 4 }}
        adConfig={adConfig}
        onCardClick={(card) => {
          console.log("Card clicked:", card);
          // Handle navigation to detail page
        }}
        onCardHover={(cardId, isHovering) => {
          console.log("Card hover:", cardId, isHovering);
          // Handle card hover effects if needed
        }}
        skeletonCount={12}
        cardSize={cardSize}
      />
      
      {/* Enhanced Pagination with Prominent UI */}
      <div className="bg-white py-6 ">
        {/* Enhanced UI Pagination component */}
        <Pagination
          totalItems={totalItems} // Using forced items count from useEffect
          itemsPerPage={itemsPerPage}
          currentPage={currentPage}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
};

export default TravelCompanionSeekingContainer;

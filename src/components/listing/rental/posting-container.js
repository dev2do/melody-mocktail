"use client";
import React, { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useProperties } from "@/api/hooks/useProperty";
import { transformPropertiesListForCards } from "@/api/utils/transformers";
import PostingViewContainer from "@/components/listing/rental/PostingViewContainer";
import RentalCard from "@/components/cards/rental/rental-posting";
import Pagination from "@/components/common/pagination";

const PostingCards = () => {
  const searchParams = useSearchParams();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10; // Default API limit

  // Extract filters from URL parameters
  const filters = useMemo(() => {
    const filterObj = {};

    // Extract all filter parameters from URL
    const propertyType = searchParams.get("property_type");
    const rentalType = searchParams.get("rental_type");
    const city = searchParams.get("city");
    const availableFrom = searchParams.get("available_from_date");
    const budget = searchParams.get("budget");
    const rentDuration = searchParams.get("rent_duration");
    const sublease = searchParams.get("sublease");
    const sortBy = searchParams.get("sort_by");
    const featuredFilter = searchParams.get("featured_filter");

    // Add parameters to filter object if they exist
    if (propertyType) filterObj.property_type = propertyType;
    if (rentalType) filterObj.rental_type = rentalType;
    if (city) filterObj.city = city;
    if (availableFrom) filterObj.available_from_date = availableFrom;
    // if (budget) filterObj.budget = budget;
    if (budget) {
      if (budget.includes('-')) {
        const [min, max] = budget.split('-')
        if (min) filterObj.min_price = min
        if (max) filterObj.max_price = max
      } else {
        // For "1500+" type values, only set min_budget
        filterObj.min_price = budget
      }
    }
    if (rentDuration) filterObj.rent_duration = rentDuration;
    if (sublease) filterObj.sublease = sublease;
    if (sortBy) filterObj.sort_by = sortBy;
    if (featuredFilter) filterObj.featured_filter = featuredFilter;

    // Set pagination parameters
    filterObj.page = currentPage;
    filterObj.limit = itemsPerPage;

    return filterObj;
  }, [searchParams, currentPage]);

  console.log('Posting filters:', filters);

  // Make API call with regular filters for current page data
  const {
    data: properties,
    isLoading,
    isError,
    error,
  } = useProperties(filters);


  // Update total items count for pagination from meta data
  useEffect(() => {
    if (properties?.meta?.pagination?.total) {
      // Use the total from the meta pagination data
      setTotalItems(properties.meta.pagination.total);

    } else if (properties?.data?.count) {
      // Fallback to count property if available
      setTotalItems(properties.data.count);
    } else if (properties?.data?.properties) {
      // Second fallback to array length if count is not available
      setTotalItems(properties.data.properties.length);
    } else {
      // Default to 0 if no data is available
      setTotalItems(0);
    }
  }, [properties]);

  // Transform properties data using existing transformer
  const transformedCards = useMemo(() => {
    if (!properties?.data?.properties) return [];
    // Extract rental_type from filters to pass to transformer
    const rentalType = filters.rental_type || null;
    const transformedData = transformPropertiesListForCards(
      properties.data.properties,
      rentalType
    );



    return transformedData;
  }, [properties, filters]);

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
      <PostingViewContainer
        cards={transformedCards}
        CardComponent={RentalCard}
        isLoading={isLoading}
        isError={isError}
        error={error}
        headerTitle="Rental Postings"
        onCardClick={() => {
          // console.log("Property clicked:", card);
          // Handle navigation to property detail page
          // window.location.href = card.redirectUrl;
        }}
        onCardHover={() => {
          // console.log("Property hover:", cardId, isHovering);
          // Note: Store update handled by PostingViewContainer for split view
        }}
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

export default PostingCards;

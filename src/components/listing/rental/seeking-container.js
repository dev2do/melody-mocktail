"use client"
import React, { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { usePropertySeekings } from '@/api/hooks/useProperty'
import ListView from '@/components/views/ListView'
import RentalSeekingCards from "@/components/cards/rental/seeking/rental-seeking"
import RentalCardSkeleton from "@/components/cards/rental/seeking/rental-seeking-skeleton"
import InlineAdCard from "@/components/ads/InlineAdCard"
import HorizontalBanner from "@/components/ads/HorizontalBanner"
import DetailsTitle from "@/components/titles/details-title"
import Pagination from "@/components/common/pagination"

const SeekingContainer = ({ cardSize = "small" }) => {
  const searchParams = useSearchParams()
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10; // Default API limit

  // Extract filters from URL parameters
  const filters = useMemo(() => {
    const filterObj = {}

    // Extract all filter parameters from URL
    const userType = searchParams.get('user_type')
    const propertyType = searchParams.get('property_type')
    const city = searchParams.get('city')
    const budget = searchParams.get('budget')
    const stayDuration = searchParams.get('stay_duration')
    const sharedRoom = searchParams.get('shared_room')
    const preferredGender = searchParams.get('preferred_gender')
    const moveInDate = searchParams.get('move_in_date')
    const latitude = searchParams.get('latitude')
    const longitude = searchParams.get('longitude')
    const sortBy = searchParams.get('sort_by')
    const radius = searchParams.get('radius')
    const rentalType = searchParams.get('rental_type') // Can be comma-separated: "single_room,multiple_rooms"

    // Add parameters to filter object if they exist
    if (userType) filterObj.user_type = userType
    if (propertyType) filterObj.property_type = propertyType
    if (city) filterObj.city = city

    // Parse budget filter into min_budget and max_budget
    if (budget) {
      if (budget.includes('-')) {
        const [min, max] = budget.split('-')
        if (min) filterObj.min_budget = min
        if (max) filterObj.max_budget = max
      } else {
        // For "1500+" type values, only set min_budget
        filterObj.min_budget = budget
      }
    }

    if (stayDuration) filterObj.stay_duration = stayDuration
    if (sharedRoom) filterObj.shared_room = sharedRoom
    if (preferredGender) filterObj.preferred_gender = preferredGender
    if (moveInDate) filterObj.move_in_date = moveInDate
    if (latitude) filterObj.latitude = latitude
    if (longitude) filterObj.longitude = longitude
    if (sortBy) filterObj.sort_by = sortBy
    if (radius) filterObj.radius = radius
    // rental_type can be comma-separated: "single_room,multiple_rooms"
    if (rentalType) filterObj.rental_type = rentalType
    
    // Set pagination parameters
    filterObj.page = currentPage
    filterObj.limit = itemsPerPage
    
    return filterObj
  }, [searchParams, currentPage])
  // Make API call with filters for current page data
  const { data: propertySeekings, isLoading, isError, error } = usePropertySeekings(filters)



  // Transform API response to match RentalSeekingCards expected format
  const transformPropertySeeking = (seeking) => {
    const {
      id,
      title,
      overview,
      preferred_location,
      rent_budget,
      seeking_type,
      preferred_move_in_date,
      preferred_gender,
      posted_by = {},
      published_at,
      is_boosted = false,
      stay_duration,
      preferred_no_of_people,
      location = {},
      user_id
    } = seeking;

    // Format date for display
    const formatDate = (date) => {
      if (!date || date === "N/A" || date === "") return "Not specified";
      try {
        const dateObj = new Date(date);
        return dateObj.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric',
          year: 'numeric' 
        });
      } catch {
        return date;
      }
    };

    // Format budget display
    const formatBudget = (budget) => {
      return budget ? `$${budget}` : "Negotiable";
    };

    // Map room type to display format
    const formatRoomType = (roomType) => {
      const roomTypeMap = {
        'entire_property': "Entire Property",
        'single_room': 'Single Room',
        'multiple_rooms': 'Multiple Rooms',
      };

      // Handle array of room types
      if (Array.isArray(roomType)) {
        const formattedTypes = roomType
          .map(type => roomTypeMap[type] || type)
          .filter(Boolean);
        return formattedTypes.length > 0 ? formattedTypes.join(", ") : "Any";
      }

      // Handle single room type
      return roomTypeMap[roomType] || roomType || "Any";
    };

    // Format stay duration
    const formatStayDuration = (duration) => {
      const durationMap = {
        '6_months': '6 months',
        '12_months': '12 months',
        '18_months': '18 months',
        '24_months': '24 months',
      };
      return durationMap[duration] || duration || "Flexible";
    };

    return {
      id,
      locations:preferred_location || "Flexible location",
      moveInDate: formatDate(preferred_move_in_date),
      gender: preferred_gender || "No Preference",
      roomType: formatRoomType(seeking_type),
      budget: formatBudget(rent_budget),
      people: preferred_no_of_people || "1",
      postedBy: posted_by.name || "Anonymous",
      idvStatus:posted_by.idvStatus ||"unverified",
      postedOn: formatDate(published_at),
      isPromoted: is_boosted,
      is_wishlisted: false, // This would come from user wishlist data if available
      stayDuration: formatStayDuration(stay_duration),
      overview: overview || title || "No description available",
      user_id: user_id,
      // Convert coordinates for map display compatibility
      coordinates: (() => {
        const coords = location?.coordinates;
        if (Array.isArray(coords) && coords.length >= 2) {
          const lng = parseFloat(coords[0]);
          const lat = parseFloat(coords[1]);
          if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
            return { lat, lng };
          }
        }
        // Fallback coordinates
        return { lat: 30.2672, lng: -97.7431 };
      })(),
    };
  };

  // Create ad components for rental seeking page
  const createInlineAd = () => {
    const variants = ['default', 'premium', 'services'];
    const randomVariant = variants[Math.floor(Math.random() * variants.length)];
    const InlineAd = () => <InlineAdCard variant={randomVariant} type="rental-seeking" size={cardSize} />;
    InlineAd.displayName = 'InlineAd';
    return InlineAd;
  };

  const createHorizontalBanner = () => {
    const variants = ['default', 'premium', 'services', 'financial'];
    const randomVariant = variants[Math.floor(Math.random() * variants.length)];
    const HorizontalAd = () => <HorizontalBanner variant={randomVariant} />;
    HorizontalAd.displayName = 'HorizontalAd';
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

  // Update total items count for pagination from meta data
  useEffect(() => {
    if (propertySeekings?.meta?.pagination?.total) {
      // Use the total from the meta pagination data
      setTotalItems(propertySeekings.meta.pagination.total);
    
    } else if (propertySeekings?.data?.count) {
      // Fallback to count property if available
      setTotalItems(propertySeekings.data.count);
    } else if (propertySeekings?.data?.propertySeekings) {
      // Second fallback to array length if count is not available
      setTotalItems(propertySeekings.data.propertySeekings.length);
    } else {
      // Default to 0 if no data is available
      setTotalItems(0);
    }
  }, [propertySeekings]);

  // Transform data for ListView
  const transformedCards = useMemo(() => {
    if (!propertySeekings?.data?.propertySeekings) return [];
    return propertySeekings.data.propertySeekings.map(transformPropertySeeking);
  }, [propertySeekings]);
  
  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
    // Scroll to top when changing pages
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };
  console.log("transformedCards", transformedCards);

  return (
    <div className="flex flex-col">
      <DetailsTitle
        headerTitle="Rental Seeking Requests"
        count={transformedCards.length}
        isLoading={isLoading}
        showFilterBar={false}
      />
      <ListView
        cards={transformedCards}
        CardComponent={RentalSeekingCards}
        SkeletonComponent={RentalCardSkeleton}
        isLoading={isLoading}
        isError={isError}
        error={error}
        headerTitle="Rental Seeking Requests"
        columnsConfig={{ mobile: 1, desktop: 4 }}
        adConfig={adConfig}
        onCardClick={(card) => {
          console.log('Card clicked:', card);
          // Handle navigation to detail page
        }}
        onCardHover={(cardId, isHovering) => {
          console.log('Card hover:', cardId, isHovering);
          // Handle card hover effects if needed
        }}
        skeletonCount={12}
        cardSize={cardSize}
      />
      
      {/* Enhanced Pagination with Prominent UI */}
      <div className="bg-white py-6">
        {/* Enhanced UI Pagination component */}
        <Pagination
          totalItems={totalItems} // Using forced items count from useEffect
          itemsPerPage={itemsPerPage}
          currentPage={currentPage}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  )
}

export default SeekingContainer
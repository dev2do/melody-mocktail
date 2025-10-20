"use client"
import React, { useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import { useTravelCompanions } from '@/api/hooks/useTravelCompanion'
import TravelCompanionPostingViewContainer from '@/components/listing/travel/PostingViewContainer'
import TravelCompanionCard from "@/components/cards/travel/travel-companion"

const TravelCompanionPostingCards = () => {
  const searchParams = useSearchParams()

  // Extract filters from URL parameters
  const filters = useMemo(() => {
    const filterObj = {}
    
    // Extract all filter parameters from URL
    const gender = searchParams.get('gender')
    const fromAirportCode = searchParams.get('from_airport_code')
    const toAirportCode = searchParams.get('to_airport_code')
    const fromDate = searchParams.get('from_date')
    const toDate = searchParams.get('to_date')
    const minAge = searchParams.get('min_age')
    const maxAge = searchParams.get('max_age')
    const languagesKnown = searchParams.get('languages_known')
    const favouritesOnly = searchParams.get('favourites_only')
    const sortBy = searchParams.get('sort_by')
    const toCity = searchParams.get('to_city')
    const fromCity=searchParams.get('from_city')
    
    // Add parameters to filter object if they exist
    if (gender) filterObj.gender = gender
    if (fromAirportCode) filterObj.from_airport_code = fromAirportCode
    if (toAirportCode) filterObj.to_airport_code = toAirportCode
    if (fromDate) filterObj.from_date = fromDate
    if (toDate) filterObj.to_date = toDate
    if (minAge) filterObj.min_age = minAge
    if (maxAge) filterObj.max_age = maxAge
    if (languagesKnown) filterObj.languages_known = languagesKnown
    if (favouritesOnly) filterObj.favourites_only = favouritesOnly
    if (sortBy) filterObj.sort_by = sortBy
    if (toCity) filterObj.to_city = toCity
    if (fromCity) filterObj.from_city = fromCity
    
    // Set default pagination
    filterObj.page = 1
    filterObj.limit = 20
    
    return filterObj
  }, [searchParams])

  // Make API call with filters
  const { data: travelCompanions, isLoading, isError, error } = useTravelCompanions(filters)

  console.log("Travel companions fetched:", travelCompanions?.data?.travelCompanions)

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
    };
  };

  // Transform data for ViewContainer
  const transformedCards = useMemo(() => {
    if (!travelCompanions?.data?.travelCompanions) return [];
    return travelCompanions.data.travelCompanions.map(transformTravelCompanion);
  }, [travelCompanions]);

  return (
    <TravelCompanionPostingViewContainer
      cards={transformedCards}
      CardComponent={TravelCompanionCard}
      isLoading={isLoading}
      isError={isError}
      error={error}
      headerTitle="Travel Companion Postings"
      onCardClick={(card) => {
        console.log('Travel companion clicked:', card);
        // Handle navigation to travel companion detail page
        // window.location.href = card.redirectUrl;
      }}
      onCardHover={(cardId, isHovering) => {
        console.log('Travel companion hover:', cardId, isHovering);
        // Note: Store update handled by PostingViewContainer for split view
      }}
    />
  )
}

export default TravelCompanionPostingCards
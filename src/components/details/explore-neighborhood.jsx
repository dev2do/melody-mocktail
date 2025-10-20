"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import { useRentalStore } from '@/store/useRentalStore';
import CategoryTabs from '@/components/neighborhood/category-tabs';
import PlaceList from '@/components/neighborhood/place-list';
import InteractiveMap from '@/components/map/interactive-map';
import { Button } from '@/components/ui/button';
import { 
  transformNearbyPlaces, 
  getPlacesForCategory,
  calculatePlacesCenter,
  calculateOptimalZoom,
  formatPlaceForDisplay
} from '@/utils/neighborhoodUtils';

const ExploreNeighborhood = ({ nearbyPlaces = {}, className = "" }) => {
  // Zustand store state
  const {
    selectedCategory,
    hoveredPlaceId,
    selectedSubCategory,
    neighborhoodMapCenter,
    neighborhoodMapZoom,
    setSelectedCategory,
    setHoveredPlaceId,
    setSelectedSubCategory,
    setNeighborhoodMapCenter,
    setNeighborhoodMapZoom,
  } = useRentalStore();

  // Local loading state
  const [isLoading, setIsLoading] = useState(false);
  const [scrollContainerRef, setScrollContainerRef] = useState(null);
  const [isMapVisible, setIsMapVisible] = useState(false);

  // Transform and memoize nearby places data
  const transformedData = useMemo(() => {
    return transformNearbyPlaces(nearbyPlaces);
  }, [nearbyPlaces]);
  // Get current category data
  const currentCategoryData = useMemo(() => {
    if (!transformedData.data[selectedCategory]) {
      return { places: [], subCategories: [], count: 0 };
    }
    return transformedData.data[selectedCategory];
  }, [transformedData.data, selectedCategory]);

  // Get filtered places for current selection
  const currentPlaces = useMemo(() => {
    const places = getPlacesForCategory(transformedData, selectedCategory, selectedSubCategory);
    return places.map(formatPlaceForDisplay);
  }, [transformedData, selectedCategory, selectedSubCategory]);

  // Initialize with first available category
  useEffect(() => {
    if (transformedData.categories.length > 0 && !transformedData.categories.includes(selectedCategory)) {
      setSelectedCategory(transformedData.categories[0]);
      setSelectedSubCategory(null);
    }
  }, [transformedData.categories, selectedCategory, setSelectedCategory, setSelectedSubCategory]);

  // Update map center and zoom when category or places change
  useEffect(() => {
    if (currentPlaces.length > 0) {
      const center = calculatePlacesCenter(currentPlaces);
      const zoom = calculateOptimalZoom(currentPlaces);
      
      if (center) {
        setNeighborhoodMapCenter(center);
        setNeighborhoodMapZoom(zoom);
      }
    }
  }, [currentPlaces, setNeighborhoodMapCenter, setNeighborhoodMapZoom]);

  // Scroll-to-zoom functionality
  useEffect(() => {
    if (!scrollContainerRef || currentPlaces.length === 0) return;

    const handleScroll = () => {
      const container = scrollContainerRef;
      const cards = container.querySelectorAll('[data-place-card]');
      
      if (cards.length === 0) return;

      // Find the first fully visible card
      const containerRect = container.getBoundingClientRect();
      const containerTop = containerRect.top + 100; // Account for header space
      
      let visibleCardIndex = 0;
      
      for (let i = 0; i < cards.length; i++) {
        const cardRect = cards[i].getBoundingClientRect();
        const cardCenter = cardRect.top + cardRect.height / 2;
        
        if (cardCenter >= containerTop) {
          visibleCardIndex = i;
          break;
        }
      }

      // Get the place data for the visible card
      const visiblePlace = currentPlaces[visibleCardIndex];
      
      if (visiblePlace && visiblePlace.location) {
        const newCenter = {
          lat: visiblePlace.location.lat,
          lng: visiblePlace.location.lng
        };
        
        // Zoom in more when scrolling to individual places
        const zoomLevel = 16;
        
        setNeighborhoodMapCenter(newCenter);
        setNeighborhoodMapZoom(zoomLevel);
        setHoveredPlaceId(visiblePlace.place_id);
      }
    };

    const throttledScrollHandler = throttle(handleScroll, 300);
    
    scrollContainerRef.addEventListener('scroll', throttledScrollHandler);
    
    return () => {
      scrollContainerRef.removeEventListener('scroll', throttledScrollHandler);
    };
  }, [scrollContainerRef, currentPlaces, setNeighborhoodMapCenter, setNeighborhoodMapZoom, setHoveredPlaceId]);

  // Throttle function to limit scroll event frequency
  const throttle = (func, limit) => {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  };

  // Handlers
  const handleCategoryChange = (category) => {
    setIsLoading(true);
    setSelectedCategory(category);
    setSelectedSubCategory(null);
    setHoveredPlaceId(null);
    
    // Simulate loading delay for smooth transition
    setTimeout(() => setIsLoading(false), 200);
  };

  const handleSubCategoryChange = (subCategory) => {
    setSelectedSubCategory(subCategory);
    setHoveredPlaceId(null);
  };

  const handlePlaceHover = (place) => {
    setHoveredPlaceId(place.place_id);

    if (place && place.location) {
      const newCenter = {
        lat: place.location.lat,
        lng: place.location.lng
      };

      const zoomLevel = 16;

      setNeighborhoodMapCenter(newCenter);
      setNeighborhoodMapZoom(zoomLevel);
    }
  };

  const handlePlaceLeave = () => {
    setHoveredPlaceId(null);
  };

  const handlePlaceClick = (place) => {
    // Could open place details, navigate to Google Maps, etc.
    if (place.place_id) {
      const googleMapsUrl = `https://www.google.com/maps/place/?q=place_id:${place.place_id}`;
      window.open(googleMapsUrl, '_blank');
    }
  };

  // Show loading state if no data
  if (transformedData.categories.length === 0) {
    return (
      <div className={`bg-white rounded-lg p-6 ${className}`}>
        <div className="text-center">
          <div className="text-gray-400 text-4xl mb-2">📍</div>
          <h3 className="text-lg font-semibold text-gray-700 mb-1">
            Explore The Neighborhood
          </h3>
          <p className="text-sm text-gray-500">
            Neighborhood data is loading...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={` rounded-lg ${className}`}>
      {/* Header */}


      {/* Category Navigation */}
      <div className="px-6  border-b border-gray-200">
        <CategoryTabs
          categories={transformedData.categories}
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
        />
      </div>

      {/* Content Area */}
      <div className="flex flex-col lg:flex-row min-h-[80vh] max-h-[80vh]">
        {/* Places List */}
        <div 
          className="lg:w-1/2 p-3 overflow-y-auto"
          ref={setScrollContainerRef}
        >
          <PlaceList
            places={currentPlaces}
            subCategories={currentCategoryData.subCategories}
            selectedSubCategory={selectedSubCategory}
            onSubCategoryChange={handleSubCategoryChange}
            onPlaceHover={handlePlaceHover}
            onPlaceLeave={handlePlaceLeave}
            onPlaceClick={handlePlaceClick}
            hoveredPlaceId={hoveredPlaceId}
            isLoading={isLoading}
          />
        </div>

        {/* Map */}
        <div className="hidden  md:block lg:w-1/2 lg:border-l border-gray-200">
          <div className="h-full">
            {!isMapVisible ? (
              <div className="h-full flex items-center justify-center bg-gray-50">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setIsMapVisible(true)}
                  className="flex items-center gap-2"
                >
                  <MapPin className="h-5 w-5" />
                  Open Map
                </Button>
              </div>
            ) : (
              neighborhoodMapCenter && (
                <motion.div
                  key={selectedCategory}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full"
                >
                  <InteractiveMap
                    properties={[]} // We'll extend this to handle places
                    center={neighborhoodMapCenter}
                    zoom={neighborhoodMapZoom}
                    places={currentPlaces}
                    hoveredPlaceId={hoveredPlaceId}
                    onPlaceHover={handlePlaceHover}
                    onPlaceLeave={handlePlaceLeave}
                  />
                </motion.div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExploreNeighborhood;
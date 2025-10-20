"use client";
import React, { useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useRentalStore } from "@/store/useRentalStore";
import ListView from "@/components/views/ListView";
import MapView from "@/components/views/MapView";
import FilterBarRight from "@/components/filters/rental/button-group";
import TravelCompanionCardSkeleton from "@/components/ui/travel-companion-card-skeleton";
import InlineAdCard from "@/components/ads/InlineAdCard";
import HorizontalBanner from "@/components/ads/HorizontalBanner";

const TravelCompanionPostingViewContainer = ({
  cards = [],
  CardComponent,
  isLoading = false,
  isError = false,
  error = null,
  headerTitle = "Travel Companion Postings",
  onCardClick = () => {},
  onCardHover = () => {},
}) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentView = searchParams.get("view") || "split";
  const mapView = searchParams.get("mapView") === "true";
  const { setHoveredPropertyId } = useRentalStore();

  // Create ad components for travel companion posting page
  const createInlineAd = () => {
    const variants = ['default', 'premium', 'services', 'insurance'];
    const randomVariant = variants[Math.floor(Math.random() * variants.length)];
    const InlineAd = () => <InlineAdCard variant={randomVariant} size="travel-companion" />;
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

  // Ad configuration - only enabled for list view
  const adConfig = {
    enabled: currentView === "list",
    InlineAdComponent: createInlineAd(),
    HorizontalBannerComponent: createHorizontalBanner(),
    inlineAdInterval: { min: 4, max: 5 },
    bannerInterval: 3,
  };

  // Column configuration based on view
  const columnsConfig = useMemo(() => {
    return currentView === "split" 
      ? { mobile: 1, desktop: 1 }  // Single column for split view
      : { mobile: 1, desktop: 4 }; // Four columns for list view
  }, [currentView]);

  // Close mobile map handler
  const handleCloseMap = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("mapView", "false");
    router.push(`?${params.toString()}`, { scroll: false });
  };

  // Handle card hover with store integration
  const handleCardHover = (companionId, isHovering) => {
    // Update the store for split view map integration
    if (currentView === "split") {
      setHoveredPropertyId(isHovering ? companionId : null);
    }
    // Call the original onCardHover callback
    onCardHover(companionId, isHovering);
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.5 },
    },
  };

  // Transform travel companions for map display
  const companionsWithCoordinates = useMemo(() => {
    return cards.map(companion => ({
      ...companion,
      // For travel companions, we can use departure location for map display
      coordinates: {
        lat: companion.from?.latitude || 30.2672,
        lng: companion.from?.longitude || -97.7431
      }
    }));
  }, [cards]);

  return (
    <motion.div
      className="w-full bg-gray-50"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header Controls */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-semibold text-gray-900">
              {headerTitle}
            </h2>
            <div className="text-sm text-gray-500">
              {isLoading
                ? "Loading..."
                : `${cards.length} travel companions found`}
            </div>
          </div>

          {/* View Toggle */}
          <div className="flex items-center gap-4">
            <FilterBarRight />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex min-h-[600px]">
        
        {/* Left Panel - Travel Companion Cards */}
        <div
          className={`${
            currentView === "split" ? "w-1/2" : "w-full"
          } bg-white ${currentView === "split" ? "overflow-y-auto" : ""}`}
          style={{
            maxHeight: currentView === "split" ? 
              `${window?.innerHeight ? window.innerHeight - 224 : 600}px` : 
              'none'
          }}
        >
          <ListView
            cards={cards}
            CardComponent={CardComponent}
            SkeletonComponent={TravelCompanionCardSkeleton}
            isLoading={isLoading}
            isError={isError}
            error={error}
            columnsConfig={columnsConfig}
            adConfig={adConfig}
            onCardClick={onCardClick}
            onCardHover={handleCardHover}
            skeletonCount={currentView === "split" ? 6 : 12}
            cardSize={currentView === "split" ? "large" : "medium"}
          />
        </div>

        {/* Right Panel - Map (Split View) */}
        {currentView === "split" && (
          <div className="w-1/2 border-l bg-gray-100 hidden md:block">
            <MapView
              properties={companionsWithCoordinates}
              headerTitle="Travel Companion Locations"
              context="split"
              onMarkerClick={(companion) => {
                console.log("Map marker clicked:", companion);
                onCardClick(companion);
              }}
              onMarkerHover={(companionId, isHovering) => {
                console.log("Map marker hover:", companionId, isHovering);
                onCardHover(companionId, isHovering);
              }}
            />
          </div>
        )}
      </div>

      {/* Mobile Full-Screen Map */}
      <div className="md:hidden">
        {mapView && (
          <motion.div
            className="fixed inset-0 z-50 bg-white"
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ duration: 0.3 }}
          >
            <MapView
              properties={companionsWithCoordinates}
              headerTitle="Travel Companion Map"
              showCloseButton={true}
              onClose={handleCloseMap}
              context="mobile-fullscreen"
              className="h-full"
              onMarkerClick={(companion) => {
                console.log("Mobile map marker clicked:", companion);
                onCardClick(companion);
              }}
              onMarkerHover={(companionId, isHovering) => {
                console.log("Mobile map marker hover:", companionId, isHovering);
                onCardHover(companionId, isHovering);
              }}
            />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default TravelCompanionPostingViewContainer;
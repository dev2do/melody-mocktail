"use client";
import React, { useMemo, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useRentalStore } from "@/store/useRentalStore";
import ListView from "@/components/views/ListView";
import MapView from "@/components/views/MapView";
import DetailsTitle from "@/components/titles/details-title";
import RentalCardSkeleton from "@/components/cards/rental/seeking/rental-seeking-skeleton";
import InlineAdCard from "@/components/ads/InlineAdCard";
import HorizontalBanner from "@/components/ads/HorizontalBanner";

const PostingViewContainer = ({
  cards = [],
  CardComponent,
  isLoading = false,
  isError = false,
  error = null,
  headerTitle = "Rental Postings",
  onCardClick = () => {},
  onCardHover = () => {},
}) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentView = searchParams.get("view") || "split";
  const mapView = searchParams.get("mapView") === "true";
  const { setHoveredPropertyId } = useRentalStore();

  // Force list mode on mobile devices
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024); // lg breakpoint
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Use list mode on mobile, otherwise respect user preference
  const effectiveView = isMobile ? "list" : currentView;

  // Create ad components for rental posting page
  const createInlineAd = () => {
    const variants = ['default', 'premium', 'services', 'insurance'];
    const randomVariant = variants[Math.floor(Math.random() * variants.length)];
    const cardSize = effectiveView === "split" ? "large" : "small";
    const InlineAd = () => <InlineAdCard variant={randomVariant} size={cardSize} />;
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
    enabled: effectiveView === "list",
    InlineAdComponent: createInlineAd(),
    HorizontalBannerComponent: createHorizontalBanner(),
    inlineAdInterval: { min: 4, max: 5 },
    bannerInterval: 3,
  };

  // Column configuration based on view
  const columnsConfig = useMemo(() => {
    return effectiveView === "split" 
      ? { mobile: 1, desktop: 1 }  // Single column for split view
      : { mobile: 1, desktop: 4 }; // Four columns for list view
  }, [effectiveView]);

  // Close mobile map handler
  const handleCloseMap = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("mapView", "false");
    router.push(`?${params.toString()}`, { scroll: false });
  };

  // Handle card hover with store integration
  const handleCardHover = (propertyId, isHovering) => {
    // Update the store for split view map integration
    if (effectiveView === "split") {
      setHoveredPropertyId(isHovering ? propertyId : null);
    }
    // Call the original onCardHover callback
    onCardHover(propertyId, isHovering);
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.5 },
    },
  };

  return (
    <>
    <motion.div
      className="w-full bg-gray-50"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header Controls */}
      <DetailsTitle
        headerTitle={headerTitle}
        count={cards.length}
        isLoading={isLoading}
        showFilterBar={true}
      />

      {/* Main Content Area */}
      <div className="flex min-h-[600px]">
        
        {/* Left Panel - Property Cards */}
        <div
          className={`${
            effectiveView === "split" ? "w-full lg:w-1/2" : "w-full"
          } bg-white ${effectiveView === "split" ? "overflow-y-auto" : ""}`}
          style={{
            maxHeight: effectiveView === "split" ? 
              `${window?.innerHeight ? window.innerHeight - 224 : 600}px` : 
              'none'
          }}
        >
          <ListView
            cards={cards}
            CardComponent={CardComponent}
            SkeletonComponent={RentalCardSkeleton}
            isLoading={isLoading}
            isError={isError}
            error={error}
            columnsConfig={columnsConfig}
            adConfig={adConfig}
            onCardClick={onCardClick}
            onCardHover={handleCardHover}
            skeletonCount={effectiveView === "split" ? 6 : 12}
            cardSize={effectiveView === "split" ? "large" : "small"}
          />
        </div>

        {/* Right Panel - Map (Split View) */}
        {effectiveView === "split" && !isMobile && (
          <div className="w-1/2 border-l bg-gray-50">
            <MapView
              properties={cards}
              headerTitle="Property Locations"
              context="split"
              onMarkerClick={(property) => {
                console.log("Map marker clicked:", property);
                onCardClick(property);
              }}
              onMarkerHover={(propertyId, isHovering) => {
                console.log("Map marker hover:", propertyId, isHovering);
                onCardHover(propertyId, isHovering);
              }}
            />
          </div>
        )}
      </div>

      {/* Mobile Full-Screen Map */}
      <div className="md:hidden">
        {mapView && (
          <motion.div
            className="fixed inset-0 z-[70] bg-white"
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ duration: 0.3 }}
          >
            <MapView
              properties={cards}
              headerTitle="Property Map"
              showCloseButton={true}
              onClose={handleCloseMap}
              context="mobile-fullscreen"
              className="h-full"
              onMarkerClick={(property) => {
                console.log("Mobile map marker clicked:", property);
                onCardClick(property);
              }}
              onMarkerHover={(propertyId, isHovering) => {
                console.log("Mobile map marker hover:", propertyId, isHovering);
                onCardHover(propertyId, isHovering);
              }}
            />
          </motion.div>
        )}
      </div>
    </motion.div>
    <div>
   
    </div>
    </>
  );
};

export default PostingViewContainer;
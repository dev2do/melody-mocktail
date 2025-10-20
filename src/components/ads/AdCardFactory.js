"use client";

import React from 'react';
import BaseAdCard from './BaseAdCard';
import { detectCardType } from './adCardConfigs';
import { getContextualAdContent } from './adContentVariants';

/**
 * AdCardFactory - Smart ad selection and rendering
 * Automatically determines the appropriate ad card configuration based on context
 */
const AdCardFactory = ({
  // Context information
  cardSize = 'medium',
  columnsConfig = { mobile: 1, desktop: 4 },
  moduleType = null,
  cardComponent = null,
  
  // Ad configuration
  variant = 'contextual', // 'contextual' | 'random' | specific variant name
  content = null, // Override content if needed
  
  // Interaction handlers
  onClick = () => {},
  
  // State
  isHovered = false,
  isActive = false,
  
  // Additional props
  className = '',
  
  // Analytics/tracking
  adId = null,
  placement = 'inline', // 'inline' | 'banner' | 'sidebar'
}) => {
  // Detect the appropriate card type based on context
  const cardType = detectCardType(cardSize, columnsConfig, {
    moduleType,
    cardComponent,
  });

  // Generate contextual content if not provided
  let adContent = content;
  if (!adContent) {
    if (variant === 'contextual') {
      adContent = getContextualAdContent({
        moduleType,
        cardType,
        season: getCurrentSeason(),
        placement,
      });
    } else if (variant === 'random') {
      adContent = getContextualAdContent({}); // Random content
    }
    // If variant is a specific content key, it will be handled by BaseAdCard
  }

  // Enhanced click handler with analytics
  const handleClick = (e) => {
    // Track ad click
    if (adId) {
      console.log('Ad clicked:', {
        adId,
        cardType,
        cardSize,
        placement,
        variant,
        moduleType,
      });
    }

    onClick(e);
  };

  return (
    <BaseAdCard
      cardType={cardType}
      size={cardSize}
      variant={variant}
      content={adContent}
      onClick={handleClick}
      isHovered={isHovered}
      isActive={isActive}
      className={className}
    />
  );
};

// Helper function to determine current season
const getCurrentSeason = () => {
  const month = new Date().getMonth() + 1;
  
  if (month >= 12 || month <= 2) return 'winter';
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  return 'autumn';
};

// Pre-configured ad components for common use cases with size variants
export const RentalPostingAdCard = ({ size = "medium", ...props }) => (
  <AdCardFactory
    {...props}
    cardSize={size}
    moduleType="rental-posting"
    placement="inline"
  />
);

export const TravelCompanionAdCard = ({ size = "medium", ...props }) => (
  <AdCardFactory
    {...props}
    cardSize={size}
    moduleType="travel-companion"
    placement="inline"
  />
);

export const RentalSeekingAdCard = ({ size = "medium", ...props }) => (
  <AdCardFactory
    {...props}
    cardSize={size}
    moduleType="rental-seeking"
    placement="inline"
  />
);

// Split view ad (large horizontal)
export const SplitViewAdCard = (props) => (
  <AdCardFactory
    {...props}
    cardSize="large"
    columnsConfig={{ mobile: 1, desktop: 1 }}
    placement="split-view"
  />
);

// Banner ad component
export const BannerAdCard = (props) => (
  <AdCardFactory
    {...props}
    cardSize="large"
    placement="banner"
    className="col-span-full w-full my-4"
  />
);

export default AdCardFactory;
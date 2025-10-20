"use client";

import { Tag } from "@/components/tags/tags";
import { useMemo } from "react";
import { getAmenityIcon, amenitiesOptions } from "@/utils/configs/propertySeekingConfigs";

const sizeConfig = {
  small: {
    fontSize: "0.65rem",
    iconSize: "h-2 w-2",
    padding: "px-1 py-0.5",
  },
  medium: {
    fontSize: "0.7rem",
    iconSize: "h-2.5 w-2.5",
    padding: "px-1.5 py-0.5",
  },
  large: {
    fontSize: "0.75rem",
    iconSize: "h-3 w-3",
    padding: "px-2 py-1",
  },
};

export default function AmenityRenderer({ amenityKey, size = "small" }) {
  const config = sizeConfig[size];
  
  // Use useMemo for caching the icon component and label
  const { IconComponent, displayLabel } = useMemo(() => {
    if (!amenityKey) return { IconComponent: null, displayLabel: '' };
    
    // First try to find exact match in amenitiesOptions
    const exactMatch = amenitiesOptions.find(option => 
      option.value === amenityKey || option.label.toLowerCase() === amenityKey.toLowerCase()
    );
    
    if (exactMatch) {
      return {
        IconComponent: exactMatch.icon,
        displayLabel: exactMatch.label
      };
    }
    
    // Fall back to fuzzy matching with getAmenityIcon and format the key as label
    const fallbackIcon = getAmenityIcon(amenityKey);
    const fallbackLabel = amenityKey
      .replace(/_/g, ' ')
      .replace(/\b\w/g, l => l.toUpperCase());
    
    return {
      IconComponent: fallbackIcon,
      displayLabel: fallbackLabel
    };
  }, [amenityKey]);

  if (!amenityKey || !IconComponent) {
    return null;
  }

  // Map local sizes to Tag component sizes
  const tagSizeMap = {
    small: "sm",
    medium: "default",
    large: "lg",
  };

  return (
    <Tag
      variant="filled"
      size={tagSizeMap[size]}
      className={`bg-white  border-black-200 text-black`}
      style={{ fontSize: config.fontSize }}
      icon={<IconComponent className={`${config.iconSize} mr-1`} />}
      text={displayLabel}
    />
  );
}

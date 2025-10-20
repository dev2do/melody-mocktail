"use client";

import React from "react";
import { motion } from "framer-motion";
import { Star, Navigation } from "lucide-react";

const PlaceCard = ({ 
  place, 
  onHover = () => {}, 
  onLeave = () => {}, 
  onClick = () => {},
  isHovered = false 
}) => {
  // Handle the actual nearbyPlaces data structure
  const placeName = place?.name || 'Unknown Place';
  const placeAddress = place?.address || '';
  const placeRating = place?.rating || 0;
  const placeReviews = place?.reviews || 0;
  const placeCategory = place?.category || 'Place';
  const placeDistance = place?.distance || '';

  const handleMouseEnter = () => {
    onHover(place);
  };

  const handleMouseLeave = () => {
    onLeave();
  };

  const handleClick = () => {
    onClick(place);
  };

  return (
    <motion.div
      className={`bg-white rounded-md border transition-all duration-200 cursor-pointer p-2 overflow-hidden min-h-[6.5rem] max-h-[5.5rem] flex flex-col ${
        isHovered ? "shadow-lg border-[#EE436B]/40 scale-[1.01]" : "border-gray-200 hover:shadow-md hover:border-gray-300"
      }`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      whileHover={{ y: -1 }}
      layout
      data-place-card
    >
      <div className="flex-1">
        {/* Main Title */}
        <h3 className="font-semibold text-sm leading-tight text-gray-900 mb-0.5 line-clamp-2 overflow-hidden text-ellipsis">
          {placeName}
        </h3>

        {/* Address with Distance */}
        <p className="text-gray-600 text-[0.7rem] leading-tight mb-1 line-clamp-2 overflow-hidden text-ellipsis">
          {placeAddress}
          {placeDistance && ` • ${placeDistance}`}
        </p>
      </div>

      {/* Bottom Row - Rating and Reviews with Navigate Icon, fixed to bottom */}
      <div className="flex items-center justify-between pt-1 border-t border-gray-100">
        <div className="flex items-center gap-1">
          {placeRating > 0 && (
            <div className="flex items-center gap-0.5">
              <Star className="h-2.5 w-2.5 fill-yellow-400 text-yellow-400" />
              <span className="text-[0.7rem] font-medium text-gray-700">
                {placeRating}
              </span>
            </div>
          )}
        </div>
        {placeReviews > 0 && (
          <span className="flex items-center text-[0.7rem] text-gray-500 gap-1">
            {placeReviews > 1000 
              ? `${(placeReviews / 1000).toFixed(1)}k Reviews`
              : `${placeReviews} Reviews`
            }
            <Navigation className="h-3 w-3 text-gray-400" />
          </span>
        )}
      </div>
    </motion.div>
  );
};

export default PlaceCard;

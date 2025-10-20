"use client";

import React from "react";
import { AdvancedMarker, InfoWindow } from "@vis.gl/react-google-maps";
import { motion } from "framer-motion";
import { Star, MapPin } from "lucide-react";

const PlaceMarker = ({ 
  place, 
  isHovered = false,
  onClick = () => {},
  showInfoWindow = false,
  onInfoWindowClose = () => {}
}) => {
  if (!place.location || typeof place.location.lat !== 'number' || typeof place.location.lng !== 'number') {
    return null;
  }

  const handleClick = () => {
    onClick(place);
  };

  // Different marker styles based on category
  const getMarkerStyle = () => {
    const baseStyle = "w-6 h-6 rounded-full border-2 flex items-center justify-center text-white text-xs font-semibold shadow-lg cursor-pointer";
    
    if (isHovered) {
      return `${baseStyle} bg-[#EE436B] border-white scale-110 shadow-xl`;
    }
    
    // Color based on category type
    const categoryColors = {
      school: "bg-blue-500 border-blue-600",
      grocery_or_supermarket: "bg-green-500 border-green-600", 
      shopping_mall: "bg-purple-500 border-purple-600",
      store: "bg-orange-500 border-orange-600",
      bus_station: "bg-red-500 border-red-600",
      train_station: "bg-indigo-500 border-indigo-600",
      gas_station: "bg-yellow-500 border-yellow-600",
      university: "bg-cyan-500 border-cyan-600"
    };

    const categoryFromIcon = place.icon?.includes('school') ? 'school' :
                          place.icon?.includes('shopping') ? 'shopping_mall' :
                          place.icon?.includes('restaurant') ? 'store' :
                          place.icon?.includes('gas') ? 'gas_station' :
                          place.icon?.includes('train') ? 'train_station' :
                          place.icon?.includes('bus') ? 'bus_station' :
                          'store'; // default
    
    return `${baseStyle} ${categoryColors[categoryFromIcon] || categoryColors.store}`;
  };

  return (
    <AdvancedMarker
      position={place.location}
      onClick={handleClick}
    >
      <motion.div
        className={getMarkerStyle()}
        whileHover={{ scale: 1.2 }}
        whileTap={{ scale: 0.9 }}
        animate={isHovered ? { scale: 1.1 } : { scale: 1 }}
      >
        <MapPin className="w-3 h-3" />
      </motion.div>
      
      {showInfoWindow && (
        <InfoWindow onCloseClick={onInfoWindowClose}>
          <div className="p-2 max-w-xs">
            <h3 className="font-semibold text-sm mb-1">{place.name}</h3>
            {place.rating && (
              <div className="flex items-center gap-1 mb-1">
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                <span className="text-xs text-gray-600">
                  {place.rating} {place.reviews > 0 && `(${place.reviews} reviews)`}
                </span>
              </div>
            )}
            {place.address && (
              <p className="text-xs text-gray-600 line-clamp-2">
                {place.address}
              </p>
            )}
            {place.category && (
              <span className="inline-block mt-1 px-2 py-0.5 text-xs bg-gray-100 rounded-full">
                {place.category.replace(/_/g, ' ')}
              </span>
            )}
          </div>
        </InfoWindow>
      )}
    </AdvancedMarker>
  );
};

export default PlaceMarker;
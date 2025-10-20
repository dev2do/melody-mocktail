"use client"
import React from 'react';
import { AdvancedMarker, InfoWindow } from '@vis.gl/react-google-maps';
import { motion } from 'framer-motion';
import { useRentalStore } from '@/store/useRentalStore';
import Image from 'next/image';

const PropertyMarker = ({ 
  property, 
  markerState = 'default', 
  onMarkerClick, 
  showInfoWindow, 
  onInfoWindowClose 
}) => {
  const { hoveredPropertyId, selectedProperty, setHoveredPropertyId, setSelectedProperty } = useRentalStore();
  
  const isHovered = hoveredPropertyId === property.id;
  const isSelected = selectedProperty?.id === property.id;
  const isFocused = markerState === 'focused';
  const isNearby = markerState === 'nearby';
  const isDimmed = markerState === 'dimmed';

  // Validate coordinates
  const isValidCoordinates = (coords) => {
    return coords && 
           typeof coords.lat === 'number' && 
           typeof coords.lng === 'number' &&
           !isNaN(coords.lat) && 
           !isNaN(coords.lng) &&
           coords.lat >= -90 && coords.lat <= 90 &&
           coords.lng >= -180 && coords.lng <= 180;
  };

  // Don't render marker if coordinates are invalid
  if (!isValidCoordinates(property.coordinates)) {
    console.warn('Invalid coordinates for property:', property.id, property.coordinates);
    return null;
  }

  const handleMarkerClick = () => {
    setSelectedProperty(property);
    onMarkerClick?.(property);
  };

  const handleMarkerMouseEnter = () => {
    setHoveredPropertyId(property.id);
  };

  const handleMarkerMouseLeave = () => {
    setHoveredPropertyId(null);
  };

  return (
    <>
      <AdvancedMarker
        position={property.coordinates}
        onClick={handleMarkerClick}
      >
        <motion.div
          className={`relative cursor-pointer transition-all duration-300 ${
            isFocused || isSelected ? 'z-50' : 
            isNearby ? 'z-30' : 
            isDimmed ? 'z-5' : 'z-10'
          } ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
          onMouseEnter={handleMarkerMouseEnter}
          onMouseLeave={handleMarkerMouseLeave}
          whileHover={{ scale: isDimmed ? 1.05 : 1.1 }}
          whileTap={{ scale: 0.95 }}
          animate={{
            scale: isFocused ? 1.25 : 
                   isNearby ? 1.1 : 
                   isSelected ? 1.05 : 
                   isHovered ? 1.15 : 1,
            y: isFocused ? -6 : isHovered ? -4 : 0,
            opacity: isDimmed ? 0.4 : 1
          }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          {/* Marker Shadow */}
          <div 
            className={`absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-6 h-2 rounded-full transition-all duration-300 ${
              isFocused 
                ? 'bg-black/40 blur-sm scale-125' 
                : isNearby 
                  ? 'bg-black/35 blur-sm scale-115'
                  : (isHovered || isSelected) 
                    ? 'bg-black/30 blur-sm scale-110' 
                    : 'bg-black/20 blur-sm'
            }`}
          />
          
          {/* Main Marker Container */}
          <div 
            className={`relative bg-white rounded-lg border-2 px-3 py-1.5 shadow-lg transition-all duration-300 ${
              isFocused 
                ? 'border-[#EE436B] shadow-2xl bg-[#FEF7F8] border-4' 
                : isNearby 
                  ? 'border-[#EE436B]/80 shadow-xl bg-[#FDF2F8] border-3' 
                  : isSelected 
                    ? 'border-[#EE436B] shadow-xl' 
                    : isHovered 
                      ? 'border-[#EE436B]/70 shadow-lg' 
                      : isDimmed 
                        ? 'border-gray-200 shadow-sm' 
                        : 'border-gray-300 hover:border-[#EE436B]/50'
            }`}
          >
            {/* Price Display */}
            <div className={`text-sm font-bold transition-all duration-300 ${
              isFocused 
                ? 'text-[#EE436B] text-base' 
                : isNearby 
                  ? 'text-[#EE436B]/90 text-sm' 
                  : isDimmed 
                    ? 'text-gray-500' 
                    : 'text-gray-900'
            }`}>
              {property.price}
            </div>
            
            {/* Pointer Arrow */}
            <div 
              className={`absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent transition-all duration-300 ${
                isFocused 
                  ? 'border-t-[#EE436B] border-l-6 border-r-6 border-t-6' 
                  : isNearby 
                    ? 'border-t-[#EE436B]/80 border-l-5 border-r-5 border-t-5' 
                    : isSelected 
                      ? 'border-t-[#EE436B]' 
                      : isHovered 
                        ? 'border-t-[#EE436B]/70' 
                        : isDimmed 
                          ? 'border-t-gray-200' 
                          : 'border-t-gray-300'
              }`}
            />
          </div>

          {/* Focused Property Ring */}
          {isFocused && (
            <motion.div
              className="absolute inset-0 rounded-lg border-2 border-[#EE436B] animate-pulse pointer-events-none"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1.1, opacity: 0.6 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            />
          )}

          {/* Nearby Property Indicator */}
          {isNearby && (
            <motion.div
              className="absolute -top-1 -right-1 w-3 h-3 bg-[#EE436B]/80 rounded-full shadow-sm"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1 }}
            />
          )}

          {/* Promoted Badge */}
          {property.isPromoted && (
            <motion.div
              className={`absolute -top-2 -right-2 bg-yellow-400 text-black text-xs font-bold px-1.5 py-0.5 rounded-full shadow-sm ${
                isDimmed ? 'opacity-60' : ''
              }`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              ⭐
            </motion.div>
          )}

          {/* New Badge */}
          {property.isNew && (
            <motion.div
              className={`absolute -top-2 -left-2 bg-green-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full shadow-sm ${
                isDimmed ? 'opacity-60' : ''
              }`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              NEW
            </motion.div>
          )}
        </motion.div>
      </AdvancedMarker>

      {/* Info Window */}
      {showInfoWindow && selectedProperty?.id === property.id && (
        <InfoWindow
          position={property.coordinates}
          onCloseClick={onInfoWindowClose}
          options={{
            pixelOffset: new window.google.maps.Size(0, -40),
          }}
        >
          <div className="p-2 max-w-xs" style={{ fontSize: '0.78rem' }}>
            {/* Property Image */}
            <div className="relative w-full h-20 mb-2 rounded overflow-hidden">
              <Image 
                src={property.images[0]} 
                alt={property.title}
                fill
                className="object-cover"
              />
            </div>
            
            {/* Property Details */}
            <div className="space-y-1">
              <h3 className="font-semibold text-gray-900 text-sm line-clamp-1">
                {property.title}
              </h3>
              <p className="text-xs text-gray-500">
                {property.distance}
              </p>
              
              {/* Property Features */}
              <div className="flex gap-2 text-xs text-gray-600">
                <span>{property.beds} beds</span>
                <span>•</span>
                <span>{property.baths} baths</span>
                <span>•</span>
                <span>{property.area}</span>
              </div>
              
              {/* Price */}
              <div className="flex items-center justify-between pt-1">
                <div className="text-lg font-bold text-[#EE436B]">
                  {property.price}
                </div>
                <button className="bg-[#EE436B] hover:bg-[#A8324F] text-white text-xs px-2 py-1 rounded transition-colors">
                  View Details
                </button>
              </div>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

export default PropertyMarker;
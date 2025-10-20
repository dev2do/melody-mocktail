"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TbMap } from "react-icons/tb";
import PlaceCard from "./place-card";
import MobileMapDrawer from "@/components/modals/mobile-map-drawer";

const SubCategoryFilter = ({ 
  subCategories = [], 
  selectedSubCategory, 
  onSubCategoryChange = () => {}
}) => {
  if (subCategories.length <= 1) return null;

  return (
    <div className="mb-4">
      <div className="flex gap-2 overflow-x-auto scrollbar-hide">
        <button
          onClick={() => onSubCategoryChange(null)}
          className={`px-3 py-1.5 text-sm rounded-full whitespace-nowrap transition-all ${
            !selectedSubCategory 
              ? "bg-[#EE436B] text-white" 
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          All
        </button>
        {subCategories.map((subCat) => (
          <button
            key={subCat}
            onClick={() => onSubCategoryChange(subCat)}
            className={`px-3 py-1.5 text-sm rounded-full whitespace-nowrap transition-all ${
              selectedSubCategory === subCat
                ? "bg-[#EE436B] text-white" 
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {subCat.replace(/_/g, ' ')}
          </button>
        ))}
      </div>
    </div>
  );
};

const PlaceList = ({ 
  places = [], 
  subCategories = [],
  selectedSubCategory,
  onSubCategoryChange = () => {},
  onPlaceHover = () => {}, 
  onPlaceLeave = () => {}, 
  onPlaceClick = () => {},
  hoveredPlaceId = null,
  isLoading = false,
  className = "",
  // Map modal props
  mapCenter = null,
  mapZoom = null
}) => {
  // Filter places based on selected subcategory
  const filteredPlaces = selectedSubCategory 
    ? places.filter(place => place.category === selectedSubCategory)
    : places;

  // Map modal state
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);

  if (isLoading) {
    return (
      <div className={`space-y-3 ${className}`}>
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/4"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (filteredPlaces.length === 0) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <div className="text-gray-400 text-4xl mb-2">📍</div>
        <h3 className="text-lg font-semibold text-gray-700 mb-1">
          No places found
        </h3>
        <p className="text-sm text-gray-500">
          {selectedSubCategory 
            ? `No ${selectedSubCategory.replace(/_/g, ' ').toLowerCase()} found in this area`
            : "No places found in this category"
          }
        </p>
      </div>
    );
  }

  return (
    <div className={className}>
      {/* Subcategory Filter */}
      <SubCategoryFilter
        subCategories={subCategories}
        selectedSubCategory={selectedSubCategory}
        onSubCategoryChange={onSubCategoryChange}
      />

      {/* Places Grid/List */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedSubCategory || 'all'}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
        >
          {/* Results count with mobile map button */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-600">
              {filteredPlaces.length} place{filteredPlaces.length !== 1 ? 's' : ''} found
            </span>
            
            {/* Mobile-only Open Map button */}
            <button
              onClick={() => setIsMapModalOpen(true)}
              className="md:hidden flex items-center gap-1.5 px-3 py-1.5 bg-[#EE436B] text-white text-xs rounded-full hover:bg-[#d63a5f] transition-colors"
            >
              <TbMap size={14} />
              Open Map
            </button>
          </div>

          {/* Places list - 2 column grid on md+ */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredPlaces.map((place, index) => (
              <motion.div
                key={place.place_id || index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03, duration: 0.2 }}
                className="h-full"
              >
                <PlaceCard
                  place={place}
                  onHover={onPlaceHover}
                  onLeave={onPlaceLeave}
                  onClick={onPlaceClick}
                  isHovered={hoveredPlaceId === place.place_id}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Mobile map drawer */}
      <MobileMapDrawer
        isOpen={isMapModalOpen}
        onClose={() => setIsMapModalOpen(false)}
        places={filteredPlaces}
        hoveredPlaceId={hoveredPlaceId}
        center={mapCenter}
        zoom={mapZoom}
      />
    </div>
  );
};

export default PlaceList;

"use client";

import React from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { TbX, TbGripHorizontal } from "react-icons/tb";
import InteractiveMap from "@/components/map/interactive-map";

/**
 * MobileMapDrawer - Mobile-optimized drawer component that displays an interactive map
 * @param {Object} props - Component properties
 * @param {boolean} props.isOpen - Whether the drawer is open
 * @param {Function} props.onClose - Callback when drawer should close
 * @param {Array} props.places - Array of places to display on the map
 * @param {string} props.hoveredPlaceId - ID of currently hovered place
 * @param {Object} props.center - Map center coordinates {lat, lng}
 * @param {number} props.zoom - Map zoom level
 */
const MobileMapDrawer = ({
  isOpen,
  onClose,
  places = [],
  hoveredPlaceId = null,
  center = null,
  zoom = null
}) => {
  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent 
        side="bottom" 
        className="h-[90vh] p-0 border-0 rounded-t-xl overflow-hidden"
      >
        {/* Header with drag handle and close button */}
        <SheetHeader className="relative p-4 pb-2 bg-white border-b border-gray-200">
          {/* Drag handle */}
          <div className="absolute top-2 left-1/2 transform -translate-x-1/2">
            <div className="w-8 h-1 bg-gray-300 rounded-full"></div>
          </div>
          
          {/* Title and close button */}
          <div className="flex items-center justify-between pt-3">
            <SheetTitle className="text-lg font-semibold text-gray-900">
              Explore in Map
            </SheetTitle>
          </div>
        </SheetHeader>

        {/* Map container - takes remaining height */}
        <div className="flex-1 h-[calc(90vh-4rem)]">
          <InteractiveMap
            places={places}
            hoveredPlaceId={hoveredPlaceId}
            center={center}
            zoom={zoom}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileMapDrawer;
"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import InteractiveMap from "@/components/map/interactive-map";

const MapView = ({
  properties = [],
  onMarkerClick = () => {},
  onMarkerHover = () => {},
  className = "",
  showCloseButton = false,
  onClose = () => {},
  context = "default", // "split", "mobile-fullscreen", "default"
}) => {
  const [dimensions, setDimensions] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 1024,
    height: typeof window !== "undefined" ? window.innerHeight : 768,
  });

  useEffect(() => {
    const updateDimensions = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener("resize", updateDimensions);

    // Set initial dimensions
    updateDimensions();

    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  // Calculate available height based on context
  const calculateAvailableHeight = () => {
    const { height } = dimensions;

    // Define UI element heights
    const UI_HEIGHTS = {
      banner: 32, // h-8
      header: 48, // logo + search + user info with py-2
      navbar: 36, // navigation with py-1
      filters: 48, // filter buttons section
      containerHeader: 60, // PostingViewContainer header with py-4
      mapHeaderWithClose: 80, // MapView header when showCloseButton is true
      padding: 0, // Map container padding (8px * 2)
      buffer: 0, // Additional buffer for borders and spacing
    };

    let totalFixedHeight = 0;

    switch (context) {
      case "split":
        // Split view: all UI elements are present above the map
        totalFixedHeight =
          UI_HEIGHTS.banner +
          UI_HEIGHTS.header +
          UI_HEIGHTS.navbar +
          UI_HEIGHTS.filters +
          UI_HEIGHTS.containerHeader +
          UI_HEIGHTS.padding +
          UI_HEIGHTS.buffer;
        break;

      case "mobile-fullscreen":
        // Mobile fullscreen: only map header if showCloseButton is true
        totalFixedHeight =
          (showCloseButton ? UI_HEIGHTS.mapHeaderWithClose : 0) +
          UI_HEIGHTS.padding +
          UI_HEIGHTS.buffer;
        break;

      default:
        // Default context: conservative calculation
        totalFixedHeight =
          (showCloseButton ? UI_HEIGHTS.mapHeaderWithClose : 0) +
          UI_HEIGHTS.padding +
          UI_HEIGHTS.buffer;
        break;
    }

    const calculatedHeight = height - totalFixedHeight;

    // Ensure minimum height for usability
    return Math.max(calculatedHeight, 300);
  };

  const availableHeight = calculateAvailableHeight();
  return (
    <motion.div
      className={`bg-white ${className}`}
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 50 }}
      transition={{ duration: 0.3 }}
    >
      {/* Map Header (for mobile full-screen) */}
      {showCloseButton && (
        <div className="bg-white border-b px-4 py-3 flex items-center justify-end">
          {/* <h3 className="text-lg font-semibold">{headerTitle}</h3> */}
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      )}

      {/* Map Container */}
      <div
        className="p-2"
        style={{
          height: `${availableHeight}px`,
          minHeight: "300px", // Ensure minimum height for usability
        }}
      >
        <div className="w-full h-full rounded-md overflow-hidden border border-gray-200">
          <InteractiveMap
            properties={properties}
            onMarkerClick={onMarkerClick}
            onMarkerHover={onMarkerHover}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default MapView;

"use client";

import React from "react";
import { Button } from "@/components/ui/button";

/**
 * DashboardCardFooter - Reusable footer for dashboard listing cards
 * @param {Object} props - Component properties
 * @param {string} props.priceLabel - Label for the price (e.g., "Price", "Budget")
 * @param {string} props.priceValue - Price value to display
 * @param {Function} props.onEditClick - Callback when Edit button is clicked
 */
export default function DashboardCardFooter({
  priceLabel = "",
  priceValue = "",
  onEditClick = () => { },
}) {
  return (
    <footer className={`mt-auto flex items-center pt-1 px-0 border-t border-gray-100 ${priceLabel ? 'justify-between' : 'justify-end'}`}>
      {/* Price Section - Only show if priceLabel exists */}
      {priceLabel && (
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-500 capitalize">{priceLabel}</p>
            <p className="text-xs text-gray-900 font-semibold">{priceValue}</p>
          </div>
        </div>
      )}

      {/* Edit Button */}
      <div className={priceLabel ? "text-right flex-shrink-0" : "w-1/2"}>
        <Button
          onClick={onEditClick}
          className="w-full h-[30] bg-[#EE436B] hover:bg-[#A8324F] text-white font-medium rounded-full cursor-pointer py-1 px-6 text-xs"
        >
          View
        </Button>
      </div>
    </footer>
  );
}

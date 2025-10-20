"use client";

import React from "react";

/**
 * PerformanceStatsSection - Displays performance metrics for dashboard cards
 * @param {Object} props - Component properties
 * @param {number} props.viewCount - Number of views
 * @param {number} props.interestedCount - Number of interested users
 * @param {number} props.wishlistCount - Number of wishlist saves
 */
export default function PerformanceStatsSection({
  viewCount = 0,
  interestedCount = 0,
  wishlistCount = 0,
}) {
  return (
    <div className="bg-gray-50 p-1.5 rounded-lg">
      <div className="grid grid-cols-3 gap-1">
        {/* Post Views */}
        <div className="text-center py-1.5 bg-white rounded-md border border-gray-100">
          <div className="text-sm font-bold text-gray-900">{viewCount}</div>
          <div className="text-[0.55rem] text-gray-500 uppercase">Views</div>
        </div>

        {/* Interested */}
        <div className="text-center py-1.5 bg-white rounded-md border border-gray-100">
          <div className="text-sm font-bold text-gray-900">{interestedCount}</div>
          <div className="text-[0.55rem] text-gray-500 uppercase">Interested</div>
        </div>

        {/* Wishlist */}
        <div className="text-center py-1.5 bg-white rounded-md border border-gray-100">
          <div className="text-sm font-bold text-gray-900">{wishlistCount}</div>
          <div className="text-[0.55rem] text-gray-500 uppercase">Wishlist</div>
        </div>
      </div>
    </div>
  );
}

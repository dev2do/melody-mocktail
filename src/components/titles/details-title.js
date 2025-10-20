"use client";
import React from "react";
import FilterBarRight from "@/components/filters/rental/button-group";

const DetailsTitle = ({
  headerTitle = "Rental Postings",
  count = 0,
  isLoading = false,
  showFilterBar = true,
  className = "",
  onViewChange,
}) => {
  return (
    <div
      className={` border-b px-2 sm:px-4 md:px-6 py-1 ${className} bg-white`}
    >
      <div className="flex items-start sm:items-center justify-between gap-3 sm:gap-4">
        {/* Title and Count Section */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
          <h2 className="text-md sm:text-lg font-normal text-gray-900 leading-tight">
            {headerTitle}
          </h2>
          <div className="text-xs sm:text-sm text-gray-500">
            {isLoading ? "Loading..." : `Showing ${count} posts`}
          </div>
        </div>

        {/* Filter Bar Section */}
        {showFilterBar && (
          <div className="flex items-center">
            <FilterBarRight onViewChnage={onViewChange} />
          </div>
        )}
      </div>
    </div>
  );
};

export default DetailsTitle;

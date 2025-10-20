"use client";

import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function RoomSeekingDetailCardSkeleton({ className = "" }) {
  return (
    <article
      className={`bg-white rounded-lg overflow-hidden w-full min-h-[400px] ${className}`}
    >
      {/* Header Section */}
      <div className="p-2 border-b border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            {/* Title */}
            <Skeleton className="h-4 sm:h-5 w-3/4 mb-2" />
            {/* Location */}
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-4 flex-shrink-0" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 self-start">
            <Skeleton className="size-8 rounded-md" />
            <Skeleton className="size-8 rounded-md" />
          </div>
        </div>
      </div>

      {/* Overview Section */}
      <div className="p-2 border-b border-gray-100">
        <Skeleton className="h-3.5 w-20 mb-2" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>

      {/* Amenities Section */}
      <div className="p-2 border-b border-gray-100">
        <Skeleton className="h-3.5 w-24 mb-2" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
          {Array.from({ length: 12 }).map((_, index) => (
            <div key={index} className="flex flex-col items-center gap-1">
              <Skeleton className="h-8 w-8 rounded-md" />
              <Skeleton className="h-3 w-12" />
            </div>
          ))}
        </div>
      </div>

      {/* Details Grid Section */}
      <div className="p-2 border-b border-gray-100">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {/* Rental Type - spans 2 columns */}
          <div className="flex items-start gap-2 sm:col-span-2">
            <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-3 w-20 mb-1" />
              <Skeleton className="h-3.5 w-24" />
            </div>
          </div>

          {/* Move In Date */}
          <div className="flex items-start gap-2">
            <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-3 w-20 mb-1" />
              <Skeleton className="h-3.5 w-24" />
            </div>
          </div>

          {/* Lease Type */}
          <div className="flex items-start gap-2">
            <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-3 w-20 mb-1" />
              <Skeleton className="h-3.5 w-24" />
            </div>
          </div>

          {/* Preferred Tenant - moved to bottom, spans full width */}
          <div className="flex items-start gap-2 sm:col-span-2 lg:col-span-4">
            <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-3 w-28 mb-1" />
              <Skeleton className="h-3.5 w-16" />
            </div>
          </div>
        </div>
      </div>

      {/* Payment Section */}
      <div className="p-2 border-b border-gray-100">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {/* Payment Frequency */}
          <div className="flex items-start gap-2">
            <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-3 w-28 mb-1" />
              <Skeleton className="h-3.5 w-20" />
            </div>
          </div>

          {/* Budget */}
          <div className="flex items-start gap-2">
            <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-3 w-12 mb-1" />
              <Skeleton className="h-3.5 w-24" />
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 sm:p-6 bg-gray-50">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2">
            <Skeleton className="w-10 h-10 rounded-full" />
            <div>
              <Skeleton className="h-2.5 w-16 mb-1" />
              <Skeleton className="h-3.5 w-20" />
            </div>
          </div>

          <Skeleton className="h-10 w-40 rounded-full" />
        </div>
      </div>
    </article>
  );
}
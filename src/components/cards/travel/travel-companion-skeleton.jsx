"use client";
import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { MdFlight } from "react-icons/md";

export default function TravelCompanionSkeleton({ size = "medium" }) {
  const getSizeClasses = () => {
    switch (size) {
      case "small":
        return {
          container: "w-full max-w-[18rem] h-[19rem]",
          topSection: "h-[12rem]",
          bottomSection: "h-[7rem]",
          padding: "p-3",
          spacing: "space-y-2",
        };
      case "large":
        return {
          container: "w-full max-w-[43.75rem] h-[15rem] flex",
          topSection: "w-1/2 h-full",
          bottomSection: "w-1/2 h-full",
          padding: "p-4",
          spacing: "space-y-3",
        };
      default: // medium
        return {
          container: "w-full max-w-[22rem] h-[22rem]",
          topSection: "h-[14rem]",
          bottomSection: "h-[8rem]",
          padding: "p-4",
          spacing: "space-y-3",
        };
    }
  };

  const sizeClasses = getSizeClasses();

  if (size === "large") {
    return (
      <div className="border-0">
        <article className={`${sizeClasses.container} bg-white mx-auto rounded-[0.9375rem] overflow-hidden shadow-xl`}>
          {/* Flight Route Section */}
          <div className="relative w-1/2 bg-gradient-to-br from-[#EE436B]/5 to-[#009CFF]/10 p-6">
            {/* Badges overlay */}
            <div className="absolute top-0 left-0">
              <Skeleton className="h-6 w-16 rounded-br-lg" />
            </div>

            {/* Action buttons */}
            <div className="absolute top-2 right-2 flex gap-1.5">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>

            {/* Flight route skeleton */}
            <div className="pt-8 flex justify-between items-center">
              <div className="text-center">
                <Skeleton className="w-12 h-6 mb-2 mx-auto" />
                <Skeleton className="w-20 h-4 mx-auto" />
              </div>
              
              <div className="flex flex-col items-center mx-4">
                <MdFlight className="text-2xl text-gray-200 rotate-90 mb-1" />
                <Skeleton className="w-8 h-2" />
              </div>
              
              <div className="text-center">
                <Skeleton className="w-12 h-6 mb-2 mx-auto" />
                <Skeleton className="w-20 h-4 mx-auto" />
              </div>
            </div>

            {/* Date and time info */}
            <div className="mt-4 flex justify-between">
              <Skeleton className="w-24 h-4" />
              <Skeleton className="w-24 h-4" />
            </div>
          </div>

          {/* Content Section */}
          <div className="w-1/2 p-6 flex flex-col justify-between">
            {/* Traveler Info */}
            <div className="space-y-3">
              <div>
                <Skeleton className="w-32 h-4 mb-2" />
                <Skeleton className="w-48 h-6" />
              </div>

              {/* Travel Details */}
              <div className="space-y-2">
                <Skeleton className="w-28 h-4" />
                <Skeleton className="w-20 h-4" />
              </div>
            </div>

            {/* Footer */}
            <div className="mt-auto">
              <div className="flex items-center justify-between pt-1 px-2 border-t border-gray-100">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div className="min-w-0 flex-1">
                    <Skeleton className="h-3 w-8 mb-1" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <Skeleton className="h-3 w-12 mb-1" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
              <div className="pt-1.5">
                <Skeleton className="h-8 w-full rounded-full" />
              </div>
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="border-0">
      <article className="bg-white rounded-lg overflow-hidden w-full min-h-[400px]">
        {/* Header Section */}
        <div className="p-2 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
            <div className="flex-1 min-w-0">
              <Skeleton className="w-48 h-5 mb-2" />
              <div className="flex items-center gap-2 text-gray-600">
                <Skeleton className="h-4 w-4 rounded" />
                <Skeleton className="w-24 h-4" />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 self-start">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          </div>
        </div>

        {/* Row 1: Information (30%) + Route (70%) */}
        <div className="flex flex-row">
          {/* Information Section - 30% */}
          <div className="p-2 border-b border-gray-100 w-[30%]">
            <div className="flex flex-col">
              <h2 className="text-[0.875rem] font-semibold text-gray-900 mb-2">
                Information
              </h2>
              <div className="mb-4">
                <div className="flex items-center gap-2 w-full">
                  <div className="bg-white rounded-lg p-2 border border-gray-200 min-h-[80px] justify-center flex flex-col w-full">
                    <Skeleton className="w-16 h-3 mb-1" />
                    <Skeleton className="w-24 h-4" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Route Section - 70% */}
          <div className="p-2 border-b border-gray-100 w-[70%]">
            <h2 className="text-[0.875rem] font-semibold text-gray-900 mb-2">
              Route
            </h2>
            <div className="flex justify-between items-center gap-3">
              {/* Origin */}
              <div className="text-center p-2 rounded-lg border border-gray-200 flex flex-col justify-center min-h-[80px] flex-1">
                <Skeleton className="w-8 h-5 mb-1 mx-auto" />
                <Skeleton className="w-16 h-3 mb-1 mx-auto" />
                <Skeleton className="w-12 h-3 mb-1 mx-auto" />
                <Skeleton className="w-20 h-3 mx-auto" />
              </div>

              {/* Arrow */}
              <div className="flex justify-center mx-2">
                <MdFlight className="w-4 h-4 text-gray-200 rotate-90" />
              </div>

              {/* Destination */}
              <div className="text-center p-2 rounded-lg border border-gray-200 flex flex-col justify-center min-h-[80px] flex-1">
                <Skeleton className="w-8 h-5 mb-1 mx-auto" />
                <Skeleton className="w-16 h-3 mb-1 mx-auto" />
                <Skeleton className="w-12 h-3 mb-1 mx-auto" />
                <Skeleton className="w-20 h-3 mx-auto" />
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Travel Preferences - 100% width */}
        <div className="p-2 border-b border-gray-100 w-full">
          <h2 className="text-[0.875rem] font-semibold text-gray-900 mb-2">
            Travel Preferences
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full mb-4">
            {[1, 2, 3, 4].map((index) => (
              <div
                key={index}
                className="flex flex-col items-center gap-1.5 p-2 rounded-lg border border-gray-200 min-h-[80px] justify-center"
              >
                <Skeleton className="w-4 h-4 rounded" />
                <div className="text-center">
                  <Skeleton className="w-16 h-3 mb-1 mx-auto" />
                  <Skeleton className="w-8 h-3 mx-auto" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Row 3: Companion Preferences - 100% width */}
        <div className="p-2 border-b border-gray-100 w-full">
          <h2 className="text-[0.875rem] font-semibold text-gray-900 mb-2">
            Companion Preferences
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
            {[1, 2, 3, 4].map((index) => (
              <div
                key={index}
                className="flex flex-col items-center gap-1.5 p-2 rounded-lg border border-gray-200 min-h-[80px] justify-center"
              >
                <Skeleton className="w-4 h-4 rounded" />
                <div className="text-center">
                  <Skeleton className="w-20 h-3 mb-1 mx-auto" />
                  <Skeleton className="w-8 h-3 mx-auto" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Row 4: Preferred Companion - 100% width */}
        <div className="p-2 border-b border-gray-100 w-full">
          <h2 className="text-[0.875rem] font-semibold text-gray-900 mb-2">
            Preferred Companion
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div className="bg-white rounded-lg p-2 border border-gray-200">
              <Skeleton className="w-16 h-3 mb-1" />
              <Skeleton className="w-12 h-4" />
            </div>
            <div className="bg-white rounded-lg p-2 border border-gray-200">
              <Skeleton className="w-12 h-3 mb-1" />
              <Skeleton className="w-8 h-4" />
            </div>
          </div>
        </div>

        {/* Footer Section */}
        <div className="p-2 border-b border-gray-100 px-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2">
              <Skeleton className="w-10 h-10 rounded-full" />
              <div>
                <Skeleton className="w-16 h-3 mb-1" />
                <Skeleton className="w-20 h-4" />
              </div>
            </div>
            <Skeleton className="h-10 w-32 rounded-full" />
          </div>
        </div>
      </article>
    </div>
  );
}
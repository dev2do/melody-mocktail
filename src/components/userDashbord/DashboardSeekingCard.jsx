"use client";

import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Home,
  MapPin
} from "lucide-react";
import { getSeekingTypeLabel, getPropertyDetails } from '@/utils/configs/propertySeekingConfigs';
import { useRouter } from "next/navigation";
import PerformanceStatsSection from "@/components/userDashbord/shared/PerformanceStatsSection";
import DashboardCardFooter from "@/components/userDashbord/shared/DashboardCardFooter";
import DisablePostDialog from "@/components/dialogs/DisablePostDialog";
import { dashboardAPI } from "@/lib/api-utils";
import { toast } from "react-toastify";


export default function DashboardSeekingCard({ data = {}, size = "small", onPostStatusChange }) {
  const router = useRouter();
  const [showDisableDialog, setShowDisableDialog] = useState(false);
  const [isDisabling, setIsDisabling] = useState(false);

  // Extract data with proper fallbacks for seeking properties
  // Utility function to truncate text to specified number of words
  const truncateToWords = (text, maxWords = 20) => {
    if (!text) return "";
    const words = text.trim().split(/\s+/);
    if (words.length <= maxWords) return text;
    return words.slice(0, maxWords).join(" ") + "...";
  };

  // Utility function to get location names from locations array
  const getLocationNames = (preferredLocation) => {
    if (!preferredLocation || !Array.isArray(preferredLocation.locations)) return "Not specified";
    const names = preferredLocation.locations.map(loc => loc.name).filter(Boolean);
    return names.length > 0 ? names.join(", ") : "Not specified";
  };

  const title = data?.propertyseeking_name || data?.title || "Property Seeking";
  const roomTypes = data?.seeking_type || [];
  const isPromoted = data?.is_boosted || false;
  const status = (data?.status=="not_available" ? "In Active": data?.status )|| "draft";
  const viewCount = data?.view_count || 0;
  const wishlistCount = data?.wishlist_count || 0;
  const publishedAt = data?.published_at || null;
  const interestedCount = data?.total_interest_requests || 0;

  const handleCardClick = () => {
    if (data?.id) {
      const url = `/user/housing/seeking/${data.id}/edit`;
      router.push(url);
    }
  };

  const handleDisablePost = async (reason) => {
    setIsDisabling(true);
    try {
      await dashboardAPI.disablePost(data.id, "seeking", reason);
      toast.success("Post disabled successfully");
      setShowDisableDialog(false);
      if (onPostStatusChange) {
        onPostStatusChange(data.id, "not_available");
      }
    } catch (error) {
      console.error("Error disabling post:", error);
      toast.error("Failed to disable post. Please try again.");
    } finally {
      setIsDisabling(false);
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case "medium":
        return {
          container:
            "bg-white rounded-lg overflow-hidden w-[22rem] h-[22rem] shadow-lg transition-shadow cursor-pointer flex flex-col mx-auto flex-shrink-0",
          headerHeight: "h-[6rem]",
          fontSize: "0.7rem",
          padding: "p-[0.5rem] sm:p-[0.75rem] md:p-[1rem]",
          spacing: "space-y-1.5",
        };
      default: // small
        return {
          container:
            "bg-white rounded-lg overflow-hidden w-[18rem] h-[19rem] shadow-md transition-shadow cursor-pointer flex flex-col mx-auto flex-shrink-0",
          headerHeight: "h-[5rem]",
          fontSize: "0.68rem",
          padding: "p-[0.5rem] sm:p-[0.75rem]",
          spacing: "space-y-1",
        };
    }
  };

  const sizeClasses = getSizeClasses();

  const propertyDetails = getPropertyDetails(data);
  const formatStatus = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";

  // Utility function to format date for display
  const formatPublishedDate = (dateString) => {
    if (!dateString) return "Not set";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      });
    } catch (error) {
      return "Not set";
    }
  };

  return (
    <article
      className="bg-white rounded-lg overflow-hidden w-full h-[18rem]  shadow-md transition-shadow flex flex-col hover:shadow-lg"
    >
      {/* Clickable Content Area - Header + Details */}
      <div onClick={handleCardClick} className="cursor-pointer flex-1 flex flex-col">
      {/* Header Section */}
      <div className="relative h-[5rem] bg-gradient-to-br from-[#EE436B]/5 to-[#009CFF]/10 flex items-center justify-center">
        {/* Status Badge */}
        <Badge className="absolute top-0 right-0 bg-green-600 px-5 rounded-none rounded-bl-md py-1">
          {formatStatus(status)}
        </Badge>

        {/* Promoted Badge */}
        {isPromoted && (
          <div className="absolute top-0 left-0 bg-gradient-to-r w-24 text-center from-yellow-400 to-orange-400 text-orange-700 text-xs px-3 py-1 rounded-br-xl">
            Boosted
          </div>
        )}

        {/* Location */}
        <div className={`${sizeClasses.padding} text-center w-full`}>
          <div className="w-full">
            <p
              className={`${size === "medium" ? "text-[0.75rem]" : "text-[0.65rem]"
                } font-medium text-gray-600 mb-1`}
            >
              City
            </p>
            <p
              className={`${size === "medium" ? "text-[1rem]" : "text-[0.8rem]"
                } text-gray-900 font-semibold line-clamp-2 w-full`}
            >
              {data?.preferred_location?.city || "Flexible"}
            </p>
          </div>
        </div>

        {/* Published Date Badge */}
        <div className="absolute bottom-0 left-0 bg-black/60 text-white text-[0.5rem] px-2 py-1 rounded-tr-md">
          Published: {formatPublishedDate(publishedAt)}
        </div>
      </div>

      {/* Content Section */}
      <div className="p-[0.5rem] sm:p-[0.75rem] space-y-1 flex-1 flex flex-col justify-between">
        <div className="flex items-center gap-1.5 mb-1.5">
            <p className="text-[0.8rem] font-semibold text-gray-900 line-clamp-1 whitespace-nowrap overflow-hidden text-ellipsis">
              {truncateToWords(title, 20)}
            </p>
        </div>

        {/* Room Types - Separate Row */}
        <div className="flex items-center gap-1.5 mb-1.5">
          <div className="w-[1.5rem] h-[1.5rem] flex items-center justify-center bg-gray-100 rounded-full flex-shrink-0">
            <Home className="h-[0.75rem] w-[0.75rem] text-gray-600" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[0.6rem] text-gray-500 leading-tight">Looking for</p>
            <p className="text-[0.65rem] font-medium text-gray-900 line-clamp-1">
              {roomTypes.length > 0 ? (
                roomTypes.map(type => getSeekingTypeLabel(type)).join(', ')
              ) : 'Any'}
            </p>
          </div>
        </div>

        {/* Preferred Locations */}
        <div className="flex items-center gap-1 sm:gap-1.5 mb-1.5">
          <div className="w-[1.5rem] h-[1.5rem] flex items-center justify-center bg-gray-100 rounded-full flex-shrink-0">
            <MapPin className="h-[0.75rem] w-[0.75rem] text-gray-600" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[0.6rem] text-gray-500 leading-tight">Preferred Locations</p>
            <p className="text-[0.65rem] font-medium text-gray-900 line-clamp-1" title={getLocationNames(data?.preferred_location)}>
              {getLocationNames(data?.preferred_location)}
            </p>
          </div>
        </div>

        {/* Performance Stats Section */}
        <PerformanceStatsSection
          viewCount={viewCount}
          interestedCount={interestedCount}
          wishlistCount={wishlistCount}
        />

        {/* Footer */}
        <DashboardCardFooter
          priceLabel="Budget"
          priceValue={`${propertyDetails.find(detail => detail.label === "Budget")?.value || 'Budget not set'}/month`}
          onEditClick={(e) => {
            e.stopPropagation();
            router.push(`/user/housing/seeking/${data.id}/edit`);
          }}
        />
      </div>
      </div>
      {/* End Clickable Content Area */}

      {/* Disable Post Dialog */}
      <DisablePostDialog
        isOpen={showDisableDialog}
        onClose={() => setShowDisableDialog(false)}
        onConfirm={handleDisablePost}
        postType="seeking"
        isLoading={isDisabling}
      />
    </article>
  );
}
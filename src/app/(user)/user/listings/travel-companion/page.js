"use client";

import { MdFlight } from "react-icons/md";
import React, { useEffect, useState, useRef, Suspense, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";

// Components
import api from "@/lib/axios";
import { TravelEmptyState } from "@/components/ui/empty-states";
import { TravelCompanionCardSkeleton } from "@/components/ui/travel-companion-card-skeleton";
import { Badge } from "@/components/ui/badge";
import StatusFilterTabs from "@/components/ui/StatusFilterTabs";
import PostCreationDialog from "@/components/dialogs/PostCreationDialog";
import DisablePostDialog from "@/components/dialogs/DisablePostDialog";
import { dashboardAPI } from "@/lib/api-utils";
import { toast } from "react-toastify";
import PerformanceStatsSection from "@/components/userDashbord/shared/PerformanceStatsSection";
import DashboardCardFooter from "@/components/userDashbord/shared/DashboardCardFooter";

const CompanionPageContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // State
  const [companions, setCompanions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusCountsLoading, setStatusCountsLoading] = useState(false);
  const [statusCounts, setStatusCounts] = useState({
    all: 0,
    draft: 0,
    active: 0,
    expired: 0,
    under_review: 0,
    disabled: 0
  });
  const lastFetchedStatusRef = useRef(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDisableDialog, setShowDisableDialog] = useState(false);
  const [selectedCompanionId, setSelectedCompanionId] = useState(null);
  const [isDisabling, setIsDisabling] = useState(false);

  /**
   * Navigate to companion edit page
   * @param {string} companionId - Companion ID
   */
  const handleCardClick = (companionId) => {
    if (companionId) {
      router.push(`/user/travel-companion/seeking/${companionId}/edit`);
    }
  };

  /**
   * Fetch status counts for travel companion listings
   */
  const fetchStatusCounts = async () => {
    setStatusCountsLoading(true);
    try {
      const response = await api.get('/api/v1/dashboard/listings/status-counts?type=companion');
      if (response.data.status === 'success') {
        setStatusCounts(response.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch status counts:", err);
    } finally {
      setStatusCountsLoading(false);
    }
  };

  /**
   * Handle disabling a companion post
   */
  const handleDisablePost = async (reason) => {
    setIsDisabling(true);
    try {
      await dashboardAPI.disablePost(selectedCompanionId, "companion", reason);
      toast.success("Post disabled successfully");
      setShowDisableDialog(false);

      const currentFilter = searchParams.get("status") || "all";
      const newStatus = "not_available";

      // Update local state instead of re-fetching
      setCompanions(prevCompanions => {
        // If not on "all" tab and new status doesn't match filter, remove the post
        if (currentFilter !== "all" && newStatus !== currentFilter) {
          return prevCompanions.filter(companion => companion.id !== selectedCompanionId);
        }

        // Otherwise, update the status in place
        return prevCompanions.map(companion =>
          companion.id === selectedCompanionId
            ? { ...companion, status: newStatus }
            : companion
        );
      });

      setSelectedCompanionId(null);
      // Refresh status counts (lightweight API call)
      fetchStatusCounts();
    } catch (error) {
      console.error("Error disabling post:", error);
      toast.error("Failed to disable post. Please try again.");
    } finally {
      setIsDisabling(false);
    }
  };

  /**
   * Fetch companions based on current URL status parameter
   */
  const fetchCompanions = useCallback(async () => {
    const statusFromUrl = searchParams.get("status") || "all";
    
    // Prevent duplicate calls for same status
    if (lastFetchedStatusRef.current === statusFromUrl) {
      return;
    }

    lastFetchedStatusRef.current = statusFromUrl;
    setLoading(true);
    
    try {
      // Convert URL status to API parameter (don't send "all" to API)
      const statusParam = statusFromUrl === "all" ? "" : statusFromUrl;
      const url = statusParam
        ? `/api/v1/dashboard/my-travel-companions?status=${encodeURIComponent(statusParam)}`
        : `/api/v1/dashboard/my-travel-companions`;

      const response = await api.get(url);
      setCompanions(response.data.data.travelCompanions || []);
      
      
    } catch (error) {
      console.error("Error fetching data:", error);
      setCompanions([]);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  // Watch URL params changes and fetch data
  useEffect(() => {
    fetchCompanions();
  }, [fetchCompanions]);

  // Load status counts on component mount
  useEffect(() => {
    fetchStatusCounts();
  }, []);

  /**
   * Format date string to readable format
   * @param {string} isoString - ISO date string
   * @returns {string} Formatted date
   */
  const formatDate = (isoString) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  /**
   * Display gender as single letter
   * @param {string} gender - Gender string
   * @returns {string} Single letter gender
   */
  const displayGender = (gender) => {
    return gender === "female" ? "F" : gender === "male" ? "M" : "O";
  };

  /**
   * Format status string
   * @param {string} str - Status string
   * @returns {string} Formatted status
   */
  const formatStatus = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";

  /**
   * Format published date for display
   * @param {string} dateString - Date string
   * @returns {string} Formatted date or "Not set"
   */
  const formatPublishedDate = (dateString) => {
    if (!dateString) return "Not set";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return "Not set";
    }
  };

  /**
   * Truncate text to specified number of words
   * @param {string} text - Text to truncate
   * @param {number} maxWords - Maximum number of words
   * @returns {string} Truncated text with ellipsis if needed
   */
  const truncateToWords = (text, maxWords = 20) => {
    if (!text) return "";
    const words = text.trim().split(/\s+/);
    if (words.length <= maxWords) return text;
    return words.slice(0, maxWords).join(" ") + "...";
  };

  return (
    <div>
      {/* Status Filter Tabs */}
      <StatusFilterTabs
        statusCounts={statusCounts}
        statusCountsLoading={statusCountsLoading}
        basePath="/user/listings/travel-companion"
      />

      {loading ? (
        <div className='grid grid-cols-1  max-w-4xl mx-auto md:grid-cols-2 lg:grid-cols-3 gap-6'>
          <TravelCompanionCardSkeleton count={6} />
        </div>
      ) : !companions || companions.length === 0 ? (
        <div className="flex items-center justify-center min-h-[400px] w-full">
          <TravelEmptyState
            type="listings"
            onCreateClick={() => {
              setShowCreateDialog(true);
            }}
            filter={searchParams.get("status") || "all"}
          />
        </div>
      ) : (
        <div className='grid grid-cols-1  max-w-4xl mx-auto md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {companions.map((companion, index) => (
            <article
              key={companion.id || index}
              className="bg-white rounded-lg overflow-hidden w-full h-[19rem] cursor-pointer flex flex-col mx-auto transition-shadow flex-shrink-0 border border-transparent shadow-md transition-all duration-200 ease-in-out animate-fadeIn"
              style={{ animationDelay: `${index * 0.1}s`, fontSize: "0.68rem" }}
              onClick={() => handleCardClick(companion.id)}
            >
              {/* Header Section */}
              <div className="relative h-[5rem] bg-gradient-to-br from-[#EE436B]/5 to-[#009CFF]/10 flex flex-col justify-center flex-shrink-0">
                {/* Promoted Badge - Dashboard Style */}
                {companion.is_boosted && (
                  <div className="absolute top-0 left-0 bg-gradient-to-r w-24 text-center from-yellow-400 to-orange-400 text-orange-700 text-xs px-3 py-1 rounded-br-xl">
                      Boosted 
                  </div>
                )}
                
                {/* Status Badge */}
                <Badge className="absolute top-0 right-0 bg-green-600 rounded-none rounded-bl-md py-1">
                  {formatStatus((companion.status=="not_available" ? "In Active": companion.status )|| "draft")}
                </Badge>

                {/* Traveler Info */}
                <div className="p-[0.5rem] text-center flex-1 flex flex-col justify-center">
                  <p className="text-[0.65rem] font-medium text-gray-600 mb-1">
                    Traveler Name
                  </p>
                  <p className="text-[0.9rem] font-bold text-black line-clamp-1 overflow-hidden text-ellipsis">
                    {companion.passenger_name}, <span className="font-normal">{companion.age} {displayGender(companion.gender)}</span>
                  </p>
                </div>

                {/* Published Date Badge */}
                <div className="absolute bottom-0 left-0 bg-black/60 text-white text-[0.5rem] px-2 py-1 rounded-tr-md">
                  Published: {formatPublishedDate(companion.published_at)}
                </div>
              </div>

              {/* Content Section */}
              <div className="p-[0.5rem] space-y-[0.375rem] flex-1 flex flex-col">
                {/* Title */}
                <div className="mb-1.5">
                  <p className="text-[0.8rem] font-semibold text-gray-900 line-clamp-1 whitespace-nowrap overflow-hidden text-ellipsis">
                    {truncateToWords(companion.travelcompanion_name || companion.title || "Travel Companion", 20)}
                  </p>
                </div>

                {/* Flight Route */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[0.9rem] font-bold">
                      ({companion.from?.airport_code})
                    </span>
                    <div className="flex items-center gap-1 text-gray-500">
                      <span className="text-[0.7rem]">{">>>"}</span>
                      <span className="text-black mx-2 rotate-90 text-[1.2rem]"><MdFlight /></span>
                      <span className="text-[0.7rem]">{">>>"}</span>
                    </div>
                    <span className="text-[0.9rem] font-bold">
                      ({companion.to?.airport_code})
                    </span>
                  </div>

                  <div className="flex justify-between mb-1">
                    <p className="text-[0.8rem] font-semibold line-clamp-1">
                      {companion.from?.city}
                    </p>
                    <p className="text-[0.8rem] font-semibold line-clamp-1">
                      {companion.to?.city}
                    </p>
                  </div>

                  <div className="flex justify-between text-gray-500">
                    <p className="text-[0.65rem] line-clamp-1">
                      {formatDate(companion.from?.date)}, {companion.from?.time}
                    </p>
                    <p className="text-[0.65rem] line-clamp-1">
                      {formatDate(companion.to?.date)}, {companion.to?.time}
                    </p>
                  </div>
                </div>

                {/* Performance Stats Section */}
                <PerformanceStatsSection
                  viewCount={companion.view_count || 0}
                  interestedCount={companion.total_interest_requests || 0}
                  wishlistCount={companion.wishlist_count || 0}
                />

                {/* Footer */}
                <DashboardCardFooter
                  // priceLabel="Route"
                  // priceValue={`${companion.from?.city || 'N/A'} → ${companion.to?.city || 'N/A'}`}
                  onEditClick={(e) => {
                    e.stopPropagation();
                    handleCardClick(companion.id);
                  }}
                />

              </div>
            </article>
          ))}
        </div>
      )}

      {/* PostCreationDialog */}
      <PostCreationDialog
        isOpen={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        category="Travel Companion"
        showCategorySelection={false}
      />

      {/* Disable Post Dialog */}
      <DisablePostDialog
        isOpen={showDisableDialog}
        onClose={() => {
          setShowDisableDialog(false);
          setSelectedCompanionId(null);
        }}
        onConfirm={handleDisablePost}
        postType="companion"
        isLoading={isDisabling}
      />
    </div>
  );
};

const CompanionPage = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CompanionPageContent />
    </Suspense>
  );
};

export default CompanionPage;
"use client";
import { useEffect, useState, useRef, Suspense, useCallback } from "react";
import { useSearchParams } from "next/navigation";

// Components
import RentalListCard from '@/components/userDashbord/RentalListCard';
import StatusFilterTabs from "@/components/ui/StatusFilterTabs";
import RentalCardSkeleton from "@/components/cards/rental/seeking/rental-seeking-skeleton"
import { SmartEmptyState } from "@/components/ui/empty-states";
import PostCreationDialog from "@/components/dialogs/PostCreationDialog";

// Store and API
import api from "@/lib/axios";

const RentalsPageContent = () => {
  const searchParams = useSearchParams();

  // State
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusCounts, setStatusCounts] = useState({
    all: 0,
    draft: 0,
    active: 0,
    expired: 0,
    under_review: 0,
    disabled: 0,
  });
  const [statusCountsLoading, setStatusCountsLoading] = useState(false);
  const lastFetchedStatusRef = useRef(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  /**
   * Fetch status counts for property rental listings
   */
  const fetchStatusCounts = async () => {
    setStatusCountsLoading(true);
    try {
      const response = await api.get('/api/v1/dashboard/listings/status-counts?type=rental');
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
   * Fetch listings based on current URL status parameter
   */
  const fetchListings = useCallback(async () => {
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
        ? `/api/v1/dashboard/my-properties?status=${encodeURIComponent(statusParam)}`
        : '/api/v1/dashboard/my-properties';

      const response = await api.get(url);
      setListings(response.data.data.properties || []);


    } catch (err) {
      setListings([]);
      console.error("Failed to fetch listings:", err);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  /**
   * Handle post status change (enable/disable) without re-fetching all data
   */
  const handlePostStatusChange = useCallback((postId, newStatus) => {
    const currentFilter = searchParams.get("status") || "all";

    setListings(prevListings => {
      // If not on "all" tab and new status doesn't match filter, remove the post
      if (currentFilter !== "all" && newStatus !== currentFilter) {
        return prevListings.filter(listing => listing.id !== postId);
      }

      // Otherwise, update the status in place
      return prevListings.map(listing =>
        listing.id === postId
          ? { ...listing, status: newStatus }
          : listing
      );
    });

    // Refresh status counts (lightweight API call)
    fetchStatusCounts();
  }, [searchParams]);

  // Watch URL params changes and fetch data
  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  // Load status counts on component mount
  useEffect(() => {
    fetchStatusCounts();
  }, []);

  return (
    <div>
      {/* Status Filter Tabs */}
      <StatusFilterTabs
        statusCounts={statusCounts}
        statusCountsLoading={statusCountsLoading}
        basePath="/user/listings/rentals"
      />

      {/* Listings Grid with spacing for sticky elements */}
      <div className="pt-6">
        {loading ? (
          <div className='grid grid-cols-1 max-w-4xl mx-auto md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {Array.from({ length: 6 }).map((_, index) => (
              <RentalCardSkeleton key={index} size={"small"} />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="flex items-center justify-center min-h-[400px] w-full">
            <SmartEmptyState
              category="Housing"
              type="listings"
              onCreateClick={() => {
                setShowCreateDialog(true);
              }}
              filter={searchParams.get("status") || "all"}
            />
          </div>
        ) : (
          <div className='grid grid-cols-1 max-w-4xl mx-auto md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {listings.map((item, index) => (
              <RentalListCard
                key={item.id || index}
                data={item}
                isPropertySeeking={false}
                onPostStatusChange={handlePostStatusChange}
              />
            ))}
          </div>
        )}
      </div>

      {/* PostCreationDialog */}
      <PostCreationDialog
        isOpen={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        category="Housing"
        defaultPostType="rental"
        showCategorySelection={false}
      />
    </div>
  );
};

const RentalsPage = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RentalsPageContent />
    </Suspense>
  );
};

export default RentalsPage;
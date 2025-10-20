/**
 * Reusable Status Filter Tabs Component
 * Used for filtering listings by status across different listing types
 * Completely URL-driven with no state management
 */

"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { statusTabs, getStatusCount, getUrlStatusParam } from "@/utils/listingConfig";
import { InlineSpinner } from "./themed-loaders";

const StatusFilterTabs = ({ 
  statusCounts = {}, 
  statusCountsLoading = false,
  basePath = ""
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Get current filter from URL
  const currentStatusFromUrl = searchParams.get("status") || "all";
  const currentFilter = currentStatusFromUrl === "all" ? "All" :
                       currentStatusFromUrl === "under_review" ? "Under review" : 
                       currentStatusFromUrl === "not_available" ? "In Active" :
                       currentStatusFromUrl.charAt(0).toUpperCase() + currentStatusFromUrl.slice(1);

  /**
   * Handle filter change with URL update
   * @param {string} label - Selected filter label
   */
  const handleFilterChange = (label) => {
    // Update URL with status parameter
    const params = new URLSearchParams(searchParams);
    const statusParam = getUrlStatusParam(label);
    params.set("status", statusParam);
    
    const newUrl = `${basePath}?${params.toString()}`;
    router.replace(newUrl, { scroll: false });
  };
  return (
    <div className="sticky top-[64px] md:top-[68px] z-30 bg-white">
      <div className="w-full px-3 py-3">
        <div className="flex gap-2 md:gap-3 overflow-x-auto md:justify-center scrollbar-hide">
          <div className="flex gap-2 md:gap-3 min-w-max">
            {statusTabs.map(({ label }) => (
              <button
                key={label}
                className={`flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-2 cursor-pointer rounded-full whitespace-nowrap transition-all border flex-shrink-0 ${
                  label === currentFilter
                    ? "bg-[#FF4F6E]/10 text-[#FF4F6E] border-[#FF4F6E]"
                    : "bg-white text-[#4B5563] hover:text-[#374151] border-[#E5E7EB]"
                }`}
                onClick={() => handleFilterChange(label)}
              >
                <span className="text-xs md:text-sm font-medium">{label}</span>
                <span
                  className={`px-1.5 md:px-2 py-0.5 rounded-full text-xs font-medium min-w-[18px] md:min-w-[20px] text-center ${
                    label === currentFilter
                      ? "bg-[#FF4F6E] text-[#FFFFFF]"
                      : "bg-[#F3F4F6] text-[#6B7280]"
                  }`}
                >
                  {statusCountsLoading ? (
                    <InlineSpinner size="xs" />
                  ) : (
                    getStatusCount(label, statusCounts)
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatusFilterTabs;
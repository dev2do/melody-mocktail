"use client";

import { MdFlight } from "react-icons/md";
import { Menu, MapPin, Calendar, Users, Clock, MoreVertical } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import api from "@/lib/axios";
import Cookies from "js-cookie";
import { TravelEmptyState } from "@/components/ui/empty-states";
import { TravelCompanionCardSkeleton } from "@/components/ui/travel-companion-card-skeleton";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { InlineSpinner } from "@/components/ui/themed-loaders";

// Status tabs similar to Housing
const statusTabs = [
  { label: "Active", color: "text-green-600" },
  { label: "All", color: "text-rose-500", border: "border-rose-500" },
  { label: "Draft", color: "text-gray-600" },
  { label: "Expired", color: "text-red-500" },
  { label: "Under review", color: "text-yellow-500" },
  { label: "Disabled", color: "text-gray-500" },
];

const TravelCompanionPropertyListingDashboardPage = () => {
  const [companions, setCompanions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('Active');
  const [statusCounts, setStatusCounts] = useState({
    all: 0,
    draft: 0,
    active: 0,
    expired: 0,
    under_review: 0,
    disabled: 0
  });
  const [statusCountsLoading, setStatusCountsLoading] = useState(false);
  const token = Cookies.get("userToken") || "";
  const router = useRouter();

  const handleCardClick = (companionId) => {
    if (companionId) {
      router.push(`/user/travel-companion/seeking/${companionId}/edit`);
    }
  };

  // Helper to map status tab label to API status param
  const getStatusParam = (label) => {
    if (label === "All") return "";
    if (label === "Under review") return "under_review";
    return label.toLowerCase();
  };

  // Helper to get count for each status tab
  const getStatusCount = (label) => {
    switch (label) {
      case "All":
        return statusCounts.all;
      case "Draft":
        return statusCounts.draft;
      case "Active":
        return statusCounts.active;
      case "Expired":
        return statusCounts.expired;
      case "Under review":
        return statusCounts.under_review;
      case "Disabled":
        return statusCounts.disabled;
      default:
        return 0;
    }
  };

  // Fetch status counts
  const fetchStatusCounts = async () => {
    setStatusCountsLoading(true);
    try {
      const response = await api.get(`/api/v1/dashboard/listings/status-counts?type=travelCompanion`);
      if (response.data.status === 'success') {
        setStatusCounts(response.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch status counts:", err);
      // Set mock counts for now
      setStatusCounts({
        all: companions.length,
        active: companions.filter(c => c.status === 'active').length,
        draft: companions.filter(c => c.status === 'draft').length,
        expired: companions.filter(c => c.status === 'expired').length,
        under_review: companions.filter(c => c.status === 'under_review').length,
        disabled: companions.filter(c => c.status === 'disabled').length,
      });
    } finally {
      setStatusCountsLoading(false);
    }
  };

  // Fetch listings based on filter
  const fetchCompanions = async (statusLabel) => {
    setLoading(true);
    try {
      const statusParam = getStatusParam(statusLabel);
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
  };

  useEffect(() => {
    fetchCompanions(selectedFilter);
  }, [selectedFilter, token]);

  useEffect(() => {
    fetchStatusCounts();
  }, []);

  const formatDate = (isoString) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div>
      {/* Status Filter Tabs */}
      <div className="flex gap-3 overflow-x-auto py-3">
        {statusTabs.map(({ label }) => (
          <button
            key={label}
            className={`flex items-center gap-2 px-4 py-2 cursor-pointer rounded-full whitespace-nowrap transition-all border ${label === selectedFilter
              ? "bg-[#FF4F6E]/10 text-[#FF4F6E] border-[#FF4F6E]"
              : "bg-white text-[#4B5563] hover:text-[#374151] border-[#E5E7EB]"
              }`}
            onClick={() => setSelectedFilter(label)}
          >
            <span className="text-sm font-medium">{label}</span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium min-w-[20px] text-center ${label === selectedFilter
              ? "bg-[#FF4F6E] text-[#FFFFFF]"
              : "bg-[#F3F4F6] text-[#6B7280]"
              }`}>
              {statusCountsLoading ? <InlineSpinner size="xs" /> : getStatusCount(label)}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          <TravelCompanionCardSkeleton count={6} />
        </div>
      ) : !companions || companions.length === 0 ? (
        <div className="flex items-center justify-center min-h-[400px] w-full">
          <TravelEmptyState
            type="listings"
            onCreateClick={() => {
              // Trigger the dropdown for creating new travel companion
              const createButton = document.querySelector('button:has(.lucide-plus)');
              if (createButton) {
                createButton.click();
              }
            }}
            filter={selectedFilter}
          />
        </div>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {companions.map((companion, index) => (
            <div key={companion.id || index} className="animate-fadeIn" style={{ animationDelay: `${index * 0.1}s` }}>
              <div
                className="w-full h-[400px] bg-white rounded-lg shadow-md overflow-hidden flex flex-col cursor-pointer hover:shadow-lg transition-shadow duration-200"
                onClick={() => handleCardClick(companion.id)}
              >

                {/* Header Section with Travel Route Visual */}
                <div className="relative h-[140px] bg-gradient-to-r from-[#EE436B] to-[#d12d54] flex items-center justify-center text-white">
                  {companion.is_boosted && (
                    <div className="absolute top-0 left-0 bg-gradient-to-r w-24 text-center from-yellow-400 to-orange-400 text-orange-700 text-xs px-3 py-1 rounded-br-xl">
                      Promoted
                    </div>
                  )}

                  <div className="flex items-center justify-between w-full px-6">
                    <div className="text-center flex-1">
                      <div className="text-2xl font-bold">{companion.from?.airport_code || "FROM"}</div>
                      <div className="text-sm opacity-90">{companion.from?.city || "Departure City"}</div>
                    </div>

                    <div className="flex flex-col items-center mx-4">
                      <MdFlight className="text-3xl rotate-90 mb-1" />
                      <div className="text-xs opacity-75">Travel</div>
                    </div>

                    <div className="text-center flex-1">
                      <div className="text-2xl font-bold">{companion.to?.airport_code || "TO"}</div>
                      <div className="text-sm opacity-90">{companion.to?.city || "Arrival City"}</div>
                    </div>
                  </div>
                </div>

                {/* Content Section */}
                <div className="flex-1 p-4 space-y-3">
                  {/* Traveler Info */}
                  <div>
                    <h3 className="text-lg font-semibold text-[#333333] line-clamp-1">
                      {companion.travelCompanion_name || "Travel Companion Request"}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-[#637381] mt-1">
                      <Users className="w-4 h-4" />
                      <span>{companion.passenger_name || "Traveler"}</span>
                      {companion.age && <span>• {companion.age} yrs</span>}
                      {companion.gender && <span>• {companion.gender === "female" ? "F" : companion.gender === "male" ? "M" : companion.gender}</span>}
                    </div>
                  </div>

                  {/* Travel Details */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-[#525252]">
                      <Calendar className="w-4 h-4 text-[#EE436B]" />
                      <span>{formatDate(companion.from?.date) || "Date not set"}</span>
                    </div>

                    {companion.from?.time && (
                      <div className="flex items-center gap-2 text-sm text-[#525252]">
                        <Clock className="w-4 h-4 text-[#EE436B]" />
                        <span>{companion.from.time}</span>
                      </div>
                    )}
                  </div>

                  {/* Status & Preferences */}
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="text-xs">
                      {companion.is_ticket_booked ? "Ticket Booked" : "Ticket Not Booked"}
                    </Badge>
                    {companion.flexible_airline && (
                      <Badge variant="outline" className="text-xs text-green-600 border-green-200">
                        Flexible Airline
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Footer Section */}
                <div className="border-t border-gray-100 p-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {/* <span className="text-sm text-[#637381]">Posted by:</span>
                  <span className="text-sm font-medium text-[#333333]">
                    {companion.posted_by?.name || companion.passenger_name || "User"}
                  </span> */}
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`text-xs ${companion.status === 'active'
                        ? 'text-green-600 border-green-200'
                        : 'text-gray-600 border-gray-200'
                        }`}
                    >
                      {companion.status || 'Active'}
                    </Badge>

                    <Link href={`/user/travel-companion/seeking${companion.id}/edit`}>
                      <button
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreVertical className="w-4 h-4 text-[#637381]" />
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TravelCompanionPropertyListingDashboardPage;

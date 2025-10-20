import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, Plus, Home, FileText, Plane, Calendar, Search, Zap, TrendingUp, Clock } from "lucide-react";
import RentalListCard from '@/components/userDashbord/RentalListCard';
import DashboardSeekingCard from '@/components/userDashbord/DashboardSeekingCard';
import Link from "next/link";
import { useRentalStore } from '../../store/useRentalStore';
import { useUserStore } from '../../store/useUser Store';
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog'
import api from "@/lib/axios";  // Centralized API instance (removed direct axios and Cookies)
import { toast } from 'react-toastify'
import TravelCompanionPropertyListingDashboardPage from "../TravelcompanionLand/TravelCompanionPropertyListingDashboardPage";
import TravelCompanionListing from "../TravelcompanionLand/TravelCompanionListing";
import { HousingLoader, LegalLoader, TravelLoader, EventsLoader, CardSkeletonLoader, InlineSpinner } from "@/components/ui/themed-loaders";
import { SmartEmptyState, ComingSoonState } from "@/components/ui/empty-states";
import { Check } from 'lucide-react';

const categories = ["Housing", "Legal", "Travel Companion", "Events"];
const listingTabs = ["Property Listing", "Property Seeking"];
const statusTabs = [
  { label: "Active", color: "text-green-600" },
  { label: "All", color: "text-rose-500", border: "border-rose-500" },
  { label: "Draft", color: "text-gray-600" },
  { label: "Expired", color: "text-red-500" },
  { label: "Under review", color: "text-yellow-500" },
  { label: "Disabled", color: "text-gray-500" },
];

const ListingContent = ({ selectedCategory, selectedListingTab, onListingTabChange, onCategoryChange, selectedFilter, onFilterchange }) => {
  const setPostType = useRentalStore((state) => state.setPostType);
  const setPostTitle = useRentalStore((state) => state.setPostTitle);
  const resetRentalStore = useRentalStore((state) => state.reset);
  const setpostingStep = useUserStore((state) => state.setpostingStep);
  const setOfferPropertyId = useRentalStore((state) => state.setOfferPropertyId);
  const setPropertyDetails = useRentalStore((state) => state.setPropertyDetails);
  const setPropertyPostType = useRentalStore((state) => state.setPropertyPostType);
  // const setPropertyData = useRentalStore((state) => state.setPropertyData);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [pendingCategory, setPendingCategory] = useState(null);
  const [propertyTitle, setPropertyTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [selectedPostType, setSelectedPostType] = useState('rental'); // Default to rental for Housing
  const router = useRouter();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusCounts, setStatusCounts] = useState({
    all: 0,
    draft: 0,
    active: 0,
    expired: 0,
    under_review: 0,
    disabled: 0
  });
  const [statusCountsLoading, setStatusCountsLoading] = useState(false);
  const [showTravelCompanionUI, setShowTravelCompanionUI] = useState(false);
  const [dashboardStats, setDashboardStats] = useState({
    posts_left: 0,
    boosts_left: 0,
    total_postings: 0,
    extensions: 0,
    property_stats: { total: 0 },
    seeking_stats: { total: 0 },
    companion_stats: { total: 0 },
    wallet_summary: {
      services: {
        rental: { post: { total: 0 }, boost: { total: 0 }, extension: { total: 0 } },
        seeking: { post: { total: 0 }, boost: { total: 0 }, extension: { total: 0 } },
        companion: { post: { total: 0 }, boost: { total: 0 }, extension: { total: 0 } }
      }
    }
  });
  const [statsLoading, setStatsLoading] = useState(false);

  const handleBackFromTravel = () => {
    setShowTravelCompanionUI(false); // Go back to selection UI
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

  // Helper to get wallet service data based on selected tab
  const getWalletServiceData = () => {
    if (selectedCategory === "Travel Companion") {
      return dashboardStats.wallet_summary?.services?.companion || { post: { total: 0 }, boost: { total: 0 }, extension: { total: 0 } };
    } else if (selectedCategory === "Housing") {
      if (selectedListingTab === "Property Seeking") {
        return dashboardStats.wallet_summary?.services?.seeking || { post: { total: 0 }, boost: { total: 0 }, extension: { total: 0 } };
      } else {
        return dashboardStats.wallet_summary?.services?.rental || { post: { total: 0 }, boost: { total: 0 }, extension: { total: 0 } };
      }
    } else if (selectedCategory === "Legal" || selectedCategory === "Events") {
      // Return all zeros for Legal and Events
      return { post: { total: 0 }, boost: { total: 0 }, extension: { total: 0 } };
    }
    // Default to rental for other categories
    return dashboardStats.wallet_summary?.services?.rental || { post: { total: 0 }, boost: { total: 0 }, extension: { total: 0 } };
  };

  // Fetch dashboard stats
  const fetchDashboardStats = async () => {
    setStatsLoading(true);
    try {
      const response = await api.get("/api/v1/dashboard/stats");
      setDashboardStats(response.data.data);
    } catch (err) {
      console.error("Failed to fetch dashboard stats:", err);
    } finally {
      setStatsLoading(false);
    }
  };

  // Fetch status counts
  const fetchStatusCounts = async () => {
    setStatusCountsLoading(true);
    try {
      const type = selectedListingTab === "Property Listing" ? "property" : "propertySeeking";
      const response = await api.get(`/api/v1/dashboard/listings/status-counts?type=${type}`);
      if (response.data.status === 'success') {
        setStatusCounts(response.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch status counts:", err);
    } finally {
      setStatusCountsLoading(false);
    }
  };

  // Fetch listings and counts
  const fetchListings = async (statusLabel) => {
    setLoading(true);
    try {
      let url;
      if (selectedListingTab === "Property Listing") {
        url = '/api/v1/dashboard/my-properties';
      } else {
        url = '/api/v1/dashboard/my-seekings';
      }

      const statusParam = getStatusParam(statusLabel);
      if (statusParam) {
        url += `?status=${encodeURIComponent(statusParam)}`;
      }

      const response = await api.get(url);

      if (selectedListingTab === "Property Listing") {
        setListings(response.data.data.properties || []);
      } else {
        setListings(response.data.data.propertySeekings || []);
      }
    } catch (err) {
      setListings([]);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchListings(selectedFilter);
  }, [selectedFilter, selectedListingTab]);

  useEffect(() => {
    fetchStatusCounts();
  }, [selectedListingTab]);

  // Fetch dashboard stats on component mount
  useEffect(() => {
    fetchDashboardStats();
  }, []);
  const handleCategoryClick = (cat) => {
    setPendingCategory(cat);
    setPropertyTitle("");

    // Auto-select post_type based on current context for Housing
    if (cat === "Housing") {
      if (selectedListingTab === "Property Listing") {
        setSelectedPostType("rental");
      } else if (selectedListingTab === "Property Seeking") {
        setSelectedPostType("seeking");
      }
    } else {
      setSelectedPostType("");
    }

    setShowDropdown(false);
    setShowCreateDialog(true);
  };
  const handleCreateProperty = async () => {
    if (!propertyTitle || !pendingCategory) return;
    console.log("propertyTitle", propertyTitle)
    setCreating(true);
    setCreateError("");

    if (pendingCategory == "Travel Companion") {
      // Create travel companion using the provided API
      try {
        const requestData = {
          "travelcompanion_name": propertyTitle,
          "post_type": "companion",
        };

        const response = await api.post('/api/v1/travel-companion/add', requestData, {
          maxBodyLength: Infinity,
        });
        // Extract the travel companion ID from response
        const travelCompanionId = response.data.data.travelCompanion_id || response.data.data.id;

        if (travelCompanionId) {
          // Redirect to travel companion edit page
          router.push(`/user/travelcompanion/seeking${travelCompanionId}/edit`);
          setShowCreateDialog(false);
          toast.success('Travel companion request created successfully!', {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          });
        } else {
          throw new Error('No travel companion ID returned from API');
        }
      } catch (err) {
        const errorMessage = err.response?.data?.message || "Failed to create travel companion. Try again.";
        setCreateError(errorMessage);
        toast.error(errorMessage, {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
      } finally {
        setCreating(false);
      }
    } else {
      try {
        let apiEndpoint, propertyPostType, requestData;

        // Determine API endpoint and data based on post type selection for Housing
        if (pendingCategory === "Housing") {
          if (selectedPostType === "rental") {
            apiEndpoint = '/api/v1/property/add';
            propertyPostType = "Offer Rental";
            requestData = {
              "property_name": propertyTitle,
              "post_type": selectedPostType,
            };
          } else if (selectedPostType === "seeking") {
            apiEndpoint = '/api/v1/property-seeking/add';
            propertyPostType = "Seek Rental";
            requestData = {
              "propertyseeking_name": propertyTitle,
              "post_type": selectedPostType,
            };
          }
        } else {
          // For other categories, use the original logic
          if (selectedListingTab === "Property Seeking") {
            apiEndpoint = '/api/v1/property-seeking/add';
            propertyPostType = "Seek Rental";
            requestData = {
              "propertyseeking_name": propertyTitle,
              "post_type": pendingCategory,
            };
          } else {
            apiEndpoint = '/api/v1/property/add';
            propertyPostType = "Offer Rental";
            requestData = {
              "property_name": propertyTitle,
              "post_type": pendingCategory,
            };
          }
        }

        const response = await api.post(apiEndpoint, requestData, {
          maxBodyLength: Infinity,
        });

        setPostType(pendingCategory);
        setPostTitle(propertyTitle);
        setPropertyPostType(propertyPostType);

        // Handle navigation based on response
        if (selectedPostType === "seeking" || selectedListingTab === "Property Seeking") {
          setOfferPropertyId(response.data.data.propertySeeking_id);
          setPropertyDetails(response.data.data.propertySeeking);
          router.push(`/user/housing/seeking/${response.data.data.propertySeeking_id}/edit`);
        } else {
          setOfferPropertyId(response.data.data.property_id);
          setPropertyDetails(response.data.data.property);
          router.push(`/user/housing/rental/${response.data.data.property_id}/edit`);
        }

        setShowCreateDialog(false);
        fetchListings(selectedFilter);
        fetchStatusCounts();
      } catch (err) {
        const errorMessage = err.response?.data?.message || "Failed to create property. Try again.";
        setCreateError(errorMessage);
        toast.error(errorMessage, {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
      } finally {
        setCreating(false);
      }
    }
  };
  if (showTravelCompanionUI) {
    return <TravelCompanionListing setPostTitle={setPostTitle} postTitle={propertyTitle} onBack={handleBackFromTravel} />;
  }
  return (
    <div className="min-h-screen">
      <div className="w-full">
        {/* Top Navigation Tabs */}
        <div className="sticky top-0 z-40 w-full bg-white border-b border-[#E5E7EB] px-4 sm:px-6 py-0">
          <div className="flex justify-between items-center">
            <div className="flex overflow-x-auto scrollbar-hide">
              {categories.map((cat) => {
                const getIcon = () => {
                  switch (cat) {
                    case "Housing":
                      return <Home size={18} className={selectedCategory === cat ? "text-[#FF4F6E]" : "text-gray-500"} />;
                    case "Legal":
                      return <FileText size={18} className={selectedCategory === cat ? "text-[#FF4F6E]" : "text-gray-500"} />;
                    case "Travel Companion":
                      return <Plane size={18} className={selectedCategory === cat ? "text-[#FF4F6E]" : "text-gray-500"} />;
                    case "Events":
                      return <Calendar size={18} className={selectedCategory === cat ? "text-[#FF4F6E]" : "text-gray-500"} />;
                    default:
                      return null;
                  }
                };

                return (
                  <button
                    key={cat}
                    className={`flex items-center gap-2 px-3 sm:px-6 py-4 cursor-pointer text-sm font-medium relative border-b-2 transition-all duration-200 whitespace-nowrap ${selectedCategory === cat
                      ? "text-[#FF4F6E] border-[#FF4F6E]"
                      : "text-[#9CA3AF] border-transparent hover:text-[#6B7280]"
                      }`}
                    onClick={() => onCategoryChange(cat)}
                  >
                    {getIcon()}
                    <span className="hidden sm:inline">{cat}</span>
                    <span className="sm:hidden">{cat.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              {/* Stats Widget */}
              <div className="hidden md:flex items-center gap-2">
                {/* Posts */}
                <div 
                  className="group flex items-center gap-2 bg-white border border-[#E5E7EB] rounded-lg px-3 py-2 hover:bg-gray-50 transition-all duration-200 cursor-default relative"
                  title="Posts"
                >
                  <FileText size={16} className="text-blue-600" />
                  <span className="text-sm font-semibold text-gray-900">
                    {statsLoading ? <InlineSpinner size="xs" /> : (getWalletServiceData().post?.total || 0)}
                  </span>
                  {/* Tooltip */}
                  <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none">
                    Posts
                  </div>
                </div>

                {/* Boosts */}
                <div 
                  className="group flex items-center gap-2 bg-white border border-[#E5E7EB] rounded-lg px-3 py-2 hover:bg-gray-50 transition-all duration-200 cursor-default relative"
                  title="Boosts"
                >
                  <Zap size={16} className="text-green-600" />
                  <span className="text-sm font-semibold text-gray-900">
                    {statsLoading ? <InlineSpinner size="xs" /> : (getWalletServiceData().boost?.total || 0)}
                  </span>
                  {/* Tooltip */}
                  <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none">
                    Boosts
                  </div>
                </div>

                {/* Extensions */}
                <div 
                  className="group flex items-center gap-2 bg-white border border-[#E5E7EB] rounded-lg px-3 py-2 hover:bg-gray-50 transition-all duration-200 cursor-default relative"
                  title="Extensions"
                >
                  <Clock size={16} className="text-purple-600" />
                  <span className="text-sm font-semibold text-gray-900">
                    {statsLoading ? <InlineSpinner size="xs" /> : (getWalletServiceData().extension?.total || 0)}
                  </span>
                  {/* Tooltip */}
                  <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none">
                    Extensions
                         </div>
                </div>
              </div>

              {/* New Button */}
              <div className="relative">
                <button
                  className="bg-[#FF4F6E] cursor-pointer text-white px-3 sm:px-4 py-2 rounded-full font-medium flex items-center gap-1 hover:bg-[#FF3355] transition-all duration-200"
                  onClick={() => setShowDropdown((prev) => !prev)}
                  type="button"
                >
                  <Plus size={16} />
                  <span className="hidden sm:inline">New</span>
                </button>
                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-[#E5E7EB] rounded-lg shadow-lg z-50">
                    {categories.map((cat, index) => (
                      <div
                        key={cat}
                        className={`px-4 py-3 hover:bg-[#F9FAFB] cursor-pointer text-[#374151] transition-colors ${index !== categories.length - 1 ? 'border-b border-[#F3F4F6]' : ''
                          }`}
                        onClick={() => handleCategoryClick(cat)}
                      >
                        {cat}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="px-4 sm:px-8 lg:px-20 py-6">
          {selectedCategory === "Travel Companion" ? (
            <TravelCompanionPropertyListingDashboardPage />
          ) : selectedCategory === "Housing" ? (
            <>
              <div className="bg-white mb-6 max-w mt-1 rounded-lg flex overflow-hidden">
                {listingTabs.map((type) => (
                  <button
                    key={type}
                    onClick={() => onListingTabChange(type)}
                    className={`flex-1 py-4 px-6 text-sm font-medium transition-colors cursor-pointer ${selectedListingTab === type
                      ? 'bg-[#FF4F6E] text-white shadow-sm'
                      : 'text-[#4B5563] hover:text-[#374151] bg-[#FFFFFF] hover:bg-[#E5E7EB]'
                      }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
              <div className="flex gap-3 overflow-x-auto py-3">
                {statusTabs.map(({ label }) => (
                  <button
                    key={label}
                    className={`flex items-center gap-2 px-4 py-2  cursor-pointer rounded-full whitespace-nowrap transition-all border ${label === selectedFilter
                      ? "bg-[#FF4F6E]/10 text-[#FF4F6E] border-[#FF4F6E]"
                      : "bg-white text-[#4B5563] hover:text-[#374151] border-[#E5E7EB]"
                      }`}
                    onClick={() => onFilterchange(label)}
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
                  {selectedCategory === "Housing" && <CardSkeletonLoader count={6} type="housing" />}
                  {selectedCategory === "Legal" && <CardSkeletonLoader count={4} type="legal" />}
                  {selectedCategory === "Travel Companion" && <CardSkeletonLoader count={4} type="travel" />}
                  {selectedCategory === "Events" && <CardSkeletonLoader count={4} type="events" />}
                </div>
              ) : listings.length === 0 ? (
                <div className="flex items-center justify-center min-h-[400px] w-full">
                  <SmartEmptyState
                    category={selectedCategory}
                    type="listings"
                    onCreateClick={() => {
                      setShowDropdown(true);
                    }}
                    filter={selectedFilter}
                  />
                </div>
              ) : selectedListingTab === "Property Seeking" ? (
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                  {listings.map((item, index) => (
                    <DashboardSeekingCard
                      key={item.id || index}
                      data={item}
                    />
                  ))}
                </div>
              ) : (
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                  {listings.map((item, index) => (
                    <RentalListCard
                      key={item.id || index}
                      data={item}
                      isPropertySeeking={false}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="w-full bg-white rounded-lg border border-[#E5E7EB] p-12 text-center">
              <ComingSoonState
                category={selectedCategory}
              />
            </div>
          )}

          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-lg font-semibold text-[#111827]">
                  {pendingCategory === "Housing"
                    ? `Create New ${selectedPostType === "rental" ? "Property Listing" : "Property Seeking Request"}`
                    : `Create New ${pendingCategory}`
                  }
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-2">Post Title</label>
                  <input
                    className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF4B6A] focus:border-transparent"
                    placeholder="Eg: Luxury Penthouse in street xyz"
                    value={propertyTitle}
                    onChange={e => setPropertyTitle(e.target.value)}
                    disabled={creating}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-2">Category</label>
                  <input
                    className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-sm bg-[#F9FAFB] text-[#6B7280]"
                    value={pendingCategory || ''}
                    disabled
                  />
                </div>

                {/* Post Type Selection - Only show for Housing */}
                {pendingCategory === "Housing" && (
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Select Post Type
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {/* Offer Rental */}
                      <button
                        onClick={() => setSelectedPostType('rental')}
                        className={`p-4 rounded-lg border-2 transition-all ${selectedPostType === 'rental'
                          ? 'border-[#FF4F6E] bg-[#FFF5F7]'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                          }`}
                      >
                        <Home className="w-6 h-6 mx-auto mb-2 text-[#FF4F6E]" />
                        <p className="text-sm font-medium text-gray-900">Offer Rental</p>
                      </button>
                      {/* Seek Rental */}
                      <button
                        onClick={() => setSelectedPostType('seeking')}
                        className={`p-4 rounded-lg border-2 transition-all ${selectedPostType === 'seeking'
                          ? 'border-[#FF4F6E] bg-[#FFF5F7]'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                          }`}
                      >
                        <Search className="w-6 h-6 mx-auto mb-2 text-[#FF4F6E]" />
                        <p className="text-sm font-medium text-gray-900">Seek Rental</p>
                      </button>
                    </div>
                  </div>
                )}

                {createError && <div className="text-[#EF4444] text-sm bg-[#FEF2F2] p-3 rounded-lg border border-[#FECACA]">{createError}</div>}

                <div className="flex gap-3 pt-2">
                  <DialogClose asChild>
                    <Button variant="outline" type="button" className="flex-1 border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB]">
                      Cancel
                    </Button>
                  </DialogClose>
                  <Button
                    onClick={handleCreateProperty}
                    disabled={!propertyTitle || !pendingCategory || creating}
                    className="flex-1 bg-[#FF4B6A] hover:bg-[#FF3355] text-white"
                  >
                    {creating ? (
                      <div className="flex items-center gap-2">
                        <InlineSpinner size="sm" />
                        <span>Creating...</span>
                      </div>
                    ) : (
                      "Create"
                    )}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
};

export default ListingContent;

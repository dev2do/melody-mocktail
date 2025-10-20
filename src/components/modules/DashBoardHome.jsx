import React, { useEffect, useState } from "react";
import { Plus, UserPlus, X, Copy, Check, Clock, XCircle } from "lucide-react";
import { Facebook } from "lucide-react";
import { useRouter } from "next/navigation";
import PostCreationDialog from '@/components/dialogs/PostCreationDialog';
import VerifyIDModal from '@/components/DashBoardProfile/model/VerifyIDModal';
import CompleteProfileSection from '@/components/common/CompleteProfileSection';
import useDashboardStore from "@/store/useDashboardStore";
import { PlatformLoader } from "@/components/ui/themed-loaders";
import { Button } from "@/components/ui/button";
import Cookies from "js-cookie";
import { MdPersonAddAlt1 } from "react-icons/md";
import { RiTwitterXLine } from "react-icons/ri";
import { FaWhatsapp } from "react-icons/fa";
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import api from "@/lib/axios";
import { useAuth } from "@/store/useAuth2Store";

export default function DashBoard() {
  const { dashboardData, setDashboardData } = useDashboardStore();
  const { setDashboardStats } = useAuth();
  const [loading, setLoading] = useState(true);
  const [showPostCreationDialog, setShowPostCreationDialog] = useState(false);
  const [referModalOpen, setReferModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [initialVerifyStep, setInitialVerifyStep] = useState(1);
  const [userDetails, setUserDetails] = useState(null); // New state for user details from the new API
  const router = useRouter();

  // Navigation handlers
  const handleCreatePost = () => {
    setShowPostCreationDialog(true);
  };

  const handleGoToChat = () => {
    router.push('/user/chat');
  };

  const handleViewAllLeads = () => {
    router.push('/user/listings');
  };

  const handleViewAllNotifications = () => {
    router.push('/user/notifications');
  };

  const handleGoToWallet = () => {
    router.push('/user/wallet');
  };

  const handleCompleteIDV = () => {
    setShowVerifyModal(true);
    // If it's a re-verification (payment completed but verification failed), start from step 1
    // If it's a new verification, start from step 1
    setInitialVerifyStep(1);
  };

  const handleReferEarn = () => {
    setReferModalOpen(true);
  };

  const copyCode = () => {
    const referralCode = userData.referralCode;
    navigator.clipboard
      .writeText(referralCode)
      .then(() => {
        setCopied(true);
        toast.success('Referral code copied to clipboard!', {
          position: "top-right",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        toast.error('Failed to copy referral code', {
          position: "top-right",
          autoClose: 2000,
        });
      });
  };

  const handlePaymentSuccess = () => {
    fetchStats(); // Refresh dashboard data
    fetchUserDetails(); // Refresh user details to update IDV status
    setShowVerifyModal(false);
    toast.success('Payment successful! Your account verification is complete.', {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  const handleVerificationFailure = () => {
    fetchStats(); // Refresh dashboard data
    fetchUserDetails(); // Refresh user details to update IDV status
    setShowVerifyModal(false);
    toast.error('Verification failed. Please try again with correct details.', {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  const fetchStats = async () => {
    setLoading(true);
    try {
      const token = Cookies.get('userToken');
      const response = await api.get("/api/v1/dashboard/stats", {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
          "Content-Type": "application/json",
        },
      });

      if (response.status !== 200) {
        throw new Error("Failed to fetch dashboard stats");
      }

      const rawData = response.data.data;
      setDashboardData(rawData);

      // Also update the auth store to keep both stores in sync
      // Transform the data to match the auth store format (camelCase)
      const transformedData = {
        totalPostings: rawData.total_postings || 0,
        expiredPostings: rawData.expired_postings || 0,
        propertyStats: rawData.property_stats || { total: 0, expired: 0 },
        seekingStats: rawData.seeking_stats || { total: 0, expired: 0 },
        companionStats: rawData.companion_stats || { total: 0, expired: 0 },
        walletSummary: rawData.wallet_summary || { credits: 0, services: {} },
        userInfo: {
          avatar: rawData.user_info?.avatar || null,
          name: rawData.user_info?.name || '',
          email: rawData.user_info?.email || '',
          phone: rawData.user_info?.phone || '',
          userType: rawData.user_info?.userType || 'general_user',
          businessDetails: rawData.user_info?.businessDetails || null,
          referralCode: rawData.user_info?.referralCode || ""
        },
        totalWishlist: rawData.total_wishlist || 0,
        totalSavedSearches: rawData.total_saved_searches || 0
      };
      setDashboardStats(transformedData);
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserDetails = async () => {
    try {
      const token = Cookies.get('userToken');
      const response = await api.get("https://staging-be.melodymocktail.com/api/v1/dashboard/userdetails", {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
          "Content-Type": "application/json",
        },
      });

      if (response.status !== 200) {
        throw new Error("Failed to fetch user details");
      }

      const userData = response.data.user;
      setUserDetails(userData);
    } catch (error) {
      console.error("Error fetching user details:", error);
    }
  };

  // Extract data from API response
  const userData = {
    name: dashboardData?.user_info?.name || userDetails?.name || "User",
    credits: dashboardData?.wallet_summary?.credits || 0,
    // Calculate total free posts across all services
    freePosts: (dashboardData?.wallet_summary?.services?.rental?.post?.free || 0) +
      (dashboardData?.wallet_summary?.services?.seeking?.post?.free || 0) +
      (dashboardData?.wallet_summary?.services?.companion?.post?.free || 0),
    // Calculate total free boosts across all services  
    freeBoosts: (dashboardData?.wallet_summary?.services?.rental?.boost?.free || 0) +
      (dashboardData?.wallet_summary?.services?.seeking?.boost?.free || 0) +
      (dashboardData?.wallet_summary?.services?.companion?.boost?.free || 0),
    // Calculate total free extensions across all services
    freeExtensions: (dashboardData?.wallet_summary?.services?.rental?.extension?.free || 0) +
      (dashboardData?.wallet_summary?.services?.seeking?.extension?.free || 0) +
      (dashboardData?.wallet_summary?.services?.companion?.extension?.free || 0),
    referralCode: dashboardData?.user_info?.referralCode || userDetails?.refferal_code || "N/A",
    referralEarnings: 0, // Not available in current API
    totalPostings: dashboardData?.total_postings || 0,
    expiredPostings: dashboardData?.expired_postings || 0,
    propertyStats: dashboardData?.property_stats || { total: 0, expired: 0 },
    seekingStats: dashboardData?.seeking_stats || { total: 0, expired: 0 },
    companionStats: dashboardData?.companion_stats || { total: 0, expired: 0 },
    totalWishlist: dashboardData?.total_wishlist || 0,
    totalSavedSearches: dashboardData?.total_saved_searches || 0,
    idvStatus: userDetails?.idv_status || "unverified", // Use from userDetails
    idv: userDetails?.idv || null, // Include full idv object for VerifyIDModal
    // Mock data for features not yet in API
    notifications: [
      { id: 1, type: "info", message: `You have ${dashboardData?.total_postings || 0} total postings`, time: "Today" },
      { id: 2, type: "expiry", message: `${dashboardData?.expired_postings || 0} postings have expired`, time: "Recent" },
      { id: 3, type: "info", message: `${dashboardData?.total_wishlist || 0} items in your wishlist`, time: "Today" }
    ],
    activePosts: [
      {
        id: 1,
        title: `Property Listings (${dashboardData?.property_stats?.total || 0})`,
        status: (dashboardData?.property_stats?.expired || 0) > 0 ? "expiring" : "active",
        views: 0, // Not available in API
        expires: "N/A",
        boosted: false
      },
      {
        id: 2,
        title: `Seeking Posts (${dashboardData?.seeking_stats?.total || 0})`,
        status: (dashboardData?.seeking_stats?.expired || 0) > 0 ? "expiring" : "active",
        views: 0, // Not available in API
        expires: "N/A",
        boosted: false
      },
      {
        id: 3,
        title: `Companion Posts (${dashboardData?.companion_stats?.total || 0})`,
        status: (dashboardData?.companion_stats?.expired || 0) > 0 ? "expiring" : "active",
        views: 0, // Not available in API
        expires: "N/A",
        boosted: false
      },
    ],
    newLeads: dashboardData?.total_chat_requests, // Not available in current API
    unreadMessages: 0 // Not available in current API
  };

  // Determine IDV state based on payment_success and verification_status (matching UserProfile.jsx)
  const idvData = userDetails?.idv || null;
  
  const getVerificationState = () => {
    if (!idvData) return 'unverified';
    const p = idvData.payment_success;
    const ve = idvData.verification_status;
    if (p === "completed" && ve === "completed") {
      return 'verified';
    } else if (p === "pending" && ve === "pending") {
      return 'payment_pending';
    } else if (p === "completed" && ve === "failed") {
      return 'verification_failed';
    } else if (p === "completed" && ve === "pending") {
      return 'verification_pending';
    } else {
      return 'unverified';
    }
  };

  const verificationState = getVerificationState();

  useEffect(() => {
    fetchStats();
    fetchUserDetails();
  }, []);

  // Poll for verification status updates when verification is pending or in progress
  useEffect(() => {
    let intervalId;
    
    if (verificationState === 'verification_pending' || verificationState === 'payment_pending') {
      // Poll every 30 seconds to check for status updates
      intervalId = setInterval(() => {
        fetchUserDetails();
      }, 30000);
    }
    
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [verificationState]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50">
        <PlatformLoader message="Loading dashboard..." />
      </div>
    );
  }
  const remainingAttempts = idvData?.remaining_attempts;
  
  return (
    <div className="px-3 py-3 max-w-7xl mx-auto">
      <div className="space-y-6">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between bg-white py-3 px-3 rounded-2xl border border-gray-100">
          <div className="flex items-center space-x-4 mb-4 md:mb-0">
            <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-orange-400 rounded-full flex items-center justify-center text-white font-semibold text-lg">
              {userData.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900">Hi {userData.name} 👋</h1>
                {verificationState === 'verified' && (
                  <img
                    className="w-5 h-5"
                    src="/images/green.png"
                    alt="Verified"
                  />
                )}

              </div>
              <p className="text-gray-500 text-sm">
                {verificationState === 'verified' ? 'Welcome back to your verified dashboard' : 
                 verificationState === 'verification_failed' ? 'Verification failed - please re-verify' :
                 verificationState === 'verification_pending' ? 'Verification pending - please wait' :
                 verificationState === 'payment_pending' ? 'Payment pending - please complete' :
                 'Welcome back to your dashboard'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* <div className="relative">
              <Bell className="w-6 h-6 text-gray-600 cursor-pointer hover:text-gray-800 transition-colors" />
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                3
              </span>
            </div> */}
            <button
              onClick={handleCreatePost}
              className="bg-[#FF4F6E] cursor-pointer text-white py-3 px-3 rounded-md font-medium hover:bg-[#FF3355] transition-all duration-200 flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Post Your First Listing</span>
            </button>
          </div>
        </div>
        {/* Overall Stats Summary */}
        <div className="bg-white py-3 px-3 rounded-2xl border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Overview</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className="text-center py-3 px-3 bg-blue-50 rounded-lg">
              <div className="text-xl font-bold text-blue-600">{userData.totalPostings}</div>
              <p className="text-xs text-gray-600">Total Posts</p>
            </div>
            <div className="text-center py-3 px-3 bg-green-50 rounded-lg">
              <div className="text-xl font-bold text-green-600">{userData.propertyStats.total}</div>
              <p className="text-xs text-gray-600">Rental</p>
            </div>
            <div className="text-center py-3 px-3 bg-yellow-50 rounded-lg">
              <div className="text-xl font-bold text-yellow-600">{userData.seekingStats.total}</div>
              <p className="text-xs text-gray-600">Seeking</p>
            </div>
            <div className="text-center py-3 px-3 bg-purple-50 rounded-lg">
              <div className="text-xl font-bold text-purple-600">{userData.companionStats.total}</div>
              <p className="text-xs text-gray-600">Companions</p>
            </div>
            <div className="text-center py-3 px-3 bg-orange-50 rounded-lg">
              <div className="text-xl font-bold text-orange-600">{userData.totalWishlist}</div>
              <p className="text-xs text-gray-600">Wishlist</p>
            </div>
          </div>
        </div>
        {/* Notifications Section */}
        {/* <div className="bg-white py-3 px-3 rounded-2xl border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Notifications</h2>
          <div className="space-y-3">
            {userData.notifications.map((notification) => (
              <div key={notification.id} className="flex items-start space-x-3 py-3 px-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  notification.type === 'info' ? 'bg-blue-500' : 
                  notification.type === 'expiry' ? 'bg-yellow-500' : 'bg-green-500'
                }`} />
                <div className="flex-1">
                  <p className="text-gray-800 text-sm">{notification.message}</p>
                  <p className="text-gray-500 text-xs mt-1">{notification.time}</p>
                </div>
              </div>
            ))}
          </div>
          <button 
            onClick={handleViewAllNotifications}
            className="text-[#FF4F6E] font-medium text-sm hover:text-[#FF3355] transition-colors mt-4"
          >
            View All Notifications →
          </button>
        </div> */}

        {/* Wallet & Credits + Referral Widget Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Wallet & Credits */}
          <div className="bg-white py-3 px-3 rounded-2xl border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Wallet & Credits</h2>
            </div>

            <div className="text-center mb-6">
              <div className="text-4xl font-bold text-blue-600 mb-2">{userData.credits}</div>
              <p className="text-gray-600 text-sm">Available Credits</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">{userData.freePosts}</div>
                <p className="text-xs text-gray-500">Free Posts</p>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">{userData.freeBoosts}</div>
                <p className="text-xs text-gray-500">Free Boosts</p>
              </div>
              {/* <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">{userData.freeExtensions}</div>
                <p className="text-xs text-gray-500">Extensions</p>
              </div> */}
            </div>
            {/*             
            <button 
              onClick={handleGoToWallet}
              className="w-full bg-[#FF4F6E] cursor-pointer text-white py-3 px-3 rounded-lg font-medium hover:bg-[#FF3355] transition-all duration-200"
            >
              Buy More Credits
            </button> */}
          </div>

          {/* Referral Widget */}
          <div className="bg-white py-3 px-3 rounded-2xl border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Referral Program</h2>
              <button 
                onClick={handleReferEarn}
                className="bg-green-500 hover:bg-green-400 text-white border-green-400 py-2 px-3 rounded-md text-xs font-medium transition-all duration-200 flex items-center gap-1"
              >
                <UserPlus className="h-3 w-3" />
                Refer & Earn More
              </button>
            </div>

            <div className="mb-4">
                           <p className="text-gray-600 text-sm mb-2">Your Referral Code</p>
              <div className="bg-white py-3 px-3 rounded-lg border border-gray-200 flex items-center justify-between">
                <span className="font-mono font-semibold text-gray-900">{userData.referralCode}</span>
                <button 
                  onClick={copyCode}
                  className="text-green-600 text-sm font-medium hover:text-green-700 transition-colors"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="text-center mb-4">
              <div className="text-2xl font-bold text-green-600">
                {userData.referralEarnings > 0 ? `₹${userData.referralEarnings}` : 'N/A'}
              </div>
              <p className="text-gray-600 text-sm">Total Earned</p>
            </div>

          </div>
        </div>



        {/* Active & Expiring Posts */}
        {/* <div className="bg-white py-3 px-3 rounded-2xl border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Your Post Categories</h2>
            <span className="text-sm text-gray-500">{userData.activePosts.length} categories</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {userData.activePosts.map((post) => (
              <div key={post.id} className="border border-gray-200 rounded-lg py-3 px-3 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-medium text-gray-900 line-clamp-1">{post.title}</h3>
                  <span className={`py-3 px-3 rounded-full text-xs font-medium ${
                    post.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {post.status === 'active' ? 'Active' : 'Expiring Soon'}
                  </span>
                </div>
                
                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
                  <div className="flex items-center space-x-1">
                    <Eye className="w-4 h-4" />
                    <span>{post.views} views</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>Expires in {post.expires}</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {!post.boosted && (
                    <button className="flex-1 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-amber-900 font-medium py-3 px-3 rounded-lg text-sm shadow-lg transition-all duration-200 flex items-center justify-center">
                      <TrendingUp className="w-3 h-3 mr-1 text-amber-900" />
                      Boost Now
                    </button>
                  )}
                  <button className="flex-1 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-amber-900 font-medium py-3 px-3 rounded-lg text-sm shadow-lg transition-all duration-200 flex items-center justify-center">
                    <Calendar className="w-3 h-3 mr-1 text-amber-900" />
                    Extend Post
                  </button>
                </div>
                
                {post.boosted && (
                  <div className="mt-2 flex items-center space-x-1 text-xs text-[#FF4F6E]">
                    <TrendingUp className="w-3 h-3" />
                    <span>Boosted</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div> */}

        {/* Leads & Messages + Engagement Nudges Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Leads & Messages */}
          <div className="bg-white py-3 px-3 rounded-2xl border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Leads & Messages</h2>
              <button
                onClick={handleGoToChat}
                className="bg-[#FF4F6E] text-white py-2 px-3 rounded-md text-xs font-medium hover:bg-[#FF3355] transition-all duration-200"
              >
                Go to Chat
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 mb-6">
              <div className="text-center py-3 px-3 bg-white">
                <div className="text-2xl font-bold text-blue-600">{userData.newLeads}</div>
                <p className="text-sm text-gray-600">New Leads</p>
              </div>
              {/* <div className="text-center py-3 px-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{userData.unreadMessages}</div>
                <p className="text-sm text-gray-600">Unread Messages</p>
              </div> */}
            </div>
{/* 
            <div className="space-y-2 mb-4">
              {userData.newLeads > 0 || userData.unreadMessages > 0 ? (
                <>
                  <div className="flex items-center justify-between py-3 px-3 hover:bg-gray-50 rounded">
                    <span className="text-sm text-gray-800">No recent activity</span>
                    <span className="text-xs text-gray-500">-</span>
                  </div>
                </>
              ) : (
                <div className="py-3 px-3 text-center text-gray-500 text-sm">
                  No leads or messages yet
                </div>
              )}
            </div> */}

          </div>

          {/* Complete Profile Section - Reusable Component */}
          {/* <CompleteProfileSection
            verificationState={verificationState}
            idvData={idvData}
            remainingAttempts={remainingAttempts}
            onVerifyClick={handleCompleteIDV}
            loading={loading}
          /> */}
        </div>
      </div>

      {/* Post Creation Dialog */}
      <PostCreationDialog
        isOpen={showPostCreationDialog}
        onClose={() => setShowPostCreationDialog(false)}
        category={null}
        defaultPostType="rental"
        showCategorySelection={true}
      />

      {/* Verify ID Modal */}
      <VerifyIDModal
        show={showVerifyModal}
        onClose={() => setShowVerifyModal(false)}
        initialStep={initialVerifyStep}
        onPaymentSuccess={handlePaymentSuccess}
        userData={userDetails} // Pass userDetails to the modal
        onVerificationFailure={handleVerificationFailure} // Handle verification failure
      />

      {/* Refer & Earn Modal */}
      {referModalOpen && (
        <>
          {/* Backdrop with light blue blur */}
          <div className="fixed inset-0 bg-white/10 bg-opacity-40 backdrop-blur-sm z-40" onClick={() => setReferModalOpen(false)} />

          {/* Modal */}
          <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
            <div
              className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto p-6 relative animate-fadeInScale"
              style={{ animationDuration: "0.25s" }}
              role="dialog"
              aria-modal="true"
            >
              <button
                onClick={() => setReferModalOpen(false)}
                aria-label="Close modal"
                className="absolute top-3 cursor-pointer right-3 text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>

              <h2 className="text-xl font-semibold mb-4">Refer & Earn</h2>
              <div className="w-[100%] justify-center flex ">
                <MdPersonAddAlt1 className="px-2 py-2 rounded-xl w-12 h-12 bg-[#f0cfd6] text-[#EE436B] mx-auto mb-4" />
              </div>

              <label className="text-black text-xs font-semibold">
                {" "}
                Your Referral Code
              </label>
              <div className="flex items-center border border-gray-300 rounded mb-6 bg-gray-50">
                <span className="flex-1 px-4 py-2 font-mono text-gray-800 select-all">
                  {userData.referralCode}
                </span>
                <button
                  onClick={copyCode}
                  aria-label="Copy referral code"
                  className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 cursor-pointer rounded-r"
                >
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                </button>
              </div>

              {/* Social Media Share Buttons */}
              <div className="flex justify-center gap-6 mb-6">
                {/* Twitter/X - opens Twitter share intent with pre-filled text and URL */}
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                    `You are referred to Melody Mocktail! Use my referral code ${userData.referralCode} to join and earn rewards.`
                  )}&url=${encodeURIComponent("https://melodymocktail.com")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on Twitter with pre-filled message"
                  className="text-black-500 hover:text-black transition"
                >
                  <RiTwitterXLine size={28} />
                </a>

                {/* WhatsApp */}
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `You are referred to Melody Mocktail! Use my referral code ${userData.referralCode} to join and earn rewards.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on WhatsApp"
                  className="text-green-600 hover:text-green-800 transition"
                >
                  <FaWhatsapp size={28} />
                </a>

                {/* Facebook */}
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                    "https://melodymocktail.com"
                  )}&quote=${encodeURIComponent(
                    `You are referred to Melody Mocktail! Use my referral code ${userData.referralCode} to join and earn rewards .`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on Facebook"
                  className="text-blue-600 hover:text-blue-800 transition"
                >
                  <Facebook size={28} />
                </a>
              </div>

              <p className="mt-6 text-center text-xs text-gray-500 border-t pt-3">
                Earn{" "}
                <span className="text-green-600 font-semibold">
                  5 credits
                </span>{" "}
                per referral
              </p>
            </div>
          </div>

          {/* Simple fadeInScale animation */}
          <style>{`
            @keyframes fadeInScale {
              0% {opacity: 0; transform: scale(0.95);}
              100% {opacity: 1; transform: scale(1);}
            }
            .animate-fadeInScale {
              animation-name: fadeInScale;
              animation-fill-mode: forwards;
            }
          `}</style>
        </>
      )}
    </div>
  );
}

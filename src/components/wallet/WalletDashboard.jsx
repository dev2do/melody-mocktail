'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import PostCreationDialog from '@/components/dialogs/PostCreationDialog';
import {
  Wallet,
  CreditCard,
  Home,
  Search,
  Users,
  Gift,
  Plus,
  RefreshCw,
  UserPlus,
  X,
  Copy,
  Check
} from 'lucide-react';
import { MdPersonAddAlt1 } from "react-icons/md";
import { RiTwitterXLine } from "react-icons/ri";
import { FaWhatsapp, FaFacebook } from "react-icons/fa";
import api from '@/lib/axios';
import { toast } from 'react-toastify';
import { useAuth } from '@/store/useAuth2Store';

const WalletDashboard = () => {
  const [walletData, setWalletData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [referModalOpen, setReferModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showPostCreationDialog, setShowPostCreationDialog] = useState(false);
  const { dashboardStats } = useAuth();
  const referralCode = dashboardStats?.userInfo?.referralCode || "MELODY2025";

  const fetchWalletData = async () => {
    try {
      const response = await api.get('/api/v1/user/wallet');
      if (response.data.status === 200) {
        setWalletData(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch wallet data:', error);
      toast.error('Failed to load wallet data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchWalletData();
  };

  const copyCode = () => {
    navigator.clipboard
      .writeText(referralCode)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        // Handle error silently
      });
  };

  useEffect(() => {
    fetchWalletData();
  }, []);

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'rental': return <Home className="h-5 w-5" />;
      case 'seeking': return <Search className="h-5 w-5" />;
      case 'companion': return <Users className="h-5 w-5" />;
      default: return <Wallet className="h-5 w-5" />;
    }
  };
  const getTypeLabel = (type) => {
    switch (type) {
      case 'posts': return 'Post';
      case 'boosts': return 'Boost';
      case 'extensions': return 'Extension';
      default: return type;
    }
  };

  const getTypeBadgeColor = (type) => {
    switch (type) {
      case 'posts': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'boosts': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'extensions': return 'bg-purple-100 text-purple-800 border-purple-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const renderWalletItems = (items, type, categoryName) => {
    if (!items || items.length === 0) {
      return null;
    }

    return items.map((item, index) => (
      <Card key={`${categoryName}-${type}-${item.id || index}`} className={`w-full sm:w-auto sm:min-w-[240px] gap-2 sm:gap-3 py-1 sm:max-w-[300px] h-auto shadow-none rounded-[5px]`}>
        <CardContent className="p-2.5 sm:p-3 w-full flex flex-col gap-2 sm:gap-3">
          {/* Row 1: Title on left, Badges on right */}
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <h4 className="font-semibold text-base sm:text-lg text-gray-900 leading-tight truncate flex-1">
              {item.current_display_label || `${item.duration} days`}
            </h4>
            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
              <Badge
                variant="outline"
                className={`${getTypeBadgeColor(type)} text-[9px] sm:text-[10px] font-medium px-1.5 sm:px-2 py-0.5`}
              >
                {getTypeLabel(type)}
              </Badge>
            </div>
          </div>

          {/* Row 2: Valid Duration on left, Available on right */}
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-3 text-xs text-gray-600">
              <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <line x1="16" y1="2" x2="16" y2="6" strokeWidth="2" strokeLinecap="round"/>
                <line x1="8" y1="2" x2="8" y2="6" strokeWidth="2" strokeLinecap="round"/>
                <line x1="3" y1="10" x2="21" y2="10" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span className="font-medium text-[11px] sm:text-xs">
                Valid for {item.duration} days
              </span>
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-blue-600 whitespace-nowrap">
              {item.available_units} available
            </span>
          </div>
        </CardContent>
      </Card>
    ));
  };

  const renderCategorySection = (categoryName, categoryData) => {
    const allItems = [
      ...(categoryData.posts || []).map(item => ({ ...item, type: 'posts' })),
      ...(categoryData.boosts || []).map(item => ({ ...item, type: 'boosts' })),
      ...(categoryData.extensions || []).map(item => ({ ...item, type: 'extensions' }))
    ];

    if (allItems.length === 0) {
      return null;
    }

    return (
      <div key={categoryName} className="space-y-3 sm:space-y-4">
        <div className="flex items-center gap-2 border-b pb-2">
          {getCategoryIcon(categoryName)}
          <h3 className="text-sm sm:text-base font-semibold capitalize text-gray-800">{categoryName}</h3>
          <Badge variant="secondary" className="ml-2 text-xs">
            {allItems.length} items
          </Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {categoryData.posts && renderWalletItems(categoryData.posts, 'posts', categoryName)}
          {categoryData.boosts && renderWalletItems(categoryData.boosts, 'boosts', categoryName)}
          {categoryData.extensions && renderWalletItems(categoryData.extensions, 'extensions', categoryName)}
        </div>
      </div>
    );
  };


  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded-lg mb-6"></div>
          <div className="grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Wallet Header */}
      <div className="bg-white border border-gray-200 text-black rounded-lg p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-lg sm:text-xl font-bold mb-2 flex items-center gap-2">
              <Wallet className="h-5 w-5 sm:h-6 sm:w-6" />
              My Wallet
            </h1>
            <p className="text-gray-600 text-sm sm:text-base">Manage your credits and wallet items</p>
          </div>
          <div className="flex flex-row items-center gap-3">
            {/* Available Credits & Refresh */}
            <div className="flex items-center gap-2 rounded-lg px-3 py-2 sm:py-3 border border-gray-200 flex-shrink-0 h-10 sm:h-12">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-yellow-500 text-white rounded-full flex items-center justify-center flex-shrink-0">
                <CreditCard className="h-3 w-3 sm:h-4 sm:w-4" />
              </div>
              <div className="flex items-center gap-1">
                <div className="text-sm sm:text-base font-bold text-yellow-600">
                  {walletData?.credits || 0}
                </div>
                <p className="text-xs text-gray-600 leading-none">credits</p>
              </div>
              <RefreshCw onClick={handleRefresh} className={`h-3 w-3 cursor-pointer hover:text-gray-600 text-gray-500 flex-shrink-0 ${refreshing ? 'animate-spin' : ''}`} />
            </div>
            {/* Refer & Earn Button */}
            <Button 
              onClick={() => setReferModalOpen(true)}
              variant="secondary"
              size="sm"
              className="bg-green-500 hover:bg-green-400 text-white border-green-400 px-3 py-2 sm:py-3 h-10 sm:h-12 text-xs whitespace-nowrap flex-shrink-0"
            >
              <UserPlus className="h-3 w-3 mr-1" />
              Refer & Earn
            </Button>
          </div>
        </div>
      </div>


      {/* Wallet Items */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-2 sm:gap-4">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base sm:text-lg">Wallet Items</CardTitle>
            <p className="text-gray-600 text-xs sm:text-sm">Your available posts, boosts, and extensions</p>
          </div>
          <Button
            onClick={() => setShowPostCreationDialog(true)}
            className="bg-[#FF4F6E] cursor-pointer text-white px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full font-medium flex items-center gap-1 hover:bg-[#FF3355] transition-all duration-200 text-xs sm:text-sm whitespace-nowrap flex-shrink-0"
          >
            <Plus className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-2" />
            <span className="hidden xs:inline sm:inline">Create Post</span>
            <span className="inline xs:hidden sm:hidden">Create</span>
          </Button>
        </CardHeader>
        <CardContent className="px-4 sm:px-6">
          <div className="space-y-6 sm:space-y-8">
            {walletData?.wallet && Object.entries(walletData.wallet).map(([categoryName, categoryData]) => 
              renderCategorySection(categoryName, categoryData)
            )}
            {(!walletData?.wallet || Object.keys(walletData.wallet).length === 0) && (
              <div className="text-center py-8 text-gray-500 w-full">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <Gift className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-sm">No wallet items available</p>
                <p className="text-xs text-gray-400">Purchase plans to add items to your wallet</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      {/* Refer & Earn Modal */}
      {referModalOpen && (
        <>
          {/* Backdrop with light blue blur */}
          <div className="fixed inset-0 bg-white/10 bg-opacity-40 backdrop-blur-sm z-40" onClick={() => setReferModalOpen(false)} />

          {/* Modal */}
          <div className="fixed inset-0 flex items-center justify-center p-3 sm:p-4 z-50">
            <div
              className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 relative animate-fadeInScale"
              style={{ animationDuration: "0.25s" }}
              role="dialog"
              aria-modal="true"
            >
              <button
                onClick={() => setReferModalOpen(false)}
                aria-label="Close modal"
                className="absolute top-2 sm:top-3 cursor-pointer right-2 sm:right-3 text-gray-500 hover:text-gray-700"
              >
                <X size={20} className="sm:w-6 sm:h-6" />
              </button>

              <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Refer & Earn</h2>
              <div className="w-[100%] justify-center flex ">
                <MdPersonAddAlt1 className="px-2 py-2 rounded-xl w-10 h-10 sm:w-12 sm:h-12 bg-[#f0cfd6] text-[#EE436B] mx-auto mb-3 sm:mb-4" />
              </div>

              <label className="text-black text-xs font-semibold">
                {" "}
                Your Referral Code
              </label>
              <div className="flex items-center border border-gray-300 rounded mb-4 sm:mb-6 bg-gray-50">
                <span className="flex-1 px-3 sm:px-4 py-2 font-mono text-sm sm:text-base text-gray-800 select-all">
                  {referralCode}
                </span>
                <button
                  onClick={copyCode}
                  aria-label="Copy referral code"
                  className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 cursor-pointer rounded-r"
                >
                  {copied ? <Check size={16} className="sm:w-[18px] sm:h-[18px]" /> : <Copy size={16} className="sm:w-[18px] sm:h-[18px]" />}
                </button>
              </div>

              {/* Social Media Share Buttons */}
              <div className="flex justify-center gap-5 sm:gap-6 mb-4 sm:mb-6">
                {/* Twitter/X - opens Twitter share intent with pre-filled text and URL */}
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                    `You are referred to Melody Mocktail! Use my referral code ${referralCode} to join and earn rewards.`
                  )}&url=${encodeURIComponent("https://melodymocktail.com")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on Twitter with pre-filled message"
                  className="text-black-500 hover:text-black transition"
                >
                  <RiTwitterXLine size={24} className="sm:w-7 sm:h-7" />
                </a>

                {/* WhatsApp */}
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `You are referred to Melody Mocktail! Use my referral code ${referralCode} to join and earn rewards.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on WhatsApp"
                  className="text-green-600 hover:text-green-800 transition"
                >
                  <FaWhatsapp size={24} className="sm:w-7 sm:h-7" />
                </a>

                {/* Facebook */}
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                    "https://melodymocktail.com"
                  )}&quote=${encodeURIComponent(
                    `You are referred to Melody Mocktail! Use my referral code ${referralCode} to join and earn rewards .`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on Facebook"
                  className="text-blue-600 hover:text-blue-800 transition"
                >
                  <FaFacebook size={24} className="sm:w-7 sm:h-7" />
                </a>
              </div>

              <p className="mt-4 sm:mt-6 text-center text-xs text-gray-500 border-t pt-3">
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
      
      {/* Post Creation Dialog */}
      <PostCreationDialog
        isOpen={showPostCreationDialog}
        onClose={() => setShowPostCreationDialog(false)}
        category={null} // Let the dialog handle category selection
        defaultPostType="rental"
        showCategorySelection={true}
      />
    </div>
  );
};

export default WalletDashboard;
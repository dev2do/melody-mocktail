'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import api from '@/lib/axios';
import { Loader2, Home, Search, Plane, ChevronDown, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function ShareListingsDialog({ open, onOpenChange, onShare }) {
  const [loading, setLoading] = useState(true);
  const [selectedPosts, setSelectedPosts] = useState([]);
  const [listings, setListings] = useState({
    rentals: [],
    seekings: [],
    companions: []
  });
  const [expandedSections, setExpandedSections] = useState({
    rentals: true,
    seekings: true,
    companions: true
  });

  // Fetch all active listings when dialog opens
  useEffect(() => {
    if (open) {
      fetchAllListings();
    }
  }, [open]);

  const fetchAllListings = async () => {
    setLoading(true);
    try {
      const [rentalsRes, seekingsRes, companionsRes] = await Promise.all([
        api.get('/api/v1/dashboard/my-properties?status=active').catch(() => ({ data: { data: { properties: [] } } })),
        api.get('/api/v1/dashboard/my-seekings?status=active').catch(() => ({ data: { data: { propertySeekings: [] } } })),
        api.get('/api/v1/dashboard/my-travel-companions?status=active').catch(() => ({ data: { data: { travelCompanions: [] } } }))
      ]);

      setListings({
        rentals: rentalsRes.data.data.properties || [],
        seekings: seekingsRes.data.data.propertySeekings || [],
        companions: companionsRes.data.data.travelCompanions || []
      });
    } catch (error) {
      console.error('Error fetching listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleShare = () => {
    if (selectedPosts.length > 0) {
      onShare(selectedPosts);
      setSelectedPosts([]);
      onOpenChange(false);
    }
  };

  const totalPosts = listings.rentals.length + listings.seekings.length + listings.companions.length;

  const handlePostSelect = (type, post) => {
    let postUrl = '';
    let postTitle = '';

    switch (type) {
      case 'rental':
        postUrl = `/rentals/posting/${post.id}`;
        postTitle = post.property_name || post.title || 'Rental Property';
        break;
      case 'seeking':
        postUrl = `/rentals/seeking/${post.id}`;
        postTitle = post.property_name || post.title || 'Property Seeking';
        break;
      case 'companion':
        postUrl = `/travel-companion/seeking/${post.id}`;
        postTitle = post.travelcompanion_name || post.passenger_name || 'Travel Companion';
        break;
    }

    const postData = {
      type,
      id: post.id,
      title: postTitle,
      url: postUrl,
      data: post
    };

    // Toggle selection
    setSelectedPosts(prev => {
      const isAlreadySelected = prev.some(p => p.id === post.id && p.type === type);
      if (isAlreadySelected) {
        // Remove from selection
        return prev.filter(p => !(p.id === post.id && p.type === type));
      } else {
        // Add to selection
        return [...prev, postData];
      }
    });
  };

  const renderPostCard = (type, post) => {
    const isSelected = selectedPosts.some(p => p.id === post.id && p.type === type);

    let icon, title, subtitle, badgeColor;

    switch (type) {
      case 'rental':
        icon = <Home className="w-4 h-4" />;
        title = post.property_name || post.title || 'Rental Property';
        subtitle = post.rent_price ? `₹${post.rent_price.toLocaleString()}/month` : '';
        badgeColor = 'bg-green-100 text-green-700';
        break;
      case 'seeking':
        icon = <Search className="w-4 h-4" />;
        title = post.property_name || post.title || 'Property Seeking';
        subtitle = post.budget ? `Budget: ₹${post.budget.toLocaleString()}/month` : '';
        badgeColor = 'bg-blue-100 text-blue-700';
        break;
      case 'companion':
        icon = <Plane className="w-4 h-4" />;
        title = post.travelcompanion_name || post.passenger_name || 'Travel Companion';
        subtitle = post.from?.city && post.to?.city ? `${post.from.city} → ${post.to.city}` : '';
        badgeColor = 'bg-purple-100 text-purple-700';
        break;
    }

    return (
      <div
        key={post.id}
        onClick={() => handlePostSelect(type, post)}
        className={`
          flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all
          ${isSelected
            ? 'border-teal-500 bg-teal-50'
            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
          }
        `}
      >
        <div className={`mt-1 p-2 rounded-full ${badgeColor} flex-shrink-0`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-medium text-sm text-gray-900 line-clamp-1">
              {title}
            </h4>
            <div className={`
              w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5
              ${isSelected
                ? 'border-teal-500 bg-teal-500'
                : 'border-gray-300 bg-white'
              }
            `}>
              {isSelected && (
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
          </div>
          {subtitle && (
            <p className="text-xs text-gray-600 mt-1">
              {subtitle}
            </p>
          )}
          <Badge variant="outline" className="mt-2 text-xs">
            Active
          </Badge>
        </div>
      </div>
    );
  };

  const renderSection = (key, title, posts, type) => {
    if (posts.length === 0) return null;

    const isExpanded = expandedSections[key];

    return (
      <div key={key} className="mb-4">
        <button
          onClick={() => toggleSection(key)}
          className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors mb-2"
        >
          <div className="flex items-center gap-2">
            <div className="text-gray-700">
              {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </div>
            <h3 className="font-semibold text-sm text-gray-900">{title}</h3>
            <Badge variant="secondary" className="text-xs">
              {posts.length}
            </Badge>
          </div>
        </button>

        {isExpanded && (
          <div className="space-y-2">
            {posts.map(post => renderPostCard(type, post))}
          </div>
        )}
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Share My Listings</DialogTitle>
          <DialogDescription>
            Select a post to share with this conversation
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 -mr-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-gray-400 mb-3" />
              <p className="text-sm text-gray-500">Loading your listings...</p>
            </div>
          ) : totalPosts === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Home className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">No Active Listings</h3>
              <p className="text-sm text-gray-500 max-w-sm">
                You don't have any active posts to share. Create a listing first to share it in chat.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {renderSection('rentals', 'Rental Posts', listings.rentals, 'rental')}
              {renderSection('seekings', 'Seeking Posts', listings.seekings, 'seeking')}
              {renderSection('companions', 'Travel Companion', listings.companions, 'companion')}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <Button
            variant="outline"
            onClick={() => {
              setSelectedPosts([]);
              onOpenChange(false);
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleShare}
            disabled={selectedPosts.length === 0}
            className="bg-teal-600 hover:bg-teal-700"
          >
            {selectedPosts.length === 0
              ? 'Share Post'
              : selectedPosts.length === 1
              ? 'Share 1 Post'
              : `Share ${selectedPosts.length} Posts`
            }
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

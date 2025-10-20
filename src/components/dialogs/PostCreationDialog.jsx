"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Home, Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Button } from "@/components/ui/button";
import { useRentalStore } from '@/store/useRentalStore';
import { InlineSpinner } from "@/components/ui/themed-loaders";
import api from '@/lib/axios'; // Use the provided axios instance with interceptors
import { toast } from 'react-toastify';

const PostCreationDialog = ({ 
  isOpen, 
  onClose, 
  category, 
  defaultPostType = 'rental',
  showCategorySelection = false
}) => {
  const router = useRouter();
  const setPostType = useRentalStore((state) => state.setPostType);
  const setPostTitle = useRentalStore((state) => state.setPostTitle);
  const setOfferPropertyId = useRentalStore((state) => state.setOfferPropertyId);
  const setPropertyDetails = useRentalStore((state) => state.setPropertyDetails);
  const setPropertyPostType = useRentalStore((state) => state.setPropertyPostType);

  const [propertyTitle, setPropertyTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [selectedPostType, setSelectedPostType] = useState(defaultPostType);
  const [selectedCategory, setSelectedCategory] = useState(category || 'Housing');

  // Reset state when dialog opens/closes
  React.useEffect(() => {
    if (isOpen) {
      setPropertyTitle("");
      setCreateError("");
      setSelectedPostType(defaultPostType);
      setSelectedCategory(category || 'Housing');
    }
  }, [isOpen, defaultPostType, category]);

  const handleCreateProperty = async () => {
    if (!propertyTitle || !selectedCategory) return;

    setCreating(true);
    setCreateError("");

    try {
      if (selectedCategory === "Travel Companion") {
        const requestData = {
          travelcompanion_name: propertyTitle,
          post_type: "companion",
        };

        const response = await api.post('/api/v1/travel-companion/add', requestData);

        const travelCompanionId = response.data.data.travelCompanion_id || response.data.data.id;

        if (travelCompanionId) {
          router.push(`/user/travel-companion/seeking/${travelCompanionId}/edit`);
          onClose();
          toast.success('Travel companion request created successfully!', {
            position: "top-right",
            autoClose: 3000,
          });
        }
      } else if (selectedCategory === "Housing") {
        let apiEndpoint, propertyPostType, requestData;

        if (selectedPostType === "rental") {
          apiEndpoint = '/api/v1/property/add';
          propertyPostType = "Offer Rental";
          requestData = {
            property_name: propertyTitle,
            post_type: selectedPostType,
          };
        } else if (selectedPostType === "seeking") {
          apiEndpoint = '/api/v1/property-seeking/add';
          propertyPostType = "Seek Rental";
          requestData = {
            propertyseeking_name: propertyTitle,
            post_type: selectedPostType,
          };
        }

        const response = await api.post(apiEndpoint, requestData);

        setPostType(selectedCategory);
        setPostTitle(propertyTitle);
        setPropertyPostType(propertyPostType);

        if (selectedPostType === "seeking") {
          setOfferPropertyId(response.data.data.propertySeeking_id);
          setPropertyDetails(response.data.data.propertySeeking);
          router.push(`/user/housing/seeking/${response.data.data.propertySeeking_id}/edit`);
        } else {
          setOfferPropertyId(response.data.data.property_id);
          setPropertyDetails(response.data.data.property);
          router.push(`/user/housing/rental/${response.data.data.property_id}/edit`);
        }

        onClose();
        toast.success('Property listing created successfully!', {
          position: "top-right",
          autoClose: 3000,
        });
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to create post. Try again.";
      setCreateError(errorMessage);
      toast.error(errorMessage, { position: "top-right", autoClose: 3000 });
    } finally {
      setCreating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md max-h-[85vh] sm:max-h-[90vh] overflow-hidden flex flex-col [&>[data-slot=dialog-close]]:z-20">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-lg font-semibold text-[#111827] sticky top-0 bg-white z-10 pb-2 pr-8">
            {selectedCategory === "Housing"
              ? `Create New ${selectedPostType === "rental" ? "Property Listing" : "Property Seeking Request"}`
              : `Create New ${selectedCategory}`
            }
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 flex-1 min-h-0 overflow-y-auto px-1">
          <div>
            <label className="block text-sm font-medium text-[#111827] mb-2">Post Title</label>
            <input
              className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF4B6A] focus:border-transparent"
              placeholder={selectedCategory === "Housing" ? (selectedPostType === "rental" ? "Eg: Luxury Penthouse in street xyz." : "Looking for a shared room,single room or entire property.") : "Looking for a travel partner from Hyderabad to New York"}
              value={propertyTitle}
              onChange={e => setPropertyTitle(e.target.value)}
              disabled={creating}
            />
          </div>

          {showCategorySelection ? (
            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">Category</label>
              <select
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF4B6A] focus:border-transparent bg-white appearance-none cursor-pointer"
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
                disabled={creating}
                style={{ backgroundImage: 'url("data:image/svg+xml,%3csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 20 20\'%3e%3cpath stroke=\'%236b7280\' stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'1.5\' d=\'M6 8l4 4 4-4\'/%3e%3c/svg%3e")', backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em', paddingRight: '2.5rem' }}
              >
                <option value="Housing">Housing</option>
                <option value="Travel Companion">Travel Companion</option>
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">Category</label>
              <input
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-sm bg-[#F9FAFB] text-[#6B7280]"
                value={selectedCategory || ''}
                disabled
              />
            </div>
          )}

          {selectedCategory === "Housing" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Select Post Type
              </label>
              <div className="grid grid-cols-2 gap-3">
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

          {selectedCategory === "Travel Companion" && (
            <div className="p-1">
              <div className="flex items-center space-x-2">
              </div>
            </div>
          )}

          {createError && (
            <div className="text-[#EF4444] text-sm bg-[#FEF2F2] p-3 rounded-lg border border-[#FECACA]">
              {createError}
            </div>
          )}

        </div>
        <div className="flex justify-end gap-3 pt-4 flex-shrink-0 bg-white border-t border-gray-100">
            <DialogClose asChild>
              <Button variant="outline" type="button" className="border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB]">
                Cancel
              </Button>
            </DialogClose>
            <Button
              onClick={handleCreateProperty}
              disabled={!propertyTitle || !selectedCategory || creating}
              className="bg-[#FF4B6A] hover:bg-[#FF3355] text-white"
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
      </DialogContent>
    </Dialog>
  );
};

export default PostCreationDialog;

"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogOverlay,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSavedSearchStore } from "@/store/useSavedSearchStore";
import { toast } from "react-toastify";

const SaveSearchModal = ({ isOpen, onClose, currentFilters, searchType = "companion" }) => {
  const [searchName, setSearchName] = useState("");
  const [error, setError] = useState("");
  const { saveSearch, loading } = useSavedSearchStore();

  // Get dynamic placeholder and text based on search type
  const getPlaceholder = () => {
    switch (searchType) {
      case "companion":
        return "e.g., Delhi to Mumbai - Female Only";
      case "rental":
        return "e.g., 2BHK in London - Near Metro";
      case "seeking":
        return "e.g., Looking for Flatmate in NYC";
      default:
        return "e.g., My Saved Search";
    }
  };

  const getSearchTypeLabel = () => {
    switch (searchType) {
      case "companion":
        return "Travel Companion";
      case "rental":
        return "Rental Property";
      case "seeking":
        return "Room/Flatmate";
      default:
        return "Search";
    }
  };

  const handleClose = () => {
    setSearchName("");
    setError("");
    onClose();
  };

  const handleSave = async () => {
    if (!searchName.trim()) {
      setError("Please enter a name for your search");
      return;
    }
    try {
      // Create the search data payload
      const searchData = {
        name: searchName.trim(),
        type: searchType,
        filters: currentFilters || {}
      };

      await saveSearch(searchData);
      toast.success("Search saved successfully!");
      handleClose();
    } catch (error) {
      const errorMessage = error.message || "Failed to save search";
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogOverlay className="fixed inset-0 z-[70] bg-black/50" />
      <DialogContent className="fixed top-[50%] left-[50%] z-[70] max-w-md mx-auto translate-x-[-50%] translate-y-[-50%]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-900">
            Save {getSearchTypeLabel()} Search
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-600 mt-2">
            Save your current {getSearchTypeLabel().toLowerCase()} filters for quick access later
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Search Name
              <span className="text-red-500 ml-1">*</span>
            </label>
            <Input
              value={searchName}
              onChange={(e) => {
                setSearchName(e.target.value);
                if (error) setError("");
              }}
              placeholder={getPlaceholder()}
              className={`w-full ${
                error ? "border-red-500 focus-visible:ring-red-500/50" : ""
              }`}
            />
            {error && (
              <p className="text-xs text-red-500 mt-1">{error}</p>
            )}
          </div>

          {currentFilters && Object.keys(currentFilters).length > 0 && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Current Filters
              </label>
              <div className="p-3 bg-gray-50 rounded-md max-h-32 overflow-y-auto">
                {Object.entries(currentFilters).map(([key, value]) => (
                  <div key={key} className="text-xs text-gray-600 mb-1">
                    <span className="font-medium">{key.replace(/_/g, ' ')}:</span> {value}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={loading}
            className="order-2 sm:order-1"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={!searchName.trim() || loading}
            className="bg-[#EE436B] hover:bg-[#d63a5f] text-white order-1 sm:order-2"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </div>
            ) : (
              "Save Search"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SaveSearchModal;
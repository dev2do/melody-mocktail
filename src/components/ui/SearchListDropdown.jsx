"use client";

import React, { useState, useEffect } from "react";
import { List, Trash2, Clock, Info } from "lucide-react";
import { FaChevronDown } from "react-icons/fa6";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { useSavedSearchStore } from "@/store/useSavedSearchStore";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import ConfirmationDialog from "@/components/dialogs/confirmation-dialog";

export function SearchListDropdown({
  title = "Search List",
  searchType = "companion",
  className = "",
  onFiltersApply,
  isAuthenticated = false,
  onAuthRequired,
  ...props
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({
    isOpen: false,
    searchId: null,
    searchName: ""
  });
  const { 
    savedSearches, 
    loading, 
    error, 
    fetchSavedSearches, 
    deleteSavedSearch,
    clearError 
  } = useSavedSearchStore();

  // Load saved searches when dropdown opens
  useEffect(() => {
    if (isOpen && isAuthenticated) {
      fetchSavedSearches(searchType);
    }
  }, [isOpen, searchType, fetchSavedSearches, isAuthenticated]);

  // Handle dropdown open with auth check
  const handleDropdownToggle = (open) => {
    if (open && !isAuthenticated) {
      if (onAuthRequired) {
        onAuthRequired();
      }
      return;
    }
    setIsOpen(open);
  };

  const handleSearchSelect = (search) => {
    // Check if filters exist
    if (!search.filters || typeof search.filters !== 'object') {
      console.warn('No filters found in saved search:', search);
      setIsOpen(false);
      return;
    }

    // Create fresh URLSearchParams to replace all current filters
    const params = new URLSearchParams();
    
    // Set the saved search filters
    Object.entries(search.filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        params.set(key, value);
      }
    });
    
    const newUrl = `${window.location.pathname}?view=list&${params.toString()}`;
    router.push(newUrl, { scroll: false });
    
    // Apply filters to parent component if callback provided
    if (onFiltersApply && typeof onFiltersApply === 'function') {
      // Convert filter object to array of values as expected by parent component
      const filterValues = Object.values(search.filters);
      onFiltersApply(filterValues);
    }
    
    setIsOpen(false);
  };

  const handleDeleteSearch = (e, searchId, searchName) => {
    e.stopPropagation();
    e.preventDefault();
    setConfirmDelete({
      isOpen: true,
      searchId,
      searchName
    });
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteSavedSearch(confirmDelete.searchId);
      toast.success("Search deleted successfully!");
      setConfirmDelete({ isOpen: false, searchId: null, searchName: "" });
    } catch (error) {
      console.error("Failed to delete search:", error);
      toast.error(error.message || "Failed to delete search");
    }
  };

  const handleCancelDelete = () => {
    setConfirmDelete({ isOpen: false, searchId: null, searchName: "" });
  };


  return (
    <div className="relative">
      <Popover open={isOpen} onOpenChange={handleDropdownToggle} {...props}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={`rounded-full font-normal text-[12px] px-2 py-1 h-7 cursor-pointer transition-colors flex items-center gap-2 border border-gray-300 bg-white text-gray-700 hover:border-[#EE436B] ${className}`}
          >
            <List className="w-3 h-3" />
            <span className="truncate">{title}</span>
            <FaChevronDown className="p-0.5" />
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-64 p-0" align="start">
          <div className="border-b border-gray-100 px-3 py-2 flex justify-between items-center">
            <span className="font-medium text-sm">{title}</span>
            {error && (
              <button
                onClick={clearError}
                className="text-[#EE436B] text-sm cursor-pointer hover:underline"
              >
                Clear Error
              </button>
            )}
          </div>

          {/* Saved Searches List */}
          <div className="max-h-64 overflow-y-auto">
            {!isAuthenticated && (
              <div className="p-3 text-center text-gray-500 text-sm">
                <Clock className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                <div>Please login to view saved searches</div>
                <div className="text-xs text-gray-400 mt-1">
                  Login to save and access your searches
                </div>
              </div>
            )}

            {loading && (
              <div className="p-3 text-center text-gray-500">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900 mx-auto"></div>
                <span className="mt-1 block text-xs">Loading...</span>
              </div>
            )}

            {error && (
              <div className="p-3 text-center text-red-500 text-sm">
                {error}
              </div>
            )}

            {!loading && !error && savedSearches.length === 0 && (
              <div className="p-3 text-center text-gray-500 text-sm">
                <Clock className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                <div>No saved searches found</div>
                <div className="text-xs text-gray-400 mt-1">
                  Save your current search to see it here
                </div>
              </div>
            )}

            {!loading && !error && savedSearches.length > 0 && (
              <div className="p-1">
                {savedSearches.map((search) => (
                  <div
                    key={search.id}
                    onClick={() => handleSearchSelect(search)}
                    className="w-full text-left px-2 py-2 text-[13px] font-normal hover:bg-gray-50 rounded cursor-pointer transition-colors border-b border-gray-50 last:border-b-0 group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <TooltipProvider>
                          <div className="font-medium text-gray-900 mb-1 flex items-center gap-2">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="truncate max-w-[120px] cursor-help">
                                  {search.name}
                                </span>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="max-w-xs">
                                <p>{search.name}</p>
                              </TooltipContent>
                            </Tooltip>
                            
                            {search.filters && Object.keys(search.filters).length > 0 && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="w-3 h-3 text-gray-400 cursor-help flex-shrink-0" />
                                </TooltipTrigger>
                                <TooltipContent side="right" className="max-w-xs">
                                  <div className="space-y-1">
                                    {Object.entries(search.filters).map(([key, value]) => (
                                      <div key={key} className="text-xs">
                                        <span className="font-medium">{key.replace(/_/g, ' ')}:</span> {value}
                                      </div>
                                    ))}
                                  </div>
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </TooltipProvider>
                        
                      </div>
                      
                      <button
                        onClick={(e) => handleDeleteSearch(e, search.id, search.name)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity ml-2 p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                        title="Delete search"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={confirmDelete.isOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Delete Search"
        message={`Are you sure you want to delete "${confirmDelete.searchName}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        confirmVariant="destructive"
        icon={Trash2}
      />
    </div>
  );
}
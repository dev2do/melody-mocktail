
"use client";

import { useState } from "react";
import { X, CalendarIcon, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { useFilterConfig } from "@/hooks/useFilterConfig";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import AllFilter from "./AllFilters"; // Import AllFilter component
import { FilterPopover } from "../ui/FilterPopover";
import { MultiSelectFilterPopover } from "../ui/MultiSelectFilterPopover";
import { SearchFilterWrapper } from "../ui/search-filter-wrapper";
import { useSavedSearchStore } from "@/store/useSavedSearchStore";
import SaveSearchModal from "@/components/modals/SaveSearchModal";
import { SearchListDropdown } from "@/components/ui/SearchListDropdown";
import { useAuth } from "@/store/useAuth2Store";

export default function Filters({ applyFilter, searchType = "companion" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { filters: dynamicFilters, loading, error } = useFilterConfig();
  const filters = dynamicFilters;
  const allFilters = dynamicFilters;
  const [openPopupKey, setOpenPopupKey] = useState(null);
  const popupFilters = allFilters.filter((f) => f.key !== "featured_filter");
  const [selectedLeftKey, setSelectedLeftKey] = useState(
    popupFilters[0]?.key || null
  );

  // Saved search store and modal states
  const { setSaveModalOpen, saveModalOpen } = useSavedSearchStore();

  // Auth store for login validation
  const { isAuthenticated, openAuthPopup } = useAuth();

  // Handle save search with auth check
  const handleSaveSearch = () => {
    if (!isAuthenticated) {
      openAuthPopup();
      return;
    }
    setSaveModalOpen(true);
  };

  // Handle loading state
  if (loading) {
    const skeletonWidths = [85, 110, 95, 120, 88, 102, 93, 115]; // Fixed widths to prevent hydration issues
    return (
      <div className="overflow-x-auto flex lg:flex-wrap gap-2">
        {[...Array(8)].map((_, index) => (
          <div
            key={index}
            className="text-sm px-3 py-1 h-8 rounded-full bg-gray-100 animate-pulse border border-gray-200"
            style={{ width: `${skeletonWidths[index]}px` }}
          />
        ))}
      </div>
    );
  }

  // Handle error state
  if (error) {
    console.warn("Filter config error:", error);
    // Return empty filter bar on error
    return <div className="overflow-x-auto flex lg:flex-wrap gap-2"></div>;
  }

  // Handle empty filters
  if (!filters || filters.length === 0) {
    return <div className="overflow-x-auto flex lg:flex-wrap gap-2"></div>;
  }

  const parseDate = (dateString) => {
    if (!dateString) return null;
    try {
      const date = new Date(dateString);
      return !isNaN(date.getTime()) ? date : null;
    } catch {
      return null;
    }
  };

  const getActiveFiltersFromURL = () => {
    const activeFilters = [];
    filters.forEach((filter) => {
      const value = searchParams?.get(filter.key);
      if (value) {
        activeFilters.push(value);
      }
    });
    return activeFilters;
  };
  const getCurrentFilters = () => {
    const currentFilters = {};
    if (filters && Array.isArray(filters)) {
      filters.forEach((filter) => {
        const value = searchParams?.get(filter.key);
        if (value) {
          currentFilters[filter.key] = value;
        }
      });
    }
    return currentFilters;
  };

  const getSelectedValue = (filterKey) => {
    return searchParams?.get(filterKey) || null;
  };

  const getDisplayValue = (filter, selectedValue) => {
    if (!selectedValue) return null;

    if (filter.type === "datepicker") {
      const date = parseDate(selectedValue);
      if (date) {
        return format(date, "MMM dd, yyyy");
      }
      return selectedValue;
    }

    const option = filter.options?.find((opt) => opt.value === selectedValue);
    return option ? option.name : selectedValue;
  };

  const handleSelect = (filterKey, selectedValue) => {
    // Find the filter object by its key
    const filter = filters.find((f) => f.key === filterKey);

    // Skip the filter if "allFilters" is false
    if (filter && filter.allFilters === false) {
      return; // Don't apply this filter
    }

    const params = new URLSearchParams(searchParams?.toString());
    params.set(filterKey, selectedValue);
    router.push(`?${params.toString()}`, { scroll: false });

    const updatedParams = new URLSearchParams(params.toString());
    const newFilters = [];

    // Only include filters that have "allFilters" set to true
    filters.forEach((filter) => {
      if (filter.allFilters === false) return; // Skip filters with "allFilters: false"
      const value = updatedParams.get(filter.key);
      if (value) {
        newFilters.push(value);
      }
    });

    if (typeof applyFilter === "function") {
      applyFilter(newFilters);
    }
  };

  const handleReset = (filterKey) => {
    const params = new URLSearchParams(searchParams?.toString());
    params.delete(filterKey);
    router.push(`?${params.toString()}`, { scroll: false });

    const updatedParams = new URLSearchParams(params.toString());
    const newFilters = [];
    filters.forEach((filter) => {
      const value = updatedParams.get(filter.key);
      if (value) {
        newFilters.push(value);
      }
    });

    if (typeof applyFilter === "function") {
      applyFilter(newFilters);
    }
  };

  const handleClearAll = () => {
    const params = new URLSearchParams(searchParams?.toString());
    allFilters.forEach((filter) => {
      params.delete(filter.key);
    });
    router.push(`?${params.toString()}`, { scroll: false });
    if (typeof applyFilter === "function") {
      applyFilter([]);
    }
  };

  // Updated sorting: Remove special popup sorting from here; handle ordering via CSS classes in render
  const sortedFilters = filters
    ? [...filters].sort((a, b) => {
      if (a.type === "popup") return -1;
      if (b.type === "popup") return 1;
      if (a.key === "all") return -1;
      if (b.key === "all") return 1;
      return 0;
    })
    : [];

  return (
    <div className="overflow-x-auto flex lg:flex-wrap gap-2 py-1 w-[100%] ">
      {sortedFilters
        .filter((filter) => filter.filterBar === true) // only show filters where filterBar is true
        .map((filter) => {
          const selectedValue = getSelectedValue(filter.key);
          const isSelected = Boolean(selectedValue);
          const displayValue = getDisplayValue(filter, selectedValue);
          const isDateInput =
            filter.type === "datepicker" ||
            ["available_from_date", "move_in_date"].includes(filter.key);

          // Responsive ordering classes
          const orderClasses = cn({
            // For popup (All Filter): First on mobile (default), last on desktop (lg+)
            "order-first lg:order-last": filter.type === "popup",
            // For Sort by: Default order, but we'll add divider before it
          });

          // Add divider before Sort by filter (only on desktop, as a visual separator)
          const isSortFilter = filter.key === "sort_by";
          const divider = isSortFilter ? (
            <div className=" px-2 self-center">
              <span className="text-gray-400 text-sm">|</span>
            </div>
          ) : null;

          // --- Search Components (City/Airport) ---
          if (filter.type === "city_search" || filter.type === "airport_search") {
            return (
              <div key={filter.key} className={cn("flex items-center gap-1", orderClasses)}>
                {divider}
                <SearchFilterWrapper
                  key={`${filter.key}-wrapper`} // Ensure unique key
                  title={filter.name}
                  selectedValue={selectedValue}
                  isSelected={isSelected}
                  onReset={handleReset}
                  filterKey={filter.key}
                  type={filter.type}
                  placeholder={filter.placeholder}
                  onChange={(value) => {
                    handleSelect(filter.key, value);
                  }}
                  className={cn("h-7", filter.className || "")} // Ensure consistent height (28px)
                />
              </div>
            );
          }

          // --- Datepicker ---
          if (isDateInput) {
            const selectedDate = parseDate(selectedValue);

            return (
              <div key={filter.key} className={cn("flex items-center gap-1 relative", orderClasses)}>
                {divider}
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      className={cn(
                        "text-[12px] px-3 py-1 h-7 rounded-full w-auto focus:outline-none focus:ring-1 focus:ring-[#EE436B] cursor-pointer transition-colors flex items-center gap-2 whitespace-nowrap", // Fixed h-7 for 28px height
                        filter.className || "",
                        isSelected
                          ? "border border-[#EE436B] bg-[#EE436B]/5 text-[#EE436B]"
                          : "border border-gray-300 bg-white text-gray-700 hover:border-[#EE436B]"
                      )}
                    >
                      <CalendarIcon className="h-3 w-3" />
                      {displayValue || filter.name}
                      {isSelected && (
                        <X
                          className="h-6 w-6 ml-1 hover:bg-[#EE436B]/10 rounded-full p-0.5"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReset(filter.key);
                          }}
                        />
                      )}
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => {
                        if (date) {
                          const formattedDate = format(date, "yyyy-MM-dd");
                          handleSelect(filter.key, formattedDate);
                        }
                      }}
                      disabled={(date) => date < new Date()}
                      initialFocus
                      defaultMonth={selectedDate || new Date()}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            );
          }

          // --- AllFilter Component (replacing Popup) ---
          if (filter.type === "popup") {
            return (
              <div key={filter.key} className={cn("flex items-center gap-1 h-7", orderClasses)}> {/* Fixed h-7 for 28px height */}
                {divider}
                <AllFilter
                  filter={filter}
                  isSelected={isSelected}
                  displayValue={displayValue}
                  handleSelect={handleSelect}
                  handleReset={handleReset}
                  handleClearAll={handleClearAll}
                  openPopupKey={openPopupKey}
                  setOpenPopupKey={setOpenPopupKey}
                  selectedLeftKey={selectedLeftKey}
                  setSelectedLeftKey={setSelectedLeftKey}
                  popupFilters={popupFilters}
                  searchParams={searchParams}
                  className={cn("h-7", filter.className || "")} // Pass fixed height class to AllFilter for consistency
                />
              </div>
            );
          }

          // --- Multi-Select Dropdown ---
          if (filter.type === "multiselect") {
            return (
              <div key={filter.key} className={cn("flex items-center gap-1", orderClasses)}>
                {divider}
                <MultiSelectFilterPopover
                  key={`${filter.key}-multiselect`}
                  title={filter.name}
                  selectedValue={selectedValue}
                  isSelected={isSelected}
                  filterKey={filter.key}
                  onReset={handleReset}
                  onSelect={handleSelect}
                  options={filter.options}
                  className={cn("h-7", filter.className || "")}
                />
              </div>
            );
          }

          // --- Dropdown (e.g., Sort by) ---
          return (
            <div key={filter.key} className={cn("flex items-center gap-1", orderClasses)}>
              {divider}
              <FilterPopover
                key={`${filter.key}-popover`} // Ensure unique key
                title={filter.name}
                selectedValue={displayValue}
                isSelected={isSelected}
                filterKey={filter.key}
                onReset={handleReset}
                className={cn("h-7", filter.className || "")} // Fixed h-7 for 28px height
              >
                <div className="space-y-1">
                  {filter.options?.map((option) => (
                    <button
                      key={option.value || option}
                      onClick={() =>
                        handleSelect(filter.key, option.value || option)
                      }
                      className="w-full text-left py-1 text-[13px] font-normal hover:bg-gray-50 rounded cursor-pointer transition-colors"
                    >
                      {option.name || option}
                    </button>
                  ))}
                </div>
              </FilterPopover>
            </div>
          );
        })}

      {/* Save Search Button */}
      {getActiveFiltersFromURL().length > 0 && (
        <button
          onClick={handleSaveSearch}
          className="rounded-full font-normal flex items-center gap-1 text-gray-700 border-gray-300 border-[1px] px-2 py-1 h-7 cursor-pointer hover:bg-gray-50 transition-colors whitespace-nowrap"
        >
          <Save className="w-3 h-3" />
          <span className="text-sm cursor-pointer">Save Search</span>
        </button>
      )}

      {/* Search List Dropdown */}
      <SearchListDropdown
        title="Search List"
        searchType={searchType}
        onFiltersApply={applyFilter}
        isAuthenticated={isAuthenticated}
        onAuthRequired={openAuthPopup}
      />

      {getActiveFiltersFromURL().length > 0 && (
        <button
          onClick={handleClearAll}
          className="rounded-full font-normal flex items-center gap-1 text-[#EE436B] border-pink-200 border-[1px] px-2 py-1 h-7 cursor-pointer hover:bg-pink-50 transition-colors whitespace-nowrap"
        >
          <X className="w-3 h-3" />
          <span className="text-sm cursor-pointer">Clear All</span>
        </button>
      )}

      {/* Modals */}
      <SaveSearchModal
        isOpen={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        currentFilters={getCurrentFilters()}
        searchType={searchType}
      />

    </div>
  );
}

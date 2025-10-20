
"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { GiSettingsKnobs } from "react-icons/gi";
import { useRentalStore } from "@/store/useRentalStore";
import { useRouter, useSearchParams } from "next/navigation";

const filters = [
  {
    name: "Budget",
    options: ["< $500", "$500 - $1000", "$1000 - $1500", "$1500+"],
  },
  {
    name: "Length Of Stay",
    options: [
      "Less than 3 months",
      "3-6 months",
      "6-12 months",
      "1 year or more",
    ],
  },
  {
    name: "Move In",
    options: ["Immediately", "Within 1 week", "Within 1 month", "Flexible"],
  },
  {
    name: "Bills",
    options: ["Included", "Not Included", "Partially Included"],
  },
  {
    name: "Listed By",
    options: ["Owner", "Agent", "Builder", "Property Manager"],
  },
  {
    name: "Sort By",
    options: [
      "Newest First",
      "Price Low to High",
      "Price High to Low",
      "Most Popular",
    ],
  },
];

const MobileFilterUI = ({ onChnageOpen, applyFilter }) => {
  const { appliedFilters, setSelectedFilters } = useRentalStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeCategory, setActiveCategory] = useState(filters[0].name);

  // Extract filter key
  const getKeyFromName = (name) => name.replace(/\s+/g, "-").toLowerCase();

  // Set filters from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const selected = filters
      .map((filter) => {
        const key = getKeyFromName(filter.name);
        return params.get(key);
      })
      .filter(Boolean);
    setSelectedFilters(selected);
  }, []);

  // Shared method: update URL and state
  const updateFilters = (newFilters) => {
    const params = new URLSearchParams(searchParams?.toString());
    filters.forEach((filter) => {
      const key = getKeyFromName(filter.name);
      const value = newFilters.find((val) =>
        filter.options.includes(val)
      );
      if (value) params.set(key, value);
      else params.delete(key);
    });

    router.push(`?${params.toString()}`, { scroll: false });
    setSelectedFilters(newFilters);
    applyFilter(newFilters);
  };

  const handleSelect = (filterKey, selectedItem) => {
  const category = filters.find((f) => f.options.includes(selectedItem));

  // Remove any existing option from this category
  const filtered = appliedFilters.filter(
    (item) => !category.options.includes(item)
  );

  const newFilters = [...filtered, selectedItem];
  updateFilters(newFilters);
};


  const handleRemoveFilter = (itemToRemove) => {
    const newFilters = appliedFilters.filter((item) => item !== itemToRemove);
    updateFilters(newFilters);
  };

  const handleClearAll = () => {
    updateFilters([]);
    setActiveCategory(filters[0].name);
  };

  const activeFilter = filters.find((f) => f.name === activeCategory);
  const filterKey = getKeyFromName(activeCategory);

  return (
    <div className="p-4 w-full pb-6 bg-white flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="cursor-pointer flex lg:hidden">
          <GiSettingsKnobs className="rotate-90" size={30} />
        </div>
        <div
          onClick={() => {
            onChnageOpen(false);
       
          }}
          className="cursor-pointer"
        >
          <X size={30} />
        </div>
      </div>

      {/* Selected Filters */}
      <div className="w-full flex flex-wrap items-center my-3">
        {appliedFilters.map((item, index) => (
          <div
            key={index}
            className="flex items-center bg-red-100 text-[#EE436B] px-3 py-1 rounded-full text-sm m-1"
          >
            {item}
            <X
              className="ml-1 cursor-pointer"
              size={18}
              onClick={() => handleRemoveFilter(item)}
            />
          </div>
        ))}
        {appliedFilters.length > 0 && (
          <Button variant="outline" size="sm" onClick={handleClearAll}>
            <GiSettingsKnobs color={"#EE436B"} className="mr-1" />
            Clear All
          </Button>
        )}
      </div>

      {/* Filter Layout */}
      <div className="flex-1 overflow-y-auto grid grid-cols-[auto_1fr] gap-8 mt-4 pr-2">
        {/* Left: Categories */}
        <div className="flex flex-col gap-2 text-sm text-gray-700">
          {filters.map((filter) => (
            <Button
              key={filter.name}
              variant={filter.name === activeCategory ? "default" : "ghost"}
              className="justify-start w-full transition-colors duration-200 ease-in-out"
              onClick={() => setActiveCategory(filter.name)}
            >
              {filter.name}
            </Button>
          ))}
        </div>

        {/* Right: Options */}
        <div
          key={activeCategory}
          className="flex flex-col gap-4 transition-all duration-300 ease-in-out transform animate-slide-fade"
        >
          <h2 className="font-semibold text-base mb-2">{activeFilter.name}</h2>
          <div className="flex flex-wrap gap-2">
            {activeFilter.options.map((option, index) => (
              <Button
                key={index}
                variant={
                  appliedFilters.includes(option) ? "default" : "outline"
                }
                className="text-sm"
                onClick={() => handleSelect(filterKey, option)}
              >
                {option}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileFilterUI;

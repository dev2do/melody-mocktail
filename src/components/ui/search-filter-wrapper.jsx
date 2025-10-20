"use client";

import React, { useState, useEffect, useRef } from "react";
import { X, Search, MapPin, Plane } from "lucide-react";
import { FaChevronDown } from "react-icons/fa6";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import api from "@/lib/axios";
import Cookies from "js-cookie";

export function SearchFilterWrapper({
  title,
  selectedValue,
  isSelected,
  onReset,
  filterKey,
  type,
  placeholder,
  className = "",
  onChange,
  ...props
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const searchTimeoutRef = useRef(null);
  const token = Cookies.get("userToken");

  const getDisplayText = () => {
    if (!selectedValue) return title;

    if (type === "city_search") {
      // Convert back to readable format (london -> London)
      return selectedValue.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    if (type === "airport_search") {
      // For airports, just show the code
      return selectedValue;
    }

    return selectedValue;
  };

  // Load default options
  useEffect(() => {
    if (type === "city_search") {
      setOptions([
        { city: 'New York', state: 'New York', country: 'US' },
        { city: 'San Francisco', state: 'California', country: 'US' },
        { city: 'San Jose', state: 'California', country: 'US' },
        { city: 'Los Angeles', state: 'California', country: 'US' },
        { city: 'Chicago', state: 'Illinois', country: 'US' },
        { city: 'Houston', state: 'Texas', country: 'US' },
        { city: 'Dallas–Fort Worth', state: 'Texas', country: 'US' },
        { city: 'Washington, D.C.', state: 'District of Columbia', country: 'US' },
        { city: 'Philadelphia', state: 'Pennsylvania', country: 'US' },
        { city: 'Atlanta', state: 'Georgia', country: 'US' },
        { city: 'Boston', state: 'Massachusetts', country: 'US' }
      ]);
    } else if (type === "airport_search") {
      setOptions([
        { airport_code: 'DEL', airport_name: 'Indira Gandhi International Airport', city: 'Delhi', country: 'IN' },
        { airport_code: 'BOM', airport_name: 'Chhatrapati Shivaji Maharaj International Airport', city: 'Mumbai', country: 'IN' },
        { airport_code: 'BLR', airport_name: 'Kempegowda International Airport', city: 'Bengaluru', country: 'IN' },
        { airport_code: 'HYD', airport_name: 'Rajiv Gandhi International Airport', city: 'Hyderabad', country: 'IN' },
        { airport_code: 'MAA', airport_name: 'Chennai International Airport', city: 'Chennai', country: 'IN' }
      ]);

    }
  }, [type]);

  const searchOptions = async (query) => {
    if (!query.trim()) {
      // Reset to default options
      if (type === "city_search") {
        setOptions([
          { city: 'London', state: 'England', country: 'GB' },
          { city: 'Dublin', state: 'Leinster', country: 'IE' },
          { city: 'Melbourne', state: 'Victoria', country: 'AU' },
          { city: 'Toronto', state: 'Ontario', country: 'CA' },
          { city: 'Manchester', state: 'England', country: 'GB' },
          { city: 'Birmingham', state: 'England', country: 'GB' },
          { city: 'Sydney', state: 'New South Wales', country: 'AU' },
          { city: 'Chicago', state: 'Illinois', country: 'US' },
          { city: 'New York', state: 'New York', country: 'US' },
          { city: 'Los Angeles', state: 'California', country: 'US' }
        ]);
      } else if (type === "airport_search") {
        setOptions([
          { airport_code: 'LHR', airport_name: 'London Heathrow', city: 'London', country: 'GB' },
          { airport_code: 'DUB', airport_name: 'Dublin', city: 'Dublin', country: 'IE' },
          { airport_code: 'MEL', airport_name: 'Melbourne', city: 'Melbourne', country: 'AU' },
          { airport_code: 'YYZ', airport_name: 'Toronto Pearson', city: 'Toronto', country: 'CA' },
          { airport_code: 'MAN', airport_name: 'Manchester', city: 'Manchester', country: 'GB' },
          { airport_code: 'BHX', airport_name: 'Birmingham', city: 'Birmingham', country: 'GB' },
          { airport_code: 'SYD', airport_name: 'Sydney', city: 'Sydney', country: 'AU' },
          { airport_code: 'ORD', airport_name: 'Chicago O\'Hare', city: 'Chicago', country: 'US' },
          { airport_code: 'JFK', airport_name: 'New York JFK', city: 'New York', country: 'US' },
          { airport_code: 'LAX', airport_name: 'Los Angeles', city: 'Los Angeles', country: 'US' }
        ]);
      }
      return;
    }

    try {
      setLoading(true);
      const response = await api.get(`/api/v1/search/airports?query=${encodeURIComponent(query)}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (response.data && response.data.airports) {
        setOptions(response.data.airports);
      }
    } catch (error) {
      console.error("Error searching:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Debounce search
    searchTimeoutRef.current = setTimeout(() => {
      searchOptions(query);
    }, 300);
  };

  const handleOptionSelect = (option) => {
    let value, data;

    if (type === "city_search") {
      value = option.city
      data = option;
    } else if (type === "airport_search") {
      value = option.airport_code;
      data = option;
    }

    onChange(value, data);
    setIsOpen(false);
    setSearchQuery("");
  };

  const handleReset = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onReset(filterKey);
  };

  const displayText = getDisplayText();

  return (
    <div className="relative">
      <Popover open={isOpen} onOpenChange={setIsOpen} {...props}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={`rounded-full font-normal text-[12px] px-2 py-1 h-7 cursor-pointer transition-colors flex items-center gap-2 ${isSelected
              ? "border border-[#EE436B] bg-[#EE436B]/5 text-[#EE436B]"
              : "border border-gray-300 bg-white text-gray-700 hover:border-[#EE436B]"
              } ${className}`}
          >
            <span className="truncate max-w-32">{displayText}</span>
            {!isSelected && <FaChevronDown className="p-0.5" />}
            {isSelected && <span className="w-4 h-4 ml-auto"></span>}
          </Button>
        </PopoverTrigger>
        {isSelected && (
          <X
            className="absolute right-1 top-[0.9rem] transform -translate-y-1/2 h-4 w-4 bg-[#525252]/10 hover:bg-[#EE436B]/10 rounded-full p-0.5 cursor-pointer z-10 text-[#EE436B]"
            onClick={handleReset}
          />
        )}

        <PopoverContent className="w-56 p-0" align="start">
          <div className="border-b border-gray-100 px-3 py-2 flex justify-between items-center">
            <span className="font-medium text-sm">{title}</span>
            <button
              onClick={() => onReset(filterKey)}
              className="text-[#EE436B] text-sm cursor-pointer hover:underline"
            >
              Reset
            </button>
          </div>

          {/* Search Input */}
          <div className="p-2 border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder={placeholder || `Search ${title.toLowerCase()}`}
                className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                autoFocus
              />
            </div>
          </div>

          {/* Options List */}
          <div className="max-h-48 overflow-y-auto">
            {loading ? (
              <div className="p-3 text-center text-gray-500">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900 mx-auto"></div>
                <span className="mt-1 block text-xs">Searching...</span>
              </div>
            ) : options.length > 0 ? (
              <div className="p-1">
                {options.map((option, index) => (
                  <button
                    key={option._id || option.airport_code || option.name || index}
                    onClick={() => handleOptionSelect(option)}
                    className="w-full text-left px-2 py-1 text-[13px] font-normal hover:bg-gray-50 rounded cursor-pointer transition-colors flex items-center gap-2"
                  >
                    {type === "city_search" ? (
                      <>
                        <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate text-gray-900">{option.city}</div>
                          {/* <div className="text-xs text-gray-500 truncate">{option.state}</div> */}
                        </div>
                        <div className="text-xs text-gray-400">{option.country}</div>
                      </>
                    ) : (
                      <>
                        <Plane className="w-3 h-3 text-gray-400 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate text-gray-900">{option.airport_code}</div>
                          <div className="text-xs text-gray-500 truncate">{option.airport_name}</div>
                        </div>
                        <div className="text-xs text-gray-400">{option.country}</div>
                      </>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-3 text-center text-gray-500 text-sm">
                {searchQuery ? 'No results found' : 'No options available'}
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
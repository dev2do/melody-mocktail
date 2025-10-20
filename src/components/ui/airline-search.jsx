"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, Plane, ChevronDown } from "lucide-react";
import api from "@/lib/axios"; // Use the provided axios instance with interceptors
import Cookies from "js-cookie";

export default function AirlineSearch({ value, selectedAirlineData, onChange, placeholder = "Search airlines", className = "", errorMessage = "" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [airlines, setAirlines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedAirline, setSelectedAirline] = useState(null);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);
  const searchTimeoutRef = useRef(null);


  const token = Cookies.get("userToken");

  // Load default airlines on mount - only load popular ones, don't call API
  useEffect(() => {
    // console.log("AirlineSearch - value:", value, "selectedAirlineData:", selectedAirlineData);
    // Set default popular airlines without API call
    let defaultAirlines = [
      { airline_code: 'AI', airline_name: 'Air India', country: 'India' },
      { airline_code: 'JL', airline_name: 'Japan Airlines', country: 'Japan' },
      { airline_code: 'EK', airline_name: 'Emirates', country: 'UAE' },
      { airline_code: 'LH', airline_name: 'Lufthansa', country: 'Germany' },
      { airline_code: 'BA', airline_name: 'British Airways', country: 'United Kingdom' },
      { airline_code: 'AA', airline_name: 'American Airlines', country: 'United States' },
      { airline_code: 'DL', airline_name: 'Delta Airlines', country: 'United States' }
    ];
    
    // If selectedAirlineData is provided and not in defaults, add it
    if (selectedAirlineData && selectedAirlineData.airline_name && !defaultAirlines.find(a => a.airline_name === selectedAirlineData.airline_name)) {
      const savedAirline = {
        airline_code: selectedAirlineData.airline_code || selectedAirlineData.airline_name.substring(0, 2).toUpperCase(),
        airline_name: selectedAirlineData.airline_name,
        country: selectedAirlineData.country || ''
      };
      defaultAirlines.unshift(savedAirline);
    }
    
    setAirlines(defaultAirlines);
  }, [selectedAirlineData]);

  // Set selected airline when value changes
  useEffect(() => {
    if (value && airlines.length > 0) {
      const airline = airlines.find(a => a.airline_name === value || a.airline_code === value);
      if (airline) {
        setSelectedAirline(airline);
      } else if (selectedAirlineData && selectedAirlineData.airline_name === value) {
        // Use the provided airline data
        const fullAirlineData = {
          airline_code: selectedAirlineData.airline_code || value.substring(0, 2).toUpperCase(),
          airline_name: selectedAirlineData.airline_name,
          country: selectedAirlineData.country || ''
        };
        setSelectedAirline(fullAirlineData);
        
        // Add to airlines list so it appears in dropdown
        setAirlines(prev => [fullAirlineData, ...prev.filter(a => a.airline_name !== value)]);
      } else {
        // Fallback to placeholder if no data provided
        const placeholderAirline = {
          airline_code: value.substring(0, 2).toUpperCase(),
          airline_name: value,
          country: ''
        };
        setSelectedAirline(placeholderAirline);
        
        // Add to airlines list so it appears in dropdown
        setAirlines(prev => [placeholderAirline, ...prev.filter(a => a.airline_name !== value)]);
      }
    } else if (!value) {
      setSelectedAirline(null);
    }
  }, [value, airlines, selectedAirlineData]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchAirlines = async (query) => {
    // Don't call API for empty queries
    if (!query.trim()) {
      // Reset to default airlines without API call
      let defaultAirlines = [
        { airline_code: 'AI', airline_name: 'Air India', country: 'India' },
        { airline_code: 'JL', airline_name: 'Japan Airlines', country: 'Japan' },
        { airline_code: 'EK', airline_name: 'Emirates', country: 'UAE' },
        { airline_code: 'LH', airline_name: 'Lufthansa', country: 'Germany' },
        { airline_code: 'BA', airline_name: 'British Airways', country: 'United Kingdom' },
        { airline_code: 'AA', airline_name: 'American Airlines', country: 'United States' },
        { airline_code: 'DL', airline_name: 'Delta Airlines', country: 'United States' }
      ];
      
      // If there's a selected airline that's not in defaults, add it to the list
      if (selectedAirline && !defaultAirlines.find(a => a.airline_name === selectedAirline.airline_name)) {
        defaultAirlines.unshift(selectedAirline);
      } else if (selectedAirlineData && selectedAirlineData.airline_name && !defaultAirlines.find(a => a.airline_name === selectedAirlineData.airline_name)) {
        // Also check selectedAirlineData if selectedAirline is not set yet
        const savedAirline = {
          airline_code: selectedAirlineData.airline_code || selectedAirlineData.airline_name.substring(0, 2).toUpperCase(),
          airline_name: selectedAirlineData.airline_name,
          country: selectedAirlineData.country || ''
        };
        defaultAirlines.unshift(savedAirline);
      }
      
      setAirlines(defaultAirlines);
      return;
    }

    try {
      setLoading(true);
      const response = await api.get(`/api/v1/search/airlines?query=${encodeURIComponent(query)}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.data.status === "success") {
        setAirlines(response.data.airlines || []);
      }
    } catch (error) {
      console.error("Error searching airlines:", error);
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

    // Debounce search - wait 300ms after user stops typing
    searchTimeoutRef.current = setTimeout(() => {
      searchAirlines(query);
    }, 300);
  };

  const handleAirlineSelect = (airline) => {
    setSelectedAirline(airline);
    setSearchQuery("");
    setIsOpen(false);
    onChange(airline.airline_name, airline);
  };

  const handleInputClick = () => {
    setIsOpen(true);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const displayText = selectedAirline 
    ? `${selectedAirline.airline_name}`
    : placeholder;

  return (
    <div className="relative" ref={dropdownRef}>
      <div
        onClick={handleInputClick}
        style={{ height: '36px' }}
        className={`w-full lg:h-12 sm:h-12 bg-white border ${errorMessage ? 'border-red-500' : 'border-gray-300'} rounded-md px-3 text-base focus-within:outline-none ${errorMessage ? 'focus-within:border-red-500' : 'focus-within:border-[#3A86FF]'} cursor-pointer flex items-center justify-between ${className}`}
      >
        <div className="flex items-center flex-1 min-w-0">
          <Plane className="mr-2 h-4 w-4 text-gray-500 flex-shrink-0" />
          <span className={`text-sm ${!selectedAirline ? 'text-gray-500' : 'text-gray-900'}`}>
            {selectedAirline ? selectedAirline.airline_name : placeholder}
          </span>
        </div>
        <ChevronDown className={`h-4 w-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg z-50 max-h-80 overflow-hidden">
          {/* Search Input */}
          <div className="p-3 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search airlines..."
                className="w-full pl-10 pr-3 py-2 text-base border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 placeholder:text-sm placeholder:text-gray-400"
                autoFocus
              />
            </div>
          </div>

          {/* Airlines List */}
          <div className="max-h-60 overflow-y-auto">
            {loading ? (
              <div className="p-4 text-center text-gray-500">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900 mx-auto"></div>
                <span className="mt-2 block">Searching...</span>
              </div>
            ) : airlines.length > 0 ? (
              <div className="py-1">
                {airlines.map((airline) => (
                  <button
                    key={airline._id || airline.airline_code || airline.airline_name}
                    onClick={() => handleAirlineSelect(airline)}
                    className="w-full text-left px-4 py-3 border-b border-gray-100 last:border-b-0 focus:outline-none hover:bg-gray-50 focus:bg-gray-50 cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate text-gray-900">
                          {airline.airline_name}
                        </div>
                        {airline.airline_code && (
                          <div className="text-sm truncate text-gray-500">
                            {airline.airline_code}
                          </div>
                        )}
                      </div>
                      {airline.country && (
                        <div className="text-xs ml-2 text-gray-400">
                          {airline.country}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-gray-500">
                {searchQuery ? 'No airlines found' : 'No airlines available'}
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Error Message */}
      {errorMessage && (
        <div className="mt-1 text-sm text-red-500 flex items-center">
          <span className="text-red-500 mr-1">⚠</span>
          {errorMessage}
        </div>
      )}
    </div>
  );
}

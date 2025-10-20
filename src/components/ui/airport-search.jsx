"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, MapPin, ChevronDown } from "lucide-react";
import api from "@/lib/axios";
import Cookies from "js-cookie";

export default function AirportSearch({ value, selectedAirportData, onChange, placeholder = "Search airports", className = "", disabledAirports = [], errorMessage = "" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [airports, setAirports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedAirport, setSelectedAirport] = useState(null);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);
  const searchTimeoutRef = useRef(null);


  const token = Cookies.get("userToken");

  // Load default airports on mount - only load popular ones, don't call API
  useEffect(() => {
    // console.log("AirportSearch - value:", value, "selectedAirportData:", selectedAirportData);
    // Set default popular airports without API call
    let defaultAirports = [
      { airport_code: 'HYD', airport_name: 'Rajiv Gandhi International Airport', city: 'Hyderabad', country: 'IN' },
      { airport_code: 'DEL', airport_name: 'Indira Gandhi International Airport', city: 'Delhi', country: 'IN' },
      { airport_code: 'BOM', airport_name: 'Chhatrapati Shivaji International Airport', city: 'Mumbai', country: 'IN' },
      { airport_code: 'DXB', airport_name: 'Dubai International Airport', city: 'Dubai', country: 'AE' },
      { airport_code: 'LHR', airport_name: 'Heathrow Airport', city: 'London', country: 'GB' },
      { airport_code: 'JFK', airport_name: 'John F. Kennedy International Airport', city: 'New York', country: 'US' },
      { airport_code: 'LAX', airport_name: 'Los Angeles International Airport', city: 'Los Angeles', country: 'US' }
    ];
    
    // If selectedAirportData is provided and not in defaults, add it
    if (selectedAirportData && selectedAirportData.airport_code && !defaultAirports.find(a => a.airport_code === selectedAirportData.airport_code)) {
      const savedAirport = {
        airport_code: selectedAirportData.airport_code,
        airport_name: selectedAirportData.airport_name || `${selectedAirportData.airport_code} Airport`,
        city: selectedAirportData.city || 'Unknown City',
        country: selectedAirportData.country || 'Unknown'
      };
      defaultAirports.unshift(savedAirport);
    }
    
    setAirports(defaultAirports);
  }, [selectedAirportData]);

  // Set selected airport when value changes
  useEffect(() => {
    if (value && airports.length > 0) {
      const airport = airports.find(a => a.airport_code === value);
      if (airport) {
        setSelectedAirport(airport);
      } else if (selectedAirportData && selectedAirportData.airport_code === value) {
        // Use the provided airport data
        const fullAirportData = {
          airport_code: selectedAirportData.airport_code,
          airport_name: selectedAirportData.airport_name || `${selectedAirportData.airport_code} Airport`,
          city: selectedAirportData.city || 'Unknown City',
          country: selectedAirportData.country || 'Unknown'
        };
        setSelectedAirport(fullAirportData);
        
        // Add to airports list so it appears in dropdown
        setAirports(prev => [fullAirportData, ...prev.filter(a => a.airport_code !== value)]);
      } else {
        // Fallback to placeholder if no data provided
        const placeholderAirport = {
          airport_code: value,
          airport_name: `${value} Airport`,
          city: 'Unknown City',
          country: 'Unknown'
        };
        setSelectedAirport(placeholderAirport);
        
        // Add to airports list so it appears in dropdown
        setAirports(prev => [placeholderAirport, ...prev.filter(a => a.airport_code !== value)]);
      }
    } else if (!value) {
      setSelectedAirport(null);
    }
  }, [value, airports, selectedAirportData]);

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


  const searchAirports = async (query) => {
    // Don't call API for empty queries
    if (!query.trim()) {
      // Reset to default airports without API call
      let defaultAirports = [
        { airport_code: 'HYD', airport_name: 'Rajiv Gandhi International Airport', city: 'Hyderabad', country: 'IN' },
        { airport_code: 'DEL', airport_name: 'Indira Gandhi International Airport', city: 'Delhi', country: 'IN' },
        { airport_code: 'BOM', airport_name: 'Chhatrapati Shivaji International Airport', city: 'Mumbai', country: 'IN' },
        { airport_code: 'DXB', airport_name: 'Dubai International Airport', city: 'Dubai', country: 'AE' },
        { airport_code: 'LHR', airport_name: 'Heathrow Airport', city: 'London', country: 'GB' },
        { airport_code: 'JFK', airport_name: 'John F. Kennedy International Airport', city: 'New York', country: 'US' },
        { airport_code: 'LAX', airport_name: 'Los Angeles International Airport', city: 'Los Angeles', country: 'US' }
      ];
      
      // If there's a selected airport that's not in defaults, add it to the list
      if (selectedAirport && !defaultAirports.find(a => a.airport_code === selectedAirport.airport_code)) {
        defaultAirports.unshift(selectedAirport);
      } else if (selectedAirportData && selectedAirportData.airport_code && !defaultAirports.find(a => a.airport_code === selectedAirportData.airport_code)) {
        // Also check selectedAirportData if selectedAirport is not set yet
        const savedAirport = {
          airport_code: selectedAirportData.airport_code,
          airport_name: selectedAirportData.airport_name || `${selectedAirportData.airport_code} Airport`,
          city: selectedAirportData.city || 'Unknown City',
          country: selectedAirportData.country || 'Unknown'
        };
        defaultAirports.unshift(savedAirport);
      }
      
      setAirports(defaultAirports);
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
      
      if (response.data.status === "success") {
        setAirports(response.data.airports || []);
      }
    } catch (error) {
      console.error("Error searching airports:", error);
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
      searchAirports(query);
    }, 300);
  };

  const handleAirportSelect = (airport) => {
    // Check if airport is disabled
    const isDisabled = disabledAirports.includes(airport.airport_code);
    if (isDisabled) {
      return; // Don't select disabled airports
    }
    
    setSelectedAirport(airport);
    setSearchQuery("");
    setIsOpen(false);
    onChange(airport.airport_code, airport);
  };

  const handleInputClick = () => {
    setIsOpen(true);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const displayText = selectedAirport 
    ? `${selectedAirport.airport_code} - ${selectedAirport.city}`
    : placeholder;

  return (
    <div className="relative" ref={dropdownRef}>
      <div
        onClick={handleInputClick}
        style={{ height: '36px' }}
        className={`w-full bg-white border ${errorMessage ? 'border-red-500' : 'border-gray-300'} rounded-md px-3 h-11 sm:h-12 text-base focus-within:outline-none ${errorMessage ? 'focus-within:border-red-500' : 'focus-within:border-[#FF6B85]'} cursor-pointer flex items-center justify-between ${className}`}
      >
        <div className="flex items-center flex-1 min-w-0">
          <MapPin className="mr-2 h-4 w-4 text-gray-500 flex-shrink-0" />
          <span className={`text-sm ${!selectedAirport ? 'text-gray-500' : 'text-gray-900'}`}>
            {selectedAirport ? `${selectedAirport.airport_code} - ${selectedAirport.city}` : placeholder}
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
                placeholder="Country, city or airport"
                className="w-full pl-10 pr-3 py-2 text-base border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 placeholder:text-sm placeholder:text-gray-400"
                autoFocus
              />
            </div>
          </div>

          {/* Airport List */}
          <div className="max-h-60 overflow-y-auto">
            {loading ? (
              <div className="p-4 text-center text-gray-500">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900 mx-auto"></div>
                <span className="mt-2 block">Searching...</span>
              </div>
            ) : airports.length > 0 ? (
              <div className="py-1">
                {airports.map((airport) => {
                  const isDisabled = disabledAirports.includes(airport.airport_code);
                  return (
                    <button
                      key={airport._id || airport.airport_code}
                      onClick={() => handleAirportSelect(airport)}
                      disabled={isDisabled}
                      className={`w-full text-left px-4 py-3 border-b border-gray-100 last:border-b-0 focus:outline-none ${
                        isDisabled 
                          ? 'bg-gray-100 cursor-not-allowed opacity-60' 
                          : 'hover:bg-gray-50 focus:bg-gray-50 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className={`font-medium truncate ${
                            isDisabled ? 'text-gray-400' : 'text-gray-900'
                          }`}>
                            {airport.airport_code} - {airport.city}
                            {isDisabled && <span className="ml-2 text-xs text-red-500">(Already selected)</span>}
                          </div>
                          <div className={`text-sm truncate ${
                            isDisabled ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                            {airport.airport_name}
                          </div>
                        </div>
                        <div className={`text-xs ml-2 ${
                          isDisabled ? 'text-gray-400' : 'text-gray-400'
                        }`}>
                          {airport.country}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 text-center text-gray-500">
                {searchQuery ? 'No airports found' : 'No airports available'}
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
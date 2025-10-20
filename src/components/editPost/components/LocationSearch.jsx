'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  APIProvider,
} from '@vis.gl/react-google-maps';
import { Search, MapPin } from 'lucide-react';
import { Input } from '@/components/ui/input';

// Add later in env file
const GOOGLE_MAPS_API_KEY = "AIzaSyCs-LqbJ0Fiag-5WZ8yNNHYMI6FK-F8tnA";

// Internal component that uses the API context (no map rendering)
const LocationSearchInner = ({ 
  searchQuery, 
  setSearchQuery, 
  onLocationSelect,
  isLoading, 
  setIsLoading 
}) => {
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchError, setSearchError] = useState(''); // Error for search
  const placesServiceRef = useRef(null);
  const autocompleteServiceRef = useRef(null);
  const geocoderRef = useRef(null); // For ZIP fallback
  const searchTimeoutRef = useRef(null);

  // Initialize places service and geocoder (no map needed)
  useEffect(() => {
    // Check if Places library is loaded
    if (window.google && window.google.maps && window.google.maps.places) {
      // Create unattached PlacesService (no map required for getDetails)
      placesServiceRef.current = new google.maps.places.PlacesService(
        document.createElement('div') // Dummy element
      );
      autocompleteServiceRef.current = new google.maps.places.AutocompleteService();
      geocoderRef.current = new window.google.maps.Geocoder(); // For fallback ZIP
      console.log('Places, Autocomplete, and Geocoder services initialized');
    } else {
      console.warn('Google Places library not loaded. Autocomplete disabled.');
    }
  }, []);

  // Clear error on new search
  const clearError = () => {
    setSearchError('');
  };

  // Search for location suggestions as user types (matching original LocationMap behavior)
  const searchLocationSuggestions = useCallback((query) => {
    if (!query.trim()) {
      setLocationSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    if (!autocompleteServiceRef.current || !window.google?.maps?.places) {
      console.warn('Autocomplete service not available. Using fallback.');
      setLocationSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const request = {
      input: query,
      types: ['establishment', 'geocode'], // Match original: Shows related cities, places, establishments
    };

    console.log('Searching for:', query); // Keep original logging for debugging
    autocompleteServiceRef.current.getPlacePredictions(request, (predictions, status) => {
      console.log('Autocomplete API Response:', { predictions, status }); // Keep original logging
      
      if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
        const suggestions = predictions.slice(0, 5).map(prediction => ({
          place_id: prediction.place_id,
          name: prediction.structured_formatting?.main_text || prediction.description,
          formatted_address: prediction.description,
          prediction: prediction // Store full prediction for later use (as in original)
        }));
        setLocationSuggestions(suggestions);
        setShowSuggestions(true);
      } else {
        setLocationSuggestions([]);
        setShowSuggestions(false);
      }
    });
  }, []);

  // Handle search input change with debouncing (matching original)
  const handleSearchInputChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    clearError(); // Clear error when user starts typing a new search
    
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Set new timeout for search
    searchTimeoutRef.current = setTimeout(() => {
      searchLocationSuggestions(value);
    }, 300); // 300ms debounce (as in original)
  };

  // Extract address from place details (direct from components, more efficient than reverseGeocode)
  const extractAddressFromPlace = (place) => {
    if (!place || !place.address_components) return null;

    const addressComponents = place.address_components;
    const addressData = {
      formatted_address: place.formatted_address || '',
      house_no: '',
      address_details: '',
      city: '',
      state: '',
      country: '',
      postal_code: ''
    };

    addressComponents.forEach((component) => {
      const types = component.types;
      
      if (types.includes('street_number')) {
        addressData.house_no = component.long_name;
      }
      if (types.includes('route')) {
        addressData.address_details = component.long_name;
      }
      if (types.includes('locality') || types.includes('administrative_area_level_2')) {
        addressData.city = component.long_name;
      }
      if (types.includes('administrative_area_level_1')) {
        addressData.state = component.short_name; // Short name for state (e.g., "TX") - better for billing
      }
      if (types.includes('country')) {
        addressData.country = component.long_name;
      }
      if (types.includes('postal_code')) {
        addressData.postal_code = component.long_name;
      }
    });

    // Fallback for addressLine1 if no house_no/route
    if (!addressData.house_no && !addressData.address_details && addressData.formatted_address) {
      const parts = addressData.formatted_address.split(',');
      addressData.address_details = parts[0].trim();
    }

    return addressData;
  };

  // Fallback: Get ZIP from lat/lng if not in place details (for city searches)
  const getFallbackZipFromCoords = async (lat, lng) => {
    if (!geocoderRef.current) return null;

    return new Promise((resolve) => {
      geocoderRef.current.geocode(
        { location: { lat, lng } },
        (results, status) => {
          if (status === 'OK' && results[0] && results[0].address_components) {
            const components = results[0].address_components;
            const postalCode = components.find(comp => comp.types.includes('postal_code'))?.long_name || null;
            resolve(postalCode);
          } else {
            resolve(null);
          }
        }
      );
    });
  };

  // Handle suggestion selection (adapted from original, but uses direct extraction)
  const handleSuggestionSelect = async (suggestion) => {
    if (!suggestion.place_id || !placesServiceRef.current) return;
    
    setSearchQuery(suggestion.formatted_address);
    setShowSuggestions(false);
    setIsLoading(true);
    clearError(); // Clear any previous errors

    // Get place details using place_id (matching original fields, but add address_components for direct extraction)
    const request = {
      placeId: suggestion.place_id,
      fields: ['geometry', 'formatted_address', 'name', 'address_components'] // Added address_components for efficiency
    };

    placesServiceRef.current.getDetails(request, async (place, status) => {
      setIsLoading(false);
      if (status === google.maps.places.PlacesServiceStatus.OK && place) {
        let addressData = extractAddressFromPlace(place);
        
        // If no geometry or need fallback ZIP (e.g., for pure city searches)
        if (place.geometry && !addressData.postal_code) {
          const lat = typeof place.geometry.location.lat === 'function' 
            ? place.geometry.location.lat() 
            : place.geometry.location.lat;
          const lng = typeof place.geometry.location.lng === 'function' 
            ? place.geometry.location.lng() 
            : place.geometry.location.lng;
          const fallbackZip = await getFallbackZipFromCoords(lat, lng);
          if (fallbackZip) {
            addressData.postal_code = fallbackZip;
          }
        }
        
        if (addressData && onLocationSelect) {
          onLocationSelect({
            address: addressData // No lat/lng needed for billing
          });
        }
      } else {
        console.error('Error getting place details:', status);
        setSearchError('Error loading location details. Please try again.');
      }
    });
  };

  // Handle direct search (Enter key) - fallback using Geocoder (as in original handleSearch)
  const handleSearch = async (query) => {
    clearError(); // Clear any previous errors
    if (!query.trim() || !geocoderRef.current) return;

    setIsLoading(true);
    setShowSuggestions(false);
    geocoderRef.current.geocode(
      { address: query },
      async (results, status) => {
        setIsLoading(false);
        
        if (status === 'OK' && results[0]) {
          const place = results[0];
          let addressData = extractAddressFromPlace(place);
          
          // Fallback ZIP if needed
          if (place.geometry && place.geometry.location && !addressData.postal_code) {
            const lat = place.geometry.location.lat();
            const lng = place.geometry.location.lng();
            const fallbackZip = await getFallbackZipFromCoords(lat, lng);
            if (fallbackZip) {
              addressData.postal_code = fallbackZip;
            }
          }
          
          if (addressData && onLocationSelect) {
            onLocationSelect({
              address: addressData
            });
            setSearchQuery(place.formatted_address);
          }
        } else {
          setSearchError('Location not found. Please try a different search term.');
        }
      }
    );
  };

  // Hide suggestions on outside click (as in original)
  useEffect(() => {
    const handleClickOutside = () => {
      setShowSuggestions(false);
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Cleanup timeout on unmount (as in original)
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="space-y-3">
      {/* You can search your address here.. Input (matching original UI, but no buttons since no map) */}
      <div className="flex-1 relative" onClick={(e) => e.stopPropagation()}>

        <Input
          type="text"
          placeholder="Search for an address, city, or place..."
          value={searchQuery}
          onChange={handleSearchInputChange}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
          onFocus={() => searchQuery && setShowSuggestions(true)}
          className="pl-10 border border-gray-300 px-3 py-3 h-11 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full"
          disabled={isLoading}
        />
        
        {/* Location Suggestions Dropdown (exact match to original) */}
        {showSuggestions && locationSuggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-md shadow-lg z-20 max-h-60 overflow-y-auto">
            {locationSuggestions.map((suggestion, index) => (
              <div
                key={suggestion.place_id || index}
                className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                onClick={() => handleSuggestionSelect(suggestion)}
              >
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-gray-900 truncate">
                      {suggestion.name}
                    </div>
                    <div className="text-xs text-gray-500 truncate">
                      {suggestion.formatted_address}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Search Error (matching original style) */}
      {searchError && (
        <p className="text-red-500 text-xs mt-1 ml-1">{searchError}</p>
      )}

      {/* Loading (text only, no map overlay) */}
      {isLoading && (
        <div className="flex items-center justify-center py-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#EE436B]"></div>
          <span className="ml-2 text-sm text-gray-600">Loading location...</span>
        </div>
      )}
    </div>
  );
};

const LocationSearch = ({ 
  onLocationSelect,
  className = "" 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  return (
    <div className={className}>
      <APIProvider 
        apiKey={GOOGLE_MAPS_API_KEY}
        libraries={['places']}
      >
        <LocationSearchInner
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onLocationSelect={onLocationSelect}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
        />
      </APIProvider>
    </div>
  );
};

export default LocationSearch;

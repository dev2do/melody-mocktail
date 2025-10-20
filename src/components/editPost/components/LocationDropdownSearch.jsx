"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPin, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { APIProvider } from "@vis.gl/react-google-maps";

const GOOGLE_MAPS_API_KEY = "AIzaSyCs-LqbJ0Fiag-5WZ8yNNHYMI6FK-F8tnA";

// Inner component that handles the search logic
const LocationDropdownSearchInner = ({
  onLocationSelect,
  selectedLocations = [],
  onRemoveLocation,
  onClearAllLocations,
  initialCity = null,
  maxLocations = 3,
  className = "",
}) => {
  const [selectedCity, setSelectedCity] = useState(null);
  const [cityQuery, setCityQuery] = useState("");
  const [placeQuery, setPlaceQuery] = useState("");
  const [citySuggestions, setCitySuggestions] = useState([]);
  const [placeSuggestions, setPlaceSuggestions] = useState([]);
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);
  const [showPlaceSuggestions, setShowPlaceSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  const autocompleteServiceRef = useRef(null);
  const placesServiceRef = useRef(null);
  const geocoderRef = useRef(null);
  const citySearchTimeoutRef = useRef(null);
  const placeSearchTimeoutRef = useRef(null);

  // Initialize city from props
  useEffect(() => {
    if (initialCity && !selectedCity) {
      setSelectedCity({
        name: initialCity,
        place_id: null, // We don't have place_id from saved data
      });
      setCityQuery(initialCity);
    }
  }, [initialCity, selectedCity]);

  // Initialize Google Maps services when Places library is ready
  useEffect(() => {
    const initializeServices = () => {
      // Check if Google Maps Places library is loaded
      if (window.google?.maps?.places) {
        console.log("Initializing Google Places services...");

        // Initialize Autocomplete Service (doesn't need a map)
        if (!autocompleteServiceRef.current) {
          autocompleteServiceRef.current = new google.maps.places.AutocompleteService();
          console.log("AutocompleteService initialized");
        }

        // Initialize Geocoder
        if (!geocoderRef.current) {
          geocoderRef.current = new google.maps.Geocoder();
          console.log("Geocoder initialized");
        }

        // Initialize PlacesService (needs a dummy div)
        if (!placesServiceRef.current) {
          const dummyDiv = document.createElement('div');
          placesServiceRef.current = new google.maps.places.PlacesService(dummyDiv);
          console.log("PlacesService initialized");
        }
      } else {
        console.warn("Google Maps Places library not yet loaded, retrying...");
        // Retry after a short delay
        setTimeout(initializeServices, 100);
      }
    };

    initializeServices();
  }, []);

  // Search for cities
  const searchCities = useCallback((query) => {
    if (!query.trim() || !autocompleteServiceRef.current) {
      setCitySuggestions([]);
      setShowCitySuggestions(false);
      setSearchError("");
      return;
    }

    // Check if Google Maps is properly loaded
    if (!window.google?.maps?.places) {
      setSearchError("Search service is loading, please wait...");
      setCitySuggestions([]);
      setShowCitySuggestions(false);
      setTimeout(() => setSearchError(""), 3000);
      return;
    }

    // Clear previous error
    setSearchError("");

    const request = {
      input: query,
      types: ["(cities)"],
      // componentRestrictions: { country: 'IN' } // Restrict to India, change as needed
    };

    autocompleteServiceRef.current.getPlacePredictions(
      request,
      (predictions, status) => {
        console.log("City search status:", status, "Query:", query);

        if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
          const suggestions = predictions.slice(0, 5).map((prediction) => ({
            place_id: prediction.place_id,
            name:
              prediction.structured_formatting?.main_text ||
              prediction.description,
            formatted_address: prediction.description,
            prediction: prediction,
          }));
          setCitySuggestions(suggestions);
          setShowCitySuggestions(true);
          setSearchError("");
        } else if (status === google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
          setCitySuggestions([]);
          setShowCitySuggestions(false);
          setSearchError("No cities found. Try a different search term.");
          setTimeout(() => setSearchError(""), 3000);
        } else if (status === google.maps.places.PlacesServiceStatus.OVER_QUERY_LIMIT) {
          setCitySuggestions([]);
          setShowCitySuggestions(false);
          setSearchError("Too many requests. Please wait a moment and try again.");
          setTimeout(() => setSearchError(""), 3000);
        } else if (status === google.maps.places.PlacesServiceStatus.REQUEST_DENIED) {
          console.error("Google Maps API request denied. Check API key.");
          setCitySuggestions([]);
          setShowCitySuggestions(false);
          setSearchError("Search temporarily unavailable. Please try again later.");
          setTimeout(() => setSearchError(""), 3000);
        } else if (status === google.maps.places.PlacesServiceStatus.INVALID_REQUEST) {
          console.error("Invalid search request:", request);
          setCitySuggestions([]);
          setShowCitySuggestions(false);
          setSearchError("Invalid search. Please try again.");
          setTimeout(() => setSearchError(""), 3000);
        } else {
          console.error("Unknown search error:", status);
          setCitySuggestions([]);
          setShowCitySuggestions(false);
          setSearchError("Search error occurred. Please try again.");
          setTimeout(() => setSearchError(""), 3000);
        }
      }
    );
  }, []);

  // Search for places within selected city
  const searchPlaces = useCallback(
    (query) => {
      if (!query.trim() || !autocompleteServiceRef.current || !selectedCity) {
        setPlaceSuggestions([]);
        setShowPlaceSuggestions(false);
        setSearchError("");
        return;
      }

      // Check if Google Maps is properly loaded
      if (!window.google?.maps?.places) {
        setSearchError("Search service is loading, please wait...");
        setPlaceSuggestions([]);
        setShowPlaceSuggestions(false);
        setTimeout(() => setSearchError(""), 3000);
        return;
      }

      // Clear previous error
      setSearchError("");

      const request = {
        input: `${query} ${selectedCity.name}`,
        types: ["establishment", "geocode"],
      };

      autocompleteServiceRef.current.getPlacePredictions(
        request,
        (predictions, status) => {
          console.log("Place search status:", status, "Query:", query);

          if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
            // Filter predictions to only include those in the selected city
            const filteredPredictions = predictions.filter((prediction) =>
              prediction.description
                .toLowerCase()
                .includes(selectedCity.name.toLowerCase())
            );

            const suggestions = filteredPredictions
              .slice(0, 5)
              .map((prediction) => ({
                place_id: prediction.place_id,
                name:
                  prediction.structured_formatting?.main_text ||
                  prediction.description,
                formatted_address: prediction.description,
                prediction: prediction,
              }));
            setPlaceSuggestions(suggestions);
            setShowPlaceSuggestions(suggestions.length > 0);
            setSearchError("");

            if (suggestions.length === 0) {
              setSearchError(`No places found in ${selectedCity.name}. Try a different search term.`);
              setTimeout(() => setSearchError(""), 3000);
            }
          } else if (status === google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
            setPlaceSuggestions([]);
            setShowPlaceSuggestions(false);
            setSearchError(`No places found in ${selectedCity.name}. Try a different search term.`);
            setTimeout(() => setSearchError(""), 3000);
          } else if (status === google.maps.places.PlacesServiceStatus.OVER_QUERY_LIMIT) {
            setPlaceSuggestions([]);
            setShowPlaceSuggestions(false);
            setSearchError("Too many requests. Please wait a moment and try again.");
            setTimeout(() => setSearchError(""), 3000);
          } else if (status === google.maps.places.PlacesServiceStatus.REQUEST_DENIED) {
            console.error("Google Maps API request denied. Check API key.");
            setPlaceSuggestions([]);
            setShowPlaceSuggestions(false);
            setSearchError("Search temporarily unavailable. Please try again later.");
            setTimeout(() => setSearchError(""), 3000);
          } else if (status === google.maps.places.PlacesServiceStatus.INVALID_REQUEST) {
            console.error("Invalid search request:", request);
            setPlaceSuggestions([]);
            setShowPlaceSuggestions(false);
            setSearchError("Invalid search. Please try again.");
            setTimeout(() => setSearchError(""), 3000);
          } else {
            console.error("Unknown search error:", status);
            setPlaceSuggestions([]);
            setShowPlaceSuggestions(false);
            setSearchError("Search error occurred. Please try again.");
            setTimeout(() => setSearchError(""), 3000);
          }
        }
      );
    },
    [selectedCity]
  );

  // Handle city search input change
  const handleCitySearchChange = (e) => {
    const value = e.target.value;
    setCityQuery(value);

    if (citySearchTimeoutRef.current) {
      clearTimeout(citySearchTimeoutRef.current);
    }

    citySearchTimeoutRef.current = setTimeout(() => {
      searchCities(value);
    }, 300);
  };

  // Handle place search input change
  const handlePlaceSearchChange = (e) => {
    const value = e.target.value;
    setPlaceQuery(value);

    if (placeSearchTimeoutRef.current) {
      clearTimeout(placeSearchTimeoutRef.current);
    }

    placeSearchTimeoutRef.current = setTimeout(() => {
      searchPlaces(value);
    }, 300);
  };

  // Get place details and coordinates
  const getPlaceDetails = async (placeId) => {
    if (!placesServiceRef.current) return null;

    return new Promise((resolve) => {
      const request = {
        placeId: placeId,
        fields: ["geometry", "formatted_address", "name", "address_components"],
      };

      placesServiceRef.current.getDetails(request, (place, status) => {
        if (
          status === google.maps.places.PlacesServiceStatus.OK &&
          place &&
          place.geometry
        ) {
          const lat =
            typeof place.geometry.location.lat === "function"
              ? place.geometry.location.lat()
              : place.geometry.location.lat;
          const lng =
            typeof place.geometry.location.lng === "function"
              ? place.geometry.location.lng()
              : place.geometry.location.lng;

          // Extract address components
          const addressData = {
            formatted_address: place.formatted_address,
            name: place.name,
            city: "",
            state: "",
            country: "",
          };

          if (place.address_components) {
            place.address_components.forEach((component) => {
              const types = component.types;
              if (
                types.includes("locality") ||
                types.includes("administrative_area_level_2")
              ) {
                addressData.city = component.long_name;
              }
              if (types.includes("administrative_area_level_1")) {
                addressData.state = component.long_name;
              }
              if (types.includes("country")) {
                addressData.country = component.long_name;
              }
            });
          }

          resolve({
            latitude: lat,
            longitude: lng,
            address: addressData,
          });
        } else {
          resolve(null);
        }
      });
    });
  };

  // Handle city selection
  const handleCitySelect = async (citySuggestion) => {
    setIsLoading(true);
    try {
      const details = await getPlaceDetails(citySuggestion.place_id);
      if (details) {
        // Check if this is a different city than currently selected
        const isDifferentCity =
          !selectedCity ||
          (selectedCity.place_id &&
            selectedCity.place_id !== citySuggestion.place_id) ||
          (!selectedCity.place_id && selectedCity.name !== citySuggestion.name);

        // If it's a different city and there are selected locations, clear them
        if (
          isDifferentCity &&
          selectedLocations.length > 0 &&
          onClearAllLocations
        ) {
          onClearAllLocations();
        }

        setSelectedCity({
          ...citySuggestion,
          ...details,
        });
        setCityQuery(citySuggestion.name);
        setShowCitySuggestions(false);
        setPlaceQuery("");
        setPlaceSuggestions([]);
      }
    } catch (error) {
      console.error("Error selecting city:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle place selection
  const handlePlaceSelect = async (placeSuggestion) => {
    if (selectedLocations.length >= maxLocations) {
      return; // Silently prevent adding more locations
    }

    setIsLoading(true);
    try {
      const details = await getPlaceDetails(placeSuggestion.place_id);
      if (details && onLocationSelect) {
        // Check if location already exists
        const locationExists = selectedLocations.some(
          (loc) =>
            Math.abs(loc.latitude - details.latitude) < 0.001 &&
            Math.abs(loc.longitude - details.longitude) < 0.001
        );

        if (locationExists) {
          return; // Silently prevent adding duplicate locations
        }

        onLocationSelect({
          latitude: details.latitude,
          longitude: details.longitude,
          address: {
            ...details.address,
            city: selectedCity?.name || details.address.city,
          },
        });

        setPlaceQuery("");
        setShowPlaceSuggestions(false);
      }
    } catch (error) {
      console.error("Error selecting place:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Clear city selection
  const clearCitySelection = () => {
    // Clear locations when city is cleared
    if (selectedLocations.length > 0 && onClearAllLocations) {
      onClearAllLocations();
    }

    setSelectedCity(null);
    setCityQuery("");
    setPlaceQuery("");
    setCitySuggestions([]);
    setPlaceSuggestions([]);
    setShowCitySuggestions(false);
    setShowPlaceSuggestions(false);
  };

  // Hide suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".location-search-container")) {
        setShowCitySuggestions(false);
        setShowPlaceSuggestions(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <div className={cn("space-y-4", className)}>
      <div className="location-search-container space-y-3">
        {/* City Search */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Search City *
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 z-10" />
            <Input
              type="text"
              placeholder="Search for a city..."
              value={cityQuery}
              onChange={handleCitySearchChange}
              onFocus={() => cityQuery && setShowCitySuggestions(true)}
              className="pl-10 pr-10"
              disabled={isLoading}
            />
            {selectedCity && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearCitySelection}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 h-auto p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>

          {/* City Suggestions Dropdown */}
          {showCitySuggestions && citySuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-md shadow-lg z-20 max-h-60 overflow-y-auto mt-1">
              {citySuggestions.map((suggestion, index) => (
                <div
                  key={suggestion.place_id || index}
                  className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                  onClick={() => handleCitySelect(suggestion)}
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

          {/* Error Message Display */}
          {searchError && (
            <div className="mt-2 px-3 py-2 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600 flex items-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                {searchError}
              </p>
            </div>
          )}
        </div>

        {/* Place Search - Only show if city is selected */}
        {selectedCity && (
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Places in {selectedCity.name}{" "}
              {selectedLocations.length >= maxLocations
                ? "(Maximum reached)"
                : "*"}
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 z-10" />
              <Input
                type="text"
                placeholder={
                  selectedLocations.length >= maxLocations
                    ? `Maximum ${maxLocations} locations selected`
                    : `Search for places in ${selectedCity.name}...`
                }
                value={placeQuery}
                onChange={handlePlaceSearchChange}
                onFocus={() =>
                  placeQuery &&
                  selectedLocations.length < maxLocations &&
                  setShowPlaceSuggestions(true)
                }
                className="pl-10"
                disabled={isLoading || selectedLocations.length >= maxLocations}
              />
            </div>

            {/* Place Suggestions Dropdown */}
            {showPlaceSuggestions && placeSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-md shadow-lg z-20 max-h-60 overflow-y-auto mt-1">
                {placeSuggestions.map((suggestion, index) => (
                  <div
                    key={suggestion.place_id || index}
                    className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                    onClick={() => handlePlaceSelect(suggestion)}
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
        )}
      </div>
      {/* Selected Locations Display as Chips */}
      {selectedLocations.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">
            Selected Places ({selectedLocations.length}/{maxLocations})
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedLocations.map((location, index) => (
              <div
                key={index}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-50 border border-green-200 rounded-full text-sm"
              >
                <MapPin className="h-3 w-3 text-green-600" />
                <span className="text-green-800 font-medium truncate max-w-[150px]">
                  {location.name}
                </span>
                {onRemoveLocation && (
                  <button
                    onClick={() => onRemoveLocation(index)}
                    className="ml-1 text-green-600 hover:text-red-600 transition-colors"
                    title="Remove location"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Loading Indicator */}
      {isLoading && (
        <div className="flex items-center justify-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#ff4f6e]"></div>
          <span className="ml-2 text-sm text-gray-600">Loading...</span>
        </div>
      )}
    </div>
  );
};

// Wrapper component with APIProvider
const LocationDropdownSearch = (props) => {
  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY} libraries={['places']}>
      <LocationDropdownSearchInner {...props} />
    </APIProvider>
  );
};

export default LocationDropdownSearch;

'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
  useMap,
  ControlPosition
} from '@vis.gl/react-google-maps';
import { Button } from '@/components/ui/button';
import { MapPin, Locate, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

//add later in env file
const GOOGLE_MAPS_API_KEY = "AIzaSyCs-LqbJ0Fiag-5WZ8yNNHYMI6FK-F8tnA";
const MAP_ID = "8c732c82e4ec29d9";

// Default location (Austin, TX)
const DEFAULT_CENTER = {
  lat: 30.2672,
  lng: -97.7431
};

// Internal component that uses the map context
const MapWithGeocoding = ({
  mapCenter,
  setMapCenter,
  selectedLocation,
  setSelectedLocation,
  selectedLocations,
  isLoading,
  setIsLoading,
  searchQuery,
  setSearchQuery,
  zoom,
  setZoom,
  onLocationSelect
}) => {
  const map = useMap();
  const geocoderRef = useRef(null);
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const placesServiceRef = useRef(null);
  const autocompleteServiceRef = useRef(null);
  const searchTimeoutRef = useRef(null);
  const [mapError, setMapError] = useState(''); // State for error messages (validation-like)

  // Initialize geocoder and places service when map is ready
  useEffect(() => {
    if (map && !geocoderRef.current) {
      geocoderRef.current = new google.maps.Geocoder();
      
      // Check if Places library is loaded
      if (window.google && window.google.maps && window.google.maps.places) {
        placesServiceRef.current = new google.maps.places.PlacesService(map);
        autocompleteServiceRef.current = new google.maps.places.AutocompleteService();
        console.log('Places service and Autocomplete service initialized successfully');
      } else {
        console.warn('Google Places library not loaded. Autocomplete functionality will be disabled.');
      }
    }
  }, [map]);
  
  // Clear error on successful operations or new search
  const clearError = () => {
    setMapError('');
  };

  // Reverse geocode to get address from coordinates
  const reverseGeocode = async (lat, lng) => {
    if (!geocoderRef.current) return null;

    return new Promise((resolve) => {
      geocoderRef.current.geocode(
        { location: { lat, lng } },
        (results, status) => {
          if (status === 'OK' && results[0]) {
            const result = results[0];
            const addressComponents = result.address_components;
            
            // Extract address components
            const addressData = {
              formatted_address: result.formatted_address,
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
                addressData.state = component.long_name;
              }
              if (types.includes('country')) {
                addressData.country = component.long_name;
              }
              if (types.includes('postal_code')) {
                addressData.postal_code = component.long_name;
              }
            });

            resolve(addressData);
          } else {
            resolve(null);
          }
        }
      );
    });
  };

  // Handle camera changes (zoom and pan)
  const handleCameraChange = useCallback((event) => {
    if (event.detail.center) {
      setMapCenter(event.detail.center);
    }
    if (event.detail.zoom !== undefined) {
      setZoom(event.detail.zoom);
    }
  }, [setMapCenter, setZoom]);

  // Handle map click to place marker
  const handleMapClick = useCallback(async (event) => {
    if (!event.detail.latLng) return;

    const { lat, lng } = event.detail.latLng;
    setSelectedLocation({ lat, lng });
    setIsLoading(true);
    clearError(); // Clear any previous errors

    try {
      const addressData = await reverseGeocode(lat, lng);
      if (addressData && onLocationSelect) {
        onLocationSelect({
          latitude: lat,
          longitude: lng,
          address: addressData
        });
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      setMapError('Error retrieving address details. Please try another location.');
    } finally {
      setIsLoading(false);
    }
  }, [onLocationSelect, setSelectedLocation, setIsLoading]);

  // Get current location
  const getCurrentLocation = () => {
    clearError(); // Clear any previous errors
    if (!navigator.geolocation) {
      setMapError('Geolocation is not supported by this browser.');
      return;
    }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const newLocation = { lat: latitude, lng: longitude };
        
        setMapCenter(newLocation);
        setSelectedLocation(newLocation);

        try {
          const addressData = await reverseGeocode(latitude, longitude);
          if (addressData && onLocationSelect) {
            onLocationSelect({
              latitude,
              longitude,
              address: addressData
            });
          }
        } catch (error) {
          console.error('Error reverse geocoding:', error);
          setMapError('Error retrieving address details. Please try another location.');
        } finally {
          setIsLoading(false);
        }
      },
      (error) => {
        console.error('Error getting location:', error);
        setIsLoading(false);
        setMapError('Unable to retrieve your location. Please try again.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Search for location suggestions as user types
  const searchLocationSuggestions = useCallback((query) => {
    if (!query.trim()) {
      setLocationSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    // Check if Autocomplete service is available
    if (!autocompleteServiceRef.current || !window.google?.maps?.places) {
      console.warn('Autocomplete service not available. Using fallback.');
      setLocationSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const request = {
      input: query,
      types: ['establishment', 'geocode'],
    };

    console.log('Searching for:', query);
    autocompleteServiceRef.current.getPlacePredictions(request, (predictions, status) => {
      console.log('Autocomplete API Response:', { predictions, status });
      
      if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
        const suggestions = predictions.slice(0, 5).map(prediction => ({
          place_id: prediction.place_id,
          name: prediction.structured_formatting?.main_text || prediction.description,
          formatted_address: prediction.description,
          prediction: prediction // Store full prediction for later use
        }));
        setLocationSuggestions(suggestions);
        setShowSuggestions(true);
      } else {
        setLocationSuggestions([]);
        setShowSuggestions(false);
      }
    });
  }, []);

  // Handle search input change with debouncing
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
    }, 300); // 300ms debounce
  };

  // Handle suggestion selection
  const handleSuggestionSelect = async (suggestion) => {
    if (!suggestion.place_id || !placesServiceRef.current) return;
    
    setSearchQuery(suggestion.formatted_address);
    setShowSuggestions(false);
    setIsLoading(true);
    clearError(); // Clear any previous errors

    // Get place details using place_id
    const request = {
      placeId: suggestion.place_id,
      fields: ['geometry', 'formatted_address', 'name']
    };

    placesServiceRef.current.getDetails(request, async (place, status) => {
      if (status === google.maps.places.PlacesServiceStatus.OK && place && place.geometry) {
        const lat = typeof place.geometry.location.lat === 'function' 
          ? place.geometry.location.lat() 
          : place.geometry.location.lat;
        const lng = typeof place.geometry.location.lng === 'function' 
          ? place.geometry.location.lng() 
          : place.geometry.location.lng;
        
        const newLocation = { lat, lng };
        setMapCenter(newLocation);
        setSelectedLocation(newLocation);

        try {
          const addressData = await reverseGeocode(lat, lng);
          if (addressData && onLocationSelect) {
            onLocationSelect({
              latitude: lat,
              longitude: lng,
              address: addressData
            });
          }
        } catch (error) {
          console.error('Error reverse geocoding:', error);
          setMapError('Error retrieving address details. Please try another location.');
        }
      } else {
        console.error('Error getting place details:', status);
        setMapError('Error loading location details. Please try again.');
      }
      setIsLoading(false);
    });
  };

  // Search for address (fallback for button click)
  const handleSearch = async () => {
    clearError(); // Clear any previous errors
    if (!searchQuery.trim() || !geocoderRef.current) return;

    setIsLoading(true);
    setShowSuggestions(false);
    geocoderRef.current.geocode(
      { address: searchQuery },
      async (results, status) => {
        setIsLoading(false);
        
        if (status === 'OK' && results[0]) {
          const location = results[0].geometry.location;
          const lat = location.lat();
          const lng = location.lng();
          
          const newLocation = { lat, lng };
          setMapCenter(newLocation);
          setSelectedLocation(newLocation);

          try {
            const addressData = await reverseGeocode(lat, lng);
            if (addressData && onLocationSelect) {
              onLocationSelect({
                latitude: lat,
                longitude: lng,
                address: addressData
              });
            }
          } catch (error) {
            console.error('Error reverse geocoding:', error);
            setMapError('Error retrieving address details. Please try another location.');
          }
        } else {
          setMapError('Location not found. Please try a different search term.');
        }
      }
    );
  };

  // Hide suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setShowSuggestions(false);
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  return (
    <>
      {/* Search Bar */}
      <div className="flex gap-2 mb-4">
        <div className="flex-1 relative" onClick={(e) => e.stopPropagation()}>
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 z-10" />
          <Input
            type="text"
            placeholder="Search for an address..."
            value={searchQuery}
            onChange={handleSearchInputChange}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            onFocus={() => searchQuery && setShowSuggestions(true)}
            className="pl-10"
          />
          
          {/* Location Suggestions Dropdown */}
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
        <Button 
          onClick={handleSearch}
          disabled={!searchQuery.trim() || isLoading}
          variant="outline"
        >
          <Search className="w-4 h-4" />
        </Button>
        <Button 
          onClick={getCurrentLocation}
          disabled={isLoading}
          variant="outline"
          title="Use current location"
        >
          <Locate className="w-4 h-4" />
        </Button>
      </div>

      {/* Display error message below search bar (validation-like style) */}
      {mapError && (
        <p className="text-red-500 text-xs mt-1 ml-1">{mapError}</p>
      )}

      {/* Map */}
      <Map
        mapId={MAP_ID}
        center={mapCenter}
        zoom={zoom}
        onClick={handleMapClick}
        onCameraChanged={handleCameraChange}
        gestureHandling="greedy"
        disableDefaultUI={false}
        zoomControl={true}
        zoomControlOptions={{
          position: ControlPosition.RIGHT_CENTER
        }}
        mapTypeControl={false}
        scaleControl={false}
        streetViewControl={false}
        rotateControl={false}
        fullscreenControl={true}
        fullscreenControlOptions={{
          position: ControlPosition.RIGHT_TOP
        }}
        className="w-full h-full"
      >
        {selectedLocation && (
          <AdvancedMarker position={selectedLocation}>
            <Pin
              background="#EE436B"
              borderColor="#d12d54"
              glyphColor="white"
            />
          </AdvancedMarker>
        )}
        
        {/* Show all selected locations */}
        {selectedLocations && selectedLocations.map((location, index) => (
          <AdvancedMarker 
            key={index} 
            position={{ lat: location.latitude, lng: location.longitude }}
          >
            <Pin
              background="#10B981"
              borderColor="#059669"
              glyphColor="white"
              glyph={`${index + 1}`}
            />
          </AdvancedMarker>
        ))}
      </Map>
    </>
  );
};

const LocationMap = ({
  initialLat,
  initialLng,
  onLocationSelect,
  selectedLocations = [],
  className = "h-[400px]"
}) => {
  const [mapCenter, setMapCenter] = useState({
    lat: initialLat || DEFAULT_CENTER.lat,
    lng: initialLng || DEFAULT_CENTER.lng
  });

  const [selectedLocation, setSelectedLocation] = useState(
    initialLat && initialLng ? { lat: initialLat, lng: initialLng } : null
  );

  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [zoom, setZoom] = useState(15);

  return (
    <div className="space-y-4">
      {/* Instructions */}
      {/* Map Container */}
      <div className={`relative ${className} border rounded-lg overflow-hidden`}>
        {isLoading && (
          <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#EE436B] mx-auto"></div>
              <p className="text-sm text-gray-600 mt-2">Loading...</p>
            </div>
          </div>
        )}
        
        <APIProvider
          apiKey={GOOGLE_MAPS_API_KEY}
          libraries={['places']}
        >
          <MapWithGeocoding
            mapCenter={mapCenter}
            setMapCenter={setMapCenter}
            selectedLocation={selectedLocation}
            setSelectedLocation={setSelectedLocation}
            selectedLocations={selectedLocations}
            isLoading={isLoading}
            setIsLoading={setIsLoading}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            zoom={zoom}
            setZoom={setZoom}
            onLocationSelect={onLocationSelect}
          />
        </APIProvider>
      </div>
    </div>
  );
};

export default LocationMap;

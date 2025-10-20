"use client"
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { APIProvider, Map } from '@vis.gl/react-google-maps';
import { motion } from 'framer-motion';
import { useRentalStore } from '@/store/useRentalStore';
import PropertyMarker from './property-marker';
import PlaceMarker from './place-marker';
import { 
  findNearbyProperties, 
  calculateOptimalBounds, 
  calculateOptimalHeading,
  analyzePropertyDistribution 
} from '@/utils/geolocation';

const InteractiveMap = ({ 
  properties = [], 
  places = [], 
  hoveredPlaceId = null,
  center = null,
  zoom = null
}) => {
  const { 
    mapCenter, 
    mapZoom, 
    selectedProperty,
    hoveredPropertyId,
    nearbyProperties,
    setMapCenter, 
    setMapZoom, 
    setSelectedProperty,
    setNearbyProperties 
  } = useRentalStore();
  
  const [showInfoWindow, setShowInfoWindow] = useState(false);
  const [showPlaceInfoWindow, setShowPlaceInfoWindow] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);

  // Google Maps API key - in production, this should be in environment variables
  const GOOGLE_MAPS_API_KEY = 'AIzaSyCs-LqbJ0Fiag-5WZ8yNNHYMI6FK-F8tnA';
  const mapRef = useRef(null);
  const timeoutRef = useRef([]);
  const lastHoveredPropertyRef = useRef(null);

  const handleCameraChange = useCallback((event) => {
    if (event.detail.center) {
      setMapCenter(event.detail.center);
    }
    if (event.detail.zoom) {
      setMapZoom(event.detail.zoom);
    }
  }, [setMapCenter, setMapZoom]);

  const handleMarkerClick = useCallback((property) => {
    setShowInfoWindow(true);
    setSelectedProperty(property);
  }, [setSelectedProperty]);

  const handleInfoWindowClose = useCallback(() => {
    setShowInfoWindow(false);
    setSelectedProperty(null);
  }, [setSelectedProperty]);

  const handlePlaceClick = useCallback((place) => {
    setShowPlaceInfoWindow(true);
    setSelectedPlace(place);
  }, []);

  const handlePlaceInfoWindowClose = useCallback(() => {
    setShowPlaceInfoWindow(false);
    setSelectedPlace(null);
  }, []);


  const handleMapError = useCallback(() => {
    setMapError(true);
    setMapLoaded(false);
  }, []);

  // Clear timeouts on unmount
  useEffect(() => {
    return () => {
      timeoutRef.current.forEach(clearTimeout);
      timeoutRef.current = [];
    };
  }, []);

  // Enhanced map animation with rotation and nearby properties display
  useEffect(() => {
    // Clear existing timeouts
    timeoutRef.current.forEach(clearTimeout);
    timeoutRef.current = [];

    // Early return if conditions aren't met or if the hoveredPropertyId hasn't changed
    if (lastHoveredPropertyRef.current === hoveredPropertyId) {
      return;
    }
    lastHoveredPropertyRef.current = hoveredPropertyId;
    
    if (hoveredPropertyId && mapRef.current && mapLoaded && window.google?.maps) {
      const hoveredProperty = properties.find(p => p.id === hoveredPropertyId);
      if (hoveredProperty) {
        console.log('Enhanced animation for property:', hoveredProperty.title);
        
        const map = mapRef.current;
        
        // Find nearby properties
        const nearby = findNearbyProperties(hoveredProperty, properties, 1); // 1km radius
        
        // Only update if nearby properties actually changed
        if (JSON.stringify(nearby) !== JSON.stringify(nearbyProperties)) {
          setNearbyProperties(nearby);
        }
        
        console.log(`Found ${nearby.length} nearby properties`);
        
        // Add a delay for smooth animations
        const timeout1 = setTimeout(() => {
          try {
            // Calculate optimal bounds to show the property and nearby ones
            const bounds = calculateOptimalBounds(hoveredProperty, nearby, 0.2);
            
            if (bounds && nearby.length > 0) {
              // If there are nearby properties, fit bounds to show them all
              const googleBounds = new window.google.maps.LatLngBounds();
              googleBounds.extend(hoveredProperty.coordinates);
              nearby.forEach(property => {
                googleBounds.extend(property.coordinates);
              });
              
              // Smooth fit to bounds with animation
              map.fitBounds(googleBounds, {
                top: 50,
                bottom: 50, 
                left: 50,
                right: 50
              });
              
              // Add rotation for better perspective if clustered
              const distribution = analyzePropertyDistribution([hoveredProperty, ...nearby]);
              if (distribution.clustered && nearby.length >= 2) {
                const optimalHeading = calculateOptimalHeading(hoveredProperty, nearby);
                console.log('Setting map heading to:', optimalHeading);
                
                // Add slight delay before rotation for smoother animation
                const timeout2 = setTimeout(() => {
                  if (map && map.setHeading) {
                    map.setHeading(optimalHeading);
                    // Add slight tilt for 3D effect
                    map.setTilt(15);
                  }
                }, 300);
                timeoutRef.current.push(timeout2);
              }
            } else {
              // No nearby properties, just pan to the property with smooth zoom
              map.panTo(hoveredProperty.coordinates);
              
              // Ensure good zoom level for single property
              const currentZoom = map.getZoom();
              const targetZoom = Math.max(Math.min(currentZoom, 16), 14);
              if (Math.abs(currentZoom - targetZoom) > 1) {
                const timeout3 = setTimeout(() => {
                  if (map && map.setZoom) {
                    map.setZoom(targetZoom);
                  }
                }, 200);
                timeoutRef.current.push(timeout3);
              }
              
              // Reset rotation for single property
              const timeout4 = setTimeout(() => {
                if (map && map.setHeading) {
                  map.setHeading(0);
                  map.setTilt(0);
                }
              }, 300);
              timeoutRef.current.push(timeout4);
            }
            
          } catch (error) {
            console.error('Error in enhanced map animation:', error);
            // Fallback to simple pan
            try {
              if (map && map.panTo) {
                map.panTo(hoveredProperty.coordinates);
              }
              setNearbyProperties([]); // Clear nearby properties on error
            } catch (fallbackError) {
              console.error('Fallback animation failed:', fallbackError);
            }
          }
        }, 150);
        timeoutRef.current.push(timeout1);
      }
    } else if (!hoveredPropertyId) {
      // Clear nearby properties when not hovering
      if (nearbyProperties.length > 0) {
        setNearbyProperties([]);
      }
      
      // Reset map rotation and tilt when not hovering
      if (mapRef.current && mapLoaded && window.google?.maps) {
        const map = mapRef.current;
        const timeout5 = setTimeout(() => {
          try {
            if (map && map.setHeading) {
              map.setHeading(0);
              map.setTilt(0);
            }
          } catch (error) {
            console.error('Error resetting map view:', error);
          }
        }, 200);
        timeoutRef.current.push(timeout5);
      }
    }
  }, [hoveredPropertyId, properties, mapLoaded, setNearbyProperties, nearbyProperties]);

  // Handle place hover for neighborhood map
  useEffect(() => {
    if (hoveredPlaceId && places.length > 0 && mapRef.current && mapLoaded && window.google?.maps) {
      const hoveredPlace = places.find(p => p.place_id === hoveredPlaceId);
      if (hoveredPlace && hoveredPlace.location) {
        const map = mapRef.current;
        
        const timeoutId = setTimeout(() => {
          try {
            // Pan to the hovered place
            if (map && map.panTo) {
              map.panTo(hoveredPlace.location);
              
              // Adjust zoom if needed
              const currentZoom = map.getZoom();
              if (currentZoom < 15 && map.setZoom) {
                map.setZoom(15);
              }
            }
          } catch (error) {
            console.error('Error animating to place:', error);
          }
        }, 100);
        
        timeoutRef.current.push(timeoutId);
      }
    }
  }, [hoveredPlaceId, places, mapLoaded]);

  // Custom map styles for better UX
  const mapStyles = [
    {
      featureType: "poi",
      elementType: "labels",
      stylers: [{ visibility: "off" }]
    },
    {
      featureType: "transit",
      elementType: "labels",
      stylers: [{ visibility: "off" }]
    }
  ];

  // Error state when API key is missing or map fails to load
  if (mapError || GOOGLE_MAPS_API_KEY === 'YOUR_API_KEY_HERE') {
    return (
      <div className="w-full h-full bg-gray-100 flex items-center justify-center rounded-lg">
        <div className="text-center p-6">
          <div className="text-gray-400 text-4xl mb-4">🗺️</div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            Map Unavailable
          </h3>
          <p className="text-sm text-gray-500">
            {GOOGLE_MAPS_API_KEY === 'YOUR_API_KEY_HERE' 
              ? 'Google Maps API key is required'
              : 'Unable to load map. Please try again later.'
            }
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative">
      <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
        <Map
          center={center || mapCenter}
          zoom={zoom || mapZoom}
          mapId="property-map"
          className="w-full h-full rounded-lg"
          styles={mapStyles}
          onCameraChanged={handleCameraChange}
          onTilesLoaded={() => {
            console.log('Map tiles loaded');
            setMapLoaded(true);
          }}
          onIdle={(map) => {
            if (!mapRef.current) {
              console.log('Setting map reference from onIdle');
              mapRef.current = map.map;
              setMapLoaded(true);
            }
          }}
          ref={(mapInstance) => {
            if (mapInstance?.map && !mapRef.current) {
              console.log('Setting map reference from ref');
              mapRef.current = mapInstance.map;
              setMapLoaded(true);
            }
          }}
          onError={handleMapError}
          options={{
            zoomControl: true,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: true,
            gestureHandling: 'greedy',
            minZoom: 10,
            maxZoom: 18,
            // Enable smooth animations
            animation: window.google?.maps?.Animation?.DROP,
            // Enable heading and tilt controls for rotation
            rotateControl: true,
            // Smooth zoom transitions
            zoomControlOptions: {
              style: window.google?.maps?.ZoomControlStyle?.DEFAULT
            }
          }}
        >
          {/* Render all property markers with enhanced visual states */}
          {properties.map((property) => {
            // Determine marker state
            let markerState = 'default';
            if (property.id === hoveredPropertyId) {
              markerState = 'focused';
            } else if (nearbyProperties.some(p => p.id === property.id)) {
              markerState = 'nearby';
            } else if (hoveredPropertyId && nearbyProperties.length > 0) {
              markerState = 'dimmed';
            }

            return (
              <PropertyMarker
                key={property.id}
                property={property}
                markerState={markerState}
                onMarkerClick={handleMarkerClick}
                showInfoWindow={showInfoWindow}
                onInfoWindowClose={handleInfoWindowClose}
              />
            );
          })}

          {/* Render place markers for neighborhood exploration */}
          {places.map((place) => (
            <PlaceMarker
              key={place.place_id}
              place={place}
              isHovered={place.place_id === hoveredPlaceId}
              onClick={handlePlaceClick}
              showInfoWindow={showPlaceInfoWindow && selectedPlace?.place_id === place.place_id}
              onInfoWindowClose={handlePlaceInfoWindowClose}
            />
          ))}
        </Map>

        {/* Loading overlay */}
        {!mapLoaded && (
          <motion.div
            className="absolute inset-0 bg-white/90 flex items-center justify-center rounded-lg"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#EE436B] mx-auto mb-2"></div>
              <p className="text-sm text-gray-600">Loading map...</p>
            </div>
          </motion.div>
        )}

        {/* Map Controls Overlay */}
        {/* <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-2">
          <div className="flex flex-col gap-2">
            <button
              onClick={() => {
                if (properties.length > 0) {
                  const bounds = new window.google.maps.LatLngBounds();
                  properties.forEach(property => {
                    bounds.extend(property.coordinates);
                  });
                  
                  // Set center to bounds center
                  const center = bounds.getCenter();
                  setMapCenter({ lat: center.lat(), lng: center.lng() });
                  
                  // Calculate appropriate zoom level
                  const ne = bounds.getNorthEast();
                  const sw = bounds.getSouthWest();
                  const latDiff = ne.lat() - sw.lat();
                  const lngDiff = ne.lng() - sw.lng();
                  const maxDiff = Math.max(latDiff, lngDiff);
                  const zoom = Math.min(Math.floor(-Math.log2(maxDiff) + 10), 15);
                  setMapZoom(zoom);
                }
              }}
              className="px-3 py-2 text-sm bg-[#EE436B] text-white rounded hover:bg-[#A8324F] transition-colors"
            >
              View All
            </button>
            
            <div className="px-3 py-2 text-sm bg-gray-50 text-gray-700 rounded text-center">
              {properties.length} Properties
            </div>
          </div>
        </div> */}

        {/* Selected Property Info Bar */}
        {selectedProperty && (
          <motion.div
            className="absolute bottom-4 left-4 right-4 bg-white rounded-lg shadow-lg p-4 border-l-4 border-[#EE436B]"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 text-sm mb-1">
                  {selectedProperty.title}
                </h4>
                <p className="text-xs text-gray-600 mb-2">
                  {selectedProperty.address}
                </p>
                <div className="flex gap-3 text-xs text-gray-600">
                  <span>{selectedProperty.beds} beds</span>
                  <span>•</span>
                  <span>{selectedProperty.baths} baths</span>
                  <span>•</span>
                  <span>{selectedProperty.area}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-[#EE436B] mb-2">
                  {selectedProperty.price}
                </div>
                <button 
                  onClick={handleInfoWindowClose}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </APIProvider>
    </div>
  );
};

export default InteractiveMap;
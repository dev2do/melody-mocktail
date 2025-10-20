/**
 * Geolocation utility functions for property mapping and proximity calculations
 */

/**
 * Calculate the distance between two geographic coordinates using the Haversine formula
 * @param {Object} coord1 - First coordinate {lat, lng}
 * @param {Object} coord2 - Second coordinate {lat, lng}
 * @returns {number} Distance in kilometers
 */
export const calculateDistance = (coord1, coord2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(coord2.lat - coord1.lat);
  const dLng = toRadians(coord2.lng - coord1.lng);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(coord1.lat)) * 
    Math.cos(toRadians(coord2.lat)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

/**
 * Convert degrees to radians
 * @param {number} degrees 
 * @returns {number} Radians
 */
const toRadians = (degrees) => {
  return degrees * (Math.PI / 180);
};

/**
 * Find properties within a specified radius of a target property
 * @param {Object} targetProperty - The property to find neighbors for
 * @param {Array} allProperties - Array of all available properties
 * @param {number} radiusKm - Radius in kilometers (default: 1km)
 * @returns {Array} Array of nearby properties (excluding the target property)
 */
export const findNearbyProperties = (targetProperty, allProperties, radiusKm = 1) => {
  if (!targetProperty?.coordinates || !allProperties?.length) {
    return [];
  }

  return allProperties.filter(property => {
    // Skip the target property itself
    if (property.id === targetProperty.id) {
      return false;
    }

    // Skip properties without coordinates
    if (!property.coordinates) {
      return false;
    }

    const distance = calculateDistance(targetProperty.coordinates, property.coordinates);
    return distance <= radiusKm;
  });
};

/**
 * Calculate the optimal bounds to show a property and its nearby properties
 * @param {Object} targetProperty - The main property
 * @param {Array} nearbyProperties - Array of nearby properties
 * @param {number} padding - Padding factor for the bounds (default: 0.1)
 * @returns {Object} Bounds object {north, south, east, west}
 */
export const calculateOptimalBounds = (targetProperty, nearbyProperties = [], padding = 0.1) => {
  const allProperties = [targetProperty, ...nearbyProperties].filter(p => p?.coordinates);
  
  if (allProperties.length === 0) {
    return null;
  }

  // If only one property, create bounds around it
  if (allProperties.length === 1) {
    const { lat, lng } = allProperties[0].coordinates;
    const paddingDegrees = 0.005; // ~500m padding
    return {
      north: lat + paddingDegrees,
      south: lat - paddingDegrees,
      east: lng + paddingDegrees,
      west: lng - paddingDegrees
    };
  }

  // Calculate bounds for multiple properties
  const lats = allProperties.map(p => p.coordinates.lat);
  const lngs = allProperties.map(p => p.coordinates.lng);
  
  const north = Math.max(...lats);
  const south = Math.min(...lats);
  const east = Math.max(...lngs);
  const west = Math.min(...lngs);
  
  // Add padding
  const latPadding = (north - south) * padding;
  const lngPadding = (east - west) * padding;
  
  return {
    north: north + latPadding,
    south: south - latPadding,
    east: east + lngPadding,
    west: west - lngPadding
  };
};

/**
 * Calculate the bearing (direction) from one coordinate to another
 * @param {Object} coord1 - Starting coordinate {lat, lng}
 * @param {Object} coord2 - Ending coordinate {lat, lng}
 * @returns {number} Bearing in degrees (0-360)
 */
export const calculateBearing = (coord1, coord2) => {
  const lat1 = toRadians(coord1.lat);
  const lat2 = toRadians(coord2.lat);
  const dLng = toRadians(coord2.lng - coord1.lng);
  
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - 
            Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  
  let bearing = Math.atan2(y, x) * (180 / Math.PI);
  
  // Normalize to 0-360
  bearing = (bearing + 360) % 360;
  
  return bearing;
};

/**
 * Calculate the optimal map heading to best show a cluster of properties
 * @param {Object} targetProperty - The main property
 * @param {Array} nearbyProperties - Array of nearby properties
 * @returns {number} Optimal heading in degrees (0-360)
 */
export const calculateOptimalHeading = (targetProperty, nearbyProperties = []) => {
  if (!nearbyProperties.length) {
    return 0; // Default north
  }

  // Calculate center of nearby properties
  const validProperties = nearbyProperties.filter(p => p?.coordinates);
  if (!validProperties.length) {
    return 0;
  }

  const centerLat = validProperties.reduce((sum, p) => sum + p.coordinates.lat, 0) / validProperties.length;
  const centerLng = validProperties.reduce((sum, p) => sum + p.coordinates.lng, 0) / validProperties.length;

  // Calculate bearing from target property to center of nearby properties
  const bearing = calculateBearing(
    targetProperty.coordinates,
    { lat: centerLat, lng: centerLng }
  );

  // Adjust bearing for optimal viewing (offset by 45 degrees for better perspective)
  return (bearing + 45) % 360;
};

/**
 * Determine if properties are clustered (close together) or spread out
 * @param {Array} properties - Array of properties with coordinates
 * @returns {Object} {clustered: boolean, averageDistance: number}
 */
export const analyzePropertyDistribution = (properties) => {
  if (properties.length < 2) {
    return { clustered: true, averageDistance: 0 };
  }

  const validProperties = properties.filter(p => p?.coordinates);
  if (validProperties.length < 2) {
    return { clustered: true, averageDistance: 0 };
  }

  let totalDistance = 0;
  let count = 0;

  // Calculate average distance between all property pairs
  for (let i = 0; i < validProperties.length - 1; i++) {
    for (let j = i + 1; j < validProperties.length; j++) {
      totalDistance += calculateDistance(
        validProperties[i].coordinates,
        validProperties[j].coordinates
      );
      count++;
    }
  }

  const averageDistance = totalDistance / count;
  
  // Consider clustered if average distance is less than 2km
  const clustered = averageDistance < 2;

  return { clustered, averageDistance };
};
/**
 * Utility functions for processing neighborhood data
 */

/**
 * Transform raw nearbyPlaces data into a standardized format
 * @param {Object} nearbyPlaces - Raw nearby places data from API
 * @returns {Object} Transformed data with categories and places
 */
export const transformNearbyPlaces = (nearbyPlaces = {}) => {
  const transformed = {};
  const availableCategories = [];

  Object.entries(nearbyPlaces).forEach(([category, places]) => {
    if (!Array.isArray(places) || places.length === 0) return;

    const flattened = flattenPlaces(places);
    const count = flattened.length;

    if (count > 0) {
      availableCategories.push(category);
      transformed[category] = {
        places: flattened,
        subCategories: getSubCategories(places),
        count
      };
    }
  });

  return {
    categories: availableCategories,
    data: transformed,
    totalPlaces: availableCategories.reduce((sum, cat) => sum + transformed[cat].count, 0)
  };
};

/**
 * Flatten nested place structures (handles categories like schools with subcategories)
 * @param {Array} places - Array of places or nested place structures
 * @returns {Array} Flattened array of place objects
 */
const flattenPlaces = (places) => {
  const flattened = [];

  const isPlace = (obj) => {
    if (!obj || typeof obj !== 'object') return false;
    const hasLocation = obj.location && typeof obj.location.lat === 'number' && typeof obj.location.lng === 'number';
    return hasLocation || typeof obj.place_id === 'string' || typeof obj.name === 'string';
  };

  places.forEach((placeGroup) => {
    if (Array.isArray(placeGroup)) {
      // Direct array of place objects
      placeGroup.forEach((item) => {
        if (isPlace(item)) flattened.push(item);
      });
      return;
    }

    if (isPlace(placeGroup)) {
      // Single place object in the array
      flattened.push(placeGroup);
      return;
    }

    if (placeGroup && typeof placeGroup === 'object') {
      // Nested structure (e.g., schools with subcategories)
      Object.entries(placeGroup).forEach(([subCategory, subPlaces]) => {
        if (Array.isArray(subPlaces)) {
          subPlaces.forEach((p) => {
            if (isPlace(p)) flattened.push({ ...p, category: subCategory });
          });
        } else if (isPlace(subPlaces)) {
          flattened.push({ ...subPlaces, category: subCategory });
        }
      });
    }
  });

  return flattened;
};

/**
 * Extract subcategories from nested place data
 * @param {Array} places - Array of places or nested place structures
 * @returns {Array} Array of subcategory names
 */
const getSubCategories = (places) => {
  const subCategories = new Set();

  const isPlace = (obj) => {
    if (!obj || typeof obj !== 'object') return false;
    const hasLocation = obj.location && typeof obj.location.lat === 'number' && typeof obj.location.lng === 'number';
    return hasLocation || typeof obj.place_id === 'string' || typeof obj.name === 'string';
  };

  places.forEach((placeGroup) => {
    if (placeGroup && typeof placeGroup === 'object' && !Array.isArray(placeGroup)) {
      Object.entries(placeGroup).forEach(([subCategory, subPlaces]) => {
        if (Array.isArray(subPlaces)) {
          if (subPlaces.some((p) => isPlace(p))) subCategories.add(subCategory);
        } else if (isPlace(subPlaces)) {
          subCategories.add(subCategory);
        }
      });
    }
  });

  return Array.from(subCategories);
};

/**
 * Count total places in a category (including nested)
 * @param {Array} places - Array of places or nested place structures
 * @returns {number} Total count of places
 */
export const countPlaces = (places) => {
  let count = 0;

  const isPlace = (obj) => {
    if (!obj || typeof obj !== 'object') return false;
    const hasLocation = obj.location && typeof obj.location.lat === 'number' && typeof obj.location.lng === 'number';
    return hasLocation || typeof obj.place_id === 'string' || typeof obj.name === 'string';
  };

  places.forEach((placeGroup) => {
    if (Array.isArray(placeGroup)) {
      count += placeGroup.filter((p) => isPlace(p)).length;
    } else if (isPlace(placeGroup)) {
      count += 1;
    } else if (placeGroup && typeof placeGroup === 'object') {
      Object.values(placeGroup).forEach((subPlaces) => {
        if (Array.isArray(subPlaces)) {
          count += subPlaces.filter((p) => isPlace(p)).length;
        } else if (isPlace(subPlaces)) {
          count += 1;
        }
      });
    }
  });

  return count;
};

/**
 * Get places for a specific category and subcategory
 * @param {Object} transformedData - Transformed nearby places data
 * @param {string} category - Category name
 * @param {string} subCategory - Optional subcategory name
 * @returns {Array} Array of places
 */
export const getPlacesForCategory = (transformedData, category, subCategory = null) => {
  const categoryData = transformedData.data[category];
  if (!categoryData) return [];

  if (!subCategory) {
    return categoryData.places;
  }

  return categoryData.places.filter(place => place.category === subCategory);
};

/**
 * Calculate center point for a list of places
 * @param {Array} places - Array of place objects with location property
 * @returns {Object|null} Center coordinates {lat, lng} or null if no places
 */
export const calculatePlacesCenter = (places) => {
  if (!places || places.length === 0) return null;

  const validPlaces = places.filter(place => 
    place.location && 
    typeof place.location.lat === 'number' && 
    typeof place.location.lng === 'number'
  );

  if (validPlaces.length === 0) return null;

  const sum = validPlaces.reduce(
    (acc, place) => ({
      lat: acc.lat + place.location.lat,
      lng: acc.lng + place.location.lng
    }),
    { lat: 0, lng: 0 }
  );

  return {
    lat: sum.lat / validPlaces.length,
    lng: sum.lng / validPlaces.length
  };
};

/**
 * Calculate optimal zoom level based on place distribution
 * @param {Array} places - Array of place objects
 * @returns {number} Optimal zoom level
 */
export const calculateOptimalZoom = (places) => {
  if (!places || places.length === 0) return 14;
  if (places.length === 1) return 16;

  // Calculate bounds
  const validPlaces = places.filter(place => 
    place.location && 
    typeof place.location.lat === 'number' && 
    typeof place.location.lng === 'number'
  );

  if (validPlaces.length === 0) return 14;

  const lats = validPlaces.map(p => p.location.lat);
  const lngs = validPlaces.map(p => p.location.lng);
  
  const latDiff = Math.max(...lats) - Math.min(...lats);
  const lngDiff = Math.max(...lngs) - Math.min(...lngs);
  const maxDiff = Math.max(latDiff, lngDiff);

  // Adjust zoom based on spread
  if (maxDiff > 0.1) return 12;
  if (maxDiff > 0.05) return 13;
  if (maxDiff > 0.02) return 14;
  if (maxDiff > 0.01) return 15;
  return 16;
};

/**
 * Format place data for display
 * @param {Object} place - Raw place object
 * @returns {Object} Formatted place object
 */
export const formatPlaceForDisplay = (place) => {
  return {
    ...place,
    formattedRating: place.rating ? place.rating.toFixed(1) : null,
    formattedReviews: formatReviewCount(place.reviews),
    formattedAddress: truncateAddress(place.address),
  };
};

/**
 * Format review count for display
 * @param {number} count - Review count
 * @returns {string} Formatted review count
 */
const formatReviewCount = (count) => {
  if (!count || count === 0) return "No reviews";
  if (count === 1) return "1 review";
  if (count < 1000) return `${count} reviews`;
  if (count < 1000000) return `${(count / 1000).toFixed(1)}k reviews`;
  return `${(count / 1000000).toFixed(1)}M reviews`;
};

/**
 * Truncate address for display
 * @param {string} address - Full address
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated address
 */
const truncateAddress = (address, maxLength = 80) => {
  if (!address || address.length <= maxLength) return address;
  return address.substring(0, maxLength - 3) + "...";
};

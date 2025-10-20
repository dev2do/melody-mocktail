// Utility functions - consolidated to avoid duplication
const formatPrice = (price, currency = "USD") => {
  if (!price || price === 0) return "Price not available";

  const validCurrency = currency || "USD";
  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: validCurrency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return `${formatter.format(price)}`;
};

const formatPropertySize = (size) => {
  return size ? `${size} sq.ft` : "0 sq.ft";
};

const getLocationString = (address) => {
  if (!address) return "Location not specified";

  const parts = [address.city, address.state].filter(Boolean);
  return parts.join(", ") || "Location not specified";
};

export const transformPropertyForCard = (property) => {
  if (!property) return null;

  const {
    id,
    title,
    address,
    rent_price,
    rent_currency = "USD",
    total_bedrooms,
    total_washrooms,
    property_size,
    property_photos = [],
    property_amenities = [],
    posted_by,
    city_center_info,
    sublease,
    rent_duration,
    property_type,
    rental_type,
    preferences,
    room_details = [],
    user_id,
  } = property;

  const formatDistance = (cityCenterInfo) => {
    if (!cityCenterInfo) return "Distance not available";

    const { walking } = cityCenterInfo;
    return walking?.distance
      ? `${walking.distance} From City Center`
      : "Distance not available";
  };

  const formatDistanceMetrics = (cityCenterInfo) => {
    if (!cityCenterInfo) return { car: "N/A", bicycle: "N/A", walk: "N/A" };

    const { driving, walking } = cityCenterInfo;

    return {
      car: driving?.duration || "N/A",
      bicycle: "N/A", // Not provided in new API
      walk: walking?.duration || "N/A",
    };
  };

  // Helper function to determine if this is effectively a shared room property
  const isSharedRoomProperty = () => {
    return (
      room_details && room_details.some((room) => room.is_shared_room === true)
    );
  };

  // Helper function to get pricing info based on rental type
  const getPricingInfo = () => {
    switch (rental_type) {
      case "entire_property":
        return {
          price: rent_price,
          currency: rent_currency,
        };

      case "single_room":
      case "multiple_rooms":
        if (room_details && room_details.length > 0) {
          // Find minimum price from available rooms
          const validRooms = room_details.filter(
            (room) => room.rent_price && room.rent_price > 0
          );
          if (validRooms.length > 0) {
            const minPrice = Math.min(
              ...validRooms.map((room) => room.rent_price)
            );
            return {
              price: minPrice,
              currency: rent_currency,
            };
          }
        }
        // Fallback to property level price if available
        return {
          price: rent_price,
          currency: rent_currency,
        };

      default:
        return {
          price: rent_price,
          currency: rent_currency,
        };
    }
  };

  // Helper function to map bath_type to display text
  const getBathTypeDisplay = (bathType) => {
    const bathTypeMap = {
      shared_bath: "Shared",
      private_bathroom: "Attached",
      private_bath: "Attached",
    };
    return bathTypeMap[bathType] || "Attached";
  };

  // Helper function to get the best single room from room details
  const getBestSingleRoom = (roomDetails) => {
    // Filter for single rooms only
    const singleRooms = roomDetails.filter(
      (room) => room.room_type === "single_room"
    );

    if (singleRooms.length === 0) return roomDetails[0]; // Fallback to first room

    // Find room with lowest price
    return singleRooms.reduce((bestRoom, currentRoom) => {
      const bestPrice = bestRoom.rent_price || Infinity;
      const currentPrice = currentRoom.rent_price || Infinity;
      return currentPrice < bestPrice ? currentRoom : bestRoom;
    });
  };

  // Helper function to check if any room is furnished
  const getAggregatedFurnishedStatus = (roomDetails) => {
    return roomDetails.some(
      (room) =>
        room.furnished === "fully_furnished" ||
        room.furnished === "partly_furnished"
    )
      ? "Furnished"
      : "Not Furnished";
  };

  // Helper function to get bedroom/bathroom count based on rental type
  const getPropertyFeatures = () => {
    switch (rental_type) {
      case "entire_property":
        return {
          beds: total_bedrooms || 0,
          baths: `${total_washrooms || 0} Baths`,
          area: formatPropertySize(property_size),
          bathType: null,
          furnished: null,
        };

      case "single_room":
        if (room_details && room_details.length > 0) {
          // Get the best single room (lowest price among single room types)
          const selectedRoom = getBestSingleRoom(room_details);

          return {
            beds: selectedRoom.total_beds || 0,
            baths: getBathTypeDisplay(selectedRoom.bath_type), // Show bath type instead of count
            area: formatPropertySize(selectedRoom.room_size || property_size),
            bathType: selectedRoom.bath_type,
            furnished: selectedRoom.furnished,
          };
        }
        return {
          beds: total_bedrooms || 0,
          baths: total_washrooms || 0,
          area: formatPropertySize(property_size),
          bathType: null,
          furnished: null,
        };

      case "multiple_rooms":
        if (room_details && room_details.length > 0) {
          // For multiple rooms, aggregate information
          const totalBeds = room_details.reduce(
            (sum, room) => sum + (room.total_beds || 0),
            0
          );
          const totalBaths = total_washrooms || room_details.length; // Use property level or count rooms
          const totalArea =
            room_details.reduce(
              (sum, room) => sum + (room.room_size || 0),
              0
            ) || property_size;
          const furnishedStatus = getAggregatedFurnishedStatus(room_details);

          return {
            beds: totalBeds || total_bedrooms || 0,
            baths: `${totalBaths} Baths`,
            area: formatPropertySize(totalArea),
            bathType: null,
            furnished: furnishedStatus,
          };
        }
        return {
          beds: total_bedrooms || 0,
          baths: `${total_washrooms || 0} Baths`,
          area: formatPropertySize(property_size),
          bathType: null,
          furnished: null,
        };

      default:
        return {
          beds: total_bedrooms || 0,
          baths: `${total_washrooms || 0} Baths`,
          area: formatPropertySize(property_size),
          bathType: null,
          furnished: null,
        };
    }
  };

  const getPropertyStatus = (property) => {
    const isNew =
      property.status === "active" &&
      new Date(property.created_at || Date.now()) >
        new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // 7 days

    const isPromoted = property.is_boosted === true;

    return { isNew, isPromoted };
  };

  const { isNew, isPromoted } = getPropertyStatus(property);
  const pricingInfo = getPricingInfo();
  const propertyFeatures = getPropertyFeatures();

  // Helper to generate display title if needed
  const generateDisplayTitle = () => {
    if (title) return title;

    const location = getLocationString(address);

    // Check if this property has shared rooms
    if (isSharedRoomProperty()) {
      return `Shared room available in ${location}`;
    }

    // Use rental_type for title generation
    const typeMap = {
      single_room: "Single room available",
      multiple_rooms: "Multiple rooms available",
      entire_property: "Entire property available",
    };

    const typeText =
      typeMap[rental_type] || `${rental_type?.replace("_", " ")} available`;
    return `${typeText} in ${location}`;
  };

  return {
    id,
    title: generateDisplayTitle(),
    distance: formatDistance(city_center_info),
    beds: propertyFeatures.beds,
    baths: propertyFeatures.baths,
    area: propertyFeatures.area,
    price: formatPrice(pricingInfo.price, pricingInfo.currency),
    isPromoted,
    isNew,
    isWishlisted: property.is_wishlisted || false, // Use the API's is_wishlisted value
    redirectUrl: `/rentals/posting/${id}`,
    amenities: property_amenities.slice(0, 4), // Limit to 4 amenities for card display
    postedBy: posted_by?.name || "Unknown",
    distanceMetrics: formatDistanceMetrics(city_center_info),
    images: property_photos.length > 0 ? property_photos : [],
    // Map-specific coordinate data
    coordinates: {
      lat: property.latitude || 40.758,
      lng: property.longitude || -73.9855,
    },
    latitude: property.latitude || 40.758,
    longitude: property.longitude || -73.9855,
    address: getLocationString(address),
    // Additional fields for enhanced display
    bathType: propertyFeatures.bathType, // For single rooms: 'shared_bath' or 'private_bathroom'
    furnished: propertyFeatures.furnished, // For multiple rooms: aggregated furnished status
    // Additional metadata that might be useful
    propertyType: property_type,
    rentalType: rental_type,
    metadata: {
      propertyType: property_type,
      rentalType: rental_type,
      sublease,
      rentDuration: rent_duration,
      preferences,
      location: address,
      fullAmenities: property_amenities,
      roomDetails: room_details, // Include room details for further processing
      isSharedRoom: isSharedRoomProperty(),
    },
    user_id,
  };
};

// Enhanced function to filter properties for shared rooms specifically
export const filterPropertiesForSharedRooms = (propertiesArray) => {
  if (!Array.isArray(propertiesArray)) {
    return [];
  }

  return propertiesArray.filter((property) => {
    // Check if property has room_details with shared rooms
    if (property.room_details && property.room_details.length > 0) {
      return property.room_details.some(
        (room) =>
          room.is_shared_room === true || room.room_type === "shared_room"
      );
    }
    return false;
  });
};

// Function to filter properties by rental type with enhanced shared room logic
export const filterPropertiesByRentalType = (propertiesArray, rentalType) => {
  if (!Array.isArray(propertiesArray)) {
    return [];
  }

  if (rentalType === "shared_room") {
    return filterPropertiesForSharedRooms(propertiesArray);
  }

  return propertiesArray.filter(
    (property) => property.rental_type === rentalType
  );
};

// Function to transform properties based on rental type (including shared rooms)
export const transformPropertiesListForCards = (
  propertiesArray,
  rentalTypeFilter = null
) => {
  if (!Array.isArray(propertiesArray)) {
    return [];
  }

  let filteredProperties = propertiesArray;

  // Only apply filtering if rentalTypeFilter is provided
  if (rentalTypeFilter) {
    // Special handling for shared rooms - they're not a separate rental_type in API
    if (rentalTypeFilter === "shared_room") {
      filteredProperties = filterPropertiesForSharedRooms(propertiesArray);
    } else {
      // For other rental types, filter normally
      filteredProperties = propertiesArray.filter(
        (property) => property.rental_type === rentalTypeFilter
      );
    }
  }
  // If no filter provided, use all properties (for backward compatibility)

  return filteredProperties.map(transformPropertyForCard).filter(Boolean);
};

export const formatFilters = (filters) => {
  const formatted = { ...filters };

  if (
    formatted.available_from_date &&
    typeof formatted.available_from_date === "string"
  ) {
    try {
      formatted.available_from_date = new Date(formatted.available_from_date)
        .toISOString()
        .split("T")[0];
    } catch {
      console.warn(
        "Invalid date format for available_from_date:",
        formatted.available_from_date
      );
    }
  }

  if (formatted.sublease !== undefined) {
    formatted.sublease = Boolean(formatted.sublease);
  }

  ["min_price", "max_price", "radius", "page", "limit"].forEach((key) => {
    if (formatted[key] !== undefined) {
      formatted[key] = Number(formatted[key]);
    }
  });

  ["latitude", "longitude"].forEach((key) => {
    if (formatted[key] !== undefined) {
      formatted[key] = parseFloat(formatted[key]);
    }
  });

  return formatted;
};

export const transformPropertyPostingForCard = (apiResponse) => {
  if (!apiResponse?.data?.property) return null;

  const property = apiResponse.data.property;

  const {
    id,
    title,
    overview,
    address,
    rent_price,
    rent_currency = "USD",
    rent_starts_from,
    total_bedrooms,
    total_washrooms,
    property_size,
    property_photos = [],
    property_videos = [],
    property_amenities = [],
    bills_included = [],
    posted_by,
    rental_type,
    available_from_date,
    property_type,
    rent_duration,
    sublease,
    status,
    preferences = {},
    room_details = [],
    nearby_places = {},
    city_center_info,
    view_count,
    wishlist_count,
    is_wishlisted,
    tenant_questions = [],
    total_shared_rooms,
    total_single_rooms,
    total_rooms,
    user_id,
  } = property;

  const formatPrice = (price, currency = "USD") => {
    if (!price || price === 0) return "Contact for pricing";

    const validCurrency = currency || "USD";
    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: validCurrency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
    return `${formatter.format(price)}`;
  };

  const PostStatus = status;

  const formatDate = (dateString) => {
    if (!dateString) return "Flexible";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return "Flexible";
    }
  };

  const getLocationString = (address) => {
    if (!address) return "Location not specified";

    const parts = [address.city, address.state].filter(Boolean);
    return parts.join(", ") || "Location not specified";
  };

  // Enhanced function to detect shared room properties
  const detectSharedRoomProperty = () => {
    return (
      room_details &&
      room_details.some(
        (room) =>
          room.is_shared_room === true || room.room_type === "shared_room"
      )
    );
  };

  // Enhanced function to analyze room composition
  const analyzeRoomComposition = () => {
    if (!room_details || room_details.length === 0) {
      return {
        hasRooms: false,
        isSharedProperty: false,
        isMixedProperty: false,
        roomTypes: [],
        sharedCount: 0,
        singleCount: 0,
        totalRoomCount: 0,
      };
    }

    const sharedRooms = room_details.filter(
      (room) => room.is_shared_room === true || room.room_type === "shared_room"
    );
    const singleRooms = room_details.filter(
      (room) =>
        room.is_shared_room === false || room.room_type === "single_room"
    );

    const roomTypes = [
      ...new Set(room_details.map((room) => room.room_type).filter(Boolean)),
    ];
    const isSharedProperty = sharedRooms.length > 0;
    const isMixedProperty = sharedRooms.length > 0 && singleRooms.length > 0;

    return {
      hasRooms: true,
      isSharedProperty,
      isMixedProperty,
      roomTypes,
      sharedCount: sharedRooms.length,
      singleCount: singleRooms.length,
      totalRoomCount: room_details.length,
    };
  };

  const getPricingInfo = () => {
    if (rental_type === "entire_property") {
      return {
        price: rent_price,
        currency: rent_currency,
        displayText: formatPrice(rent_price, rent_currency),
        type: "fixed",
        roomPricing: [],
      };
    } else if (rental_type === "multiple_rooms") {
      // For multiple rooms, use rent_starts_from if available, otherwise get min from rooms
      let basePrice = rent_starts_from;
      const roomPricing = room_details.map((room) => ({
        roomId: room.room_number || room.id,
        price: room.rent_price,
        type: room.room_type,
        isShared: room.is_shared_room,
      }));

      if (!basePrice && room_details.length > 0) {
        const validPrices = room_details.filter(
          (room) => room.rent_price && room.rent_price > 0
        );
        if (validPrices.length > 0) {
          basePrice = Math.min(...validPrices.map((room) => room.rent_price));
        }
      }

      return {
        price: basePrice,
        currency: rent_currency,
        displayText: basePrice
          ? `${formatPrice(basePrice, rent_currency)}/ M`
          : "Contact for pricing",
        type: "starting_from",
        roomPricing,
      };
    } else if (
      rental_type === "single_room" &&
      room_details &&
      room_details.length > 0
    ) {
      // For single room, get the price from room details
      const singleRoom = room_details[0];
      const roomPricing = [
        {
          roomId: singleRoom.room_number || singleRoom.id,
          price: singleRoom.rent_price,
          type: singleRoom.room_type,
          isShared: singleRoom.is_shared_room,
        },
      ];

      return {
        price: singleRoom.rent_price,
        currency: rent_currency,
        displayText: singleRoom.rent_price
          ? formatPrice(singleRoom.rent_price, rent_currency)
          : "Contact for pricing",
        type: "room_based",
        roomPricing,
      };
    }

    return {
      price: rent_price || rent_starts_from,
      currency: rent_currency,
      displayText: "Contact for pricing",
      type: "fixed",
      roomPricing: [],
    };
  };

  const getBedBathInfo = () => {
    const roomAnalysis = analyzeRoomComposition();

    if (rental_type === "entire_property") {
      return {
        beds: total_bedrooms || 0,
        baths: total_washrooms || 0,
        rooms: null,
        area: property_size ? `${property_size} sq ft` : null,
        bathType: null,
        furnished: preferences?.furnished || null,
        displayStrategy: "property",
      };
    } else if (rental_type === "multiple_rooms") {
      const totalRooms = room_details?.length || total_rooms || 0;
      const sharedRooms = roomAnalysis.sharedCount || total_shared_rooms || 0;
      const singleRooms = roomAnalysis.singleCount || total_single_rooms || 0;

      // Calculate aggregate bed count from rooms
      const totalBeds =
        room_details?.reduce((sum, room) => sum + (room.total_beds || 0), 0) ||
        total_bedrooms ||
        0;

      // Calculate total area from rooms if available
      const totalArea =
        room_details?.reduce((sum, room) => sum + (room.room_size || 0), 0) ||
        property_size;

      return {
        beds: totalBeds || "varies",
        baths: total_washrooms || totalRooms,
        rooms: {
          total: totalRooms,
          shared: sharedRooms,
          single: singleRooms,
        },
        area: totalArea ? `${totalArea} sq ft` : null,
        bathType: null,
        furnished: "varies", // Multiple rooms may have different furnishing
        displayStrategy: "mixed",
      };
    } else if (
      rental_type === "single_room" &&
      room_details &&
      room_details.length > 0
    ) {
      const singleRoom = room_details[0];

      // Map bath_type to display format
      const bathTypeMap = {
        shared_bath: "Shared",
        private_bathroom: "Attached",
        private_bath: "Attached",
        attached_bath: "Attached",
      };

      const bathDisplay =
        bathTypeMap[singleRoom.bath_type] ||
        singleRoom.bath_type?.replace("_", " ") ||
        "Shared";

      return {
        beds: singleRoom.total_beds || 0,
        baths: bathDisplay,
        rooms: null,
        roomSize: singleRoom.room_size,
        area: singleRoom.room_size
          ? `${singleRoom.room_size} sq ft`
          : property_size
          ? `${property_size} sq ft`
          : null,
        bathType: singleRoom.bath_type,
        furnished: singleRoom.furnished || preferences?.furnished || null,
        displayStrategy: "room",
        // Additional room-specific info
        isSharedRoom:
          singleRoom.is_shared_room || singleRoom.room_type === "shared_room",
        availableBeds: singleRoom.available_beds,
        preferredGender: singleRoom.preferred_gender,
        preferredTenant: singleRoom.preferred_tenant,
      };
    }

    return {
      beds: total_bedrooms || 0,
      baths: total_washrooms || 0,
      rooms: null,
      area: property_size ? `${property_size} sq ft` : null,
      displayStrategy: "property",
    };
  };

  const getRoomDetailsForDisplay = () => {
    if (!room_details || room_details.length === 0) return [];

    return room_details.map((room) => ({
      ...room,
      formattedPrice: formatPrice(room.rent_price, rent_currency),
      formattedDate: formatDate(room.available_from_date),
      rentDuration: room.rent_duration?.replace("_", " ") || "Flexible",
    }));
  };
  // if(room_details)
  let availableFrom = "Flexible";
  if (rental_type !== "entire_property") {
    availableFrom =
      room_details
        ?.map((room) => new Date(room.available_from_date))
        ?.reduce(
          (earliest, current) => (current < earliest ? current : earliest),
          new Date(room_details?.[0]?.available_from_date)
        ) || "Flexible";
  } else {
    availableFrom = available_from_date;
  }

  const getAllAmenities = () => {
    const propertyAmenities = property_amenities || [];
    const roomAmenities =
      room_details?.flatMap((room) => room.room_amenities || []) || [];
    const combined = [...new Set([...propertyAmenities, ...roomAmenities])];
    return combined;
  };

  // Enhanced amenities organization
  const getAmenitiesBreakdown = () => {
    const propertyAmenities = property_amenities || [];
    const roomAmenities =
      room_details?.map((room) => ({
        roomId: room.room_number || room.id,
        amenities: room.room_amenities || [],
      })) || [];

    // Get common amenities across all rooms
    const commonRoomAmenities =
      roomAmenities.length > 0
        ? roomAmenities.reduce((common, room) => {
            if (common.length === 0) return room.amenities;
            return common.filter((amenity) => room.amenities.includes(amenity));
          }, [])
        : [];

    return {
      property: propertyAmenities,
      rooms: roomAmenities,
      common: commonRoomAmenities,
      all: getAllAmenities(),
    };
  };

  // Enhanced media aggregation
  const getMediaBreakdown = () => {
    const propertyPhotos = property_photos || [];
    const propertyVideos = property_videos || [];

    const roomMedia =
      room_details?.map((room) => ({
        roomId: room.room_number || room.id,
        photos: room.room_photos || [],
        videos: room.room_videos || [],
      })) || [];

    const allRoomPhotos =
      room_details?.flatMap((room) => room.room_photos || []) || [];
    const allRoomVideos =
      room_details?.flatMap((room) => room.room_videos || []) || [];

    return {
      property: {
        photos: propertyPhotos,
        videos: propertyVideos,
      },
      rooms: roomMedia,
      combined: {
        photos: [...propertyPhotos, ...allRoomPhotos],
        videos: [...propertyVideos, ...allRoomVideos],
      },
    };
  };

  const pricing = getPricingInfo();
  const bedBathInfo = getBedBathInfo();
  const roomComposition = analyzeRoomComposition();
  const amenitiesBreakdown = getAmenitiesBreakdown();
  const mediaBreakdown = getMediaBreakdown();

  // Generate enhanced title based on rental type and room composition
  const generateEnhancedTitle = () => {
    if (title) return title;

    const location = getLocationString(address);

    if (rental_type === "entire_property") {
      return `Entire property in ${location}`;
    } else if (rental_type === "multiple_rooms") {
      if (roomComposition.isMixedProperty) {
        return `Multiple rooms available in ${location}`;
      } else if (roomComposition.isSharedProperty) {
        return `Shared rooms available in ${location}`;
      } else {
        return `Single rooms available in ${location}`;
      }
    } else if (rental_type === "single_room") {
      if (roomComposition.isSharedProperty) {
        return `Shared room available in ${location}`;
      } else {
        return `Single room available in ${location}`;
      }
    }

    return `${rental_type?.replace("_", " ")} in ${location}`;
  };

  return {
    id,
    title: generateEnhancedTitle(),
    overview: overview || "",
    location: getLocationString(address),
    fullAddress: address,
    coordinates: {
      lat: property.latitude || 0,
      lng: property.longitude || 0,
    },
    pricing,
    bedBathInfo,
    propertySize: property_size ? `${property_size} sq ft` : null,
    availableFrom: formatDate(availableFrom),
    rentDuration: rent_duration?.replace("_", " ") || "Flexible",
    sublease,
    rentalType: rental_type,
    propertyType: property_type,

    // Enhanced Media with room-level support
    photos:
      mediaBreakdown.combined.photos.length > 0
        ? mediaBreakdown.combined.photos
        : property_photos.length > 0
        ? property_photos
        : [],
    videos:
      mediaBreakdown.combined.videos.length > 0
        ? mediaBreakdown.combined.videos
        : property_videos,

    // Media breakdown for advanced usage
    mediaBreakdown: mediaBreakdown,

    // Enhanced Amenities & Bills
    amenities: property_amenities, // Keep original for backward compatibility
    allAmenities: getAllAmenities(),
    amenitiesBreakdown: amenitiesBreakdown, // New detailed breakdown
    billsIncluded: bills_included,

    // Enhanced Preferences & Rules (room-level support)
    preferences: {
      smoking: preferences?.smoking || "not_specified",
      drinking: preferences?.drinking || "not_specified",
      furnished: preferences?.furnished || "not_specified",
      petPolicy: preferences?.pet_policy || "not_specified",
    },

    // Room specific data (enhanced)
    roomDetails: getRoomDetailsForDisplay(),
    roomComposition: roomComposition, // New detailed room analysis

    // Location & Nearby
    nearbyPlaces: nearby_places,
    cityCenterInfo: city_center_info,

    // Meta
    postedBy: posted_by?.name || "Property Owner",
    postedByUserId: property?.user_id,
    detailsVerified: posted_by?.detailsVerified || false,
    viewCount: view_count || 0,
    wishlistCount: wishlist_count || 0,
    isWishlisted: is_wishlisted,
    tenantQuestions: tenant_questions,

    // Share URL
    shareUrl: `${
      typeof window !== "undefined" ? window.location.origin : ""
    }/rentals/posting/${id}`,

    // Contact and interaction data
    contactInfo: {
      canContact: true,
      showPhoneNumber: false, // Will be determined by user preferences
      showEmail: false, // Will be determined by user preferences
    },

    // Property stats for display
    propertyStats: {
      viewCount: view_count || 0,
      status: PostStatus || "unknown",
      wishlistCount: wishlist_count || 0,
      isActive: property.status === "active",
      isNew:
        new Date(property.created_at || Date.now()) >
        new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      isPromoted: property.is_boosted || false,
    },

    // Enhanced location data
    locationDetails: {
      fullAddress: address
        ? `${address.house_no || ""} ${address.address_details || ""}, ${
            address.city || ""
          }, ${address.state || ""} ${address.zip_code || ""}`.trim()
        : null,
      neighborhood: address?.address_details || null,
      zipCode: address?.zip_code || null,
    },

    // Enhanced metadata for component decision making
    metadata: {
      rentalType: rental_type,
      propertyType: property_type,
      isSharedRoomProperty: roomComposition.isSharedProperty,
      isMixedRoomProperty: roomComposition.isMixedProperty,
      hasMultipleRooms: roomComposition.totalRoomCount > 1,
      displayStrategy: bedBathInfo.displayStrategy,
      roomCount: roomComposition.totalRoomCount,
      sharedRoomCount: roomComposition.sharedCount,
      singleRoomCount: roomComposition.singleCount,
      hasSharedRooms: detectSharedRoomProperty(),
      sublease,
      preferences,
      location: address,
      fullAmenities: property_amenities,
    },

    // Raw data for advanced usage
    rawData: property,
    user_id,
  };
};

// Backward compatibility helper functions
export const transformPropertyForRentalCard = (transformedData) => {
  if (!transformedData) return null;

  // Extract legacy card props from the new unified schema
  return {
    id: transformedData.id,
    title: transformedData.title,
    images: transformedData.photos || [],
    distance:
      transformedData.cityCenterInfo?.driving?.distance ||
      transformedData.cityCenterInfo?.walking?.distance ||
      "",
    beds: transformedData.bedBathInfo?.beds || 0,
    baths: transformedData.bedBathInfo?.baths || 0,
    area:
      transformedData.bedBathInfo?.area || transformedData.propertySize || "",
    price: transformedData.pricing?.displayText || "Contact for pricing",
    isPromoted: transformedData.propertyStats?.isPromoted || false,
    isNew: transformedData.propertyStats?.isNew || false,
    isWishlisted: transformedData.isWishlisted || false,
    redirectUrl: transformedData.shareUrl,
    amenities: transformedData.amenities?.slice(0, 4) || [],
    postedBy: transformedData.postedBy,
    distanceMetrics: {
      car: transformedData.cityCenterInfo?.driving?.duration || "",
      bicycle: transformedData.cityCenterInfo?.bicycling?.duration || "",
      walk: transformedData.cityCenterInfo?.walking?.duration || "",
    },
    propertyType: transformedData.propertyType,
    rentalType: transformedData.rentalType,

    // Pass through the new schema data for enhanced components
    transformedData: transformedData,
    roomComposition: transformedData.roomComposition,
    pricing: transformedData.pricing,
    bedBathInfo: transformedData.bedBathInfo,
    metadata: transformedData.metadata,
  };
};

// Helper to determine if a property should be displayed as shared room
export const isSharedRoomProperty = (property) => {
  if (!property) return false;

  // Check room details for shared rooms
  if (property.room_details && property.room_details.length > 0) {
    return property.room_details.some(
      (room) => room.is_shared_room === true || room.room_type === "shared_room"
    );
  }

  return false;
};

// Helper to get appropriate pricing for different rental types
export const getPropertyPricing = (property) => {
  if (!property) return { price: 0, displayText: "Contact for pricing" };

  const {
    rental_type,
    rent_price,
    rent_starts_from,
    rent_currency = "USD",
    room_details = [],
  } = property;

  const formatPrice = (price, currency = "USD") => {
    if (!price || price === 0) return "Contact for pricing";
    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
    return formatter.format(price);
  };

  switch (rental_type) {
    case "entire_property":
      return {
        price: rent_price,
        displayText: rent_price
          ? formatPrice(rent_price, rent_currency)
          : "Contact for pricing",
      };

    case "multiple_rooms":
      const basePrice =
        rent_starts_from ||
        (room_details.length > 0
          ? Math.min(
              ...room_details
                .filter((r) => r.rent_price)
                .map((r) => r.rent_price)
            )
          : null);
      return {
        price: basePrice,
        displayText: basePrice
          ? `Starting from ${formatPrice(basePrice, rent_currency)}`
          : "Contact for pricing",
      };

    case "single_room":
      if (room_details.length > 0 && room_details[0].rent_price) {
        return {
          price: room_details[0].rent_price,
          displayText: formatPrice(room_details[0].rent_price, rent_currency),
        };
      }
      break;
  }

  return {
    price: rent_price || rent_starts_from || 0,
    displayText: "Contact for pricing",
  };
};

// Helper to get bed/bath info for different rental types
export const getPropertyBedBathInfo = (property) => {
  if (!property) return { beds: 0, baths: 0 };

  const {
    rental_type,
    total_bedrooms,
    total_washrooms,
    room_details = [],
  } = property;

  switch (rental_type) {
    case "entire_property":
      return {
        beds: total_bedrooms || 0,
        baths: total_washrooms || 0,
        area: property.property_size ? `${property.property_size} sq ft` : null,
      };

    case "single_room":
      if (room_details.length > 0) {
        const room = room_details[0];
        return {
          beds: room.total_beds || 0,
          baths: room.bath_type?.replace("_", " ") || "Shared",
          area: room.room_size ? `${room.room_size} sq ft` : null,
          isShared: room.is_shared_room || room.room_type === "shared_room",
        };
      }
      break;

    case "multiple_rooms":
      return {
        beds: "varies",
        baths: total_washrooms || room_details.length || 0,
        rooms: {
          total: room_details.length,
          shared: room_details.filter(
            (r) => r.is_shared_room || r.room_type === "shared_room"
          ).length,
          single: room_details.filter(
            (r) => !r.is_shared_room && r.room_type !== "shared_room"
          ).length,
        },
      };
  }

  return {
    beds: total_bedrooms || 0,
    baths: total_washrooms || 0,
  };
};

// Quick transform function for legacy components that need immediate data
export const quickTransformForCard = (apiResponse) => {
  const transformed = transformPropertyPostingForCard(apiResponse);
  if (!transformed) return null;

  return transformPropertyForRentalCard(transformed);
};

export const transformPropertySeekingForCard = (propertySeekingData) => {
  if (!propertySeekingData?.data?.propertySeeking) return null;

  const propertyData = propertySeekingData.data.propertySeeking;

  const {
    id,
    title,
    overview,
    preferred_location,
    rent_budget,
    preferred_move_in_date,
    stay_duration,
    required_amenities = [],
    preferred_gender,
    seeking_type = [],
    property_type = [],
    posted_by,
    posted_on,
    is_boosted,
    status,
    preferred_no_of_people,
    user_id,
  } = propertyData;

  const formatDate = (dateString) => {
    if (!dateString) return "Not specified";
    try {
      const date = new Date(dateString);
      const formatter = new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      return formatter.format(date);
    } catch {
      return "Not specified";
    }
  };

  const PostStatus = status;

  const formatBudget = (budget) => {
    if (!budget) return "Not specified";
    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
    return `${formatter.format(budget)}`;
  };

  const formatSeekingTypes = (types) => {
    if (!types || types.length === 0) return "Any room type";
    const typeMap = {
      single_room: "Single Room",
      shared_room: "Shared Room",
      entire_property: "Entire Property",
      multiple_rooms: "Multiple Rooms",
    };
    return types.map((type) => typeMap[type] || type).join(", ");
  };

  const formatStayDuration = (duration) => {
    if (!duration) return "Flexible";
    const durationMap = {
      "6_months": "6 Months",
      "1_year": "1 Year",
      long_term: "Long Term",
      short_term: "Short Term",
    };
    return durationMap[duration] || duration;
  };

  const formatGender = (gender) => {
    if (!gender) return "Any";
    const genderMap = {
      male: "Male",
      female: "Female",
      any: "Any",
    };
    return genderMap[gender] || gender;
  };

  const generateTitle = () => {
    if (title) return title;

    if (seeking_type.length > 0) {
      const roomType = formatSeekingTypes(seeking_type);
      return `Looking For ${roomType}`;
    }

    return "Looking For A Place";
  };

  const formatLocation = (location) => {
    if (!location) return "Location Flexible";
    if (
      location.city &&
      location.locations &&
      Array.isArray(location.locations)
    ) {
      if (location.locations.length > 0) {
        const locationNames = location.locations
          .map((loc) => loc.name)
          .join(", ");
        return `${locationNames}, ${location.city}`;
      }
      return location.city;
    }
    if (typeof location === "string") {
      return location;
    }
    if (location.city) {
      return location.city;
    }
    return "Location Flexible";
  };

  return {
    id,
    title: generateTitle(),
    location: formatLocation(preferred_location),
    overview: overview || "",
    amenities: required_amenities,
    rentalType: formatSeekingTypes(seeking_type), // Keep for backward compatibility
    seekingTypes: seeking_type || [], // Raw array for individual Tags
    moveInDate: formatDate(preferred_move_in_date),
    leaseType: formatStayDuration(stay_duration),
    preferredTenant: formatGender(preferred_gender),
    paymentFrequency: "Monthly",
    status: PostStatus || "unknown",
    budget: formatBudget(rent_budget),
    postedBy: posted_by?.name || "Anonymous",
    postedByUserId: propertyData?.user_id,
    detailsVerified: posted_by?.detailsVerified || false,
    postedOn: formatDate(posted_on),
    isWishlisted: propertyData.is_wishlisted || false,
    isPromoted: is_boosted || false,
    shareUrl: `${
      typeof window !== "undefined" ? window.location.origin : ""
    }/rentals/seeking/${id}`,
    pageType: "seeking",
    metadata: {
      rawData: propertyData,
      numberOfPeople: preferred_no_of_people,
      propertyTypes: property_type,
    },
    user_id,
  };
};

// Travel Companion Seeking Transformer
export const transformTravelCompanionSeekingForCard = (companionData) => {
  if (!companionData) return null;
  // console.log("jseytyuqw",companionData)
  const {
    id,
    title,
    travelcompanion_name,
    passenger_name,
    age,
    gender,
    from,
    to,
    airline_name,
    flexible_airline,
    is_ticket_booked,
    companion_preferences,
    languages_known = [],
    status,
    posted_by,
    posted_on,
    is_boosted,
    post_expires_at,
    user_id,
  } = companionData;

  // Utility functions for travel companion data
  const formatDate = (dateString) => {
    if (!dateString) return "Flexible";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return "";
    return timeString;
  };

  const formatDestination = (destinationObj) => {
    if (!destinationObj) return "Anywhere";
    return destinationObj.city || destinationObj.airport_code || "Unknown";
  };

  const generateTitle = () => {
    const name = title;

    return name;
  };

  const formatRoute = () => {
    if (!from || !to) return "Route not specified";
    return `${from.city || from.airport_code} → ${to.city || to.airport_code}`;
  };

  const formatFlightDetails = () => {
    const details = [];
    if (from?.date) {
      details.push(
        `Departure: ${formatDate(from.date)} ${
          from.time ? `at ${from.time}` : ""
        }`
      );
    }
    if (to?.date) {
      details.push(
        `Arrival: ${formatDate(to.date)} ${to.time ? `at ${to.time}` : ""}`
      );
    }
    if (airline_name) {
      details.push(`Airline: ${airline_name}`);
    }
    return details;
  };

  return {
    id,
    title: generateTitle(),
    overview: companion_preferences?.notes || "Looking for a travel companion",
    travelerName: passenger_name || travelcompanion_name,
    passengerName: passenger_name || travelcompanion_name, // Keep for backward compatibility
    age: age,
    gender: gender,
    route: formatRoute(),
    from: from,
    to: to,
    fromDestination: formatDestination(from),
    toDestination: formatDestination(to),
    departureDate: formatDate(from?.date),
    fromDate: formatDate(from?.date), // Keep for backward compatibility
    toDate: formatDate(to?.date),
    fromTime: formatTime(from?.time),
    toTime: formatTime(to?.time),
    airlineName: airline_name || "No preference",
    flexibleAirline: flexible_airline,
    isTicketBooked: is_ticket_booked,
    flightDetails: formatFlightDetails(),
    companionPreferences: companion_preferences, // Raw object for component usage
    languages: Array.isArray(languages_known) ? languages_known : [],
    postedBy: posted_by?.name || "Anonymous",
    postedByUserId: companionData?.user_id,
    verified: posted_by?.verified || false,
    postedOn: formatDate(posted_on),
    isPromoted: is_boosted || false,
    isWishlisted: companionData.is_wishlisted || false,
    status: status || "active",
    expiresAt: formatDate(post_expires_at),
    shareUrl: `${
      typeof window !== "undefined" ? window.location.origin : ""
    }/travel-companion/seeking/${id}`,
    pageType: "travel-companion-seeking",
    metadata: {
      rawData: companionData,
      from: from,
      to: to,
      companion_preferences: companion_preferences,
    },
    user_id,
  };
};

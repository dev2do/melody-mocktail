import { toast } from "react-toastify";


/**
 * Validates travel companion form data before opening payment component
 * Returns { isValid: boolean, errors: string[] }
 */
export const validateTravelCompanionBeforePost = (formData) => {
  const errors = [];

  // Basic Information validation
  if (!formData.travelcompanion_name?.trim()) {
    errors.push("Travel companion name is required");
  }

  if (!formData.passenger_name?.trim()) {
    errors.push("Passenger name is required");
  }

  if (!formData.age || formData.age < 1 || formData.age > 120) {
    errors.push("Valid age is required (1-120)");
  }

  if (!formData.gender?.trim()) {
    errors.push("Gender is required");
  }

  // From location validation
  if (!formData.from?.city?.trim()) {
    errors.push("Departure city is required");
  }

  if (!formData.from?.airport_code?.trim()) {
    errors.push("Departure airport code is required");
  }

  if (!formData.from?.airport_name?.trim()) {
    errors.push("Departure airport name is required");
  }

  if (!formData.from?.datetime) {
    errors.push("Departure date and time is required");
  }

  // To location validation  
  if (!formData.to?.city?.trim()) {
    errors.push("Destination city is required");
  }

  if (!formData.to?.airport_code?.trim()) {
    errors.push("Destination airport code is required");
  }

  if (!formData.to?.airport_name?.trim()) {
    errors.push("Destination airport name is required");
  }

  if (!formData.to?.datetime) {
    errors.push("Arrival date and time is required");
  }

  // Location validation: Departure and arrival cities cannot be the same
  if (formData.from?.city?.trim() && formData.to?.city?.trim()) {
    if (formData.from.city.trim().toLowerCase() === formData.to.city.trim().toLowerCase()) {
      errors.push("Departure and arrival cities cannot be the same");
    }
  }

  // Date validation: To Date cannot be before From Date
  if (formData.from?.datetime && formData.to?.datetime) {
    const fromDate = new Date(formData.from.datetime);
    const toDate = new Date(formData.to.datetime);
    
    if (toDate < fromDate) {
      errors.push("Arrival date cannot be before departure date");
    }
  }

  // Airline information validation
  if (formData.flexible_airline === null || formData.flexible_airline === undefined) {
    errors.push("Flexible airline preference is required");
  }

  // If not flexible with airline, airline name is required
  if (formData.flexible_airline === false && !formData.airline_name?.trim()) {
    errors.push("Airline name is required when not flexible with airline");
  }

  // Companion preferences validation
  if (!formData.companion_preferences) {
    errors.push("Companion preferences are required");
  } else {
    const prefs = formData.companion_preferences;
    const hasAnyPreference = prefs.share_luggage ||
      prefs.elderly_assistance ||
      prefs.general_companionship ||
      prefs.checkin_transit_help;

    if (!hasAnyPreference) {
      errors.push("At least one companion preference must be selected");
    }
    if (prefs.preferred_age_group && !['18-25', '25-35', '26-35','35-45','45-55','50+'].includes(prefs.preferred_age_group)) {
      errors.push("Invalid preferred age group selected");
    }
    // Validate preferred gender if provided
    if (prefs.preferred_gender && !['male', 'female', 'no_preference'].includes(prefs.preferred_gender)) {
      errors.push("Invalid preferred gender selected");
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Shows validation errors as toast messages
 */
export const showValidationErrors = (errors) => {
  errors.forEach(error => {
    toast.error(error);
  });
};

/**
 * Validates property seeking form data before opening payment component
 * Returns { isValid: boolean, errors: string[] }
 */
export const validatePropertySeekingBeforePost = (formData) => {
  const errors = [];
  // Required field validation
  if (!formData.propertyseeking_name?.trim()) {
    errors.push("Property seeking name is required");
  }

  // Property type validation
  if (!formData.property_type || !Array.isArray(formData.property_type) || formData.property_type.length === 0) {
    errors.push("At least one property type must be selected");
  }

  // Seeking type validation
  if (!formData.seeking_type || !Array.isArray(formData.seeking_type) || formData.seeking_type.length === 0) {
    errors.push("At least one seeking type must be selected");
  }

  // Preferred location validation
  if (!formData.preferred_location?.city?.trim()) {
    errors.push("Preferred city is required");
  }
  if (!formData?.preferred_no_of_people) {
    errors.push("No of people required");
  }
  // Validate locations array
  if (!formData.preferred_location?.locations || !Array.isArray(formData.preferred_location.locations) || formData.preferred_location.locations.length === 0) {
    errors.push("At least one preferred location must be selected");
  } else {
    // Validate each location
    formData.preferred_location.locations.forEach((location, index) => {
      if (!location.name?.trim()) {
        errors.push(`Location ${index + 1}: Name is required`);
      }
      if (typeof location.latitude !== 'number' || location.latitude < -90 || location.latitude > 90) {
        errors.push(`Location ${index + 1}: Valid latitude is required`);
      }
      if (typeof location.longitude !== 'number' || location.longitude < -180 || location.longitude > 180) {
        errors.push(`Location ${index + 1}: Valid longitude is required`);
      }
    });

    // Limit to maximum 3 locations
    if (formData.preferred_location.locations.length > 3) {
      errors.push("Maximum 3 preferred locations are allowed");
    }
  }

  // Business logic validations
  if (formData.seeking_type && Array.isArray(formData.seeking_type)) {
    // Multiple rooms or entire property requires number_of_rooms
    // if ((formData.seeking_type.includes("multiple_rooms") || formData.seeking_type.includes("entire_property")) 
    //     && !formData.number_of_rooms) {
    //   errors.push("Number of rooms is required when seeking multiple rooms or entire property");
    // }

    // // Single room or multiple rooms requires room_type
    // if ((formData.seeking_type.includes("single_room") || formData.seeking_type.includes("multiple_rooms")) 
    //     && !formData.room_type) {
    //   errors.push("Room type is required when seeking single room or multiple rooms");
    // }
  }

  // Shared room requires preferred gender
  if (formData.room_type === "shared_room" && !formData.preferred_gender) {
    errors.push("Preferred gender is required when room type is shared room");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Main validation function for travel companion to call before opening PostBuyMultiStep
 * Returns true if validation passes and payment component should open
 */
export const validateTravelCompanionAndProceedToPayment = (formData) => {
  const validation = validateTravelCompanionBeforePost(formData);

  if (!validation.isValid) {
    showValidationErrors(validation.errors);
    return false;
  }

  return true;
};

/**
 * Validates property rental form data before opening payment component
 * Returns { isValid: boolean, errors: string[] }
 */
export const validatePropertyRentalBeforePost = (formData) => {
  const errors = [];

  // Required field validation
  if (!formData.property_name?.trim()) {
    errors.push("Property name is required");
  }

  if (!formData.property_type) {
    errors.push("Property type is required");
  }

  if (!formData.rental_type) {
    errors.push("Rental type is required");
  }

  // Address validation
  if (!formData.address?.city?.trim()) {
    errors.push("City is required");
  }

  if (!formData.address?.state?.trim()) {
    errors.push("State is required");
  }


  // Rental type specific validations
  const rentalType = formData.rental_type;

  if (rentalType === "entire_property") {
    if (!formData.rent_price) {
      errors.push("Rent price is required for entire property");
    }
    if (!formData.property_size) {
      errors.push("Property size is required for entire property");
    }
    if (!formData.available_from_date) {
      errors.push("Available from date is required");
    }
    if (!formData.rent_duration) {
      errors.push("Rent duration is required");
    }
    if (!formData.total_bedrooms) {
      errors.push("Total bedrooms is required");
    }
    if (!formData.total_washrooms) {
      errors.push("Total washrooms is required");
    }
    if (!formData.property_amenities || formData.property_amenities.length === 0) {
      errors.push("At least one property amenity is required");
    }
    if (!formData.bills_included || formData.bills_included.length === 0) {
      errors.push("Bills included information is required");
    }
    if (!formData.property_photos || formData.property_photos.length === 0) {
      errors.push("At least one property photo is required");
    }
  }

  // Room-based rentals validation (single_room, shared_room, multiple_rooms)
  if (rentalType=="rooms" || rentalType === "single_room" || rentalType === "shared_room" || rentalType === "multiple_rooms") {
    if (!formData.room_details || formData.room_details.length === 0) {
      errors.push("At least one room is required for room-based rentals");
    } else {
      // Validate based on actual room count, not rental type
      if (formData.room_details.length === 1) {
        // Single room validation - validate the one room
        validateRoomDetails(formData.room_details[0], 1, errors);
      } else if (formData.room_details.length >= 2) {
        // Multiple rooms validation - validate each room
        formData.room_details.forEach((room, index) => {
          validateRoomDetails(room, index + 1, errors);
        });
      }
    }
  }
  // Preferences validation (required for all room types except entire_property)
  if (rentalType == "entire_property") {
    if (!formData.preferences) {
      errors.push("Preferences are required");
    } else {
      if (formData.preferences.smoking === null || formData.preferences.smoking === undefined || formData.preferences.smoking === "") {
        errors.push("Smoking preference is required");
      }
      if (formData.preferences.drinking === null || formData.preferences.drinking === undefined || formData.preferences.drinking === "") {
        errors.push("Drinking preference is required");
      }
      if (formData.preferences.pet_policy === null || formData.preferences.pet_policy === undefined || formData.preferences.pet_policy === "") {
        errors.push("Pet policy is required");
      }
      if (formData.preferences.furnished === null || formData.preferences.furnished === undefined || formData.preferences.furnished === "") {
        errors.push("Furnished is required");
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Helper function to validate room details
 */
const validateRoomDetails = (room, roomNumber, errors) => {
  if (!room.room_number?.trim()) {
    errors.push(`Room ${roomNumber}: Room number is required`);
  }
  if (!room.room_size) {
    errors.push(`Room ${roomNumber}: Room size is required`);
  }
  if (!room.room_type) {
    errors.push(`Room ${roomNumber}: Room type is required`);
  }
  if (!room.available_from_date) {
    errors.push(`Room ${roomNumber}: Available from date is required`);
  }
  if (!room.rent_price) {
    errors.push(`Room ${roomNumber}: Rent price is required`);
  }
  if (!room.rent_duration) {
    errors.push(`Room ${roomNumber}: Rent duration is required`);
  }
  if (!room.bath_type) {
    errors.push(`Room ${roomNumber}: Bath type is required`);
  }
  if (!room.room_amenities || room.room_amenities.length === 0) {
    errors.push(`Room ${roomNumber}: At least one room amenity is required`);
  }
  if (!room.room_photos || room.room_photos.length === 0) {
    errors.push(`Room ${roomNumber}: At least one room photo is required`);
  }
  if (!room.preferred_tenant) {
    errors.push(`Room ${roomNumber}: Preferred tenant type is required`);
  }
  if (!room.preferred_gender) {
    errors.push(`Room ${roomNumber}: Preferred gender is required`);
  }
  if (!room.furnished) {
    errors.push(`Room ${roomNumber}: Furnished status is required`);
  }
  if (room.sublease === undefined || room.sublease === null) {
    errors.push(`Room ${roomNumber}: Sublease information is required`);
  }
  if (!room.total_beds) {
    errors.push(`Room ${roomNumber}: Total beds is required`);
  }

  // Shared room specific validation
  if (room.room_type === "shared_room" && !room.available_beds) {
    errors.push(`Room ${roomNumber}: Available beds is required for shared room`);
  }
};

/**
 * Main validation function for property seeking to call before opening PostBuyMultiStep
 * Returns true if validation passes and payment component should open
 */
export const validatePropertySeekingAndProceedToPayment = (formData) => {
  const validation = validatePropertySeekingBeforePost(formData);

  if (!validation.isValid) {
    showValidationErrors(validation.errors);
    return false;
  }

  return true;
};

/**
 * Main validation function for property rental to call before opening PostBuyMultiStep
 * Returns true if validation passes and payment component should open
 */
export const validatePropertyRentalAndProceedToPayment = (formData) => {
  const validation = validatePropertyRentalBeforePost(formData);

  if (!validation.isValid) {
    showValidationErrors(validation.errors);
    return false;
  }

  return true;
};
  export const getFieldDisplayName = (fieldName) => {
    const fieldMap = {
      // Common fields
      rent_price: "Rent Price",
      property_size: "Property Size",
      available_from_date: "Available From",
      sublease: "Sublease",
      total_bedrooms: "Bedrooms",
      total_washrooms: "Washrooms",
      title: "Title",
      overview: "Overview",
      stay_duration: "Stay Duration",
      rent_duration: "Rent Duration",
      property_amenities: "Amenities",
      bills_included: "Bills Included",
      preferences: "Preferences",
      tenant_questions: "Tenant Questions",

      // Property seeking fields
      rent_budget: "Rent Budget",
      preferred_move_in_date: "Preferred Move-in Date",
      required_amenities: "Required Amenities",
      preferred_no_of_people: "Number of People",
      number_of_rooms: "Number of Rooms",
      preferred_gender: "Preferred Gender",
      preferred_location: "Preferred Location",
      seeking_type: "Seeking Type",

      // Travel companion fields
      travelcompanion_name: "Travel Companion Name",
      passenger_name: "Passenger Name",
      age: "Age",
      gender: "Gender",
      is_ticket_booked: "Ticket Booked",
      from: "From",
      to: "To",
      flexible_airline: "Flexible Airline",
      airline_name: "Airline Name",
      companion_preferences: "Companion Preferences",
    };

    return fieldMap[fieldName] || fieldName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

   // Helper function to get status color
  export const getStatusColor = (status) => {
    const statusColors = {
      under_review: "bg-yellow-100 text-yellow-800 border-yellow-200",
      approved: "bg-green-100 text-green-800 border-green-200",
      rejected: "bg-red-100 text-red-800 border-red-200",
    };

    return statusColors[status] || "bg-gray-100 text-gray-800 border-gray-200";
  };
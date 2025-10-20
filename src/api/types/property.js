export const PropertyTypes = {
  APARTMENT: 'apartment',
  CONDO: 'condo',
  SINGLE_FAMILY_HOUSE: 'single_family_house',
  TOWN_HOUSE: 'town_house',
  STUDIO: 'studio',
};

export const RentalTypes = {
  ENTIRE_PROPERTY: 'entire_property',
  SINGLE_ROOM: 'single_room',
  SHARED_ROOM: 'shared_room',
  MULTIPLE_ROOMS: 'multiple_rooms',
};

export const SortOptions = {
  NEWEST_FIRST: 'newest_first',
  RENT_LOW_TO_HIGH: 'rent_low_to_high',
  RENT_HIGH_TO_LOW: 'rent_high_to_low',
  AVAILABLE_DATE_EARLIEST: 'available_date_earliest',
  MOVE_IN_DATE_EARLIEST: 'move_in_date_earliest',
  TRAVEL_DATE_EARLIEST: 'travel_date_earliest',
};

export const SortOrder = {
  ASC: 'asc',
  DESC: 'desc',
};

export const RentDuration = {
  ONE_MONTH: '1_month',
  THREE_MONTHS: '3_months',
  SIX_MONTHS: '6_months',
  TWELVE_MONTHS: '12_months',
  EIGHTEEN_MONTHS: '18_months',
  TWENTY_FOUR_MONTHS: '24_months',
};

export const PropertyStatus = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  PENDING: 'pending',
  EXPIRED: 'expired',
};

export const PreferredTenant = {
  STUDENT: 'student',
  WORKING: 'working',
  FAMILY: 'family',
  ANY: 'any',
};

export const SmokingPolicy = {
  ALLOWED: 'allowed',
  NOT_ALLOWED: 'not_allowed',
  OUTDOOR_ONLY: 'outdoor_only',
};

export const DrinkingPolicy = {
  ALLOWED: 'allowed',
  NOT_ALLOWED: 'not_allowed',
  SOCIAL_ONLY: 'social_only',
};

export const FurnishedStatus = {
  FULLY_FURNISHED: 'fully_furnished',
  PARTLY_FURNISHED: 'partly_furnished',
  UNFURNISHED: 'unfurnished',
};

export const PetPolicy = {
  ALLOWED: 'allowed',
  NOT_ALLOWED: 'not_allowed',
  CATS_ONLY: 'cats_only',
  DOGS_ONLY: 'dogs_only',
  SMALL_PETS_ONLY: 'small_pets_only',
};

export const defaultPropertyFilters = {
  property_type: PropertyTypes.CONDO,
  rental_type: RentalTypes.ENTIRE_PROPERTY,
  city: 'chicago',
  radius: 50,
  latitude: 41.9227,
  longitude: -87.6481,
  available_from_date: '2025-07-16',
  min_price: 600,
  max_price: 1000,
  sublease: true,
  lease_duration: RentDuration.TWELVE_MONTHS,
  sort_by: SortOptions.NEWEST_FIRST,
  sort_order: SortOrder.DESC,
  page: 1,
  limit: 10,
};

export const validatePropertyData = (property) => {
  const errors = [];

  if (!property.title || property.title.trim().length === 0) {
    errors.push('Title is required');
  }

  if (!property.property_type || !Object.values(PropertyTypes).includes(property.property_type)) {
    errors.push('Valid property type is required');
  }

  if (!property.rental_type || !Object.values(RentalTypes).includes(property.rental_type)) {
    errors.push('Valid rental type is required');
  }

  if (!property.rent_price || property.rent_price <= 0) {
    errors.push('Valid rent price is required');
  }

  if (!property.address || !property.address.city || !property.address.state) {
    errors.push('Complete address with city and state is required');
  }

  if (property.latitude && (property.latitude < -90 || property.latitude > 90)) {
    errors.push('Valid latitude is required');
  }

  if (property.longitude && (property.longitude < -180 || property.longitude > 180)) {
    errors.push('Valid longitude is required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validatePropertyFilters = (filters) => {
  const errors = [];

  if (filters.property_type && !Object.values(PropertyTypes).includes(filters.property_type)) {
    errors.push('Invalid property type');
  }

  if (filters.rental_type && !Object.values(RentalTypes).includes(filters.rental_type)) {
    errors.push('Invalid rental type');
  }

  if (filters.min_price && filters.min_price < 0) {
    errors.push('Minimum price cannot be negative');
  }

  if (filters.max_price && filters.max_price < 0) {
    errors.push('Maximum price cannot be negative');
  }

  if (filters.min_price && filters.max_price && filters.min_price > filters.max_price) {
    errors.push('Minimum price cannot be greater than maximum price');
  }

  if (filters.radius && (filters.radius < 1 || filters.radius > 100)) {
    errors.push('Radius must be between 1 and 100');
  }

  if (filters.page && filters.page < 1) {
    errors.push('Page number must be positive');
  }

  if (filters.limit && (filters.limit < 1 || filters.limit > 100)) {
    errors.push('Limit must be between 1 and 100');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
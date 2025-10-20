const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export const ENDPOINTS = {
  PROPERTY: {
    GET_PROPERTIES: '/api/v1/property/get',
    GET_PROPERTY_BY_ID: '/api/v1/property',
    CREATE_PROPERTY: '/api/v1/property/create',
    UPDATE_PROPERTY: '/api/v1/property/update',
    DELETE_PROPERTY: '/api/v1/property/delete',
    POPULAR_CITIES: '/api/v1/property/popular',
  },
  PROPERTY_SEEKING: {
    GET_PROPERTY_SEEKINGS: '/api/v1/property-seeking/get',
    GET_PROPERTY_SEEKING_BY_ID: '/api/v1/property-seeking',
  },
  USER: {
    PROFILE: '/api/v1/user/profile',
    UPDATE_PROFILE: '/api/v1/user/update',
  },
  AUTH: {
    LOGIN: '/api/v1/auth/login',
    REGISTER: '/api/v1/auth/register',
    LOGOUT: '/api/v1/auth/logout',
  }
};

export const buildPropertySearchUrl = (filters = {}) => {
  const baseUrl = `${API_BASE_URL}${ENDPOINTS.PROPERTY.GET_PROPERTIES}`;
  const queryParams = new URLSearchParams();

  if (filters.property_type) queryParams.append('property_type', filters.property_type);
  if (filters.rental_type) queryParams.append('rental_type', filters.rental_type);
  if (filters.city) queryParams.append('city', filters.city);
  if (filters.radius) queryParams.append('radius', filters.radius);
  if (filters.latitude) queryParams.append('latitude', filters.latitude);
  if (filters.longitude) queryParams.append('longitude', filters.longitude);
  if (filters.available_from_date) queryParams.append('available_from_date', filters.available_from_date);
  if (filters.min_price) queryParams.append('min_price', filters.min_price);
  if (filters.max_price) queryParams.append('max_price', filters.max_price);
  if (filters.sublease !== undefined) queryParams.append('sublease', filters.sublease);
  if (filters.rent_duration) queryParams.append('rent_duration', filters.rent_duration);
  if (filters.sort_by) queryParams.append('sort_by', filters.sort_by);
  if (filters.sort_order) queryParams.append('sort_order', filters.sort_order);
  if (filters.page) queryParams.append('page', filters.page);
  if (filters.limit) queryParams.append('limit', filters.limit);

  return queryParams.toString() ? `${baseUrl}?${queryParams.toString()}` : baseUrl;
};

export const buildPropertyByIdUrl = (propertyId) => {
  return `${API_BASE_URL}${ENDPOINTS.PROPERTY.GET_PROPERTY_BY_ID}/${propertyId}`;
};

export const buildPropertySeekingSearchUrl = (filters = {}) => {
  const baseUrl = `${API_BASE_URL}${ENDPOINTS.PROPERTY_SEEKING.GET_PROPERTY_SEEKINGS}`;
  const queryParams = new URLSearchParams();

  if (filters.user_type) queryParams.append('user_type', filters.user_type);
  if (filters.property_type) queryParams.append('property_type', filters.property_type);
  if (filters.city) queryParams.append('city', filters.city);
  if (filters.min_budget) queryParams.append('min_budget', filters.min_budget);
  if (filters.max_budget) queryParams.append('max_budget', filters.max_budget);
  if (filters.stay_duration) queryParams.append('stay_duration', filters.stay_duration);
  if (filters.shared_room) queryParams.append('shared_room', filters.shared_room);
  if (filters.preferred_gender) queryParams.append('preferred_gender', filters.preferred_gender);
  if (filters.move_in_date) queryParams.append('move_in_date', filters.move_in_date);
  if (filters.latitude) queryParams.append('latitude', filters.latitude);
  if (filters.longitude) queryParams.append('longitude', filters.longitude);
  if (filters.sort_by) queryParams.append('sort_by', filters.sort_by);
  if (filters.page) queryParams.append('page', filters.page);
  if (filters.limit) queryParams.append('limit', filters.limit);
  if (filters.radius) queryParams.append('radius', filters.radius);
  // rental_type can be comma-separated: "single_room,multiple_rooms"
  if (filters.rental_type) queryParams.append('rental_type', filters.rental_type);

  return queryParams.toString() ? `${baseUrl}?${queryParams.toString()}` : baseUrl;
};

export const buildPropertySeekingByIdUrl = (propertySeekingId) => {
  return `${API_BASE_URL}${ENDPOINTS.PROPERTY_SEEKING.GET_PROPERTY_SEEKING_BY_ID}/${propertySeekingId}`;
};

export default ENDPOINTS;
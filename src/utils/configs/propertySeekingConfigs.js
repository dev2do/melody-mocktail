import {
  Snowflake,
  Flame,
  Bath,
  Home,
  Sun,
  Shirt,
  Monitor,
  Armchair,
  Wifi,
  Refrigerator,
  Microwave,
  Tv,
  Calendar,
  Users,
  DollarSign
} from 'lucide-react';
import { FaBed, FaWifi, FaBuilding, FaParking, FaSwimmingPool, FaDumbbell, FaSnowflake, FaLock, FaCouch, FaUtensils, FaTv, FaShower, FaFan, FaHotTub, FaGamepad, FaDesktop, FaBook, FaSolarPanel, FaMusic, FaCamera, FaPhone, FaWater, FaFire, FaCoffee, FaShoppingCart, FaLeaf, FaWrench, FaLightbulb, FaThermometerHalf } from "react-icons/fa";
import { TbMicrowave, TbFridge } from "react-icons/tb";
import { MdOutlineBalcony, MdOutlineFireplace, MdOutlineStorage, MdOutlineCleaningServices, MdOutlinePets, MdOutlineElevator } from "react-icons/md";
import { formatDate, formatBudget } from '@/components/userDashbord/helpers/dashboardHelpers';

export const propertyTypeOptions = [
  { value: 'apartment', label: 'Apartment', icon: 'apartment.svg' },
  { value: 'condo', label: 'Condo', icon: 'condo.svg' },
  { value: 'single_family_home', label: 'Single Family House', icon: 'single_family_house.svg' },
  { value: 'townhouse', label: 'Town Home', icon: 'town_house.svg' }
];

export const seekingTypeOptions = [
  { value: 'single_room', label: 'Single Room', icon: 'single_room.svg' },
  { value: 'multiple_rooms', label: 'Multiple Rooms', icon: 'shared_room.svg' },
  { value: 'entire_property', label: 'Entire Property', icon: 'entire_property.svg' }
];

export const durationOptions = [
  { value: '3_months', label: '3M' },
  { value: '6_months', label: '6M' },
  { value: '12_months', label: '12M' }
];

export const genderOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'no_preference', label: 'No Preference' }
];

export const isSharedOptions = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' }
];

export const userTypeOptions = [
  { value: 'student', label: 'Student' },
  { value: 'working_professional', label: 'Working Professional' },
  { value: 'no_preference', label: 'No Preference' }
];

export const amenitiesOptions = [
  { value: 'air_conditioning', label: 'Air Conditioning', icon: Snowflake },
  { value: 'central_heating', label: 'Central Heating', icon: Flame },
  { value: 'private_bathroom', label: 'Private Bathroom', icon: Bath },
  { value: 'balcony', label: 'Balcony', icon: Home },
  { value: 'window', label: 'Window', icon: Sun },
  { value: 'closet', label: 'Closet', icon: Shirt },
  { value: 'desk', label: 'Desk', icon: Monitor },
  { value: 'chair', label: 'Chair', icon: Armchair },
  { value: 'wifi', label: 'WiFi', icon: Wifi },
  { value: 'refrigerator', label: 'Refrigerator', icon: Refrigerator },
  { value: 'microwave', label: 'Microwave', icon: Microwave },
  { value: 'tv_cable', label: 'TV/Cable', icon: Tv }
];

// Helper function to get label for seeking type
export const getSeekingTypeLabel = (value) => {
  const option = seekingTypeOptions.find(opt => opt.value === value);
  return option ? option.label : value || 'Any';
};

// Helper function to get label for property type
export const getPropertyTypeLabel = (value) => {
  const option = propertyTypeOptions.find(opt => opt.value === value);
  return option ? option.label : value || 'Any';
};

// Helper function to get label for gender
export const getGenderLabel = (value) => {
  const option = genderOptions.find(opt => opt.value === value);
  return option ? option.label : value || 'Any';
};

// Helper function to get label for user type
export const getUserTypeLabel = (value) => {
  const option = userTypeOptions.find(opt => opt.value === value);
  return option ? option.label : value || 'Any';
};

// Helper function to get label for duration
export const getDurationLabel = (value) => {
  const option = durationOptions.find(opt => opt.value === value);
  return option ? option.label : value || 'Any';
};

// Amenity icon mapping
export const getAmenityIcon = (amenity) => {
  const amenityLower = amenity.toLowerCase();

  if (amenityLower.includes('bed') || amenityLower.includes('bedroom')) return FaBed;
  if (amenityLower.includes('wifi') || amenityLower.includes('internet')) return FaWifi;
  if (amenityLower.includes('park') || amenityLower.includes('garage')) return FaParking;
  if (amenityLower.includes('pool') || amenityLower.includes('swimming')) return FaSwimmingPool;
  if (amenityLower.includes('gym') || amenityLower.includes('fitness')) return FaDumbbell;
  if (amenityLower.includes('ac') || amenityLower.includes('air conditioning') || amenityLower.includes('cooling')) return FaSnowflake;
  if (amenityLower.includes('heating') || amenityLower.includes('central_heating')) return FaFire;
  if (amenityLower.includes('bathroom') || amenityLower.includes('private_bathroom')) return FaShower;
  if (amenityLower.includes('security') || amenityLower.includes('safe')) return FaLock;
  if (amenityLower.includes('furnished') || amenityLower.includes('furniture') || amenityLower.includes('sofa')) return FaCouch;
  if (amenityLower.includes('kitchen') || amenityLower.includes('cooking')) return FaUtensils;
  if (amenityLower.includes('tv') || amenityLower.includes('television')) return FaTv;
  if (amenityLower.includes('elevator') || amenityLower.includes('lift')) return MdOutlineElevator;
  if (amenityLower.includes('balcony') || amenityLower.includes('terrace')) return MdOutlineBalcony;
  if (amenityLower.includes('fan') || amenityLower.includes('ventilation')) return FaFan;
  if (amenityLower.includes('hot tub') || amenityLower.includes('jacuzzi')) return FaHotTub;
  if (amenityLower.includes('game') || amenityLower.includes('entertainment')) return FaGamepad;
  if (amenityLower.includes('computer') || amenityLower.includes('desk')) return FaDesktop;
  if (amenityLower.includes('library') || amenityLower.includes('book')) return FaBook;
  if (amenityLower.includes('music') || amenityLower.includes('sound')) return FaMusic;
  if (amenityLower.includes('camera') || amenityLower.includes('surveillance')) return FaCamera;
  if (amenityLower.includes('phone') || amenityLower.includes('intercom')) return FaPhone;
  if (amenityLower.includes('water') || amenityLower.includes('plumbing')) return FaWater;
  if (amenityLower.includes('coffee') || amenityLower.includes('cafe')) return FaCoffee;
  if (amenityLower.includes('shopping') || amenityLower.includes('store')) return FaShoppingCart;
  if (amenityLower.includes('green') || amenityLower.includes('eco') || amenityLower.includes('plant')) return FaLeaf;
  if (amenityLower.includes('solar') || amenityLower.includes('energy')) return FaSolarPanel;
  if (amenityLower.includes('maintenance') || amenityLower.includes('repair')) return FaWrench;
  if (amenityLower.includes('light') || amenityLower.includes('lamp')) return FaLightbulb;
  if (amenityLower.includes('temperature') || amenityLower.includes('thermostat')) return FaThermometerHalf;
  if (amenityLower.includes('pet') || amenityLower.includes('animal')) return MdOutlinePets;
  if (amenityLower.includes('clean') || amenityLower.includes('housekeeping')) return MdOutlineCleaningServices;
  if (amenityLower.includes('fireplace') || amenityLower.includes('fire')) return MdOutlineFireplace;
  if (amenityLower.includes('storage') || amenityLower.includes('closet')) return MdOutlineStorage;
  if (amenityLower.includes('microwave') || amenityLower.includes('oven')) return TbMicrowave;
  if (amenityLower.includes('fridge') || amenityLower.includes('refrigerator')) return TbFridge;
  return FaBuilding;
};

// Property details configuration for dashboard cards
export const getPropertyDetails = (data) => {
  const moveInDate = data?.preferred_move_in_date || "";
  const gender = data?.preferred_gender || "Any";
  const budget = data?.rent_budget || "";
  const currency = data?.rent_currency || 'USD';
  const people = data?.preferred_no_of_people || "";

  return [
    { icon: Calendar, label: "Move in Date", value: formatDate(moveInDate) },
    { icon: Users, label: "Preferred Gender", value: getGenderLabel(gender) || "Any" },
    { icon: DollarSign, label: "Budget", value: formatBudget(budget, currency) },
    { icon: Users, label: "Total People", value: people || "Not specified" },
  ];
};
  export const steps = [
    {
      id: 'basic',
      label: 'Basic Information',
      requiredKeys: ['property_type', 'seeking_type', 'number_of_rooms']
    },
    {
      id: 'location',
      label: 'Location & Budget',
      requiredKeys: ['preferred_location', 'rent_budget']
    },
    {
      id: 'details',
      label: 'Additional Details',
      requiredKeys: ['preferred_move_in_date', 'stay_duration', 'required_amenities']
    },
  ];
   // Steps configuration for rental form
   export const stepsrentals = [
    {
      id: 'property-details',
      label: 'Property Details',
      requiredKeys: ['user_role', 'rental_type', 'property_type', 'title'],
      conditionalKeys: {
        'rental_type': {
          'single_room': ['room_details'],
          'multiple_rooms': ['room_details'],
          'rooms': ['room_details']
        }
      }
    },
    {
      id: 'location-amenities',
      label: 'Location & Amenities',
      requiredKeys: ['property_amenities', 'property_photos', 'bills_included', 'address']
    },
    {
      id: 'preferences',
      label: 'Preferences',
      requiredKeys: ['tenant_questions', 'preferences']
    }
  ]
  // Helper function to validate step completion
  export const validateStepCompletion = (stepId, formData) => {
    const step = stepsrentals.find(s => s.id === stepId);
    if (!step) return false;

    // Check required keys
    const hasRequiredKeys = step.requiredKeys.every(key => {
      if (key === 'address') {
        // Special validation for address object - check if it has required fields
        return formData[key] && 
               typeof formData[key] === 'object' && 
               Object.keys(formData[key]).length > 0 &&
               formData[key].city && 
               formData[key].country &&
               formData[key].house_no;
      }
      if (key === 'preferences') {
        // Special validation for preferences object
        return formData[key] && 
               typeof formData[key] === 'object' && 
               Object.keys(formData[key]).length > 0;
      }
      if (key === 'tenant_questions') {
        // Validate tenant_questions array
        return Array.isArray(formData[key]) && formData[key].length > 0;
      }
      if (key === 'property_amenities' || key === 'bills_included' || key === 'property_photos') {
        // Validate arrays
        return Array.isArray(formData[key]) && formData[key].length > 0;
      }
      if (key === 'available_from_date') {
        // Handle both string and Date object
        return formData[key] && formData[key] !== null && formData[key] !== '';
      }
      if (key === 'rent_price') {
        // Handle numeric values including 0
        return formData[key] !== null && formData[key] !== undefined && formData[key] !== '';
      }
      // Default validation for other fields
      return formData[key] && formData[key] !== '' && formData[key] !== null && formData[key] !== undefined;
    });

    // Check conditional keys based on rental_type
    let hasConditionalKeys = true;
    if (step.conditionalKeys && formData.rental_type) {
      const conditionalKeysForType = step.conditionalKeys.rental_type[formData.rental_type];
      if (conditionalKeysForType) {
        hasConditionalKeys = conditionalKeysForType.every(key => {
          if (key === 'room_details') {
            // Special validation for room_details array
            return Array.isArray(formData[key]) && 
                   formData[key].length > 0 &&
                   formData[key].every(room => 
                     room.room_number && 
                     room.room_type && 
                     (room.rent_price !== null && room.rent_price !== undefined) &&
                     room.available_from_date
                   );
          }
          if (Array.isArray(formData[key])) {
            return formData[key] && formData[key].length > 0;
          }
          return formData[key] && formData[key] !== '' && formData[key] !== null;
        });
      }
    }

    return hasRequiredKeys && hasConditionalKeys;
  };
  export const payloadRentalPost={
    user_role: '',
    post_type: '',
    property_type: '',
    rental_type: '',
    title: '',
    overview: '',
    status: '',
    available_from_date: '',
    property_size: '',
    rent_price: '',
    rent_currency: '',
    sublease: '',
    stay_duration: '',
    total_bedrooms: '',
    total_washrooms: '',
    rent_starts_from: '',
    total_rooms: '',
    total_shared_rooms: '',
    total_single_rooms: '',
    address: {},
    latitude: '',
    longitude: '',
    property_amenities: [],
    bills_included: [],
    preferred_tenant: '',
    preferences: {},
    tenant_questions: [],
    property_photos: [],
    property_videos: [],
    is_boosted: false,
    view_count: 0,
    viewed_by: [],
    wishlist_count: 0,
    room_details: [],
    is_wishlisted: false,
  }
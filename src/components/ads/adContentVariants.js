// Ad Content Variants
// Different ad content that can be used with BaseAdCard across all modules

export const AD_CONTENT_VARIANTS = {
  // Property & Rental Related Ads
  propertySearch: {
    title: "Find Your Perfect Home",
    description: "Discover thousands of rental properties in your area",
    buttonText: "Explore Now",
    icon: "🏠",
    background: "bg-gradient-to-br from-blue-400 to-blue-600",
    buttonColor: "bg-white text-blue-600 hover:bg-gray-100",
  },

  premiumProperties: {
    title: "Premium Properties",
    description: "Luxury rentals with exclusive amenities",
    buttonText: "View Luxury",
    icon: "✨",
    background: "bg-gradient-to-br from-purple-400 to-purple-600",
    buttonColor: "bg-white text-purple-600 hover:bg-gray-100",
  },

  movingServices: {
    title: "Moving Services",
    description: "Professional moving assistance available",
    buttonText: "Get Quote",
    icon: "📦",
    background: "bg-gradient-to-br from-green-400 to-green-600",
    buttonColor: "bg-white text-green-600 hover:bg-gray-100",
  },

  propertyInsurance: {
    title: "Property Insurance",
    description: "Protect your rental with comprehensive coverage",
    buttonText: "Learn More",
    icon: "🛡️",
    background: "bg-gradient-to-br from-orange-400 to-orange-600",
    buttonColor: "bg-white text-orange-600 hover:bg-gray-100",
  },

  // Travel Related Ads (structured for travel companion flight route layout)
  travelDeals: {
    title: "Flight Deals - 50% Off",
    description: "Limited time special offer",
    buttonText: "Book Now",
    icon: "✈️",
    fromCode: "NYC",
    toCode: "MIA", 
    fromCity: "New York",
    toCity: "Miami",
    fromDate: "Today Only",
    toDate: "Book Fast!",
    background: "bg-gradient-to-br from-cyan-400 to-cyan-600",
    buttonColor: "bg-[#ed426a] text-white hover:bg-[#d63957]",
  },

  travelInsurance: {
    title: "Travel Insurance",
    description: "Protect your journey",
    buttonText: "Get Coverage",
    icon: "🛡️",
    fromCode: "ANY",
    toCode: "ANY",
    fromCity: "Worldwide",
    toCity: "Coverage",
    fromDate: "Instant",
    toDate: "Protection",
    background: "bg-gradient-to-br from-indigo-400 to-indigo-600",
    buttonColor: "bg-[#ed426a] text-white hover:bg-[#d63957]",
  },

  airportTransfer: {
    title: "Airport Transfer",
    description: "Reliable ride service",
    buttonText: "Book Ride",
    icon: "🚗",
    fromCode: "HOME",
    toCode: "AIR",
    fromCity: "Your Location",
    toCity: "Airport",
    fromDate: "24/7 Service",
    toDate: "On Demand",
    background: "bg-gradient-to-br from-yellow-400 to-yellow-600",
    buttonColor: "bg-[#ed426a] text-white hover:bg-[#d63957]",
  },

  hotelDeals: {
    title: "Hotel Specials",
    description: "Best rates guaranteed",
    buttonText: "Find Hotels",
    icon: "🏨",
    fromCode: "CHK",
    toCode: "OUT",
    fromCity: "Check In",
    toCity: "Check Out",
    fromDate: "Any Date",
    toDate: "Best Rates",
    background: "bg-gradient-to-br from-purple-400 to-purple-600",
    buttonColor: "bg-[#ed426a] text-white hover:bg-[#d63957]",
  },

  travelPackages: {
    title: "Vacation Packages",
    description: "Flight + Hotel deals",
    buttonText: "Explore Deals",
    icon: "🎒",
    fromCode: "FROM",
    toCode: "TO",
    fromCity: "Anywhere",
    toCity: "Paradise",
    fromDate: "Great Deals",
    toDate: "Save More!",
    background: "bg-gradient-to-br from-green-400 to-green-600",
    buttonColor: "bg-[#ed426a] text-white hover:bg-[#d63957]",
  },

  flightCompare: {
    title: "Compare Flights",
    description: "Find best fares",
    buttonText: "Compare Now",
    icon: "📊",
    fromCode: "BOM",
    toCode: "DEL",
    fromCity: "Mumbai",
    toCity: "Delhi", 
    fromDate: "All Airlines",
    toDate: "Best Prices",
    background: "bg-gradient-to-br from-blue-400 to-blue-600",
    buttonColor: "bg-[#ed426a] text-white hover:bg-[#d63957]",
  },

  // Financial Services
  homeLoans: {
    title: "Home Financing",
    description: "Get pre-approved for mortgages and loans",
    buttonText: "Apply Now",
    icon: "💰",
    background: "bg-gradient-to-br from-emerald-400 to-emerald-600",
    buttonColor: "bg-white text-emerald-600 hover:bg-gray-100",
  },

  creditCard: {
    title: "Travel Credit Card",
    description: "Earn miles and rewards on every purchase",
    buttonText: "Apply Today",
    icon: "💳",
    background: "bg-gradient-to-br from-rose-400 to-rose-600",
    buttonColor: "bg-white text-rose-600 hover:bg-gray-100",
  },

  // Local Services
  localServices: {
    title: "Local Services",
    description: "Find contractors, cleaners, and handymen nearby",
    buttonText: "Find Services",
    icon: "🔧",
    background: "bg-gradient-to-br from-slate-400 to-slate-600",
    buttonColor: "bg-white text-slate-600 hover:bg-gray-100",
  },

  foodDelivery: {
    title: "Food Delivery",
    description: "Order from your favorite local restaurants",
    buttonText: "Order Now",
    icon: "🍕",
    background: "bg-gradient-to-br from-red-400 to-red-600",
    buttonColor: "bg-white text-red-600 hover:bg-gray-100",
  },

  // Brand/Platform Specific
  melodyMocktail: {
    title: "Melody Mocktail",
    description: "Your trusted partner for all property needs",
    buttonText: "Explore More",
    icon: "🏠",
    background: "bg-gradient-to-br from-[#EE436B] to-pink-600",
    buttonColor: "bg-white text-[#EE436B] hover:bg-gray-100",
  },

  // Seasonal/Contextual Ads
  newYear: {
    title: "New Year, New Home",
    description: "Start fresh with amazing rental deals",
    buttonText: "Find Deals",
    icon: "🎉",
    background: "bg-gradient-to-br from-purple-400 to-pink-500",
    buttonColor: "bg-white text-purple-600 hover:bg-gray-100",
  },

  summer: {
    title: "Summer Vacation",
    description: "Book your perfect getaway accommodation",
    buttonText: "Book Stay",
    icon: "🏖️",
    background: "bg-gradient-to-br from-orange-400 to-yellow-500",
    buttonColor: "bg-white text-orange-600 hover:bg-gray-100",
  },
};

// Helper function to get random ad content
export const getRandomAdContent = (category = 'all') => {
  const categories = {
    property: ['propertySearch', 'premiumProperties', 'movingServices', 'propertyInsurance'],
    travel: ['travelDeals', 'travelInsurance', 'airportTransfer', 'hotelDeals', 'travelPackages', 'flightCompare'],
    financial: ['homeLoans', 'creditCard'],
    local: ['localServices', 'foodDelivery'],
    brand: ['melodyMocktail'],
    seasonal: ['newYear', 'summer'],
  };

  let availableAds = [];
  
  if (category === 'all') {
    availableAds = Object.keys(AD_CONTENT_VARIANTS);
  } else if (categories[category]) {
    availableAds = categories[category];
  } else {
    availableAds = Object.keys(AD_CONTENT_VARIANTS);
  }

  const randomKey = availableAds[Math.floor(Math.random() * availableAds.length)];
  return AD_CONTENT_VARIANTS[randomKey];
};

// Helper function to get contextual ad content based on current module
export const getContextualAdContent = (context = {}) => {
  const { moduleType, cardType, season } = context;

  // Travel companion context
  if (moduleType === 'travel-companion' || cardType === 'travel-companion') {
    return getRandomAdContent('travel');
  }

  // Rental seeking context
  if (moduleType === 'rental-seeking' || cardType === 'rental-seeking') {
    return getRandomAdContent('property');
  }

  // Seasonal context
  if (season) {
    const seasonalAds = {
      winter: 'newYear',
      summer: 'summer',
    };
    if (seasonalAds[season]) {
      return AD_CONTENT_VARIANTS[seasonalAds[season]];
    }
  }

  // Default to mixed content
  return getRandomAdContent();
};
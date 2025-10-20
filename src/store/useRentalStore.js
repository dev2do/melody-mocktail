// src/store/useCounterStore.js
import { create } from 'zustand';
import { devtools } from 'zustand/middleware'

const rentalStoreImpl = (set) => ({
  filters: {},
  appliedFilters:[],

  

  offeredPropertyList : [],
  wantedPropertyList: [],

  offeredListview : "Split",

  // Map-specific states
  hoveredPropertyId: null,
  selectedProperty: null,
  nearbyProperties: [], // Properties near the hovered property
  mapCenter: { lat: 40.7580, lng: -73.9855 }, // Default NYC coordinates
  mapZoom: 13,

  // Neighborhood exploration states
  nearbyPlaces: {},
  selectedCategory: "school",
  hoveredPlaceId: null,
  selectedSubCategory: null,
  neighborhoodMapCenter: null,
  neighborhoodMapZoom: 14,
  isNeighborhoodMapVisible: false,

  selectedAmenities:[],
  selectedBillsIncluded : [],
  propertyImage : [],
  propertyVideo : [],

  //property post flow 
  offerPropertyId: "",
  postType : "",
  rentalType : "offered",
  propertypostType : "",
  // offer property
  propertyAssociateType : "",
  propertyType : "",
  postTitle: "",
  propertyrentalType : "",
  propertyDetails : {},
  propertyAdditionalDetails:{},
  propertyAddress : {},
  propertyMultiRooms : [
    {
      
    }
    // {
    //   title: "",
    //   image: "/sample-room.jpg", // replace with your local/public image
    //   description: "",
    //   amenities: ["Wi-Fi", "TV", "GYM"],
    //   duration: "32 Weeks",
    //   bath: "Attached",
    //   price: "$1200/month"
    // }
  ],
  roomDetails : {},
  tenant_questions: [],
  // seek property
  seekPropertyAssociateType :"",
  seekPropertyType : "",
  seekPostTitle :"",
  seekPropertyRentalType : "",
  seekPropertyAddetionalDetails : "",
  seeKPropertyId : "",
  // house deatail page states
  houseDetails : {},
  preferences: {},
  preferredTenant: "",
  setPreferences: (data) => set(() => ({ preferences: data })),
  setPreferredTenant: (data) => set(() => ({ preferredTenant: data })),


  setFilters: (data) => set(() => ({
    filters: data
  })),
  setSelectedFilters: (data) => set(() => ({
    appliedFilters: data
  })),
  setOfferedPropertyList: (data) => set(() => ({
    offeredPropertyList: data
  })),
  setWantedPropertylist: (data) => set(() => ({
    wantedPropertyList: data
  })),
  setOfferedListView: (data) => set(() => ({
    offeredListview: data
  })),

  // Map-specific setters
  setHoveredPropertyId: (data) => set(() => ({
    hoveredPropertyId: data
  })),
  setSelectedProperty: (data) => set(() => ({
    selectedProperty: data
  })),
  setNearbyProperties: (data) => set(() => ({
    nearbyProperties: data
  })),
  setMapCenter: (data) => set(() => ({
    mapCenter: data
  })),
  setMapZoom: (data) => set(() => ({
    mapZoom: data
  })),

  // Neighborhood exploration setters
  setNearbyPlaces: (data) => set(() => ({
    nearbyPlaces: data
  })),
  setSelectedCategory: (data) => set(() => ({
    selectedCategory: data
  })),
  setHoveredPlaceId: (data) => set(() => ({
    hoveredPlaceId: data
  })),
  setSelectedSubCategory: (data) => set(() => ({
    selectedSubCategory: data
  })),
  setNeighborhoodMapCenter: (data) => set(() => ({
    neighborhoodMapCenter: data
  })),
  setNeighborhoodMapZoom: (data) => set(() => ({
    neighborhoodMapZoom: data
  })),
  setSelectedAmenities: (data) => set(() => ({
    selectedAmenities: data
  })),
  setSelectedBillsIncluded: (data) => set(() => ({
    selectedBillsIncluded: data
  })),
  setPropertyImage: (data) => set(() => ({
    propertyImage: data
  })),
  setPropertyVideo: (data) => set(() => ({
    propertyVideo: data
  })),


  //property post flow 
  setOfferPropertyId: (data) => set(() => ({
    offerPropertyId: data
  })),
  setPostType: (data) => set(() => ({
    postType: data
  })),
  setRentalType: (data) => set(() => ({
    rentalType: data
  })),
  setPropertyPostType: (data) => set(() => ({
    propertypostType: data
  })),

  // offer property
  setPropertyAssociateType :(data) => set(() => ({
    propertyAssociateType: data
  })),
  setPropertyType :(data) => set(() => ({
    propertyType: data
  })),
  setPostTitle :(data) => set(() => ({
    postTitle: data
  })),
  setPropertyRentalType :(data) => set(() => ({
    propertyrentalType: data
  })),
  setPropertyDetails :(data) => set(() => ({
    propertyDetails: data
  })),
  setPropertyAdditionalDetails :(data) => set(() => ({
    propertyAdditionalDetails: data
  })),
  setPropertyAddress :(data) => set(() => ({
    propertyAddress: data
  })),
  setPropertyMultiRooms:(data) => set(() => ({
    propertyMultiRooms: data
  })),
  setRoomDetails:(data) => set(() => ({
    roomDetails: data
  })),
  setTenantQuestions:(data) => set(() => ({
    tenant_questions: data
  })),

  // seek property
  setSeekPropertyAssociateType :(data) => set(() => ({
    seekPropertyAssociateType: data
  })),
  setSeekPropertyType :(data) => set(() => ({
    seekPropertyType: data
  })),
  setSeekPostTitle :(data) => set(() => ({
    seekPostTitle: data
  })),
  setSeekPropertyRentalType :(data) => set(() => ({
    seekPropertyRentalType: data
  })),
  setSeekPropertyAddetionalDetails :(data) => set(() => ({
    seekPropertyAddetionalDetails: data
  })),
  setSeekPropertyId :(data) => set(() => ({
    seeKPropertyId: data
  })),

  // house detail page actions
  setHouseDetails : (data) => set(()=>({
    houseDetails : data
  })),

  // Reset all state to initial values
  reset: () => set({
    filters: {},
    appliedFilters: [],
    offeredPropertyList: [],
    wantedPropertyList: [],
    offeredListview: "Split",
    hoveredPropertyId: null,
    selectedProperty: null,
    nearbyProperties: [],
    mapCenter: { lat: 40.7580, lng: -73.9855 },
    mapZoom: 13,
    nearbyPlaces: {},
    selectedCategory: "school",
    hoveredPlaceId: null,
    selectedSubCategory: null,
    neighborhoodMapCenter: null,
    neighborhoodMapZoom: 14,
    selectedAmenities: [],
    selectedBillsIncluded: [],
    propertyImage: [],
    propertyVideo: [],
    offerPropertyId: "",
    postType: "",
    rentalType: "offered",
    propertypostType: "",
    propertyAssociateType: "",
    propertyType: "",
    postTitle: "",
    propertyrentalType: "",
    propertyDetails: {},
    propertyAdditionalDetails: {},
    propertyAddress: {},
    propertyMultiRooms: [{}],
    roomDetails: {},
    tenant_questions: [],
    seekPropertyAssociateType: "",
    seekPropertyType: "",
    seekPostTitle: "",
    seekPropertyRentalType: "",
    seekPropertyAddetionalDetails: "",
    seeKPropertyId: "",
    houseDetails: {},
    preferredTenant: "",
  }),
})

export const useRentalStore =
  process.env.NODE_ENV === 'development'
    ? create(devtools(rentalStoreImpl))
    : create(rentalStoreImpl);

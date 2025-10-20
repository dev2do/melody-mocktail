import { create } from "zustand";
import api from "@/lib/axios";
import Cookies from "js-cookie";

const data = {
  amenities: [
    { label: "Groceries", type: "grocery" },
    { label: "Shopping", type: "shopping" },
    { label: "Bus Stops", type: "bus_station" },
    { label: "School Bus", type: "school_bus" },
    { label: "Train Stations", type: "train_station" },
    { label: "Gas Station", type: "gas_station" },
    { label: "Schools", type: "school" },
    { label: "Universities", type: "university" },
  ],
};

const defaultAmenity = data.amenities.find((item) => item.type === "school");

export const useExploreAreaStore = create((set) => ({
  // State
  selectedIndex: null,
  activeTab: 0,
  activeText: 0,
  property: null,
  places: [],
  categories: [],
  activeMarker: null,
  hoverId: null,
  selectedAmenity: defaultAmenity,
  amenities: data.amenities,

  // Actions
  setSelectedIndex: (index) => set({ selectedIndex: index }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setActiveText: (text) => set({ activeText: text }),
  setActiveMarker: (marker) => set({ activeMarker: marker }),
  setHoverId: (id) => set({ hoverId: id }),
  setSelectedAmenity: (amenity) => set({ selectedAmenity: amenity }),

  fetchPropertyByType: async (latitude, longitude, type) => {
    if (!latitude || !longitude) {
      console.warn("Latitude and Longitude are required.");
      return;
    }
    try {
      const token = Cookies.get("userToken") || "";
      const response = await api.get(
        `/api/v1/places/nearBy?latitude=${latitude}&longitude=${longitude}&radius=5000&type=${type}&page=1&limit=20`,
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
          },
        }
      );

      if (response.data.categorized) {
        const cats = Object.keys(response.data.categorized).filter(
          (cat) =>
            cat.toLowerCase() !== "non-schools" &&
            response.data.categorized[cat].length > 0
        );
        set({
          categories: cats,
          places: response.data.categorized[cats[0]] || [],
          activeTab: 0,
          property: response.data,
        });
      } else {
        set({
          categories: [],
          places: response.data.places || [],
          activeTab: 0,
          property: response.data,
        });
      }
    } catch (err) {
      console.error("Failed to fetch property:", err);
    }
  },

  setPlaces: (places) => set({ places }),
  setCategories: (categories) => set({ categories }),
  setProperty: (property) => set({ property }),
}));

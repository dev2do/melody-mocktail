import {create} from "zustand";
import Cookies from "js-cookie";
import api from "@/lib/axios";

const token = Cookies.get("userToken") || "";

export const useFormStore = create((set, get) => ({
  formData: {
    name: "",
    age: "",
    gender: "",
    fromAirport: null,
    toAirport: null,
    airlineName: "",
    airlineFlexible: "",
    travelDate: null,
    travelDateFlexible: "",
    departureTime: "",
    lookingFor: [],
    preferredAgeGroup: "",
    preferredGender: "",
    otherNotes: "",
  },
  errors: {},

  resetForm: () =>
  set({
    formData: {
      name: "",
      age: "",
      gender: "",
      fromAirport: null,
      toAirport: null,
      airlineName: "",
      airlineFlexible: "",
      travelDate: null,
      travelDateFlexible: "",
      departureTime: "",
      lookingFor: [],
      preferredAgeGroup: "",
      preferredGender: "",
      otherNotes: "",
    },
    errors: {},
  }),


  setFormField: (field, value) =>
    set((state) => ({
      formData: { ...state.formData, [field]: value },
    })),

  toggleLookingFor: (option) =>
    set((state) => {
      const exists = state.formData.lookingFor.includes(option);
      return {
        formData: {
          ...state.formData,
          lookingFor: exists
            ? state.formData.lookingFor.filter((o) => o !== option)
            : [...state.formData.lookingFor, option],
        },
      };
    }),

  validate: () => {
    const { formData } = get();
    const newErrors = {};
    const {
      name,
      age,
      gender,
      fromAirport,
      toAirport,
      airlineName,
      travelDate,
      departureTime,
    } = formData;

    if (!name.trim()) newErrors.name = "Name is required";
    if (!age) newErrors.age = "Age is required";
    else if (isNaN(age) || +age <= 0) newErrors.age = "Age must be greater than 0";
    if (!gender) newErrors.gender = "Select gender";
    if (!fromAirport) newErrors.fromAirport = "Departure airport is required";
    if (!toAirport) newErrors.toAirport = "Arrival airport is required";
    if (!airlineName.trim()) newErrors.airlineName = "Airline name is required";
    if (!travelDate) newErrors.travelDate = "Date of travel is required";
    if (!departureTime) newErrors.departureTime = "Time of departure is required";

    set({ errors: newErrors });
    return Object.keys(newErrors).length === 0;
  },

buildRequestBody: () => {
  const { formData } = get();
  return {
    passenger_name: formData.name,
    age: +formData.age,
    gender: formData.gender.toLowerCase(),
    from: {
      city: formData.fromAirport?.city || "",
      airport_code: formData.fromAirport?.airport_code || "",
      airport_name: formData.fromAirport?.airport_name || "",
      date: formData.travelDate?.toISOString() || "",
      flexible_date: formData.travelDateFlexible === "Yes",  // boolean
      time:formData.departureTime || " n "
    },
    to: {
      city: formData.toAirport?.city || "",
      airport_code: formData.toAirport?.airport_code || "",
      airport_name: formData.toAirport?.airport_name || "",
      date: formData.travelDate?.toISOString() || "",
      flexible_date: formData.travelDateFlexible === "Yes",  // boolean
       time:formData.ArrivalTime || " n "

    },
    companion_preferences: {
      general_companionship: true,
      preferred_age_group: formData.preferredAgeGroup,
      preferred_gender: formData.preferredGender,
      notes: formData.otherNotes,
      share_luggage: false,  // Add this if needed, you can adjust
      elderly_assistance: false,  // Add this if needed
      checkin_transit_help: false, // etc.
    },
    flexible_airline: formData.airlineFlexible === "Yes",  // boolean conversion here
  };
},


 callUpdateAPI: async (postId) => {
  try {
    const response = await api.put(
      `/api/v1/travel-companion/update/${postId}`,
      get().buildRequestBody(),
      {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error updating travel companion:", error);
    return null; // IMPORTANT: Return null on failure
  }
},

  publishTravelCompanion: async (postId) => {
  if (!postId) {
    console.warn("No postId provided to publishTravelCompanion");
    return;
  }

  try {
   

    alert("Travel Companion published successfully!");
  } catch (error) {
    const result = error.response?.data;
    if (
      result?.status === "error" &&
      result?.message?.includes("No posts available")
    ) {
      alert(
        "You have not boosted your post. Please purchase a plan or use loyalty points."
      );
    } else {
      console.error("Error publishing travel companion:", error);
      throw error;
    }
  }
}
,

handleSubmit: async (postId) => {
  const isValid = get().validate();
  if (!isValid) {
    alert("Fix validation errors first!");
    return;
  }

  try {
    const updated = await get().callUpdateAPI(postId);
    if (!updated) return;

    await get().publishTravelCompanion(postId); // Only called if valid and updated
  } catch {
    // already logged
  }
}



}));

import { create } from "zustand";
export const useTravelCompanionStore = create((set, get) => ({
  // Filters
  selectedGender: "",
  selectedAge: "",
  fromDate: null,
  toDate: null,
  openPicker: null,

  // Airport filters (added)
  fromAirport: null,
  toAirport: null,

  // Data
  posts: [],
  setPosts: (posts) => set({ posts }),

  // Filtered posts getter
  getFilteredPosts: () => {
    const { posts, selectedGender, selectedAge, fromDate, toDate, fromAirport, toAirport } = get();

    return posts.filter((post) => {
      const genderMatch = selectedGender ? post.gender.toLowerCase() === selectedGender.toLowerCase() : true;
      const ageMatch = selectedAge === "18+" ? post.age >= 18 : selectedAge === "30+" ? post.age >= 30 : true;

      const fromDateMatch = fromDate ? new Date(post.from?.date) >= new Date(fromDate) : true;
      const toDateMatch = toDate ? new Date(post.to?.date) <= new Date(toDate) : true;

      // Airport filtering: If fromAirport/toAirport selected, check post.from.airport_code/post.to.airport_code matches
      const fromAirportMatch = fromAirport ? post.from?.airport_code === fromAirport?.airport_code : true;
      const toAirportMatch = toAirport ? post.to?.airport_code === toAirport?.airport_code : true;

      return genderMatch && ageMatch && fromDateMatch && toDateMatch && fromAirportMatch && toAirportMatch;
    });
  },

  // Setters
  setSelectedGender: (gender) => set({ selectedGender: gender }),
  setSelectedAge: (age) => set({ selectedAge: age }),
  setFromDate: (date) => set({ fromDate: date }),
  setToDate: (date) => set({ toDate: date }),
  setOpenPicker: (picker) => set({ openPicker: picker }),

  setFromAirport: (airport) => set({ fromAirport: airport }),
  setToAirport: (airport) => set({ toAirport: airport }),

  // Clear
  clearAll: () => set({
    selectedGender: "",
    selectedAge: "",
    fromDate: null,
    toDate: null,
    openPicker: null,
    fromAirport: null,
    toAirport: null,
  }),
}));

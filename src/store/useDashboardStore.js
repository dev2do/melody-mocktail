import { create } from "zustand";

const useDashboardStore = create((set) => ({
  dashboardData: null,
  setDashboardData: (data) => set({ dashboardData: data }),
}));

export default useDashboardStore;

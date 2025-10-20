// src/store/useCounterStore.js
import { create } from 'zustand';

export const useUserStore = create((set) => ({
  postingType : "login",
  postingstep : 1,

  businessDetailPopupstate : false,

  propertyAmmenitiespopupState  : false,
  billIncludedpopupState :  false,

  selectedAmmenities : [],
  selectedBillsIncluded : [],

  propertyImage : [],
  propertyVideo : [],

  setPostingType: (data) => set(() => ({
    postingType: data
  })),
  setpostingStep: (data) => set(() => ({
    postingstep: data
  })),
  setBusinessDetailPopupState:(data) => set(() => ({
    businessDetailPopupstate: data
  })),
  setpropertyammenitiesPopupState:(data) => set(() => ({
    propertyAmmenitiespopupState: data
  })),
  setBillIncludedPopupState:(data) => set(() => ({
    billIncludedpopupState: data
  })),
  setSelectedAmenities:(data) => set(() => ({
    selectedAmmenities: data
  })),
  setSelectedBillIncluded:(data) => set(() => ({
    selectedBillsIncluded: data
  })),
  setPropertyImage:(data) => set(() => ({
    propertyImage: data
  })),
  setPropertyVideo:(data) => set(() => ({
    propertyVideo: data
  })),
}));

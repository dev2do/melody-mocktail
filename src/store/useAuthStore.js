// src/store/useCounterStore.js
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAuthStore = create(
  persist(
    (set) => ({
      authType: "login",
      authFlow: "login",
      lognPopupState: false,
      loginType: "phone",
      phonedata: "",
      emaildata: "",
      showError: false,
      error: "",
      otpvarificationTimer: "2:00",
      otpValue: "",
      resendotpState: "",
      userFirstName: "",
      userLastName: "",
      userRefrelCode: "",
      userphoneormail: "",
      userVerified: false,
      showOtpInput: false,

      // header
      isUserLoggedIn: false,

      // dashboard
      showProfileSlider: false,

      setLoginPopupState: (data) =>
        set(() => ({
          lognPopupState: data,
        })),
      setLoginType: (data) =>
        set(() => ({
          loginType: data,
        })),
      setPhoneData: (data) =>
        set(() => ({
          phonedata: data,
        })),
      setEmailData: (data) =>
        set(() => ({
          emaildata: data,
        })),
      setShowError: (data) =>
        set(() => ({
          showError: data,
        })),
      seterror: (data) =>
        set(() => ({
          error: data,
        })),
      setAuthType: (data) =>
        set(() => ({
          authType: data,
        })),
      setAuthFlow: (data) =>
        set(() => ({
          authFlow: data,
        })),
      setOtpVarificationTimer: (data) =>
        set(() => ({
          otpvarificationTimer: data,
        })),
      setOtpValue: (data) =>
        set(() => ({
          otpValue: data,
        })),
      setUserFirstName: (data) =>
        set(() => ({
          userFirstName: data,
        })),
      setUserLastName: (data) =>
        set(() => ({
          userLastName: data,
        })),
      setUserRefrelCode: (data) =>
        set(() => ({
          userRefrelCode: data,
        })),
      setPhoneorEmail: (data) =>
        set(() => ({
          userphoneormail: data,
        })),
      setUserVerified: (data) =>
        set(() => ({
          userVerified: data,
        })),
      setshowOtpInput: (data) =>
        set(() => ({
          showOtpInput: data,
        })),
      setresendOtpstate: (data) =>
        set(() => ({
          resendotpState: data,
        })),
      setIsUserLoggedIn: (data) =>
        set(() => ({
          isUserLoggedIn: data,
        })),
      setShowProfileSlider: (data) =>
        set(() => ({
          showProfileSlider: data,
        })),
    }),
    {
      name: "auth-storage", // name of the item in localStorage
      partialize: (state) => ({
        // persist only these keys to reduce storage size
        loginType: state.loginType,
        phonedata: state.phonedata,
        emaildata: state.emaildata,
        isUserLoggedIn: state.isUserLoggedIn,
        userFirstName: state.userFirstName,
        userLastName: state.userLastName,
        userVerified: state.userVerified,
      }),
    }
  )
);

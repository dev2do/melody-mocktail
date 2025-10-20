import { create } from "zustand";
import api from "@/lib/axios";
import { useAuth2Store } from "./useAuth2Store";

const usePhoneVerificationStore = create((set, get) => ({
  step: 1,
  phone: "",          // Cleaned phone number (with +country code)
  otp: new Array(6).fill(""),
  error: "",
  loading: false,
  cooldown: 0,
  token: "",          // Auth token from cookies or API responses
  phonedata: "",      // Raw phone input from react-phone-input-2

  setPhoneData: (phonedata) => set({ phonedata }),
  setPhone: (phone) => set({ phone }),
  setStep: (step) => set({ step }),
  setOtp: (otp) => set({ otp }),
  setError: (error) => set({ error }),
  setLoading: (loading) => set({ loading }),
  setCooldown: (cooldown) => set({ cooldown }),
  setToken: (token) => set({ token }),

  startCooldown: () => {
    set({ cooldown: 60 });
    const timer = setInterval(() => {
      set((state) => {
        if (state.cooldown <= 1) {
          clearInterval(timer);
          return { cooldown: 0 };
        }
        return { cooldown: state.cooldown - 1 };
      });
    }, 1000);
  },

  handleRequestOtp: async () => {
    const { phonedata, token, setError, setStep, setLoading, startCooldown, setPhone } = get();

    // Clean phone number, ensuring +countrycode format
    let cleanedPhone = phonedata.trim().replace(/\s|-/g, "");
    if (!cleanedPhone.startsWith("+")) {
      cleanedPhone = "+" + cleanedPhone.replace(/^\+*/, ""); // ensure single +
    }

    // Validate phone number format
    if (!/^\+\d{7,15}$/.test(cleanedPhone)) {
      setError("Please provide a valid phone number in international format (e.g., +447911123456).");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await api.post("/api/v1/auth/send-otp", {
        phone: cleanedPhone,
        updateType: "dashboard",
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = res.data;
      if (data.status === "success") {
        setStep(2);
        setPhone(cleanedPhone);
        startCooldown();
      } else {
        setError(data.message || "Failed to send OTP.");
      }
    } catch (error) {
      if (error.response) {
        // Backend returned an error response (e.g., 400 with { status: "error", message: "..." })
        setError(error.response.data.message || "Something went wrong.");
      } else if (error.request) {
        // The request was made but no response was received (e.g., network error)
        setError("No response from server. Try again.");
      } else {
        // Something else happened (e.g., error in setting up the request)
        setError("Error: " + error.message);
      }
    }

    setLoading(false);
  },

  handleVerifyOtp: async () => {
    const { otp, phonedata, token, setError, setStep, setLoading, setToken } = get();
    const fullOtp = otp.join("");

    if (fullOtp.length !== 6) {
      setError("Please enter a 6-digit OTP.");
      return;
    }

    let cleanedPhone = phonedata.trim().replace(/\s|-/g, "");
    if (!cleanedPhone.startsWith("+")) {
      cleanedPhone = "+" + cleanedPhone.replace(/^\+*/, "");
    }

    if (!/^\+\d{7,15}$/.test(cleanedPhone)) {
      setError("Invalid phone number for verification.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await api.post("/api/v1/auth/verify-otp", {
        phone: cleanedPhone,
        updateType: "dashboard",
        otp: fullOtp,
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = res.data;
      if (data.status === "success") {
        if (data.data?.token) {
          setToken(data.data.token);
        }
        // Update user.id in the main auth store if userId is present
        if (data.data?.userId) {
          const authStore = useAuth2Store.getState();
          authStore.setUser({
            ...authStore.user,
            id: data.data.userId
          });
        }
        setStep(3);
      } else {
        setError(data.message || "OTP verification failed.");
      }
    } catch (error) {
      if (error.response) {
        // Backend returned an error response
        setError(error.response.data.message || "Verification failed.");
      } else if (error.request) {
        setError("No response from server. Try again.");
      } else {
        setError("Error: " + error.message);
      }
    }

    setLoading(false);
  },
}));

export default usePhoneVerificationStore;

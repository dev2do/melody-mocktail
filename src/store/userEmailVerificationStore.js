import { create } from 'zustand';
import api from '@/lib/axios';
import { useAuth2Store } from './useAuth2Store';

const useEmailVerificationStore = create((set, get) => ({
  step: 1,
  email: '',
  otp: new Array(6).fill(''),
  error: '',
  loading: false,
  cooldown: 0,
  token: '',

  // Setters
  setEmail: (email) => set({ email }),
  setStep: (step) => set({ step }),
  setOtp: (otp) => set({ otp }),
  setError: (error) => set({ error }),
  setLoading: (loading) => set({ loading }),
  setCooldown: (cooldown) => set({ cooldown }),
  setToken: (token) => set({ token }),

  // Cooldown timer for OTP resend
  startCooldown: () => {
    let timer;
    set({ cooldown: 60 });
    timer = setInterval(() => {
      set((state) => {
        if (state.cooldown <= 1) {
          clearInterval(timer);
          return { cooldown: 0 };
        }
        return { cooldown: state.cooldown - 1 };
      });
    }, 1000);
  },

  // Request OTP
  handleRequestOtp: async () => {
    const {
      email,
      token,
      setError,
      setStep,
      setLoading,
      startCooldown,
    } = get();

    if (!email || !email.includes("@")) {
      setError("Please enter a valid email.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await api.post("/api/v1/auth/send-otp", {
        email: email,
        updateType: "dashboard",
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = res.data;
      if (data.status === "success") {
        setStep(2);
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

  // Verify OTP
  handleVerifyOtp: async () => {
    const { otp, email, token, setError, setStep, setLoading, setToken } = get();
    const fullOtp = otp.join("");

    if (fullOtp.length !== 6) {
      setError("Please enter 6-digit OTP.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await api.post("/api/v1/auth/verify-otp", {
        email: email,
        updateType: "dashboard",
        otp: fullOtp,
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = res.data;
      if (data.status === "success") {
        // ✅ Store new token if it exists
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

export default useEmailVerificationStore;

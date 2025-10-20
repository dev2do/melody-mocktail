import { create } from 'zustand';
import api from '@/lib/axios';

const useNameUpdateStore = create((set, get) => ({
  step: 1,
  name: '',
  error: '',
  loading: false,
  token: '',

  // Setters
  setName: (name) => set({ name }),
  setStep: (step) => set({ step }),
  setError: (error) => set({ error }),
  setLoading: (loading) => set({ loading }),
  setToken: (token) => set({ token }),

  // Update name
  handleUpdateName: async () => {
    const { name, token, setError, setStep, setLoading } = get();

    if (!name.trim()) {
      setError("Please enter a valid name.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await api.post("/api/v1/dashboard/update-name", {
        name: name.trim(),
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = res.data;
      if (data.status === "success") {
        setStep(2);
      } else {
        setError(data.message || "Failed to update name.");
      }
    } catch {
      setError("Something went wrong. Try again.");
    }

    setLoading(false);
  },
}));

export default useNameUpdateStore;

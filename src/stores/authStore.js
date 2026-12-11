import { create } from "zustand";
import { persist } from "zustand/middleware";

const useAuthStore = create(
  persist(
    (set) => ({
      userId: null,

      setSession: (userId) => {
        set({ userId });
      },

      clearSession: () => {
        set({ userId: null });
      },
    }),
    {
      name: "ppos-auth-storage",

      partialize: (state) => ({
        userId: state.userId,
      }),
    },
  ),
);

export default useAuthStore;
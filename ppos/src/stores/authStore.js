import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

const useAuthStore = create(
  persist(
    (set) => ({
      merchantSession: null,
      userSession: null,

      setMerchantSession: (data) =>
        set({
          merchantSession: {
            id: data.merchantSession.id,
            token: data.token,
            expiresAt: data.merchantSession.expiresAt,
          },
          userSession: null,
        }),

      setUserSession: (data) =>
        set({
          userSession: {
            id: data.session.id,
            token: data.token,
            expiresAt: data.session.expiresAt,
          },
        }),

      clearUserSession: () =>
        set({
          userSession: null,
        }),

      clearMerchantSession: () =>
        set({
          merchantSession: null,
          userSession: null,
        }),
    }),
    {
      name: "ppos-auth-v2",

      storage: createJSONStorage(() => sessionStorage),

      partialize: (state) => ({
        merchantSession: state.merchantSession,
        userSession: state.userSession,
      }),
    },
  ),
);

export default useAuthStore;

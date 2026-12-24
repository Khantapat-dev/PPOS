import { create } from "zustand";
import { DISPLAY_STATE } from "../config/customerDisplay";

const initialDisplay = {
  merchantName: "",
  status: DISPLAY_STATE.IDLE,
  items: [],
  subtotal: 0,
  discount: 0,
  total: 0,
  payment: null,
};

const useCustomerDisplayStore = create((set) => ({
  // Display State
  display: { ...initialDisplay },

  // Connection State
  isConnected: false,
  lastHeartbeat: null,

  // Update Display
  setDisplay: (data) =>
    set((state) => ({
      display: {
        ...state.display,
        ...data,
      },
    })),

  // Receive Snapshot
  receiveSnapshot: (data) =>
    set({
      display: {
        ...initialDisplay,
        ...data,
      },
      isConnected: true,
      lastHeartbeat: Date.now(),
    }),

  // Update Connection
  receiveHeartbeat: () =>
    set({
      isConnected: true,
      lastHeartbeat: Date.now(),
    }),

  // Disconnect
  disconnect: () =>
    set({
      display: { ...initialDisplay },
      isConnected: false,
      lastHeartbeat: null,
    }),

  // Reset Display
  resetDisplay: () =>
    set({
      display: { ...initialDisplay },
    }),
}));

export default useCustomerDisplayStore;

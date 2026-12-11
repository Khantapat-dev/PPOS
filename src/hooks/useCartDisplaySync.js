import { useEffect } from "react";

import useCartStore from "../stores/cartStore";
import useCustomerDisplayStore from "../stores/customerDisplayStore";

import { buildCartDisplay } from "../utils/customerDisplayUtils";
import { DISPLAY_STATE } from "../config/customerDisplay";

const useCartDisplaySync = (enabled = true) => {
  useEffect(() => {
    const displayStore = useCustomerDisplayStore;

    if (!enabled) {
      displayStore.getState().resetDisplay();
      return;
    }

    const syncCart = (cart) => {
      const { display, setDisplay } =
        displayStore.getState();

      const isPaymentActive = [
        DISPLAY_STATE.CASH_PAYMENT,
        DISPLAY_STATE.QR_PAYMENT,
        DISPLAY_STATE.SUCCESS,
      ].includes(display.status);

      if (isPaymentActive) return;

      setDisplay(buildCartDisplay(cart));
    };

    // Sync initial cart
    syncCart(useCartStore.getState());

    // Subscribe to cart changes
    const unsubscribe = useCartStore.subscribe(
      (state, previousState) => {
        const hasItemsChanged =
          state.items !== previousState.items;

        const hasDiscountChanged =
          state.discount !== previousState.discount;

        if (hasItemsChanged || hasDiscountChanged) {
          syncCart(state);
        }
      },
    );

    return () => {
      unsubscribe();
      displayStore.getState().resetDisplay();
    };
  }, [enabled]);
};

export default useCartDisplaySync;
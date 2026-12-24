import { useEffect } from "react";

import useCartStore from "../stores/cartStore";
import useCustomerDisplayStore from "../stores/customerDisplayStore";

import {
  buildCartDisplay,
  buildPaymentDisplay,
  buildSuccessDisplay,
} from "../utils/customerDisplayUtils";

const usePaymentDisplaySync = ({
  open,
  enabled,
  method,
  total,
  receivedAmount,
  paidOrder,
}) => {
  // Restore cart when payment closes or unmounts
  useEffect(() => {
    if (!enabled || !open) return;

    return () => {
      const cart = useCartStore.getState();

      useCustomerDisplayStore.getState().setDisplay(buildCartDisplay(cart));
    };
  }, [open, enabled]);

  // Synchronize payment information
  useEffect(() => {
    if (!open || !enabled) return;

    const { setDisplay } = useCustomerDisplayStore.getState();

    if (paidOrder) {
      setDisplay(buildSuccessDisplay(paidOrder));
      return;
    }

    setDisplay(
      buildPaymentDisplay({
        method,
        total,
        receivedAmount,
      }),
    );
  }, [open, enabled, method, total, receivedAmount, paidOrder]);
};

export default usePaymentDisplaySync;

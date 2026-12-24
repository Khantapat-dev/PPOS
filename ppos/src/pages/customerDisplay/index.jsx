import { useSearchParams } from "react-router-dom";

import DisplayHeader from "./components/displayHeader";
import IdleDisplay from "./components/idleDisplay";
import CartDisplay from "./components/cartDisplay";
import CashDisplay from "./components/cashDisplay";
import QRDisplay from "./components/qrDisplay";
import SuccessDisplay from "./components/successDisplay";

import useCustomerDisplay from "../../hooks/useCustomerDisplay";

import { DISPLAY_STATE } from "../../config/customerDisplay";

const CustomerDisplayPage = () => {
  const [searchParams] = useSearchParams();

  const displayId = searchParams.get("displayId");

  const { display, isConnected } = useCustomerDisplay(
    "subscriber",
    Boolean(displayId),
    displayId,
  );

  const renderDisplay = () => {
    if (!isConnected) {
      return <IdleDisplay />;
    }

    switch (display.status) {
      case DISPLAY_STATE.CART:
        return <CartDisplay display={display} />;

      case DISPLAY_STATE.CASH_PAYMENT:
        return <CashDisplay display={display} />;

      case DISPLAY_STATE.QR_PAYMENT:
        return <QRDisplay display={display} />;

      case DISPLAY_STATE.SUCCESS:
        return <SuccessDisplay display={display} />;

      case DISPLAY_STATE.IDLE:
      default:
        return <IdleDisplay />;
    }
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      <DisplayHeader isConnected={isConnected} />

      <main className="min-h-0 flex-1 overflow-y-auto">{renderDisplay()}</main>

      <footer className="flex h-12 shrink-0 items-center justify-center border-t border-border bg-white px-4">
        <p className="text-sm text-text-secondary">
          {isConnected && display.merchantName
            ? display.merchantName
            : "PPOS Customer Display"}
        </p>
      </footer>
    </div>
  );
};

export default CustomerDisplayPage;

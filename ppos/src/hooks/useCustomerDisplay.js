import { useEffect, useRef } from "react";

import useCustomerDisplayStore from "../stores/customerDisplayStore";

import {
  getDisplayChannel,
  isDisplayId,
  DISPLAY_EVENT,
  HEARTBEAT_INTERVAL,
  CONNECTION_TIMEOUT,
} from "../config/customerDisplay";

const useCustomerDisplay = (
  mode = "subscriber",
  enabled = true,
  displayId = null,
  { merchantName = "", sessionKey = null } = {},
) => {
  const merchantNameRef = useRef(merchantName);

  const isConnected = useCustomerDisplayStore((state) => state.isConnected);

  const display = useCustomerDisplayStore((state) => state.display);

  useEffect(() => {
    merchantNameRef.current = merchantName;
  }, [merchantName]);

  useEffect(() => {
    if (!enabled || !isDisplayId(displayId)) return;

    if (mode === "publisher" && !sessionKey) return;

    if (typeof BroadcastChannel === "undefined") {
      console.warn("BroadcastChannel is not supported");
      return;
    }

    const channel = new BroadcastChannel(getDisplayChannel(displayId));

    const store = useCustomerDisplayStore;

    const sendSnapshot = () => {
      channel.postMessage({
        type: DISPLAY_EVENT.SNAPSHOT,
        payload: {
          ...store.getState().display,
          merchantName: merchantNameRef.current,
        },
      });
    };

    // Publisher
    if (mode === "publisher") {
      channel.onmessage = (event) => {
        const { type } = event.data ?? {};

        if (type === DISPLAY_EVENT.REQUEST_SNAPSHOT) {
          sendSnapshot();
        }
      };

      const unsubscribe = store.subscribe((state, previousState) => {
        if (state.display !== previousState.display) {
          sendSnapshot();
        }
      });

      // Snapshot also acts as heartbeat
      const heartbeatInterval = setInterval(sendSnapshot, HEARTBEAT_INTERVAL);

      sendSnapshot();

      return () => {
        clearInterval(heartbeatInterval);

        unsubscribe();

        store.getState().resetDisplay();

        channel.postMessage({
          type: DISPLAY_EVENT.DISCONNECT,
        });

        channel.close();
      };
    }

    // Subscriber
    channel.onmessage = (event) => {
      const { type, payload } = event.data ?? {};

      switch (type) {
        case DISPLAY_EVENT.SNAPSHOT:
          if (payload && typeof payload === "object") {
            store.getState().receiveSnapshot(payload);
          }
          break;

        case DISPLAY_EVENT.HEARTBEAT:
          store.getState().receiveHeartbeat();
          break;

        case DISPLAY_EVENT.DISCONNECT:
          store.getState().disconnect();
          break;

        default:
          break;
      }
    };

    const requestSnapshot = () => {
      channel.postMessage({
        type: DISPLAY_EVENT.REQUEST_SNAPSHOT,
      });
    };

    const connectionInterval = setInterval(() => {
      const { isConnected, lastHeartbeat, disconnect } = store.getState();

      if (
        isConnected &&
        lastHeartbeat !== null &&
        Date.now() - lastHeartbeat > CONNECTION_TIMEOUT
      ) {
        disconnect();
      }

      if (!store.getState().isConnected) {
        requestSnapshot();
      }
    }, HEARTBEAT_INTERVAL);

    requestSnapshot();

    return () => {
      clearInterval(connectionInterval);

      channel.close();

      store.getState().disconnect();
    };
  }, [mode, enabled, displayId, sessionKey]);

  return {
    display,
    isConnected,
  };
};

export default useCustomerDisplay;

import { useEffect } from "react";

import useCustomerDisplayStore from "../stores/customerDisplayStore";

import {
  DISPLAY_CHANNEL,
  DISPLAY_EVENT,
  HEARTBEAT_INTERVAL,
  CONNECTION_TIMEOUT,
} from "../config/customerDisplay";

const useCustomerDisplay = (
  mode = "subscriber",
  enabled = true,
) => {
  const isConnected = useCustomerDisplayStore(
    (state) => state.isConnected,
  );

  const display = useCustomerDisplayStore(
    (state) => state.display,
  );

  useEffect(() => {
    if (!enabled) return;

    if (typeof BroadcastChannel === "undefined") {
      console.warn("BroadcastChannel is not supported");
      return;
    }

    const channel = new BroadcastChannel(
      DISPLAY_CHANNEL,
    );

    const store = useCustomerDisplayStore;

    const sendSnapshot = () => {
      channel.postMessage({
        type: DISPLAY_EVENT.SNAPSHOT,
        payload: store.getState().display,
      });
    };

    // =========================
    // Publisher (POS Main)
    // =========================
    if (mode === "publisher") {
      channel.onmessage = (event) => {
        const { type } = event.data ?? {};

        if (type === DISPLAY_EVENT.REQUEST_SNAPSHOT) {
          sendSnapshot();
        }
      };

      const unsubscribe = store.subscribe(
        (state, previousState) => {
          if (state.display !== previousState.display) {
            sendSnapshot();
          }
        },
      );

      const heartbeatInterval = setInterval(() => {
        channel.postMessage({
          type: DISPLAY_EVENT.HEARTBEAT,
        });
      }, HEARTBEAT_INTERVAL);

      // Send initial state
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

    // =========================
    // Subscriber (Customer Display)
    // =========================
    channel.onmessage = (event) => {
      const { type, payload } = event.data ?? {};

      switch (type) {
        case DISPLAY_EVENT.SNAPSHOT:
          if (payload && typeof payload === "object") {
            store.getState().receiveSnapshot(payload);
          }
          break;

        case DISPLAY_EVENT.HEARTBEAT:
          if (!store.getState().isConnected) {
            channel.postMessage({
              type: DISPLAY_EVENT.REQUEST_SNAPSHOT,
            });
          } else {
            store.getState().receiveHeartbeat();
          }
          break;

        case DISPLAY_EVENT.DISCONNECT:
          store.getState().disconnect();
          break;

        default:
          break;
      }
    };

    const connectionInterval = setInterval(() => {
      const {
        isConnected,
        lastHeartbeat,
        disconnect,
      } = store.getState();

      if (
        isConnected &&
        lastHeartbeat !== null &&
        Date.now() - lastHeartbeat > CONNECTION_TIMEOUT
      ) {
        disconnect();
      }

      if (!store.getState().isConnected) {
        channel.postMessage({
          type: DISPLAY_EVENT.REQUEST_SNAPSHOT,
        });
      }
    }, HEARTBEAT_INTERVAL);

    // Request initial state
    channel.postMessage({
      type: DISPLAY_EVENT.REQUEST_SNAPSHOT,
    });

    return () => {
      clearInterval(connectionInterval);

      channel.close();

      store.getState().disconnect();
    };
  }, [mode, enabled]);

  return {
    display,
    isConnected,
  };
};

export default useCustomerDisplay;
const PUBLISHER_DISPLAY_ID = crypto.randomUUID();

const isDisplayId = (value) =>
  typeof value === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

const getDisplayChannel = (displayId) => `ppos-customer-display:${displayId}`;

const DISPLAY_STATE = {
  IDLE: "IDLE",
  CART: "CART",
  CASH_PAYMENT: "CASH_PAYMENT",
  QR_PAYMENT: "QR_PAYMENT",
  SUCCESS: "SUCCESS",
};

const DISPLAY_EVENT = {
  REQUEST_SNAPSHOT: "REQUEST_SNAPSHOT",
  SNAPSHOT: "SNAPSHOT",
  HEARTBEAT: "HEARTBEAT",
  DISCONNECT: "DISCONNECT",
};

const HEARTBEAT_INTERVAL = 2000;
const CONNECTION_TIMEOUT = 10000;

export {
  PUBLISHER_DISPLAY_ID,
  isDisplayId,
  getDisplayChannel,
  DISPLAY_STATE,
  DISPLAY_EVENT,
  HEARTBEAT_INTERVAL,
  CONNECTION_TIMEOUT,
};

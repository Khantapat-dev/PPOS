import { DISPLAY_STATE } from "../config/customerDisplay";

const buildCartDisplay = (cart) => {
  const items = cart.items.map((item) => ({
    id: item.id,
    name: item.name,
    image: item.image,
    price: item.price,
    quantity: item.quantity,
    total: (Math.round(item.price * 100) * item.quantity) / 100,
  }));

  const subtotal = cart.getSubtotal();

  const discount = Math.min(Math.max(cart.discount, 0), subtotal);

  const total = cart.getTotal();

  return {
    status: items.length > 0 ? DISPLAY_STATE.CART : DISPLAY_STATE.IDLE,

    items,
    subtotal,
    discount,
    total,
    payment: null,
  };
};

const buildPaymentQR = (total) => {
  return JSON.stringify({
    merchant: "PPOS",
    amount: total,
    currency: "THB",
    mode: "DEMO",
  });
};

const buildPaymentDisplay = ({ method, total, receivedAmount }) => {
  const amount = Number(receivedAmount);

  const received = Number.isFinite(amount) && amount >= 0 ? amount : 0;

  const change = Math.max(
    0,
    (Math.round(received * 100) - Math.round(total * 100)) / 100,
  );

  const isCash = method === "CASH";

  return {
    status: isCash ? DISPLAY_STATE.CASH_PAYMENT : DISPLAY_STATE.QR_PAYMENT,

    items: [],
    subtotal: 0,
    discount: 0,
    total,

    payment: {
      method,
      receivedAmount: isCash ? received : 0,
      change: isCash ? change : 0,
      qrValue: isCash ? null : buildPaymentQR(total),
    },
  };
};

const buildSuccessDisplay = (order) => {
  const payment = order.payment;

  return {
    status: DISPLAY_STATE.SUCCESS,

    items: [],
    subtotal: order.subtotal,
    discount: order.discount,
    total: order.total,

    payment: {
      method: payment.method,
      receivedAmount: payment.receivedAmount ?? 0,
      change: payment.change ?? 0,
      qrValue: null,
    },
  };
};

export { buildCartDisplay, buildPaymentQR, buildPaymentDisplay, buildSuccessDisplay };
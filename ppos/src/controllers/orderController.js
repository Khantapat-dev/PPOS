import httpClient from "../components/axiosClient";
import useAuthStore from "../stores/authStore";

// Create Pending Order
const createOrder = async (body) => {
  const { dueDate, ...data } = body;

  const note = [data.note, dueDate ? `กำหนดชำระเงิน: ${dueDate}` : ""]
    .filter(Boolean)
    .join("\n");

  const response = await httpClient.post("/orders", {
    ...data,
    note,
  });

  return response.data.data;
};

// Create Payment
const createPayment = async (body) => {
  const response = await httpClient.post("/payments", body);

  return response.data.data;
};

// Get Orders
const getOrder = async (filters = {}, options = {}) => {
  const limit = 500;
  let offset = 0;

  const orders = [];

  const sessionId = useAuthStore.getState().userSession?.id;

  while (true) {
    if (useAuthStore.getState().userSession?.id !== sessionId) {
      throw new Error("Session เปลี่ยนแปลง");
    }

    const response = await httpClient.get("/orders", {
      params: {
        limit,
        offset,

        status:
          filters.status && filters.status !== "all"
            ? filters.status
            : undefined,

        search: filters.search || undefined,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
      },

      signal: options.signal,
    });

    const rows = response.data.data;

    orders.push(...rows);

    if (rows.length < limit) {
      return orders;
    }

    offset += limit;
  }
};

// Get Order Detail
const getOrderById = async (orderId) => {
  const response = await httpClient.get(`/orders/${orderId}`);

  return response.data.data;
};

// Cancel Pending Order
const cancelOrder = async (orderId) => {
  const response = await httpClient.patch(`/orders/${orderId}/cancel`);

  return response.data.data;
};

// Sales Report
const getSalesReport = async (filters = {}) => {
  const response = await httpClient.get("/reports/sales", {
    params: {
      startDate: filters.startDate || undefined,
      endDate: filters.endDate || undefined,
    },
  });

  return response.data.data;
};

// Recover Checkout
const getOrderByRequestId = async (requestId) => {
  const response = await httpClient.get(`/orders/by-request/${requestId}`);

  return response.data.data;
};

const abandonCheckout = async (requestId) => {
  const response = await httpClient.post(
    `/orders/by-request/${requestId}/abandon`,
  );

  return response.data.data;
};

export {
  createOrder,
  createPayment,
  getOrder,
  getOrderById,
  cancelOrder,
  getSalesReport,
  getOrderByRequestId,
  abandonCheckout
};

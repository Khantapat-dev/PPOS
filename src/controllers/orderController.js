// import httpClient from "../components/axiosClient";

import { getDatabase, saveDatabase } from "../mocks/mockDatabase";

import { buildOrder, ORDER_STATUS, PAYMENT_METHOD } from "../utils/orderUtils";

import { getDateKey } from "../utils/formatDate";
import { getPaidOrders, sumMoney, getDateRange } from "../utils/reportUtils";

import { createStockMovement, STOCK_MOVEMENT_TYPE } from "../utils/stockUtils";
import { PERMISSIONS } from "../config/permission";

import {
  requirePermission,
  requireAllPermissions,
} from "../utils/authorizationUtils";

const createOrder = async (body) => {
  try {
    // Real API
    /*
    const response = await httpClient.post(
      "/orders",
      body
    );

    if (response.status === 201) {
      return response.data;
    }

    throw new Error("Cannot create order");
    */

    // Mock API
    const database = getDatabase();

    const { user } = requireAllPermissions(database, [
      PERMISSIONS.POS_VIEW,
      PERMISSIONS.POS_CREATE_ORDER,
    ]);

    const order = buildOrder(body, database, user);

    database.orders.unshift(order);

    saveDatabase(database);

    return order;
  } catch (error) {
    console.error("createOrder error:", error);
    throw error;
  }
};

const createPayment = async (body) => {
  try {
    // Real API
    /*
    const response = await httpClient.post(
      "/payments",
      body
    );

    if (response.status === 201) {
      return response.data;
    }

    throw new Error("Payment failed");
    */

    // Mock API
    const database = getDatabase();

    const requiredPermissions = body.orderId
      ? [PERMISSIONS.ORDERS_VIEW, PERMISSIONS.POS_PAYMENT]
      : [
          PERMISSIONS.POS_VIEW,
          PERMISSIONS.POS_CREATE_ORDER,
          PERMISSIONS.POS_PAYMENT,
        ];

    const { user } = requireAllPermissions(database, requiredPermissions);

    database.stockMovements ??= [];

    let order;

    // Existing Order
    if (body.orderId) {
      order = database.orders.find((item) => item.id === body.orderId);

      if (!order) {
        throw new Error("ไม่พบรายการสั่งซื้อ");
      }

      if (order.status !== ORDER_STATUS.PENDING) {
        throw new Error("รายการนี้ไม่สามารถชำระเงินได้");
      }
    } else {
      // New Order
      order = buildOrder(body, database, user);
    }

    const method = body.method;

    if (!Object.values(PAYMENT_METHOD).includes(method)) {
      throw new Error("ช่องทางชำระเงินไม่ถูกต้อง");
    }

    const receivedAmount =
      method === PAYMENT_METHOD.CASH
        ? Number(body.receivedAmount)
        : order.total;

    if (!Number.isFinite(receivedAmount) || receivedAmount < order.total) {
      throw new Error("จำนวนเงินที่ได้รับไม่เพียงพอ");
    }

    const change =
      (Math.round(receivedAmount * 100) - Math.round(order.total * 100)) / 100;

    // Group quantities by product
    const quantities = new Map();

    for (const item of order.items) {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        throw new Error("จำนวนสินค้าไม่ถูกต้อง");
      }

      quantities.set(
        item.productId,
        (quantities.get(item.productId) ?? 0) + item.quantity,
      );
    }

    // Validate Stock
    for (const [productId, quantity] of quantities) {
      const product = database.products.find(
        (product) => product.id === productId,
      );

      if (!product || !product.isActive || product.stock < quantity) {
        throw new Error(
          `สินค้า ${product?.name ?? productId} มีจำนวนไม่เพียงพอ`,
        );
      }
    }

    const paidAt = new Date().toISOString();

    // Deduct Stock & Create Stock Movement
    for (const [productId, quantity] of quantities) {
      const product = database.products.find(
        (product) => product.id === productId,
      );

      const beforeStock = product.stock;
      const afterStock = beforeStock - quantity;

      const movement = createStockMovement({
        product,
        type: STOCK_MOVEMENT_TYPE.SALE,
        beforeStock,
        afterStock,
        reason: `ขายสินค้า ${order.orderNo}`,
        referenceId: order.id,
      });

      database.stockMovements.push(movement);

      product.stock = afterStock;
      product.updatedAt = paidAt;
    }

    // Update Order Status
    const paidOrder = {
      ...order,
      status: ORDER_STATUS.PAID,
      paidAt,

      payment: {
        method,
        amount: order.total,
        receivedAmount,
        change,
        paidAt,

        cashierId: user.id,
        cashier: user.name,
      },
    };

    if (body.orderId) {
      database.orders = database.orders.map((item) =>
        item.id === order.id ? paidOrder : item,
      );
    } else {
      database.orders.unshift(paidOrder);
    }

    // Save Database
    saveDatabase(database);

    return paidOrder;
  } catch (error) {
    console.error("createPayment error:", error);
    throw error;
  }
};

const getOrder = async () => {
  try {
    // Real API
    /*
    const response = await httpClient.get("/orders");

    if (response.status === 200) {
      return response.data;
    }

    return [];
    */

    // Mock API
    const database = getDatabase();
    requirePermission(database, PERMISSIONS.ORDERS_VIEW);

    return database.orders;
  } catch (error) {
    console.error("getOrder error:", error);
    throw error;
  }
};

const cancelOrder = async (orderId) => {
  try {
    // Mock API
    const database = getDatabase();

    const { user } = requireAllPermissions(database, [
      PERMISSIONS.ORDERS_VIEW,
      PERMISSIONS.ORDERS_CANCEL,
    ]);

    const orderIndex = database.orders.findIndex(
      (order) => order.id === orderId,
    );

    if (orderIndex === -1) {
      throw new Error("ไม่พบรายการสั่งซื้อ");
    }

    const order = database.orders[orderIndex];

    if (order.status !== ORDER_STATUS.PENDING) {
      throw new Error("รายการนี้ไม่สามารถยกเลิกได้");
    }

    const cancelledOrder = {
      ...order,

      status: ORDER_STATUS.CANCELLED,

      cancelledAt: new Date().toISOString(),

      cancelledById: user.id,

      cancelledBy: user.name,
    };

    database.orders[orderIndex] = cancelledOrder;

    saveDatabase(database);

    return cancelledOrder;
  } catch (error) {
    console.error("cancelOrder error:", error);
    throw error;
  }
};

const getSalesReport = async (filters = {}) => {
  try {
    // Real API
    /*
    const response = await httpClient.get(
      "/reports/sales",
      {
        params: filters,
      }
    );

    if (response.status === 200) {
      return response.data;
    }

    throw new Error("Cannot get sales report");
    */

    // Mock API
    const database = getDatabase();

    requirePermission(database, PERMISSIONS.REPORTS_VIEW);

    const orders = getPaidOrders(database.orders, filters);

    const cashOrders = orders.filter(
      (order) => order.payment?.method === "CASH",
    );

    const qrOrders = orders.filter((order) => order.payment?.method === "QR");

    const totalRevenue = sumMoney(orders.map((order) => order.total));

    const totalDiscount = sumMoney(orders.map((order) => order.discount));

    const cashRevenue = sumMoney(cashOrders.map((order) => order.total));

    const qrRevenue = sumMoney(qrOrders.map((order) => order.total));

    const totalOrders = orders.length;

    const averageOrderValue = totalOrders
      ? Math.round((totalRevenue / totalOrders) * 100) / 100
      : 0;

    // Daily Sales
    const dailyMap = new Map();

    getDateRange(filters.startDate, filters.endDate).forEach((date) => {
      dailyMap.set(date, {
        date,
        revenue: 0,
        orders: 0,
      });
    });

    orders.forEach((order) => {
      const date = getDateKey(order.paidAt);

      const current = dailyMap.get(date) ?? {
        date,
        revenue: 0,
        orders: 0,
      };

      current.revenue = sumMoney([current.revenue, order.total]);

      current.orders += 1;

      dailyMap.set(date, current);
    });

    const dailySales = [...dailyMap.values()].sort((a, b) =>
      a.date.localeCompare(b.date),
    );

    return {
      summary: {
        totalRevenue,
        totalOrders,
        totalDiscount,
        averageOrderValue,
        cashRevenue,
        qrRevenue,
      },

      paymentMethods: [
        {
          method: "CASH",
          name: "เงินสด",
          revenue: cashRevenue,
          orders: cashOrders.length,
        },
        {
          method: "QR",
          name: "QR Payment",
          revenue: qrRevenue,
          orders: qrOrders.length,
        },
      ],

      dailySales,
      orders,
    };
  } catch (error) {
    console.error("getSalesReport error:", error);
    throw error;
  }
};

export { createOrder, createPayment, getOrder, cancelOrder, getSalesReport };

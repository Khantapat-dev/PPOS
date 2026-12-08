import { getDateKey } from "./formatDate";

const getPaidOrders = (orders, filters = {}) => {
  const { startDate, endDate } = filters;

  return orders.filter((order) => {
    if (order.status !== "PAID" || !order.paidAt) {
      return false;
    }

    const date = getDateKey(order.paidAt);

    return (
      (!startDate || date >= startDate) &&
      (!endDate || date <= endDate)
    );
  });
};

const sumMoney = (values) => {
  return (
    values.reduce(
      (sum, value) =>
        sum + Math.round(Number(value) * 100),
      0
    ) / 100
  );
};

const getDefaultReportFilters = () => {
  const today = getDateKey(new Date());

  return {
    startDate: `${today.slice(0, 7)}-01`,
    endDate: today,
  };
};

const getDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return [];

  const dates = [];

  const current = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);

  while (current <= end) {
    dates.push(current.toISOString().slice(0, 10));

    current.setUTCDate(current.getUTCDate() + 1);
  }

  return dates;
};

export {
  getPaidOrders,
  sumMoney,
  getDefaultReportFilters,
  getDateRange,
};
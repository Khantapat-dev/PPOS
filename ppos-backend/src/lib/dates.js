// The initial PPOS deployment targets Thailand. Dates are business dates in UTC+07.
export function dateKey(date = new Date()) {
  return new Date(date.getTime() + 7 * 3600000).toISOString().slice(0, 10);
}
export function dayStart(day) {
  return new Date(day + "T00:00:00.000+07:00");
}
export function nextDay(day) {
  return new Date(dayStart(day).getTime() + 86400000);
}
export function dateRange(start, end) {
  return {
    ...(start ? { gte: dayStart(start) } : {}),
    ...(end ? { lt: nextDay(end) } : {}),
  };
}

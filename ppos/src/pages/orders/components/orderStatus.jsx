const statusConfig = {
  PENDING: {
    label: "รอชำระเงิน",
    className: "bg-amber-50 text-amber-600",
    dot: "bg-amber-500",
  },
  PAID: {
    label: "สำเร็จ",
    className: "bg-green-50 text-green-600",
    dot: "bg-green-500",
  },
  CANCELLED: {
    label: "ยกเลิก",
    className: "bg-red-50 text-red-500",
    dot: "bg-red-500",
  },
};

const OrderStatus = ({ status }) => {
  const config = statusConfig[status] ?? {
    label: status || "-",
    className: "bg-gray-100 text-gray-500",
    dot: "bg-gray-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${config.className}`}
    >
      <span
        className={`size-1.5 rounded-full ${config.dot}`}
      />

      {config.label}
    </span>
  );
};

export default OrderStatus;
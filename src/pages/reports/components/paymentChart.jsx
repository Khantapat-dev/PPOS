import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import {
  formatCurrency,
} from "../../../utils/formatCurrency";

const COLORS = {
  CASH: "#FF6B6B",
  QR: "#FFB8B8",
};

const PaymentChart = ({ data = [] }) => {
  const totalRevenue = data.reduce(
    (sum, item) => sum + item.revenue,
    0
  );

  const totalOrders = data.reduce(
    (sum, item) => sum + item.orders,
    0
  );

  return (
    <div className="min-w-0 rounded-xl border border-border bg-white p-5">
      <h2 className="text-lg font-semibold">
        ช่องทางการชำระเงิน
      </h2>

      <p className="text-sm text-text-secondary">
        สัดส่วนตามยอดขาย
      </p>

      <div className="relative h-[240px]">
        {totalRevenue > 0 ? (
          <>
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <PieChart>
                <Pie
                  data={data}
                  dataKey="revenue"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={90}
                  stroke="none"
                  paddingAngle={3}
                >
                  {data.map((item) => (
                    <Cell
                      key={item.method}
                      fill={COLORS[item.method]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value) =>
                    `${formatCurrency(value)} ฿`
                  }
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-semibold">
                {totalOrders}
              </span>

              <span className="text-sm text-text-secondary">
                รายการ
              </span>
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-text-secondary">
            ไม่มียอดขายในช่วงนี้
          </div>
        )}
      </div>

      <div className="space-y-3">
        {data.map((item) => {
          const percent = totalRevenue
            ? (item.revenue / totalRevenue) * 100
            : 0;

          return (
            <div
              key={item.method}
              className="flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span
                  className="size-3 rounded-full"
                  style={{
                    backgroundColor:
                      COLORS[item.method],
                  }}
                />

                <span className="text-sm">
                  {item.name}
                </span>
              </div>

              <div className="text-right">
                <p className="text-sm font-medium">
                  {formatCurrency(item.revenue)} ฿
                </p>

                <p className="text-xs text-text-secondary">
                  {percent.toFixed(1)}%
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PaymentChart;
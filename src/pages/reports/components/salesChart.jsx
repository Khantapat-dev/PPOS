import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import {
  formatCurrency,
} from "../../../utils/formatCurrency";

const SalesChart = ({ data = [] }) => {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-white p-5">
      <div className="mb-6">
        <h2 className="text-lg font-semibold">
          สรุปยอดขายรายวัน
        </h2>

        <p className="text-sm text-text-secondary">
          ยอดขายสุทธิในช่วงวันที่ที่เลือก
        </p>
      </div>

      <div className="h-[300px] w-full">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <BarChart
            data={data}
            margin={{
              top: 10,
              right: 10,
              left: 0,
              bottom: 5,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E5E7EB"
            />

            <XAxis
              dataKey="date"
              tickFormatter={(value) =>
                value.slice(8, 10) +
                "/" +
                value.slice(5, 7)
              }
              tick={{
                fontSize: 12,
                fill: "#8C8C8C",
              }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              width={65}
              tick={{
                fontSize: 12,
                fill: "#8C8C8C",
              }}
              tickFormatter={(value) =>
                value.toLocaleString()
              }
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              formatter={(value) => [
                `${formatCurrency(value)} ฿`,
                "ยอดขาย",
              ]}
              cursor={{
                fill: "#FFF1F1",
              }}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #E5E7EB",
              }}
            />

            <Bar
              dataKey="revenue"
              fill="#FF6B6B"
              radius={[5, 5, 0, 0]}
              maxBarSize={42}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SalesChart;
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { formatCurrency } from "../../../utils/formatCurrency";
import useMediaQuery from "../../../hooks/useMediaQuery";

const SalesChart = ({ data = [] }) => {
  const isMobile = useMediaQuery("(max-width: 767px)");
  return (
    <div className="min-w-0 rounded-xl border border-border bg-white p-3 md:p-5">
      <div className="mb-4 md:mb-6">
        <h2 className="text-base font-semibold md:text-lg">สรุปยอดขายรายวัน</h2>

        <p className="text-xs text-text-secondary md:text-sm">
          ยอดขายสุทธิในช่วงวันที่ที่เลือก
        </p>
      </div>

      <div className="h-[220px] min-w-0 w-full sm:h-[260px] lg:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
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
                value.slice(8, 10) + "/" + value.slice(5, 7)
              }
              tick={{
                fontSize: isMobile ? 10 : 12,
                fill: "#8C8C8C",
              }}
              interval="preserveStartEnd"
              minTickGap={isMobile ? 24 : 12}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              width={isMobile ? 42 : 65}
              tick={{
                fontSize: isMobile ? 10 : 12,
                fill: "#8C8C8C",
              }}
              tickFormatter={(value) =>
                isMobile
                  ? new Intl.NumberFormat("en-US", {
                      notation: "compact",
                      maximumFractionDigits: 1,
                    }).format(value)
                  : value.toLocaleString()
              }
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              formatter={(value) => [`${formatCurrency(value)} ฿`, "ยอดขาย"]}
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
              maxBarSize={isMobile ? 24 : 42}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SalesChart;

import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

const ChartComponent = ({ data }) => {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatTooltip = (value, name) => {
    if (name === "credit") return ["Thu: " + formatCurrency(value), "Thu"];
    if (name === "debit") return ["Chi: " + formatCurrency(value), "Chi"];
    if (name === "count") return ["Số giao dịch: " + value, "Số giao dịch"];
    return [value, name];
  };

  const formatYAxis = (tickItem) => {
    if (tickItem >= 1000000) {
      return (tickItem / 1000000).toFixed(1) + "M";
    } else if (tickItem >= 1000) {
      return (tickItem / 1000).toFixed(1) + "K";
    }
    return tickItem;
  };

  if (!data || data.length === 0) {
    return (
      <div
        style={{
          height: 300,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#666",
        }}
      >
        Không có dữ liệu để hiển thị biểu đồ
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height: 400 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis tickFormatter={formatYAxis} tick={{ fontSize: 12 }} />
          <Tooltip
            formatter={formatTooltip}
            labelFormatter={(label) => `Tháng ${label}`}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="credit"
            stroke="#2e7d32"
            strokeWidth={3}
            name="Thu"
            dot={{ fill: "#2e7d32", strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="debit"
            stroke="#f57c00"
            strokeWidth={3}
            name="Chi"
            dot={{ fill: "#f57c00", strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ChartComponent;

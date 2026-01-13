import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { name: "Team A", value: 800, fill: "#2663EB" },
  { name: "Team B", value: 200, fill: "#00C49F" },
//   { name: "Group C", value: 300, fill: "#FFBB28" },
//   { name: "Group D", value: 200, fill: "#FE165A" },
];

// 👉 Label for each slice
const renderLabel = ({ name, percent }) => {
  return `${name} ${(percent * 100).toFixed(0)}%`;
};

export default function PieChartWithPaddingAngle({
  isAnimationActive = true,
}) {
  return (
    <div className="w-full h-[300px] bg-white rounded-3xl flex items-center justify-center p-4">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <text
            x="50%"
            y="50%"
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-gray-900"
          >
            <tspan x="50%" dy="-0.2em" fontSize="24" fontWeight="600">
              $500.00
            </tspan>

          </text>

          <Pie
            data={data}
            dataKey="value"
            innerRadius="70%"
            outerRadius="100%"
            cornerRadius="40%"
            paddingAngle={5}
            label={renderLabel}
            labelLine={false}
            isAnimationActive={isAnimationActive}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Pie>

          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

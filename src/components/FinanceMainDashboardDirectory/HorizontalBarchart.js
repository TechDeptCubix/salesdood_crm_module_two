import * as React from "react";
import { BarChart } from "@mui/x-charts/BarChart";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

const data = [
  { country: "Germany", turnout: 76 },
  { country: "France", turnout: 67 },
  { country: "Italy", turnout: 72 },
  { country: "Spain", turnout: 69 },
  { country: "Sweden", turnout: 87 },
];

export default function HorizontalBarchart() {
  return (
    <Box className="bg-white rounded-3xl p-4">


      <BarChart
        dataset={data}
        layout="horizontal"
        height={300}
        xAxis={[
          {
            min: 0,
            max: 100,
            valueFormatter: (v) => `${v}%`,
          },
        ]}
        yAxis={[
          {
            scaleType: "band",
            dataKey: "country",
          },
        ]}
        series={[
          {
            dataKey: "turnout",
            label: "Amount",
            color: "#4f46e5",
          },
        ]}
      />
    </Box>
  );
}

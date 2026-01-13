import { BarChart } from "@mui/x-charts/BarChart";

export default function BasicBars() {
  return (
    <div className="bg-white h-[300px] w-full rounded-3xl">
      <BarChart
        xAxis={[{ scaleType: "band", data: ["JAN", "FEB", "MAR"] }]}
        series={[
          { data: [4, 3, 5] },
          { data: [1, 6, 3], color: "#ecc94b" },
          { data: [2, 5, 6], color: "#FE165A" },
        ]}
        height={300}
      />
    </div>
  );
}

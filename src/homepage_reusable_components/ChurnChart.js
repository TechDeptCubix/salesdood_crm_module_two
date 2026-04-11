import axios from "axios";
import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import useApi from "../hooks/useApi";
<<<<<<< HEAD
=======
import { API_PATHS } from "../utils/constants";
>>>>>>> 3d76b0e69237a4ff5976a2de0a71be5b6e86e67a

const ChurnChart = () => {
  const COMPANY_CODE = localStorage.getItem("companyCode");
  const [chartData, setChartData] = useState([]);
      const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
    const API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : [];

  useEffect(() => {
    fetchChurnChartData();
  }, []);

  const { request, loading } = useApi();
  const fetchChurnChartData = async () => {
    const url = `${API_PATHS[0].API_CONFIG}/api/HRDashboard/${COMPANY_CODE}/MAIN/CRM_CHURN_ANALYSISGRAPH/2024-01-01/2025-03-24/-/-/-/-/-`;

    try {
      const response = await request({
        url: url,
        method: "GET",
        timeout: 5000,
      });
      const apiData = response;

      console.log("data from api:", apiData);

      const processedData = apiData?.map((item, index) => ({
        month: index, // Convert month to sequential numbers
        churn1: item.ChurnedCustomers,
      }));

      setChartData(processedData);
    } catch (error) {
      console.error("Error fetching churn data:", error);
    }
  };

  return (
    <div className="w-full flex flex-col items-center px-2 ">
      {/* <h2 className="text-lg md:text-xl font-normal text-center mb-2">CHURN CHART</h2> */}

      <div className="w-full max-w-screen-lg  h-[300px] sm:h-[325px] flex justify-left items-start">
        <ResponsiveContainer width="100%" height="100%">
          {loading ? (
            "Loading..."
          ) : (
            <LineChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 20, bottom: 30 }}
            >
              <XAxis
                dataKey="month"
                label={{
                  value: "No. of Years",
                  position: "bottom",
                  offset: 10,
                }}
                tick={{ fontSize: 12 }}
              />
              <YAxis
                label={{
                  value: "No. of Customers",
                  angle: -90,
                  position: "insideLeft",
                  offset: 10,
                }}
                tick={{ fontSize: 12 }}
              />
              <CartesianGrid strokeDasharray="3 3" />
              <Tooltip />
              {/* <Legend /> */}
              <Line
                type="monotone"
                dataKey="churn1"
                stroke="#34D399"
                strokeWidth={2}
                name="Churned Customers"
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ChurnChart;

import React, { useEffect, useState } from "react";
import axios from "axios";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import useApi from "../hooks/useApi";

const CustomerHealthCharts = ({ endPoint }) => {
  const COMPANY_CODE = localStorage.getItem("companyCode");
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);

  const todayDate = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
  const { request } = useApi();
  const fetchChartData = async () => {
    const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
    const API_PATHS = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : [];
    const url = `${API_PATHS[0].API_CONFIG}/api/HRDashboard/${COMPANY_CODE}/MAIN/${endPoint}/2024-01-01/${todayDate}/-/-/-/-/-`;

    try {
      const response = await request({
        url: url,
        method: "GET",
        timeout: 5000,
      });
      setChartData(response[0]);
      console.log("Customer Health Summary:", response);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChartData();
  }, [endPoint]);

  const renderChart = (value, label, color) => (
    <div style={{ width: 180, margin: 50, textAlign: "center" }}>
      <CircularProgressbar
        value={value}
        text={`${value}`}
        strokeWidth={12}
        styles={buildStyles({
          strokeLinecap: "round",
          pathColor: color,
          trailColor: "#eee",
          textColor: "#333",
          textSize: "14px",
        })}
      />
      <div style={{ marginTop: 12, marginBottom: 16, fontSize: 16 }}>
        <strong>{label}</strong>
      </div>
    </div>
  );

  if (loading || !chartData) return <p>Loading...</p>;

  return (
    <div className="flex flex-wrap justify-center items-center gap-4 pb-3">
      {endPoint === "Customer_Health_Summary" ? (
        <>
          {renderChart(
            chartData["Total Active Customers"],
            "Active Customers",
            "#28a745",
          )}
          {renderChart(
            chartData["New Customers (6M)"],
            "New Customers",
            "#17a2b8",
          )}
          {renderChart(chartData["Inactive (3M)"], "Inactive", "#dc3545")}
          {renderChart(chartData["Reactivated (3M)"], "Reactivated", "#ffc107")}
        </>
      ) : endPoint === "6MONTH_SALES_COMP" ? (
        <>
          {renderChart(
            chartData["Current6MonthsSales"],
            "Current 6 Months Sales",
            "#28a745",
          )}
          {renderChart(
            chartData["Previous6MonthsSales"],
            "Previous 6 Months Sales",
            "#17a2b8",
          )}
          {renderChart(chartData["GrowthPercent"], "Growth %", "#1664C0")}
        </>
      ) : (
        <p className="text-center text-gray-500">
          No chart available for this endpoint.
        </p>
      )}
    </div>
  );
};

export default CustomerHealthCharts;

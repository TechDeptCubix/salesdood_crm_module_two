import React from "react";
import { Clock, Target, TrendingUp, ListChecks } from "lucide-react";
import BasicLineChart from "../SalesDirectory/BaseLineChart";
import BasicBars from "../SalesDirectory/BasicCharts";
import { useNavigate } from "react-router-dom";
import PieChartWithPaddingAngle from "../SalesDirectory/PieChart";
import ArcDesign from "../SalesDirectory/ArcDesign";
import ShinyBarChartHorizontal from "./HorizontalBarchart";

const FinanceMainDashboard = () => {
  const navigate = useNavigate();

  const onMyTaks = () => {
    navigate("/jobs");
  };
  return (
    <>
      <style jsx global>{`
        @keyframes rotate {
          from {
            transform: translate(-50%, -50%) rotate(0deg);
          }
          to {
            transform: translate(-50%, -50%) rotate(360deg);
          }
        }

        @keyframes rotate-reverse {
          from {
            transform: translate(-50%, -50%) rotate(0deg);
          }
          to {
            transform: translate(-50%, -50%) rotate(-360deg);
          }
        }

        .animate-rotate {
          animation: rotate 8s linear infinite;
        }

        .animate-rotate-reverse {
          animation: rotate-reverse 10s linear infinite;
        }
      `}</style>
<div className="relative w-full overflow-hidden bg-gradient-to-br from-[#e6fff5] to-[#f0e8ff] flex items-start justify-center">
  <div
    className="absolute inset-0
      before:content-[''] before:absolute before:inset-0
      before:bg-[conic-gradient(from_0deg,#a7f3d0,#c7d2fe,#d9f99d,#a5f3fc,#c084fc,#d9f99d,#a7f3d0)]
      before:animate-rotate before:blur-[50px] before:opacity-75 before:scale-[2]
      before:-translate-x-1/2 before:-translate-y-1/2 before:left-1/2 before:top-1/2
      
      after:content-[''] after:absolute after:inset-0
      after:bg-[conic-gradient(from_0deg,#a7f3d0,#c7d2fe,#d9f99d,#a5f3fc,#c084fc,#d9f99d,#a7f3d0)]
      after:animate-rotate-reverse after:blur-[50px] after:opacity-55 after:scale-[1.8]
      after:-translate-x-1/2 after:-translate-y-1/2 after:left-1/2 after:top-1/2"
  />


        <div className="relative w-full z-10 flex flex-col items-start justify-between gap-8 px-4 py-10 ">
          <h2 className="text-4xl font-semibold ml-4 text-gray-700">
            Finance Dashboard
          </h2>
          <div className="grid w-full   grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div
              onClick={onMyTaks}
              className="cursor-pointer flex flex-col items-center justify-between rounded-3xl bg-white p-6 text-center shadow-lg sm:p-8 "
            >
              <div className="flex flex-col items-center justify-center ">
                <h2 className="text-xl font-semibold   text-gray-700 lg:text-2xl">
                  Unpaid Amount
                </h2>
                <p className="mt-1 text-sm text-gray-500 ">in home currency</p>
              </div>

              <div className="mt-6">
                <p className="text-4xl font-light   text-black sm:text-5xl">
                  294,958
                </p>
              </div>
            </div>
            <div className="flex flex-col items-center justify-between rounded-3xl bg-white p-6 text-center shadow-lg sm:p-8">
              <div className="flex flex-col items-center justify-center ">
                <h2 className="text-xl font-semibold   text-gray-700 lg:text-2xl">
                  Overdue Amount
                </h2>
                <p className="mt-1 text-sm text-gray-500 ">in home currency</p>
              </div>

              <div className="mt-6">
                <p className="text-4xl font-light   text-black sm:text-5xl">
                  242,961
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center justify-between rounded-3xl bg-white p-6 text-center shadow-lg sm:p-8">
              <div className="flex flex-col items-center justify-center ">
                <h2 className="text-xl font-semibold   text-gray-700 lg:text-2xl">
                  Overdue 30+ days
                </h2>
                <p className="mt-1 text-sm text-gray-500 ">in home currency</p>
              </div>

              <div className="mt-6">
                <p className="text-4xl font-light   text-black sm:text-5xl">
                  176,875
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center justify-between rounded-3xl bg-white p-6 text-center shadow-lg sm:p-8">
              <div className="flex flex-col items-center justify-center ">
                <h2 className="text-xl font-semibold   text-gray-700 lg:text-2xl">
                  Overdue 90+ days
                </h2>
                <p className="mt-1 text-sm text-gray-500 ">in home currency</p>

                <p className="text-4xl font-light mt-6  text-black sm:text-5xl">
                  146,388
                </p>
              </div>
            </div>
          </div>
          <div className="flex gap-4 w-full">
            <div className="w-1/2 shadow-lg rounded-3xl bg-white p-4">
              <h2 className="text-xl font-semibold   text-gray-700 ">
                Unpaid Amount (Top 10 Customers)
              </h2>
              <ShinyBarChartHorizontal />
            </div>
            <div className="w-1/2 shadow-lg rounded-3xl bg-white p-4">
              <h2 className="text-xl font-semibold   text-gray-700 ">
                {/* Target vs Achivement */}
              </h2>
              {/* <BasicBars /> */}
              <PieChartWithPaddingAngle />
            </div>
          </div>
          <div className="flex justify-center items-center w-full gap-4">
             
             <div className="w-full shadow-lg rounded-3xl bg-white p-4 ">
              <div className="h-[336px] overflow-y-auto">
                <h2 className="text-xl font-semibold   text-gray-700 ">
                  My Top Customers
                </h2>
                <div className="flex justify-between items-center my-2 border-b pb-2">
                  <p className="text-md text-gray-700 ">Al Noor Trading</p>
                  <p className="text-md text-gray-700 ">SAR 42,000</p>
                </div>
                <div className="flex justify-between items-center my-2 border-b pb-2">
                  <p className="text-md text-gray-700 ">Desert Tech</p>
                  <p className="text-md text-gray-700 ">SAR 31,500</p>
                </div>
                <div className="flex justify-between items-center my-2 border-b pb-2">
                  <p className="text-md text-gray-700 ">Desert Tech</p>
                  <p className="text-md text-gray-700 ">SAR 31,500</p>
                </div>
                <div className="flex justify-between items-center my-2 border-b pb-2">
                  <p className="text-md text-gray-700 ">Desert Tech</p>
                  <p className="text-md text-gray-700 ">SAR 31,500</p>
                </div>
                <div className="flex justify-between items-center my-2 border-b pb-2">
                  <p className="text-md text-gray-700 ">Desert Tech</p>
                  <p className="text-md text-gray-700 ">SAR 31,500</p>
                </div>
                <div className="flex justify-between items-center my-2 border-b pb-2">
                  <p className="text-md text-gray-700 ">Desert Tech</p>
                  <p className="text-md text-gray-700 ">SAR 31,500</p>
                </div>
                <div className="flex justify-between items-center my-2 border-b pb-2">
                  <p className="text-md text-gray-700 ">Desert Tech</p>
                  <p className="text-md text-gray-700 ">SAR 31,500</p>
                </div>
                <div className="flex justify-between items-center my-2 border-b pb-2">
                  <p className="text-md text-gray-700 ">Desert Tech</p>
                  <p className="text-md text-gray-700 ">SAR 31,500</p>
                </div>
              </div>
            </div>

            <div className="w-full shadow-lg rounded-3xl bg-white p-4 ">
              <div className="h-[336px] overflow-y-auto">
                <h2 className="text-xl font-semibold   text-gray-700 ">
                  My Top Customers
                </h2>
                <div className="flex justify-between items-center my-2 border-b pb-2">
                  <p className="text-md text-gray-700 ">Al Noor Trading</p>
                  <p className="text-md text-gray-700 ">SAR 42,000</p>
                </div>
                <div className="flex justify-between items-center my-2 border-b pb-2">
                  <p className="text-md text-gray-700 ">Desert Tech</p>
                  <p className="text-md text-gray-700 ">SAR 31,500</p>
                </div>
                <div className="flex justify-between items-center my-2 border-b pb-2">
                  <p className="text-md text-gray-700 ">Desert Tech</p>
                  <p className="text-md text-gray-700 ">SAR 31,500</p>
                </div>
                <div className="flex justify-between items-center my-2 border-b pb-2">
                  <p className="text-md text-gray-700 ">Desert Tech</p>
                  <p className="text-md text-gray-700 ">SAR 31,500</p>
                </div>
                <div className="flex justify-between items-center my-2 border-b pb-2">
                  <p className="text-md text-gray-700 ">Desert Tech</p>
                  <p className="text-md text-gray-700 ">SAR 31,500</p>
                </div>
                <div className="flex justify-between items-center my-2 border-b pb-2">
                  <p className="text-md text-gray-700 ">Desert Tech</p>
                  <p className="text-md text-gray-700 ">SAR 31,500</p>
                </div>
                <div className="flex justify-between items-center my-2 border-b pb-2">
                  <p className="text-md text-gray-700 ">Desert Tech</p>
                  <p className="text-md text-gray-700 ">SAR 31,500</p>
                </div>
                <div className="flex justify-between items-center my-2 border-b pb-2">
                  <p className="text-md text-gray-700 ">Desert Tech</p>
                  <p className="text-md text-gray-700 ">SAR 31,500</p>
                </div>
              </div>
            </div>
            {/* Arc Design  */}
            <div className=" shadow-lg rounded-3xl bg-white p-4 w-full">
              <h2 className="text-xl font-semibold   text-gray-700 ">
                % of Income Budget
              </h2>
              <ArcDesign valueFromParent={94} colorFromParent={"#52b202"} />
            </div>
            <div className=" shadow-lg rounded-3xl bg-white p-4 w-full">
              <h2 className="text-xl font-semibold   text-gray-700 ">
                % of Expense Budget
              </h2>
              <ArcDesign valueFromParent={93} colorFromParent={"#E1C253"} />
            </div>
          </div>
          {/* <div className="flex justify-center items-center w-full gap-4">

           <div className=" shadow-lg rounded-3xl bg-white p-4 w-full">
              <h2 className="text-xl font-semibold   text-gray-700 ">
                Sales Overview
              </h2>
              <ArcDesign />
            </div>
            <div className=" shadow-lg rounded-3xl bg-white p-4 w-full">
              <h2 className="text-xl font-semibold   text-gray-700 ">
                Sales Overview
              </h2>
              <ArcDesign />
            </div>
          </div> */}
        </div>
      </div>
    </>
  );
};

export default FinanceMainDashboard;

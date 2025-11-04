import React, { useState } from "react";
import {
  ArrowRight,
  GitBranch,
  DollarSign,
  BarChart3,
  PieChart,
  Cloud,
  Calendar,
  Banknote,
} from "lucide-react";
import DummyImage from "../../utils/Gemini-5.png";

const TasksSection = ({ salesdoodLogo }) => {
  const [activeTask, setActiveTask] = useState("Data Consolidation");
  const [isTransitioning, setIsTransitioning] = useState(false);

  const tasks = [
    {
      id: "Data Consolidation",
      name: "Data Consolidation",
      icon: GitBranch,
      description:
        "Automatically consolidate data from multiple sources into a single, unified view for accurate financial reporting.",
      image: DummyImage,
      features: [
        "Multi-source data integration",
        "Real-time synchronization",
        "Data validation and cleansing",
        "Automated mapping",
      ],
      dashboard: {
        title: "Data Consolidation",
        subtitle: "Unified data from all your sources",
        progress: "95% Completed",
        timeLeft: "1 Hour Left",
        reports: [
          { name: "Source Integration" },
          { name: "Data Validation" },
          { name: "Mapping Rules" },
          { name: "Quality Check" },
        ],
      },
    },
    {
      id: "Financial Reporting",
      name: "Financial Reporting",
      icon: DollarSign,
      description:
        "Streamline your financial close by automating repetitive tasks like preparing your P&L, balance sheet and cash flow statement",
      image: DummyImage,
      features: [
        "Automated P&L generation",
        "Balance sheet preparation",
        "Cash flow statements",
        "Custom report templates",
      ],
      dashboard: {
        title: "Monthly Reporting",
        subtitle: "Financial statements ready for review",
        progress: "100% Completed",
        timeLeft: "2 Days Left",
        reports: [
          { name: "P&L" },
          { name: "Balance Sheet" },
          { name: "Management Package" },
          { name: "Financial Dashboard" },
        ],
      },
    },
    {
      id: "Budgeting",
      name: "Budgeting",
      icon: BarChart3,

      description:
        "Create comprehensive budgets and forecasts with scenario planning and variance analysis capabilities.",
      image: DummyImage,
      features: [
        "Dynamic budget creation",
        "Scenario planning",
        "Variance analysis",
        "Rolling forecasts",
      ],
      dashboard: {
        title: "Budget Planning",
        subtitle: "Annual budget and forecast management",
        progress: "85% Completed",
        timeLeft: "3 Days Left",
        reports: [
          { name: "Annual Budget" },
          { name: "Forecast Model" },
          { name: "Variance Report" },
          { name: "Scenario Analysis" },
        ],
      },
    },
    {
      id: "DataAnalysis",
      name: "DataAnalysis",
      icon: PieChart,

      description:
        "Advanced analytics and insights to help you make data-driven decisions with interactive dashboards.",
      image: DummyImage,
      features: [
        "Interactive dashboards",
        "Trend analysis",
        "Performance metrics",
        "Custom visualizations",
      ],
      dashboard: {
        title: "Analytics Dashboard",
        subtitle: "Business intelligence and insights",
        progress: "92% Completed",
        timeLeft: "4 Hours Left",
        reports: [
          { name: "Performance KPIs" },
          { name: "Trend Analysis" },
          { name: "Custom Charts" },
          { name: "Executive Summary" },
        ],
      },
    },
    {
      id: "ERP-Excel Connectivity",
      name: "ERP-Excel Connectivity",
      icon: Cloud,

      description:
        "Seamlessly connect your ERP systems with Excel for real-time data access and reporting.",
      image: DummyImage,
      features: [
        "Real-time ERP integration",
        "Excel compatibility",
        "Automated data sync",
        "Secure connections",
      ],
      dashboard: {
        title: "ERP Integration",
        subtitle: "Connected systems and data flow",
        progress: "98% Completed",
        timeLeft: "30 Minutes Left",
        reports: [
          { name: "System Status" },
          { name: "Data Sync" },
          { name: "Excel Reports" },
          { name: "API Connections" },
        ],
      },
    },
    {
      id: "Month-end Close",
      name: "Month-end Close",
      icon: Calendar,

      description:
        "Accelerate your month-end close process with automated workflows and real-time tracking.",
      image: DummyImage,
      features: [
        "Automated workflows",
        "Task management",
        "Progress tracking",
        "Exception reporting",
      ],
      dashboard: {
        title: "Month-end Close",
        subtitle: "Close process management and tracking",
        progress: "78% Completed",
        timeLeft: "2 Days Left",
        reports: [
          { name: "Close Checklist" },
          { name: "Journal Entries" },
          { name: "Reconciliations" },
          { name: "Final Reports" },
        ],
      },
    },
    {
      id: "Cash Management",
      name: "Cash Management",
      icon: Banknote,

      description:
        "Monitor and manage cash flow with real-time visibility into your liquidity position.",
      image: DummyImage,
      features: [
        "Cash flow forecasting",
        "Liquidity management",
        "Bank reconciliation",
        "Treasury reporting",
      ],
      dashboard: {
        title: "Cash Management",
        subtitle: "Cash flow and liquidity overview",
        progress: "88% Completed",
        timeLeft: "1 Day Left",
        reports: [
          { name: "Cash Flow" },
          { name: "Bank Positions" },
          { name: "Forecast Model" },
          { name: "Treasury Report" },
        ],
      },
    },
  ];

  const handleTaskChange = (taskId) => {
    if (taskId === activeTask) return;

    setIsTransitioning(true);

    // Start fade out
    setTimeout(() => {
      setActiveTask(taskId);
      // Start fade in
      setTimeout(() => {
        setIsTransitioning(false);
      }, 50);
    }, 200);
  };

  const currentTask = tasks.find((task) => task.id === activeTask);
  console.log("Current Task", currentTask);

  return (
    <section className="bg-white lg:py-8 py-4 relative">
      <div className="lg:px-6 px-3">
        <div className="text-center lg:mb-16 mb-6">
          <h2 className="text-4xl md:text-5xl text-gray-900 mb-2 font-thin flex items-center text-center justify-center gap-2 font-figtree">
            Which tasks can{" "}
            <span>
              <img
                src={salesdoodLogo}
                alt=""
                className=" h-12 object-cover object-center "
              />
            </span>
            help you with?
          </h2>
        </div>

        {/* Task Navigation - Horizontal scroll on small screens */}
        <div className="lg:mb-16 mb-6">
          {/* Desktop version - flex wrap */}
          <div className="hidden md:flex flex-wrap justify-center gap-6">
            {tasks.map((task) => {
              const TaskIcon = task.icon;
              return (
                <button
                  key={task.id}
                  onClick={() => handleTaskChange(task.id)}
                  className={`flex flex-col items-center p-5 rounded-xl transition-all duration-300 min-w-[120px] ${
                    activeTask === task.id
                      ? "text-blue-500"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <div
                    className={`mb-3 ${
                      activeTask === task.id ? "text-blue-500" : "text-gray-700"
                    }`}
                  >
                    <TaskIcon size={32} />
                  </div>
                  <span
                    className={`text-base text-center ${
                      activeTask === task.id ? "text-blue-500" : "text-gray-500"
                    }`}
                  >
                    {task.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mobile version - horizontal scroll */}
          <div className="md:hidden overflow-x-auto pb-4">
            <div className="flex gap-4 px-4 w-[200px]">
              {tasks.map((task) => {
                const TaskIcon = task.icon;
                return (
                  <button
                    key={task.id}
                    onClick={() => handleTaskChange(task.id)}
                    className={`flex flex-col items-center p-4 rounded-xl transition-all duration-300 min-w-[120px] flex-shrink-0 ${
                      activeTask === task.id
                        ? "text-blue-500 bg-blue-50"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <div
                      className={`mb-3 ${
                        activeTask === task.id
                          ? "text-blue-500"
                          : "text-gray-700"
                      }`}
                    >
                      <TaskIcon size={28} />
                    </div>
                    <span
                      className={`text-sm text-center leading-tight ${
                        activeTask === task.id
                          ? "text-blue-500"
                          : "text-gray-500"
                      }`}
                    >
                      {task.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 lg:gap-16 items-center lg:px-10 px-2">
          {/* Left side - Content */}
          <div
            className={`space-y-8 transition-opacity duration-300 lg:mb-0 mb-4 ${
              isTransitioning ? "opacity-0" : "opacity-100"
            }`}
          >
            <div className="space-y-6">
              <div className="flex items-center gap-4 mb-6">
                <h3 className="text-4xl font-medium text-gray-900 ">
                  {currentTask.name}
                </h3>
              </div>

              <p className="text-xl text-gray-600 leading-relaxed">
                {currentTask.description}
              </p>

              {/* Features */}
              <div className="space-y-3">
                {currentTask?.features?.map((feature, index) => (
                  <ul
                    key={index}
                    className="flex items-center gap-3 list-disc pl-4"
                  >
                    <li className="text-gray-700">{feature}</li>
                  </ul>
                ))}
              </div>
            </div>

            {/* CTA Button */}
            <div className="flex">
              <button className="group bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-4 rounded-full font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 flex items-center gap-3">
                Request a Demo
                <ArrowRight
                  size={20}
                  className="group-hover:translate-x-1 transition-transform duration-300"
                />
              </button>
            </div>
          </div>

          {/* Right side - Image */}
          <div
            className={`transition-opacity duration-300 ${
              isTransitioning ? "opacity-0" : "opacity-100"
            }`}
          >
            <img
              key={activeTask}
              src={currentTask.image}
              alt={activeTask}
              className="object-cover object-center rounded-xl border border-gray-200"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default TasksSection;

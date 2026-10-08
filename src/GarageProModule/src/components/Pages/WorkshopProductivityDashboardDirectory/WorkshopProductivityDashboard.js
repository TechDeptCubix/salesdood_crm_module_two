import React, { useEffect, useState } from "react";
import KPICards from "./KPICards";
import ActiveJobs from "./ActiveJobs";
import { AiOutlineSearch, AiOutlineClose } from "react-icons/ai";
import TechnicianPerformanceTable from "./TechnicianPerformanceTable";
import ServicewiseAnalysis from "./ServicewiseAnalysis";
import TechnicianUtilizationPanel from "./TechnicianUtilizationPanel";

const WorkshopProductivityDashboard = () => {
  const activeJobs = [
    {
      id: 1,
      jobNo: "JC-25001",
      vehicle: "Toyota Corolla 2023",
      customer: "John Mathew",
      technician: "Ahmed",
      service: "Brake Service",
      status: "RUNNING",
      elapsedSeconds: 5420,
      startTime: "08:15 AM",
    },
    {
      id: 2,
      jobNo: "JC-25002",
      vehicle: "Nissan Patrol",
      customer: "Ali Hassan",
      technician: "Bilal",
      service: "Engine Diagnostics",
      status: "RUNNING",
      elapsedSeconds: 7845,
      startTime: "07:40 AM",
    },
    {
      id: 3,
      jobNo: "JC-25003",
      vehicle: "BMW X5",
      customer: "Mohammed Khan",
      technician: "Yousuf",
      service: "AC Repair",
      status: "PAUSED",
      elapsedSeconds: 3150,
      startTime: "09:05 AM",
    },
    {
      id: 4,
      jobNo: "JC-25004",
      vehicle: "Mercedes C200",
      customer: "David Joseph",
      technician: "Rashid",
      service: "Oil Change",
      status: "RUNNING",
      elapsedSeconds: 1280,
      startTime: "10:20 AM",
    },
    {
      id: 5,
      jobNo: "JC-25005",
      vehicle: "Hyundai Tucson",
      customer: "Sarah Ahmed",
      technician: "Faisal",
      service: "Suspension Check",
      status: "RUNNING",
      elapsedSeconds: 4280,
      startTime: "08:50 AM",
    },
    {
      id: 6,
      jobNo: "JC-25006",
      vehicle: "Ford Ranger",
      customer: "Robert Lee",
      technician: "Imran",
      service: "Transmission Service",
      status: "PAUSED",
      elapsedSeconds: 6920,
      startTime: "07:15 AM",
    },
    {
      id: 7,
      jobNo: "JC-25007",
      vehicle: "Toyota Land Cruiser",
      customer: "Abdullah",
      technician: "Khalid",
      service: "Major Service",
      status: "RUNNING",
      elapsedSeconds: 9250,
      startTime: "06:45 AM",
    },
    {
      id: 8,
      jobNo: "JC-25008",
      vehicle: "Honda Civic",
      customer: "Mark Anthony",
      technician: "Sajid",
      service: "Battery Replacement",
      status: "RUNNING",
      elapsedSeconds: 860,
      startTime: "10:35 AM",
    },
  ];

  const services = [
    {
      name: "Oil Change",
      timeTaken: "02:15:40",
      percentage: 67,
    },
    {
      name: "Brake Service",
      timeTaken: "04:20:15",
      percentage: 43,
    },
    {
      name: "Engine Repair",
      timeTaken: "12:40:10",
      percentage: 53,
    },
    {
      name: "AC Service",
      timeTaken: "03:12:22",
      percentage: 73,
    },
  ];

  const [searchItem, setSearchItem] = useState("");
  const [filteredItems, setFilteredItems] = useState([]);
  const handleSearchChange = (e) => {
    setSearchItem(e.target.value);
  };

  const clearSearchItem = () => {
    setSearchItem("");
  };

  useEffect(() => {
    if (searchItem) {
      const data = activeJobs.filter(
        (job) =>
          job.jobNo.toLowerCase().includes(searchItem.toLowerCase()) ||
          job.vehicle.toLowerCase().includes(searchItem.toLowerCase()) ||
          job.technician.toLowerCase().includes(searchItem.toLowerCase()) ||
          job.customer.toLowerCase().includes(searchItem.toLowerCase()) ||
          job.service.toLowerCase().includes(searchItem.toLowerCase()),
      );
      setFilteredItems(data);
    } else {
      setFilteredItems(activeJobs);
    }
  }, [searchItem]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-6">
      {/* Dashboard Title */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Workshop Productivity Dashboard
        </h1>
        <p className="text-gray-500 mt-1">
          Overview of technician performance and active jobs
        </p>
      </div>

      {/* KPI Section */}
      <section className="mb-10">
        <KPICards />
      </section>

      {/* Active Jobs Section */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-gray-800">
            Active Jobs{" "}
            <span className="text-sm text-gray-500 ml-1">
              ({activeJobs.length})
            </span>
          </h2>
          <div className="relative w-[50%] max-sm:mb-6">
            <input
              type="text"
              value={searchItem}
              onChange={handleSearchChange}
              placeholder="Search job code, customer, vehicle, service, technician ..."
              className="w-full py-2 pl-10 pr-4 rounded-xl bg-white text-black placeholder-gray-400 border border-gray-200 shadow-sm max-sm:border-gray-300"
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <AiOutlineSearch className="text-gray-500" />
            </div>
            {searchItem && (
              <div
                className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer hover:text-gray-700 transition-colors duration-200"
                onClick={clearSearchItem}
              >
                <AiOutlineClose className="text-gray-500" />
              </div>
            )}
          </div>
        </div>

        <div className="max-h-80 p-2  overflow-y-auto scrollbar-hide">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 ">
            {filteredItems.map((job) => (
              <ActiveJobs key={job.id} job={job} />
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl mb-6 font-semibold text-gray-800">
          Technician Performance Table
        </h2>

        <div className="max-h-80 p-2 mb-8  overflow-y-auto scrollbar-hide">
          <TechnicianPerformanceTable />
        </div>
      </section>
      <section>
        <h2 className="text-2xl mb-6 font-semibold text-gray-800">
          Service-wise Analysis 
        </h2>

        <div className="max-h-80 p-2 mb-8  overflow-y-auto scrollbar-hide">
          <ServicewiseAnalysis services={services} />
        </div>
      </section>
      <section>
        <h2 className="text-2xl mb-6 font-semibold text-gray-800">
          Technician Utilization Panel
        </h2>

        <div className="max-h-80 p-2 mb-8  overflow-y-auto scrollbar-hide">
          <TechnicianUtilizationPanel/>
        </div>
      </section>
    </div>
  );
};

export default WorkshopProductivityDashboard;

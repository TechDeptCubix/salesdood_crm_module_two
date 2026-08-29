import React, { useState, useMemo } from "react";
import { Search, Filter, X, Eye } from "lucide-react";

export default function PickingListSection({data}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [activeItem, setActiveItem] = useState(null);
 

  // Extract unique departments for filter dropdown
  const departments = useMemo(() => {
    const depts = new Set(data.map((item) => item.department));
    return ["All", ...Array.from(depts)];
  }, [data]);

  // Combined filter logic for Ref search, Department, and Status
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchesRef = item.refNo
        .toLowerCase()
        .includes(searchTerm.toLowerCase().trim());
      const matchesDept =
        selectedDept === "All" || item.department === selectedDept;
      const matchesStatus =
        selectedStatus === "All" || item.status === selectedStatus;
      return matchesRef && matchesDept && matchesStatus;
    });
  }, [data, searchTerm, selectedDept, selectedStatus]);

  return (
    <div className="relative flex h-full w-full flex-col bg-gray-50 p-4">
      {/* 1. Search & Filter Bar */}
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg bg-white p-4 shadow-sm">
        {/* Ref Search Input */}
        <div className="relative min-w-[240px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by Ref No (e.g., PK-1002)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-md border border-gray-300 py-2 pl-9 pr-8 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Department Filter Dropdown */}
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-500" />
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                Dept: {dept}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter Dropdown */}
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {/* 2. Main Picking List Table */}
      <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
        <table className="w-full text-left text-sm text-gray-600">
          <thead className="border-b bg-gray-100 text-xs uppercase text-gray-700">
            <tr>
              <th className="px-4 py-3">Ref No</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Total Items</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredData.length > 0 ? (
              filteredData.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-semibold text-gray-900">
                    {row.refNo}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-block rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                      {row.department}
                    </span>
                  </td>
                  <td className="px-4 py-3">{row.customerName}</td>
                  <td className="px-4 py-3">{row.totalItems}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        row.status === "Completed"
                          ? "bg-green-100 text-green-800"
                          : row.status === "In Progress"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setActiveItem(row)}
                      className="inline-flex items-center gap-1 rounded bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200"
                    >
                      <Eye className="h-3.5 w-3.5" /> View Details
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                  No picking lists found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 3. Sliding Detail Sidebar */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="h-full w-full max-w-md bg-white p-6 shadow-xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {activeItem.refNo}
                </h3>
                <p className="text-xs text-gray-500">
                  Created: {activeItem.createdDate}
                </p>
              </div>
              <button
                onClick={() => setActiveItem(null)}
                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Sidebar Details Body */}
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4 rounded-lg bg-gray-50 p-3">
                <div>
                  <span className="block text-xs font-medium text-gray-500">
                    Department
                  </span>
                  <button
                    onClick={() => {
                      setSelectedDept(activeItem.department);
                      setActiveItem(null);
                    }}
                    className="mt-0.5 text-sm font-semibold text-blue-600 hover:underline text-left"
                    title="Click to filter main view by this department"
                  >
                    {activeItem.department}
                  </button>
                </div>
                <div>
                  <span className="block text-xs font-medium text-gray-500">
                    Status
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold text-gray-800">
                    {activeItem.status}
                  </span>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-gray-500">
                  Customer
                </span>
                <p className="text-sm font-medium text-gray-900">
                  {activeItem.customerName}
                </p>
              </div>

              {/* Itemized Detail Breakout */}
              <div className="border-t pt-4">
                <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">
                  Picking Items ({activeItem.items?.length || 0})
                </h4>
                <ul className="divide-y rounded-md border text-sm">
                  {activeItem.items?.map((item, index) => (
                    <li key={index} className="flex justify-between p-2.5">
                      <span className="text-gray-800">{item.name}</span>
                      <span className="font-semibold text-gray-600">
                        Qty: {item.qty}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

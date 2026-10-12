import React from "react";
import { IconButton } from "@mui/material";
import { Visibility, FilterList, SwapVert } from "@mui/icons-material";
import { inventoryData } from "../Data/DummyData";
import { useNavigate } from "react-router-dom";

const Inventory = () => {
  const inventoryHeaderButtons = [
    {
      name: "Purchase Order",
      route: "/purchase-order",
    },

    {
      name: "Stock In",
      route: "/stock-in",
    },
    {
      name: "Parts Approval",
      route: "/parts-approval",
    },
    {
      name: "IBT",
      route: "/ibt",
    },
  ];

  const navigate = useNavigate();
  const inventoryNavigate = (route) => {
    navigate(route);
  };

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      {/* Header Buttons */}
      <div className="flex flex-wrap gap-4 mb-6">
        {inventoryHeaderButtons.map((item, index) => (
          <button
            key={index}
            className="bg-white px-4 py-2 rounded-lg shadow text-sm font-medium text-gray-700 hover:bg-gray-100"
            onClick={()=>inventoryNavigate(item.route)}
          >
            {item.name}
          </button>
        ))}
      </div>

      {/* Search + Filter */}
      <div className="flex justify-between items-center mb-4">
        <input
          type="text"
          placeholder="Search Part"
          className="w-full flex-1 max-w-md px-4 py-2 rounded-lg border border-gray-300 focus:outline-none"
        />
        <div className="flex items-center gap-2 ml-2">
          <button className="flex items-center gap-1 px-3 py-2 rounded bg-white shadow text-sm font-medium hover:bg-gray-100">
            <FilterList fontSize="small" /> Filter
          </button>
          <button className="flex items-center gap-1 px-3  rounded bg-white shadow text-sm font-medium hover:bg-gray-100">
            <IconButton>
              <SwapVert />
            </IconButton>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-auto">
        <table className="min-w-full bg-white shadow rounded-lg overflow-hidden">
          <thead className="bg-gray-100 text-gray-600 text-sm text-left">
            <tr>
              <th className="p-3">P.NO – NAME</th>
              <th className="p-3">STOCK</th>
              <th className="p-3">
                PURCHASE PRICE <span className="text-xs">(WITHOUT TAX)</span>
              </th>
              <th className="p-3">SALES PRICE</th>
              <th className="p-3">RACK ID</th>
              <th className="p-3 text-center">View</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {inventoryData.map((item, idx) => (
              <tr key={idx} className="border-b hover:bg-gray-50">
                <td className="p-3">
                  <div>
                    <p>{item.name}</p>
                    {item.brand && (
                      <span className="text-xs text-teal-600 font-semibold">
                        {item.brand}
                      </span>
                    )}
                  </div>
                </td>
                <td className="p-3">
                  {item.stock}
                  {item.name.includes("Tyre") || item.name.includes("drum")
                    ? " (pcs)"
                    : ""}
                </td>
                <td className="p-3">{item.purchasePrice}</td>
                <td className="p-3">{item.salePrice}</td>
                <td className="p-3">{item.rackId}</td>
                <td className="p-3 text-center">
                  <IconButton size="small">
                    <Visibility fontSize="small" />
                  </IconButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Inventory;

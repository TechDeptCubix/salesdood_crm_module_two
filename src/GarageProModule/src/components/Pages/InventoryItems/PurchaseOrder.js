import React from "react";
import { IconButton } from "@mui/material";
import { Visibility, FilterList, SwapVert } from "@mui/icons-material";
import { Link } from "react-router-dom";
// import { Link, useNavigate } from "react-router-dom";

const purchaseOrderData = [
  {
    name: "Part Test",
    brand: "",
    stock: 4,
    purchasePrice: 100,
    salePrice: 150,
    rackId: "",
  },
  {
    name: "4567-Breakpad1",
    brand: "Bosch",
    stock: 2,
    purchasePrice: 1000,
    salePrice: 13650,
    rackId: "",
  },
  {
    name: "B26280–Tyre 2451260 zig Zag 2024",
    brand: "Bridgestone",
    stock: 40,
    purchasePrice: 350,
    salePrice: 429,
    rackId: "",
  },
  {
    name: "Test quickbooks",
    brand: "",
    stock: 2,
    purchasePrice: 50,
    salePrice: 60,
    rackId: "",
  },
  {
    name: "serial managed part test",
    brand: "",
    stock: 6,
    purchasePrice: 12,
    salePrice: 123,
    rackId: "",
  },
  {
    name: "342bd–brake drum",
    brand: "Suzuki",
    stock: 50,
    purchasePrice: 100,
    salePrice: "",
    rackId: "",
  },
  {
    name: "charging wire",
    brand: "",
    stock: 30,
    purchasePrice: 84,
    salePrice: 200,
    rackId: "",
  },
  {
    name: "iron sand paper",
    brand: "",
    stock: 5,
    purchasePrice: 0,
    salePrice: 0,
    rackId: "",
  },
  {
    name: "front fender",
    brand: "",
    stock: 39,
    purchasePrice: 100,
    salePrice: 150,
    rackId: 35,
  },
];

const PurchaseOrder = () => {
  const purchaseOrderHeaderButtons = [
    {
      name: "Create Purchase Order",
      route: "create",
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

//   const navigate = useNavigate();
//   const onNavigatePurchaseOrder = (route) => {
//     navigate(route);
//   };

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      <h2>Purchase order!!</h2>
      {/* Header Buttons */}
      <div className="flex flex-wrap gap-4 mb-6">
        {purchaseOrderHeaderButtons.map((item, index) => (
          <Link
            key={index}
            className="bg-white px-4 py-2 rounded-lg shadow text-sm font-medium text-gray-700 hover:bg-gray-100"
            // onClick={() => onNavigatePurchaseOrder(item.route)}
            to={item.route}
          >
            {item.name}
          </Link>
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
            {purchaseOrderData.map((item, idx) => (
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

export default PurchaseOrder;

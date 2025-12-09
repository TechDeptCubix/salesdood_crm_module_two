import axios from "axios";
import React, { useEffect, useState } from "react";

const LocationStockTable = ({
  locationStockEntries,
  setLocationStockEntries,
  onlocationStockEntriesChange,
  formData,
  isEdit,
}) => {
  const [locationStockData, setLocationStockData] = useState([]);

  // Load BOM data initially
  // useEffect(() => {
  //   if (isEdit && formData.code && formData.code.length > 0) {
  //     fetchLocationStock();
  //   }
  // }, [isEdit, formData.code]);

  useEffect(() => {
    if (formData.code && formData.code.length > 0) {
      fetchLocationStock();
    }
  }, [formData.code]);

  const fetchLocationStock = async () => {
    try {
      const apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
      const companyCode = localStorage.getItem("companyCode");

      // const url = `${apiPaths[0]?.API_CONFIG}/api/CRMItemLocation/${companyCode}/10004525812MRAL7035`;
      const url = `${apiPaths[0]?.API_CONFIG}/api/CRMItemLocation/${companyCode}/${formData.code}`;
      // https://cubixweberp.com:213/api/CRMItemLocation/DOODDEMO/10004525812MRAL7035

      const response = await axios.get(url);
      console.log("location stock response.data :", response.data);
      setLocationStockData(response.data || []);
    } catch (err) {
      console.error("Error fetching location stock:", err);
    }
  };

  // If no data, show empty state
  // if (!locationStockData || locationStockData.length === 0) {
  //   return (
  //     <div className="mt-6 p-8 text-center text-gray-500 bg-gray-50 rounded-lg border">
  //       No stock location data available.
  //     </div>
  //   );
  // }

  const handleLocationChange = (index, key, value) => {
    setLocationStockData((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [key]: value,
      };
      console.log("locationStockData:", locationStockData);
      return updated;
    });

    // If parent needs updated values
    if (onlocationStockEntriesChange) {
      onlocationStockEntriesChange(locationStockData);
    }
  };

  return (
<div className="mt-6">
  <div className="h-[400px] bg-white overflow-auto rounded-md shadow-sm border border-gray-200">
    <table className="w-full text-sm border-collapse">
      
      {/* Sticky Header */}
      <thead className="bg-gray-100 sticky top-0 z-10 ">
        <tr className="">
          <th className="px-4 py-3 text-left font-medium text-gray-700 ">
            Location Code
          </th>
          <th className="px-4 py-3 text-left font-medium text-gray-700 ">
            Location Name
          </th>
          <th className="px-4 py-3 text-center font-medium text-gray-700  ">
            Opening Qty
          </th>
          <th className="px-4 py-3 text-center font-medium text-gray-700 ">
            Current Qty
          </th>
          <th className="px-4 py-3 text-center font-medium text-gray-700 ">
            Bin Location
          </th>
          <th className="px-4 py-3 text-center font-medium text-gray-700 ">
            Min Qty
          </th>
        </tr>
      </thead>

      {/* Body scrolls independently */}
      <tbody className="divide-y divide-gray-200">
        {locationStockData.map((loc, index) => (
          <tr key={index} className="hover:bg-gray-50 transition-colors">
            {/* Location Code */}
            <td className="px-4 py-3 font-medium text-gray-900">
              {loc.LCODE?.trim() || "-"}
            </td>

            {/* Location Name */}
            <td className="px-4 py-3 text-gray-700">
              {loc.LOCATION?.trim() || "-"}
            </td>

            {/* Opening Qty */}
            <td className="px-4 py-3 text-center text-gray-600">
              <input
                type="number"
                value={loc.OPEN_QTY}
                onChange={(e) =>
                  handleLocationChange(index, "OPEN_QTY", e.target.value)
                }
                className="border-none rounded px-2 py-1 w-24 text-center bg-transparent"
              />
            </td>

            {/* Current Qty */}
            <td className="px-4 py-3 text-center font-semibold text-blue-600">
              {Number(loc.QTY)}
            </td>

            {/* Bin Location */}
            <td className="px-4 py-3 text-center text-gray-600">
              <input
                type="text"
                value={loc.BIN_LOC || ""}
                onChange={(e) =>
                  handleLocationChange(index, "BIN_LOC", e.target.value)
                }
                className="border-none rounded px-2 py-1 w-24 text-center bg-transparent"
              />
            </td>

            {/* Min Qty */}
            <td className="px-4 py-3 text-center text-gray-600">
              <input
                type="number"
                value={loc.MINQTY}
                onChange={(e) =>
                  handleLocationChange(index, "MINQTY", Number(e.target.value))
                }
                className="border-none rounded px-2 py-1 w-20 text-center bg-transparent"
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>

  );
};

export default LocationStockTable;

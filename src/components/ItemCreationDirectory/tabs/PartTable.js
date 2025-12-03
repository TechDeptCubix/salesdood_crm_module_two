import React, { useState, useRef, useEffect } from "react";
import * as XLSX from "xlsx";
import { Trash2 } from "lucide-react";
import axios from "axios";

const PartTable = ({ mode,title, mainCode }) => {
  const [entries, setEntries] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  useEffect(() => {
    fetchGenuineEquivalents();
  }, []);

  const fetchGenuineEquivalents = async () => {
    try {

       let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";

      
          let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : "-";

    const apiBaseURL = apiPaths_from_local_storage[0]?.API_CONFIG;

      const response = await axios.get(
        `${apiBaseURL}/api/CpaysCount/${company_code_from_local_storage}/GENEQUI/ITEM001/-`
      );
      const data = response.data;

      const mappedData = data.map((item) => ({
        oemBrand: item.code || "Unknown",
        partNumber: item.c_description || "",
        quantity: item.Qty || 0,
        selected: false,
      }));

      setEntries(mappedData);
    } catch (error) {
      console.error("Error While fetching Genuine Equivalents:", error);
    }
  };

  const toggleSelectAll = (checked) => {
    setSelectAll(checked);
    setEntries(entries.map((row) => ({ ...row, selected: checked })));
  };

  const toggleRow = (idx, checked) => {
    const newEntries = [...entries];
    newEntries[idx].selected = checked;
    setEntries(newEntries);

    const allSelected = newEntries.every((r) => r.selected);
    const someSelected = newEntries.some((r) => r.selected);
    setSelectAll(allSelected && someSelected);
  };

  const updateCell = (idx, field, value) => {
    const newEntries = [...entries];
    newEntries[idx][field] = value;
    setEntries(newEntries);
  };

  const addRow = () => {
    setEntries([
      ...entries,
      { oemBrand: "", partNumber: "", quantity: "", selected: false },
    ]);
  };

  const saveEquivalent = async () => {
    console.log("Save Equivalent!", entries);
    // setEntries([]);

       let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";

    const payload = entries.map((entry) => ({
        CmpCode: company_code_from_local_storage,
        mode: mode,
        code: mainCode || "",
        s_code: entry.partNumber || "",
        s_description: entry.oemBrand || "",
        supplier: "",
        type: "",
      }))
    
    try {
      let apiPaths_from_local_storage = localStorage.getItem("apiPaths")
        ? JSON.parse(localStorage.getItem("apiPaths"))
        : "-";

      const apiBaseURL = apiPaths_from_local_storage[0]?.API_CONFIG;
      const apiURL = `${apiBaseURL}/api/CRMSubstitutes`;
      const response = await axios.post(apiURL, payload, {
        headers: { "Content-Type": "application/json" },
      });
      const data = response.data;
      console.log("Genuine Equivalents Saved!:", data);
    } catch (error) {
      console.error("Error whiloe saving Genuine!", error);
    }
  };

  const deleteSelected = () => {
    setEntries(entries.filter((r) => !r.selected));
    setSelectAll(false);
  };

  const fileInputRef = useRef(null);

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: "binary" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });

      const imported = rows.slice(1).map((r) => ({
        oemBrand: r[0] ?? "",
        partNumber: r[1] ?? "",
        quantity: r[2] ?? "",
        selected: false,
      }));

      setEntries([...entries, ...imported]);
    };
    reader.readAsBinaryString(file);

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="mt-6 ">
      <div className="h-[400px] bg-white  overflow-auto border rounded-md shadow-sm">
        <table className="text-sm bg-white  w-full ">
          <thead className="bg-gray-100 sticky top-0 z-20">
            <tr className="h-10">
              <th className="border px-2 py-1 text-center ">
                <input
                  type="checkbox"
                  checked={selectAll}
                  onChange={(e) => toggleSelectAll(e.target.checked)}
                  className="w-5 h-5 rounded border-gray-400 cursor-pointer"
                />
              </th>

              <th className="border px-2 py-1 font-normal">{title}</th>
              <th className="border px-2 py-1 font-normal">Part No</th>
              <th className="border px-2 py-1 font-normal">Qty</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200 bg-white border border-gray-300">
            {entries.length === 0 ? (
              <tr className="h-[34vh]">
                <td colSpan={8} className=" text-center py-8 text-gray-500">
                  No parts added yet.
                </td>
              </tr>
            ) : (
              entries.map((row, idx) => (
                <tr key={idx} className="border border-gray-300">
                  {/* Checkbox */}
                  <td className="border-x px-2 text-center">
                    <input
                      type="checkbox"
                      checked={row.selected ?? false}
                      onChange={(e) => toggleRow(idx, e.target.checked)}
                      className="w-4 h-4 rounded border-gray-400 cursor-pointer"
                    />
                  </td>

                  {/* OEM Brand */}
                  <td className="border-x p-1">
                    <input
                      // type="text"
                      value={row.oemBrand ?? ""}
                      onChange={(e) =>
                        updateCell(idx, "oemBrand", e.target.value)
                      }
                      placeholder="OEM Brand"
                      className="w-full px-2 text-sm border-none focus:outline-none focus:ring-1 focus:ring-blue-400 rounded"
                    />
                  </td>

                  {/* Part Number */}
                  <td className="border-x p-1">
                    <input
                      // type="text"
                      value={row.partNumber ?? ""}
                      onChange={(e) =>
                        updateCell(idx, "partNumber", e.target.value)
                      }
                      placeholder="Part No"
                      className="w-full  px-2 text-sm border-none focus:outline-none focus:ring-1 focus:ring-blue-400 rounded"
                    />
                  </td>

                  {/* Quantity */}
                  <td className="border-x p-1">
                    <input
                      type="number"
                      value={row.quantity ?? ""}
                      onChange={(e) =>
                        updateCell(idx, "quantity", e.target.value)
                      }
                      placeholder="0"
                      className="w-full  px-2 text-sm border-none text-right focus:outline-none focus:ring-1 focus:ring-blue-400 rounded"
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="flex justify-between items-center mt-4">
        <button
          onClick={addRow}
          className="px-2 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
        >
          + Add
        </button>

        <button
          onClick={saveEquivalent}
          className="px-2 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
        >
          Save
        </button>

        {entries.some((r) => r.selected) && (
          <button
            onClick={deleteSelected}
            className="px-2 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 flex items-center"
          >
            <Trash2 className="w-3 h-4 mr-2" />
            Delete
          </button>
        )}

        <label className="cursor-pointer">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleImport}
            className="hidden"
          />
          <span className="px-2 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 inline-block">
            Import
          </span>
        </label>
      </div>
    </div>
  );
};

export default PartTable;

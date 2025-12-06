import React, { useState, useRef, useEffect } from "react";
import * as XLSX from "xlsx";
import { Trash2 } from "lucide-react";
import axios from "axios";

const BillOfMaterialsTable = ({ onEntriesChange }) => {

  const COMPANY_CODE = localStorage?.getItem("companyCode") || "-";
  
  const [selectAll, setSelectAll] = useState(false);
  const [entries, setEntries] = useState([]);
  const fileInputRef = useRef(null);

  // Load BOM data initially
  useEffect(() => {
    fetchBOMData();
  }, []);

  // Keep parent updated when entries change
  // useEffect(() => {
  //   onEntriesChange(entries);
  // }, [entries, onEntriesChange]);

  const fetchBOMData = async () => {
    try {
      const response = await axios.get(
        `https://cubixweberp.com:213/api/CpaysCount/${COMPANY_CODE}/BOM/1000452582MRAL7035/-`
      );
      setEntries(
        response.data.map((item) => ({
          ...item,
          selected: false,
        }))
      );
    } catch (error) {
      console.error("Error fetching BOM data!");
    }
  };

  const toggleSelectAll = (checked) => {
    setSelectAll(checked);
    setEntries((prev) => prev.map((r) => ({ ...r, selected: checked })));
  };

  const toggleRow = (idx, checked) => {
    setEntries((prev) => {
      const updated = [...prev];
      updated[idx].selected = checked;
      return updated;
    });
  };

  const updateCell = (idx, field, value) => {
    setEntries((prev) => {
      const updated = [...prev];
      updated[idx][field] = value;
      return updated;
    });
  };

  const addRow = () => {
    setEntries((prev) => [
      ...prev,
      {
        c_code: "",
        c_description: "",
        unit: "",
        Qty: "",
        selected: false,
      },
    ]);
  };

  const deleteSelected = () => {
    setEntries((prev) => prev.filter((r) => !r.selected));
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target.result, { type: "binary" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });

      const imported = rows.slice(1).map((r) => ({
        c_code: r[0] ?? "",
        c_description: r[1] ?? "",
        unit: r[2] ?? "",
        Qty: r[3] ?? "",
        selected: false,
      }));

      setEntries((prev) => [...prev, ...imported]);
    };
    reader.readAsBinaryString(file);

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="mt-6">
      <div className="h-[400px] bg-white overflow-auto border rounded-md ">
        <table className="text-sm w-full bg-white">
          <thead className="bg-gray-100 sticky top-0 z-20">
            <tr className="h-10">
              <th className="border px-2 text-center shadow-none">
                <input
                  type="checkbox"
                  checked={selectAll}
                  onChange={(e) => toggleSelectAll(e.target.checked)}
                  className="w-5 h-5 cursor-pointer"
                />
              </th>
              <th className="border px-2 font-normal shadow-none">Code</th>
              <th className="border px-2 font-normal shadow-none" >Description</th>
              <th className="border px-2 font-normal shadow-none">Unit</th>
              <th className="border px-2 font-normal shadow-none">Qty</th>
            </tr>
          </thead>

          {/* <tbody className="divide-y divide-gray-200"> */}
          <tbody >
            {entries.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="text-center py-8 text-gray-500"
                >
                  No Bill of Materials Data Loaded!.
                </td>
              </tr>
            ) : (
              entries.map((row, idx) => (
                <tr key={idx} className="border">
                  <td className="border px-2 text-center">
                    <input
                      type="checkbox"
                      checked={row.selected}
                      onChange={(e) => toggleRow(idx, e.target.checked)}
                      className="w-4 h-4 cursor-pointer"
                    />
                  </td>

                  <td className="border p-1">
                    <input
                      value={row.c_code}
                      onChange={(e) =>
                        updateCell(idx, "c_code", e.target.value)
                      }
                      className="w-full px-2 text-sm border-none focus:ring-1 rounded"
                    />
                  </td>

                  <td className="border p-1">
                    <input
                      value={row.c_description}
                      onChange={(e) =>
                        updateCell(idx, "c_description", e.target.value)
                      }
                      className="w-full px-2 text-sm border-none focus:ring-1 rounded"
                    />
                  </td>

                  <td className="border p-1">
                    <input
                      value={row.unit}
                      onChange={(e) =>
                        updateCell(idx, "unit", e.target.value)
                      }
                      className="w-full px-2 text-sm border-none focus:ring-1 rounded "
                    />
                  </td>

                  <td className="border p-1">
                    <input
                      value={row.Qty}
                      onChange={(e) =>
                        updateCell(idx, "Qty", e.target.value)
                      }
                      className="w-full px-2 text-sm border-none text-right focus:ring-1 rounded"
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Actions */}
      <div className="flex justify-between items-center mt-4">
        <button
          onClick={addRow}
          className="px-2 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
        >
          + Add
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

export default BillOfMaterialsTable;

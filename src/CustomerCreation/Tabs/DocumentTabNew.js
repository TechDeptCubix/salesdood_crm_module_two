import axios from "axios";
import React, { useState, forwardRef, useImperativeHandle } from "react";
import { FaEdit, FaUpload, FaPlus, FaSave, FaTrash } from "react-icons/fa";

const DocumentTabNew = forwardRef(({ accountNo }, ref) => {
  const onAddRow = () => {
    setData([...data, { ...initialDocRow }]);
  };

  const initialDocRow = {
    docID: "",
    doctype: "",
    docname: "",
    exp_date: "",
    imagepath: "",
    isEditing: true,
  };

  const [data, setData] = useState([{ ...initialDocRow }]);

  const handleChange = (index, field, value) => {
    const updated = [...data];
    updated[index][field] = value;
    setData(updated);
  };

  const handleFileUpload = (index, e) => {
    const file = e.target.files[0];
    if (!file) return;
    const updated = [...data];
    updated[index].imagepath = file.name;
    setData(updated);
  };

  useImperativeHandle(ref, () => ({
    saveDocDetails,
  }));

  const saveDocDetails = async (autoId) => {
    console.log("saveDocDetails clicked! with autoId:", autoId);
     let company_code_from_local_storage = localStorage.getItem("companyCode")
      ? localStorage.getItem("companyCode")
      : "-";
    const docPayload = data.map((row) => ({
      CMPCODE: company_code_from_local_storage,
      MODE: "ENTRY",
      // account: accountNo,
      account: autoId,
      docID: row.docID || "",
      doctype: row.doctype || "",
      docname: row.docname || "",
      exp_date: row.exp_date || null,
      imagepath: row.imagepath
        ? `D:/ERP/Docs/TradeLicense/${row.imagepath}`
        : "",
    }));

    let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
    let apiURL = `${apiPaths[0]?.API_CONFIG}/api/CRMAccountDocsReg`;

    try {
      const response = await axios.post(apiURL, docPayload, {
        headers: { "Content-Type": "application/json" },
      });
      console.log("New Documents saved successfully!");
    } catch (error) {
      console.error("🚀 ~ saveDocDetails ~ error:", error);
    }
  };

  return (
    <>
      <div className="overflow-x-auto max-h-[400px] overflow-y-auto border rounded-lg shadow">
        <table className="min-w-full text-sm bg-white border border-gray-200">
          <thead className="bg-gray-100 sticky top-0 z-10 shadow-sm">
            <tr>
              <th className="px-3 py-1  border font-semibold text-gray-700 text-left">
                Document ID
              </th>
              <th className="px-3 py-1  border font-semibold text-gray-700 text-left">
                Doc Type
              </th>
              <th className="px-3 py-1  border font-semibold text-gray-700 text-left">
                Description
              </th>
              <th className="px-3 py-1  border font-semibold text-gray-700 text-left">
                Expiry Date
              </th>
              {/* <th className="px-3 py-1  border font-semibold text-gray-700 text-center">
                    File
                  </th> */}
              <th className="px-3 py-1  border font-semibold text-gray-700 text-center">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {data.map((row, i) => (
              <tr
                key={i}
                className={`border-b transition ${
                  i % 2 === 0 ? "bg-white" : "bg-gray-50"
                }`}
              >
                <td className="px-3 py-1  border">
                  {row.isEditing ? (
                    <input
                      type="text"
                      value={row.docID}
                      onChange={(e) => handleChange(i, "docID", e.target.value)}
                      placeholder="Enter ID"
                      className="w-full placeholder-gray-400 text-sm border-none bg-transparent rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  ) : (
                    <span>{row.docID || "-"}</span>
                  )}
                </td>

                <td className="px-3 py-1  border">
                  {row.isEditing ? (
                    <input
                      type="text"
                      value={row.doctype}
                      onChange={(e) =>
                        handleChange(i, "doctype", e.target.value)
                      }
                      placeholder="Enter Type"
                      className="w-full placeholder-gray-400 text-sm border-none bg-transparent rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  ) : (
                    <span>{row.doctype || "-"}</span>
                  )}
                </td>

                <td className="px-3 py-1  border">
                  {row.isEditing ? (
                    <input
                      type="text"
                      value={row.docname}
                      onChange={(e) =>
                        handleChange(i, "docname", e.target.value)
                      }
                      placeholder="Enter Description"
                      className="w-full placeholder-gray-400 text-sm border-none bg-transparent rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  ) : (
                    <span>{row.docname || "-"}</span>
                  )}
                </td>

                <td className="px-3 py-1  border">
                  {row.isEditing ? (
                    <input
                      type="date"
                      value={row.exp_date}
                      onChange={(e) =>
                        handleChange(i, "exp_date", e.target.value)
                      }
                      className="w-full placeholder-gray-400 text-sm border-none bg-transparent rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  ) : (
                    <span>
                      {row.exp_date
                        ? new Date(row.exp_date).toLocaleDateString()
                        : "-"}
                    </span>
                  )}
                </td>

                <td className="px-3 py-1  border text-center">
                  <label className="cursor-pointer flex items-center justify-center text-blue-600 hover:text-blue-800">
                    <FaUpload className="mr-1" />
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => handleFileUpload(i, e)}
                    />
                    <span className="text-xs">
                      {row.imagepath ? "Change File" : "Upload File"}
                    </span>
                  </label>
                  {row.imagepath && (
                    <div className="text-xs text-gray-500 mt-1 truncate max-w-[120px] mx-auto">
                      {row.imagepath}
                    </div>
                  )}
                </td>

                {/* <td className="px-3 py-1  border text-center">
                      <button
                        onClick={() => handleEditToggle(i)}
                        className={`flex items-center justify-center gap-1 text-xs px-2 py-1 rounded transition ${
                          row.isEditing
                            ? "bg-green-100 text-green-700 hover:bg-green-200"
                            : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                        }`}
                      >
                        <FaEdit />
                        {row.isEditing ? "Save" : "Edit"}
                      </button>
                    </td> */}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex gap-4 mt-4">
        <button
          onClick={onAddRow}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md text-sm shadow hover:bg-blue-700 transition"
        >
          <FaPlus /> Add Row
        </button>

        {/* <button
          onClick={saveDocDetails}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md text-sm shadow hover:bg-green-700 transition"
        >
          <FaSave /> Save (New)
        </button> */}
      </div>
    </>
  );
});

export default DocumentTabNew;

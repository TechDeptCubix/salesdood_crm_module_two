import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaEdit, FaUpload, FaPlus, FaSave, FaTrash } from "react-icons/fa";

const DocumentTabList = ({ accountNo, accountNoEdit }) => {
  const COMPANY_CODE = localStorage.getItem("companyCode");
  const initialDocRow = {
    docID: "",
    doctype: "",
    docname: "",
    exp_date: "",
    imagepath: "",
    isEditing: true,
  };
  // const COMPANY_CODE = localStorage.getItem("companyCode") || "-";

  const [data, setData] = useState([{ ...initialDocRow }]);
  const [docEditList, setDocEditList] = useState([]);

  useEffect(() => {
    if (accountNoEdit) {
      fetchDocTableDataEdit(accountNoEdit);
    } else {
      fetchDocTableData();
    }
  }, []);

  const fetchDocTableData = async () => {
    let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
    let apiURL = `${apiPaths[0]?.API_CONFIG}/api/CpaysCount/${COMPANY_CODE}/ACCDOCLIST/${accountNo}/-`;

    try {
      const response = await axios.get(apiURL);
      setDocEditList(response.data || []);
    } catch (err) {
      console.error("Error while fetchDocTableData", err);
    }
  };

  const fetchDocTableDataEdit = async (accountNoEdit) => {
    let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
    let apiURL = `${apiPaths[0]?.API_CONFIG}/api/CpaysCount/${COMPANY_CODE}/ACCDOCLIST/${accountNoEdit}/-`;

    try {
      const response = await axios.get(apiURL);
      setDocEditList(response.data || []);
    } catch (err) {
      console.error("Error while fetchDocTableDataEdit", err);
    }
  };

  const handleChange = (index, field, value) => {
    setDocEditList((prevData) => {
      const updated = [...prevData];
      if (!updated[index]) return prevData;
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleFileUpload = (index, e) => {
    const file = e.target.files[0];
    if (!file) return;
    setDocEditList((prev) => {
      const updated = [...prev];
      updated[index].imagepath = file.name;
      return updated;
    });
  };

  const onAddRow = () => {
    setDocEditList((prev) => [...prev, { ...initialDocRow }]);
  };

  // ✅ EDIT API CALL
  const editDocDetails = async () => {
    let companyCode = localStorage.getItem("companyCode") || "-";
    const docPayload = docEditList.map((row) => ({
      CMPCODE: companyCode,
      MODE: "EDIT",
      account: accountNo,
      docID: row.docID || "",
      doctype: row.doctype || "",
      docname: row.docname || "",
      exp_date: row.exp_date || null,
      imagepath: row.imagepath
        ? `D:/ERP/Docs/TradeLicense/${row.imagepath}`
        : "",
    }));

    try {
      let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
      let apiURL = `${apiPaths[0]?.API_CONFIG}/api/CRMAccountDocsReg`;
      await axios.post(apiURL, docPayload, {
        headers: { "Content-Type": "application/json" },
      });
      alert("Documents updated successfully!");
      fetchDocTableData();
    } catch (error) {
      console.error("🚀 ~ editDocDetails ~ error:", error);
    }
  };

  const deleteDocDetails = async (row) => {
    let companyCode = localStorage.getItem("companyCode") || "-";
    if (!window.confirm(`Delete document "${row.docname}"?`)) return;

    const deletePayload = [
      {
        CMPCODE: companyCode,
        MODE: "DELETE",
        account: accountNo,
        docID: row.docid,
        doctype: row.doctype,
        docname: row.docname,
        exp_date: row.exp_date,
        imagepath: row.imagepath ? `${row.imagepath}` : "",
      },
    ];

    try {
      let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
      let apiURL = `${apiPaths[0]?.API_CONFIG}/api/CRMAccountDocsReg`;

      await axios.post(apiURL, deletePayload, {
        headers: { "Content-Type": "application/json" },
      });

      alert("Document deleted successfully!");
      // remove locally too
      setDocEditList((prev) => prev.filter((item) => item.docID !== row.docID));
      fetchDocTableData();
    } catch (error) {
      console.error("🚀 ~ deleteDocDetails ~ error:", error);
    }
  };

  return (
    <div className="">
      <div className="overflow-x-auto max-h-[400px] overflow-y-auto border rounded-lg shadow">
        <table className="min-w-full text-sm bg-white border border-gray-200">
          <thead className="bg-gray-100 sticky top-0 z-10 shadow-sm">
            <tr>
              {/* <th className="border px-2 py-1 font-normal text-sm text-center min-w-[40px]">
                <input
                  type="checkbox"
                  className={`w-6 h-6 rounded-md border-gray-400 shadow-sm transition-all duration-300 ease-in-out
        focus:ring-blue-500 focus:border-blue-500 opacity-100 cursor-pointer transition-opacity duration-300`}
                  checked={
                    docEditList.length > 0 &&
                    docEditList.every((e) => e?.selected)
                  }
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setDocEditList((prev) =>
                      prev.map((entry) => ({
                        ...entry,
                        selected: checked,
                      }))
                    );
                  }}
                />
              </th> */}
              <th className="px-3 py-1 border font-semibold text-gray-700 text-left">
                Document ID
              </th>
              <th className="px-3 py-1 border font-semibold text-gray-700 text-left">
                Doc Type
              </th>
              <th className="px-3 py-1 border font-semibold text-gray-700 text-left">
                Description
              </th>
              <th className="px-3 py-1 border font-semibold text-gray-700 text-left">
                Expiry Date
              </th>
              <th className="px-3 py-1 border font-semibold text-gray-700 text-center">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {Array.isArray(docEditList) && docEditList.length > 0 ? (
              docEditList.map((row, i) => (
                <tr
                  key={i}
                  className={`border-b transition ${
                    i % 2 === 0 ? "bg-white" : "bg-gray-50"
                  }`}
                >
                  {/* <td className="border px-2 py-1 text-center">
                    <input
                      type="checkbox"
                      checked={row?.selected || false}
                      className={` w-6 h-6 rounded-md border-gray-400 shadow-sm transition-all duration-300 ease-in-out
        focus:ring-blue-500 focus:border-blue-500 opacity-100 cursor-pointer transition-opacity duration-300`}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setDocEditList((prev) => {
                          const updated = [...prev];
                          updated[i].selected = checked;
                          return updated;
                        });
                      }}
                    />
                  </td> */}
                  <td className="px-3 py-1 border">
                    <input
                      type="text"
                      value={row.docid || ""}
                      onChange={(e) => handleChange(i, "docID", e.target.value)}
                      placeholder="Enter ID"
                      className="w-full text-sm border-none bg-transparent rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  </td>

                  <td className="px-3 py-1 border">
                    <input
                      type="text"
                      value={row.doctype || ""}
                      onChange={(e) =>
                        handleChange(i, "doctype", e.target.value)
                      }
                      placeholder="Enter Type"
                      className="w-full text-sm border-none bg-transparent rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  </td>

                  <td className="px-3 py-1 border">
                    <input
                      type="text"
                      value={row.docname || ""}
                      onChange={(e) =>
                        handleChange(i, "docname", e.target.value)
                      }
                      placeholder="Enter Description"
                      className="w-full text-sm border-none bg-transparent rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  </td>

                  <td className="px-3 py-1 border">
                    <input
                      type="date"
                      value={row.exp_date?.split("T")[0] || ""}
                      onChange={(e) =>
                        handleChange(i, "exp_date", e.target.value)
                      }
                      className="w-full text-sm border-none bg-transparent rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  </td>

                  <td className="p-2 my-1 border-none text-center flex justify-center items-center gap-2">
                    <label className="cursor-pointer flex items-center text-blue-600 hover:text-blue-800">
                      <FaUpload className="mr-1" />
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => handleFileUpload(i, e)}
                      />
                      <span className="text-xs">
                        {row.imagepath ? "Change File" : "Upload"}
                      </span>
                    </label>
                    <button
                      onClick={() => deleteDocDetails(row)}
                      className="text-red-600 hover:text-red-800"
                      title="Delete Document"
                    >
                      {/* Delete */}
                      <FaTrash />
                    </button>

                    {/* {entries.some((entry) => entry?.selected) && (
                    <button
                      type="button"
                      className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition flex justify-center items-center gap-2"
                      onClick={() => {
                        setEntries((prev) =>
                          prev.filter((row) => !row?.selected)
                        );
                      }}
                    >
                      <Trash2 className="w-3 h-4" />
                      <span className="font-semibold text-sm">Delete</span>
                    </button>
                  )} */}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="5"
                  className="text-center py-4 text-gray-500 italic bg-gray-50"
                >
                  No document records found
                </td>
              </tr>
            )}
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

        <button
          onClick={editDocDetails}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md text-sm shadow hover:bg-green-700 transition"
        >
          <FaSave /> Save Changes
        </button>
      </div>
    </div>
  );
};

export default DocumentTabList;

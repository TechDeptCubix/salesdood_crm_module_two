import axios from "axios";
import React, { useState, forwardRef, useImperativeHandle } from "react";
import { FaEdit, FaUpload, FaPlus, FaSave, FaTrash, FaEye } from "react-icons/fa";

const DocumentTabNew = forwardRef(({ accountNo }, ref) => {
  let API_PATHS = JSON.parse(localStorage.getItem("apiPaths") || "[]");
  const BASE_URL = API_PATHS[0]?.IMG_POST_PATH || "https://cubixweberp.com:213";
  const API_BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";
  const DOC_GET_URL = API_PATHS[0]?.DOC_GET_URL || "";
  const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
  const SERVER_PATH = API_PATHS[0]?.IMG_SERVERPATH || "";
  const CURRENT_USER = localStorage.getItem("currentUserName") || "admin";
  const DOC_TYPE = "PURCHASEINVOICEDOCUMENT";
  const IMAGE_PATH = `${SERVER_PATH}DOCUMENT_UPLOAD`;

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
  const [uploading, setUploading] = useState(false);

  const handleChange = (index, field, value) => {
    const updated = [...data];
    updated[index][field] = value;
    setData(updated);
  };

  const handleFileUpload = async (index, e) => {
    const file = e.target.files[0];
    if (!file) return;

    const row = data[index];
    if (!row) return;

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("DOC_CODE", accountNo);
      formData.append("DOC_TYPE", DOC_TYPE);
      formData.append("file", file);
      formData.append("cmpcode", COMPANY_CODE);
      formData.append("IMGBASE64", "XX");
      formData.append("IMAGEPATH", IMAGE_PATH);
      formData.append("DESCRIPTION", row.docname || file.name);

      await axios.post(
        `${BASE_URL}/api/Image/upload`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      const updated = [...data];
      updated[index].imagepath = file.name;
      setData(updated);
    } catch (err) {
      console.error("Upload failed:", err);
      alert("Failed to upload file");
    } finally {
      setUploading(false);
    }
  };

  useImperativeHandle(ref, () => ({
    saveDocDetails,
  }));

  const saveDocDetails = async (autoId) => {
    console.log("saveDocDetails clicked! with autoId:", autoId);
    const docPayload = data
      .filter((row) => row.docname || row.doctype)
      .map((row) => ({
        CMPCODE: COMPANY_CODE,
        MODE: "ENTRY",
        account: autoId,
        docID: row.docID || "",
        doctype: row.doctype || "",
        docname: row.docname || "",
        exp_date: row.exp_date || null,
        imagepath: row.imagepath || "",
      }));

    if (docPayload.length === 0) return;

    let apiURL = `${API_BASE_URL}/api/CRMAccountDocsReg`;

    try {
      await axios.post(apiURL, docPayload, {
        headers: { "Content-Type": "application/json" },
      });
      console.log("New Documents saved successfully!");
    } catch (error) {
      console.error("Error saving document details:", error);
    }
  };

  const handleViewDoc = (imagepath) => {
    const fileName = imagepath?.split("\\").pop();
    if (!fileName) return;
    window.open(`${DOC_GET_URL}/DOCUMENT_UPLOAD/${fileName}`, "_blank");
  };

  const handleDeleteRow = (index) => {
    const updated = data.filter((_, i) => i !== index);
    setData(updated.length ? updated : [{ ...initialDocRow }]);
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
              <th className="px-3 py-1  border font-semibold text-gray-700 text-center">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {data.map((row, i) => (
              <tr
                key={i}
                className={`border-b transition ${i % 2 === 0 ? "bg-white" : "bg-gray-50"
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
                  <div className="flex items-center justify-center gap-2">
                    <label className="cursor-pointer flex items-center text-blue-600 hover:text-blue-800">
                      <FaUpload className="mr-1" />
                      <input
                        type="file"
                        className="hidden"
                        disabled={uploading}
                        onChange={(e) => handleFileUpload(i, e)}
                      />
                      <span className="text-xs">
                        {uploading ? "Uploading..." : row.imagepath ? "Change File" : "Upload File"}
                      </span>
                    </label>
                    {row.imagepath && (
                      <button
                        onClick={() => handleViewDoc(row.imagepath)}
                        className="text-green-600 hover:text-green-800"
                        title="View Document"
                      >
                        <FaEye />
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteRow(i)}
                      className="text-red-600 hover:text-red-800"
                      title="Delete Row"
                    >
                      <FaTrash />
                    </button>
                  </div>
                  {row.imagepath && (
                    <div className="text-xs text-gray-500 mt-1 truncate max-w-[120px] mx-auto">
                      {row.imagepath}
                    </div>
                  )}
                </td>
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
      </div>
    </>
  );
});

export default DocumentTabNew;

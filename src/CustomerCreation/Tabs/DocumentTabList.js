import React, { useState, useEffect, forwardRef, useImperativeHandle } from "react";
import axios from "axios";
import { FaEdit, FaUpload, FaPlus, FaSave, FaTrash, FaEye } from "react-icons/fa";

const DocumentTabList = forwardRef(({ accountNo, accountNoEdit }, ref) => {
  const COMPANY_CODE = localStorage.getItem("companyCode");
  let API_PATHS = JSON.parse(localStorage.getItem("apiPaths") || "[]");
  const BASE_URL = API_PATHS[0]?.IMG_POST_PATH || "https://cubixweberp.com:213";
  const API_BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";
  const DOC_GET_URL = API_PATHS[0]?.DOC_GET_URL || "";
  const SERVER_PATH = API_PATHS[0]?.IMG_SERVERPATH || "";
  const CURRENT_USER = localStorage.getItem("currentUserName") || "admin";
  const DOC_TYPE = "ACCOUNTDOCUMENT";
  const IMAGE_PATH = `${SERVER_PATH}DOCUMENT_UPLOAD`;

  const initialDocRow = {
    docID: "",
    doctype: "",
    docname: "",
    exp_date: "",
    imagepath: "",
    isEditing: true,
  };

  const [data, setData] = useState([{ ...initialDocRow }]);
  const [docEditList, setDocEditList] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (accountNoEdit) {
      fetchDocTableDataEdit(accountNoEdit);
    } else {
      fetchDocTableData();
    }
  }, []);

  const fetchDocTableData = async () => {
    const docNo = accountNo || accountNoEdit;
    if (!docNo) return;
    const apiURL = `${API_BASE_URL}/api/CpaysCount/${COMPANY_CODE}/ACCDOCLIST/${accountNo}/-`;

    try {
      const response = await axios.get(apiURL);
      const data = response.data || [];
      console.log("fetchDocTableData", data);
      const BASE_DOC_URL = `${DOC_GET_URL}/DOCUMENT_UPLOAD/`;
      const mapped = data.map((item) => {
        const fileName = item?.Imagepath?.split("\\").pop();
        return {
          slno: item.slno,
          docID: item.docid || "",
          doctype: item.doctype || "",
          docname: item.description || "",
          exp_date: item.exp_date || "",
          imagepath: item.Imagepath || "",
          url: fileName ? `${BASE_DOC_URL}${fileName}` : "",
          fileType: fileName ? fileName.split(".").pop().toLowerCase() : "",
          dateposted: item.dateposted || "",
          isEditing: false,
        };
      });
      setDocEditList(mapped);
      console.log("mapped", mapped);
    } catch (err) {
      console.error("Error while fetchDocTableData", err);
    }
  };

  const fetchDocTableDataEdit = async (accountNoEdit) => {
    const apiURL = `${API_BASE_URL}/api/CpaysCount/${COMPANY_CODE}/ACCDOCLIST/${accountNo}/-`;

    try {
      const response = await axios.get(apiURL);
      const data = response.data || [];
      console.log("fetchDocTableDataEdit", data);
      const BASE_DOC_URL = `${DOC_GET_URL}/DOCUMENT_UPLOAD/`;
      const mapped = data.map((item) => {
        const fileName = item?.Imagepath?.split("\\").pop();
        return {
          slno: item.slno,
          docID: item.docid || "",
          doctype: item.doctype || "",
          docname: item.description || "",
          exp_date: item.exp_date || "",
          imagepath: item.Imagepath || "",
          url: fileName ? `${BASE_DOC_URL}${fileName}` : "",
          fileType: fileName ? fileName.split(".").pop().toLowerCase() : "",
          dateposted: item.dateposted || "",
          isEditing: false,
        };
      });
      console.log("mapped EDIT", mapped);

      setDocEditList(mapped);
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

  const handleFileUpload = async (index, e) => {
    const file = e.target.files[0];
    if (!file) return;

    const docNo = accountNo || accountNoEdit;
    if (!docNo) {
      alert("Account number is required to upload documents.");
      return;
    }

    const row = docEditList[index];
    if (!row) return;

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("DOC_CODE", docNo);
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

      setDocEditList((prev) => {
        const updated = [...prev];
        updated[index] = { ...updated[index], imagepath: file.name };
        return updated;
      });

      await saveDocDetails(file.name, index);
      await fetchDocTableData();
    } catch (err) {
      console.error("Upload failed:", err);
      alert("Failed to upload file");
    } finally {
      setUploading(false);
    }
  };

  const onAddRow = () => {
    setDocEditList((prev) => [...prev, { ...initialDocRow }]);
  };

  const handleViewDoc = (row) => {
    console.log("handleViewDoc", row);
    const url = row?.url || (() => {
      const fileName = row?.imagepath?.split("\\").pop();
      return fileName ? `${DOC_GET_URL}/DOCUMENT_UPLOAD/${fileName}` : "";
    })();
    if (url) window.open(url, "_blank");
  };

  const saveDocDetails = async (uploadedFilename, uploadedIndex) => {
    const docNo = accountNo || accountNoEdit;
    let rowsToSave = docEditList.filter((row) => row.docname || row.doctype || row.docID);

    if (uploadedFilename !== undefined && uploadedIndex !== undefined) {
      rowsToSave = rowsToSave.map((row, i) =>
        i === uploadedIndex ? { ...row, imagepath: uploadedFilename } : row
      );
    }

    if (rowsToSave.length === 0) return;

    const payload = rowsToSave.map((row) => ({
      CMPCODE: COMPANY_CODE,
      MODE: "ENTRY",
      account: docNo,
      docID: row.docID || "",
      doctype: row.doctype || "",
      docname: row.docname || "",
      exp_date: row.exp_date || null,
      imagepath: row.imagepath || "",
    }));

    try {
      await axios.post(`${API_BASE_URL}/api/CRMAccountDocsReg`, payload, {
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("Error saving document details:", error);
    }
  };

  const editDocDetails = async () => {
    await saveDocDetails();
    alert("Document details saved.");
  };

  const deleteDocDetails = async (row) => {
    if (!row.slno) {
      if (!window.confirm(`Delete document "${row.docname}"?`)) return;
      setDocEditList((prev) => prev.filter((item) => item.slno !== row.slno && item.docID !== row.docID));
      return;
    }

    if (!window.confirm(`Delete document "${row.docname}"?`)) return;

    try {
      const payload = [
        {
          CmpCode: COMPANY_CODE,
          mode: "DELETE",
          docuId: row.slno,
          comments: "-",
          user: CURRENT_USER,
        },
      ];

      await axios.post(
        `${API_BASE_URL}/api/CRMImageDelete`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      await fetchDocTableData();
    } catch (error) {
      console.error("Error deleting document:", error);
      alert("Failed to delete document");
    }
  };

  return (
    <div className="">
      <div className="overflow-x-auto max-h-[400px] overflow-y-auto border rounded-lg shadow">
        <table className="min-w-full text-sm bg-white border border-gray-200">
          <thead className="bg-gray-100 sticky top-0 z-10 shadow-sm">
            <tr>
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
                  className={`border-b transition ${i % 2 === 0 ? "bg-white" : "bg-gray-50"
                    }`}
                >
                  <td className="px-3 py-1 border">
                    <input
                      type="text"
                      value={row.docID || ""}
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

                  <td className="p-2 my-1 border-none text-center">
                    <div className="flex justify-center items-center gap-2">
                      <label className="cursor-pointer flex items-center text-blue-600 hover:text-blue-800">
                        <FaUpload className="mr-1" />
                        <input
                          type="file"
                          className="hidden"
                          disabled={uploading}
                          onChange={(e) => handleFileUpload(i, e)}
                        />
                        <span className="text-xs">
                          {uploading ? "Uploading..." : row.imagepath ? "Change File" : "Upload"}
                        </span>
                      </label>
                      {/* {row.imagepath && ( */}
                      <button
                        onClick={() => handleViewDoc(row)}
                        className="text-green-600 hover:text-green-800"
                        title="View Document"
                      >
                        <FaEye />
                      </button>
                      {/* )} */}
                      <button
                        onClick={() => deleteDocDetails(row)}
                        className="text-red-600 hover:text-red-800"
                        title="Delete Document"
                      >
                        <FaTrash />
                      </button>
                    </div>
                    {row.imagepath && (
                      <div className="text-xs text-gray-500 mt-1 truncate max-w-[120px] mx-auto">
                        {row.imagepath?.split("\\").pop()}
                      </div>
                    )}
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
});

export default DocumentTabList;

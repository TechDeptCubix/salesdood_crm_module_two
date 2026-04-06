import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Upload, Loader2, Eye, Camera } from "lucide-react";

const DeptHeaderFooterUpdater = () => {
  const [deptList, setDeptList] = useState([]);
  const [selectedDept, setSelectedDept] = useState("");
  const [uploadType, setUploadType] = useState("rh"); // rh, rf, or seal
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [isFetchingInfo, setIsFetchingInfo] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isFetchingDepts, setIsFetchingDepts] = useState(false);

  const apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
  const companyCode = localStorage.getItem("companyCode") || "-";
  const baseUrl = apiPaths[0]?.API_CONFIG || "https://cubixweberp.com:213";

  const fetchDeptList = useCallback(async () => {
    setIsFetchingDepts(true);
    try {
      const url = `${baseUrl}/api/CpaysCount/${companyCode}/DEPTLIST/-/-`;

      const response = await axios.get(url);
      if (response.data && response.data.length > 0) {
        setDeptList(response.data);
        if (!selectedDept) {
          setSelectedDept(response.data[0].deptno);
        }
      }
    } catch (error) {
      console.error("Error fetching department list:", error);
    } finally {
      setIsFetchingDepts(false);
    }
  }, []);

  useEffect(() => {
    fetchDeptList();
  }, []);

  const handleFetchDeptInfo = useCallback(async () => {
    if (!selectedDept) return;
    setIsFetchingInfo(true);
    try {
      const url = `${baseUrl}/api/CpaysCount/${companyCode}/DEPTLH/${selectedDept}/-`;

      const response = await axios.get(url);
      if (response.data && response.data.length > 0) {
        setPreviewData(response.data[0]);
      } else {
        setPreviewData({ deptno: selectedDept, rh: "", rf: "", SEAL: "" });
      }
    } catch (error) {
      console.error("Error fetching department info:", error);
      alert("Failed to fetch department details.");
    } finally {
      setIsFetchingInfo(false);
    }
  }, [selectedDept]);

  useEffect(() => {
    if (selectedDept) handleFetchDeptInfo();
  }, [selectedDept]);

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleUpload = async () => {
    if (!selectedFile || !selectedDept) {
      alert("Please select a file and department first.");
      return;
    }

    setIsUploading(true);
    try {
      const apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
      const companyCode = localStorage.getItem("companyCode") || "-";
      const baseUrl = apiPaths[0]?.API_CONFIG || "https://cubixweberp.com:213";

      const base64String = await fileToBase64(selectedFile);
      //   const cleanBase64 = base64String.split(",")[1];

      const payload = [
        {
          CmpCode: companyCode,
          mode: "ENTRY",
          category: uploadType,
          code: selectedDept,
          imgbase64: base64String,
        },
      ];
      console.log("payload", payload);

      const url = `${baseUrl}/api/CRMimagebase64`;

      const response = await axios.post(url, payload);
      if (response.status === 200) {
        alert("Header/Footer uploaded successfully!");
        setSelectedFile(null);
        handleFetchDeptInfo();
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("Failed to upload image.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Controls Section */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Choose Department
            </label>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              disabled={isFetchingDepts}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all disabled:bg-gray-50"
            >
              {isFetchingDepts ? (
                <option>Loading departments...</option>
              ) : (
                deptList.map((item) => (
                  <option key={item.deptno} value={item.deptno}>
                    {item.deptno} - {item.deptnodesc}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="flex items-center gap-6 py-2">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="uploadType"
                value="rh"
                checked={uploadType === "rh"}
                onChange={(e) => setUploadType(e.target.value)}
                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700 group-hover:text-blue-600 transition-colors">
                Header
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="uploadType"
                value="rf"
                checked={uploadType === "rf"}
                onChange={(e) => setUploadType(e.target.value)}
                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700 group-hover:text-blue-600 transition-colors">
                Footer
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="uploadType"
                value="seal"
                checked={uploadType === "seal"}
                onChange={(e) => setUploadType(e.target.value)}
                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700 group-hover:text-blue-600 transition-colors">
                Seal
              </span>
            </label>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Upload New{" "}
              {uploadType === "rh"
                ? "Header"
                : uploadType === "rf"
                  ? "Footer"
                  : "Seal"}
            </label>
            <div
              className={`border-2 border-dashed border-gray-200 rounded-xl p-4 text-center hover:border-blue-400 transition-all cursor-pointer bg-gray-50 ${
                selectedFile ? "bg-blue-50 border-blue-200" : ""
              }`}
              onClick={() =>
                document.getElementById("dept-image-input").click()
              }
            >
              <input
                id="dept-image-input"
                type="file"
                className="hidden"
                accept="image/*"
                onChange={(e) => setSelectedFile(e.target.files[0])}
              />
              {selectedFile ? (
                <div className="flex items-center justify-center gap-2 text-blue-600">
                  <Camera className="w-5 h-5" />
                  <span className="text-sm font-medium">
                    {selectedFile.name}
                  </span>
                </div>
              ) : (
                <div className="space-y-1">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto" />
                  <p className="text-sm text-gray-500">Click to select image</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            {/* <button
              onClick={handleFetchDeptInfo}
              disabled={isFetchingInfo}
              className="flex-1 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2 font-medium transition-all"
            >
              {isFetchingInfo ? (
                <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
              ) : (
                <Eye className="w-4 h-4 text-gray-500" />
              )}
              Preview Current
            </button> */}
            <button
              onClick={handleUpload}
              disabled={isUploading || !selectedFile}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-300 flex items-center justify-center gap-2 font-medium transition-all shadow-sm"
            >
              {isUploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              Upload
            </button>
          </div>
        </div>

        {/* Preview Section */}
        <div className="space-y-4">
          <h4 className="text-sm font-semibold text-gray-900 border-b pb-2">
            Current View
          </h4>
          <div className="space-y-6">
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Header
              </span>
              <div className="mt-2 h-24 bg-gray-100 rounded-lg border border-gray-200 overflow-hidden flex items-center justify-center">
                {previewData?.rh ? (
                  <img
                    src={previewData.rh}
                    alt="Header"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-gray-400 italic">
                    No header set
                  </span>
                )}
              </div>
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Footer
              </span>
              <div className="mt-2 h-24 bg-gray-100 rounded-lg border border-gray-200 overflow-hidden flex items-center justify-center">
                {previewData?.rf ? (
                  <img
                    src={previewData.rf}
                    alt="Footer"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-gray-400 italic">
                    No footer set
                  </span>
                )}
              </div>
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Seal
              </span>
              <div className="mt-2 h-24 bg-gray-100 rounded-lg border border-gray-200 overflow-hidden flex items-center justify-center">
                {previewData?.SEAL ? (
                  <img
                    src={previewData.SEAL}
                    alt="Seal"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-gray-400 italic">
                    No seal set
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeptHeaderFooterUpdater;

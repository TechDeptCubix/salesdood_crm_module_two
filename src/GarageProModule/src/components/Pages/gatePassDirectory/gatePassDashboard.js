import React, { useMemo, useRef, useState } from "react";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import {
  FaCarSide,
  FaCamera,
  FaSpinner,
  FaPlus,
  FaEdit,
  FaTrash,
  FaTimes,
  FaCog,
  FaCheckCircle,
  FaUpload,
  FaExclamationTriangle,
  FaRedo,
} from "react-icons/fa";
import axios from "axios";

const splitVehicleName = (vehicle) => {
  const raw = String(vehicle || "").trim();
  if (!raw) return { make: "", model: "" };
  const parts = raw.split(/\s+/);
  return { make: parts[0] || "", model: parts.slice(1).join(" ") };
};

const buildVehicleName = (make, model) =>
  [make, model]
    .map((v) => String(v || "").trim())
    .filter(Boolean)
    .join(" ");

export default function GatePassIn() {
  const navigate = useNavigate();

  const [gatePasses, setGatePasses] = useState([
    {
      id: 1,
      gatePassNo: "GP-IN-1001",
      vehicleMake: "Toyota",
      vehicleModel: "Land Cruiser",
      vehicle: "Toyota Land Cruiser",
      plateNo: "DXB-24567",
      entryDate: dayjs().format("YYYY-MM-DD"),
      entryTime: "09:30",
      status: "Inspection Pending",
      purpose: "Inspection",
    },
  ]);

  const [purpose, setPurpose] = useState("Inspection");
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formData, setFormData] = useState({
    plateNo: "",
    vehicleMake: "",
    vehicleModel: "",
    entryDate: dayjs().format("YYYY-MM-DD"),
    entryTime: dayjs().format("HH:mm"),
  });

  // --- Vehicle Scan State (real camera/upload + AI vision) ---
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null); // { dataUrl } - captured/uploaded photo
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState(null);
  const [ocrResult, setOcrResult] = useState(null); // { plateNo, make }

  const [searchQuery, setSearchQuery] = useState("");
  const [filterPurpose, setFilterPurpose] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [selectedDate, setSelectedDate] = useState(dayjs().format("YYYY-MM-DD"));

  const filteredGatePasses = useMemo(() => {
    return gatePasses.filter((item) => {
      const matchesSearch =
        !searchQuery ||
        String(item.plateNo || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(buildVehicleName(item.vehicleMake, item.vehicleModel) || item.vehicle || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        String(item.gatePassNo || "").toLowerCase().includes(searchQuery.toLowerCase());

      const matchesPurpose =
        filterPurpose === "All" || item.purpose === filterPurpose;
      const matchesStatus =
        filterStatus === "All" || item.status === filterStatus;
      const matchesDate = item.entryDate === selectedDate;

      return matchesSearch && matchesPurpose && matchesStatus && matchesDate;
    });
  }, [gatePasses, searchQuery, filterPurpose, filterStatus, selectedDate]);

  const stats = useMemo(() => {
    const dayEntries = gatePasses.filter((x) => x.entryDate === selectedDate);
    return {
      total: dayEntries.length,
      pending: dayEntries.filter((x) => x.status === "Inspection Pending").length,
      inProgress: dayEntries.filter((x) => x.status === "Inside Workshop").length,
      completed: dayEntries.filter((x) => x.status === "Completed").length,
    };
  }, [gatePasses, selectedDate]);

  // ---- Camera handling ----
  const openCamera = async () => {
    setScanError(null);
    setOcrResult(null);
    setCapturedImage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraOpen(true);
      // Wait a tick for the <video> element to mount before attaching the stream
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 0);
    } catch (err) {
      setScanError(
        "Could not access the camera. Check browser permissions, or use Upload Photo instead."
      );
    }
  };

  const closeCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);

    setCapturedImage({ dataUrl });
    closeCamera();
    runScan(dataUrl);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanError(null);
    setOcrResult(null);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      setCapturedImage({ dataUrl });
      runScan(dataUrl);
    };
    reader.onerror = () => {
      setScanError("Could not read the selected file. Please try another image.");
    };
    reader.readAsDataURL(file);
    e.target.value = ""; // allow re-selecting the same file later
  };

  const resetCapture = () => {
    setCapturedImage(null);
    setOcrResult(null);
    setScanError(null);
  };

  const runScan = async (imageDataUrl) => {
    if (!imageDataUrl) return;
    setIsScanning(true);
    setScanError(null);

    try {
      const response = await fetch(imageDataUrl);
      const blob = await response.blob();

      const formData = new FormData();
      formData.append("files", blob, "plate.jpg");
// temporary solution 
      const apiResponse = await axios.post(
        "http://cubixweberp.com:221/api/VehicleImage/upload",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      const result = apiResponse.data;
      setOcrResult({ plateNo: result.plateNumber, make: result.make });

      if (result.plateNumber) {
        const newGatePass = {
          id: Date.now(),
          gatePassNo: `GP-IN-${Date.now().toString().slice(-5)}`,
          vehicleMake: result.make || "",
          vehicleModel: "",
          vehicle: result.make || "",
          plateNo: result.plateNumber,
          entryDate: dayjs().format("YYYY-MM-DD"),
          entryTime: dayjs().format("HH:mm"),
          status: "Inspection Pending",
          purpose,
        };
        setGatePasses((prev) => [newGatePass, ...prev]);
      } else {
        setScanError(
          "Could not read plate number from the image. Try a clearer photo."
        );
      }
    } catch (err) {
      setScanError(err.message || "Scan failed. Please try again.");
    } finally {
      setIsScanning(false);
    }
  };

  const updateStatus = (id, status) => {
    setGatePasses((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Inspection Pending":
        return {
          bg: "bg-amber-50",
          text: "text-amber-700",
          dot: "bg-amber-400",
          ring: "ring-amber-200",
        };
      case "Inside Workshop":
        return {
          bg: "bg-blue-50",
          text: "text-blue-700",
          dot: "bg-blue-500",
          ring: "ring-blue-200",
        };
      case "Completed":
        return {
          bg: "bg-green-50",
          text: "text-green-700",
          dot: "bg-green-500",
          ring: "ring-green-200",
        };
      default:
        return {
          bg: "bg-slate-100",
          text: "text-slate-700",
          dot: "bg-slate-400",
          ring: "ring-slate-200",
        };
    }
  };

  const openNewForm = () => {
    setEditingItem(null);
    setFormData({
      plateNo: "",
      vehicleMake: "",
      vehicleModel: "",
      entryDate: dayjs().format("YYYY-MM-DD"),
      entryTime: dayjs().format("HH:mm"),
    });
    setShowFormModal(true);
  };

  const openEditForm = (item) => {
    setEditingItem(item);
    const legacy = splitVehicleName(item.vehicle);
    setFormData({
      plateNo: item.plateNo,
      vehicleMake: item.vehicleMake ?? legacy.make ?? "",
      vehicleModel: item.vehicleModel ?? legacy.model ?? "",
      entryDate: item.entryDate,
      entryTime: item.entryTime,
    });
    setShowFormModal(true);
  };

  const handleSave = () => {
    if (!formData.plateNo || !formData.vehicleMake) return;

    const vehicle = buildVehicleName(formData.vehicleMake, formData.vehicleModel);

    if (editingItem) {
      setGatePasses((prev) =>
        prev.map((item) =>
          item.id === editingItem.id
            ? {
                ...item,
                plateNo: formData.plateNo,
                vehicleMake: formData.vehicleMake,
                vehicleModel: formData.vehicleModel,
                vehicle,
                entryDate: formData.entryDate,
                entryTime: formData.entryTime,
              }
            : item
        )
      );
    } else {
      const newGatePass = {
        id: Date.now(),
        gatePassNo: `GP-IN-${Date.now().toString().slice(-5)}`,
        plateNo: formData.plateNo,
        vehicleMake: formData.vehicleMake,
        vehicleModel: formData.vehicleModel,
        vehicle,
        entryDate: formData.entryDate,
        entryTime: formData.entryTime,
        status: "Inspection Pending",
        purpose,
      };
      setGatePasses((prev) => [newGatePass, ...prev]);
    }

    setShowFormModal(false);
    setEditingItem(null);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setGatePasses((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const statCards = [
    {
      title: "Total Vehicles In",
      value: stats.total,
      icon: FaCarSide,
      color: "text-slate-900",
      bg: "bg-slate-100",
    },
    {
      title: "In Progress",
      value: stats.inProgress,
      icon: FaCog,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      title: "Completed",
      value: stats.completed,
      icon: FaCheckCircle,
      color: "text-green-600",
      bg: "bg-green-100",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl p-6">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Gate Pass IN
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Record and manage incoming vehicles entering the workshop.
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Purpose
              </label>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
              >
                <option value="Visit">Visit</option>
                <option value="Inspection">Inspection</option>
              </select>
            </div>

            <button
              onClick={openNewForm}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:border-slate-400"
            >
              <FaPlus size={12} />
              New Record
            </button>
          </div>
        </div>

        {/* License Plate & Logo AI Scanner */}
        <div className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold flex items-center gap-2 text-slate-700">
                <FaCamera className="text-indigo-600" />
                License Plate Scan
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Capture or upload a photo to detect the plate number
              </p>
            </div>
            {ocrResult && ocrResult.plateNo && (
              <span className="text-xs bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <FaCheckCircle /> Scanned
              </span>
            )}
          </div>

          <div className="relative h-80 rounded-lg bg-slate-900 flex flex-col items-center justify-center border border-slate-300 overflow-hidden shadow-inner">
            {/* Live camera view */}
            {isCameraOpen && (
              <div className="absolute inset-0 z-10">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 flex items-end justify-center gap-3 pb-4 bg-gradient-to-t from-black/60 to-transparent">
                  <button
                    onClick={capturePhoto}
                    className="flex items-center gap-2 bg-white text-slate-900 text-sm font-semibold px-4 py-2 rounded-full shadow-lg hover:bg-slate-100"
                  >
                    <FaCamera size={13} /> Capture
                  </button>
                  <button
                    onClick={closeCamera}
                    className="flex items-center gap-2 bg-slate-950/80 text-white text-sm font-medium px-4 py-2 rounded-full shadow-lg hover:bg-slate-950"
                  >
                    <FaTimes size={13} /> Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Captured image preview */}
            {!isCameraOpen && capturedImage && (
              <div className="absolute inset-0 z-10">
                <div className="h-full w-full flex items-center justify-center bg-slate-950 p-6">
                  <img
                    src={capturedImage.dataUrl}
                    alt="Captured vehicle"
                    className="max-h-full max-w-full object-contain rounded"
                  />
                </div>
                {!isScanning && (
                  <>
                    <button
                      onClick={resetCapture}
                      className="absolute top-2 right-2 bg-slate-950/80 hover:bg-slate-950 text-white rounded-full p-1.5 transition-colors text-xs"
                    >
                      <FaTimes />
                    </button>
                    <div className="absolute inset-0 flex items-end justify-center gap-3 pb-4 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none">
                      <div className="flex gap-3 pointer-events-auto">
                        {scanError && (
                          <button
                            onClick={() => runScan(capturedImage.dataUrl)}
                            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-full shadow-lg"
                          >
                            <FaRedo size={12} /> Retry Scan
                          </button>
                        )}
                        <button
                          onClick={resetCapture}
                          className="flex items-center gap-2 bg-white text-slate-900 text-sm font-semibold px-4 py-2 rounded-full shadow-lg hover:bg-slate-100"
                        >
                          {scanError ? "New Photo" : "Scan Another"}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Idle / empty state */}
            {!isCameraOpen && !capturedImage && (
              <div className="text-center p-4">
                <div className="mx-auto w-12 h-12 rounded-full bg-slate-800 text-indigo-400 flex items-center justify-center mb-3">
                  <FaCamera size={20} />
                </div>
                <p className="text-xs font-medium text-slate-300">No vehicle image captured</p>
                <p className="text-[10px] text-slate-500 mt-1">
                  Use your camera or upload a photo to scan
                </p>

                <div className="mt-4 flex gap-2 justify-center">
                  <button
                    onClick={openCamera}
                    className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] px-3 py-1.5 rounded transition-all font-semibold"
                  >
                    <FaCamera size={10} /> Open Camera
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 bg-slate-700 hover:bg-slate-600 text-white text-[11px] px-3 py-1.5 rounded transition-all font-semibold"
                  >
                    <FaUpload size={10} /> Upload Photo
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </div>
              </div>
            )}

            {/* Hidden canvas used to grab a frame from the video stream */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Scanning overlay */}
            {isScanning && (
              <div className="absolute inset-0 bg-slate-950/85 z-20 flex flex-col items-center justify-center p-4">
                <FaSpinner className="animate-spin text-indigo-400 mb-2" size={20} />
                <p className="text-xs font-medium text-slate-200 text-center">
                  Reading plate text...
                </p>
                <div className="absolute left-0 right-0 h-0.5 bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,1)] animate-bounce z-30" style={{ top: "50%" }} />
              </div>
            )}
          </div>

          {/* Error message */}
          {scanError && (
            <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2.5">
              <FaExclamationTriangle className="text-red-500 mt-0.5 shrink-0" size={13} />
              <p className="text-xs font-medium text-red-700">{scanError}</p>
            </div>
          )}

          {/* Scan Result Details */}
          {ocrResult && ocrResult.plateNo && (
            <div className="mt-4 flex items-center gap-3 rounded-lg bg-slate-50 border border-slate-200 px-4 py-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Detected Plate Number
                </p>
                <p className="text-lg font-bold text-slate-800 mt-0.5 font-mono tracking-wider">
                  {ocrResult.plateNo}
                </p>
              </div>
              {ocrResult.make && (
                <span className="ml-auto text-xs font-semibold text-slate-500">
                  {ocrResult.make}
                </span>
              )}
            </div>
          )}
          {ocrResult && ocrResult.plateNo && (
            <p className="mt-2 text-xs text-slate-400">
              A new gate pass record was created with this plate number{ocrResult.make ? ` and vehicle (${ocrResult.make})` : ""}. Edit it from the table below if needed.
            </p>
          )}
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {card.title}
                    </p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                      {card.value}
                    </p>
                  </div>
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.bg} ${card.color}`}
                  >
                    <Icon size={18} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Search Vehicles
              </label>
          <div className="relative flex-1">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search plate, vehicle, or gate pass..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 pl-10 text-sm transition focus:border-slate-400 focus:bg-white focus:ring-4 focus:ring-slate-100"
            />
            <FaCarSide
              size={14}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
          </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Purpose
              </label>
              <select
                value={filterPurpose}
                onChange={(e) => setFilterPurpose(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
              >
                <option value="All">All Purposes</option>
                <option value="Visit">Visit</option>
                <option value="Inspection">Inspection</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Status
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
              >
                <option value="All">All Status</option>
                <option value="Inspection Pending">Inspection Pending</option>
                <option value="Inside Workshop">Inside Workshop</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Gate Pass
                </th>
                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Vehicle
                </th>
                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Entry
                </th>
                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Purpose
                </th>
                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Status
                </th>
                <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Action
                </th>
                <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Edit
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredGatePasses.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-16 text-center text-sm text-slate-400"
                  >
                    <FaCarSide size={32} className="mx-auto mb-3 text-slate-300" />
                    No records found for this date.
                  </td>
                </tr>
              ) : (
                filteredGatePasses.map((item) => {
                  const badge = getStatusBadge(item.status);
                  return (
                    <tr
                      key={item.id}
                      className="border-t border-slate-100 transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <span className="font-mono text-sm font-semibold text-slate-900">
                          {item.gatePassNo}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                            <FaCarSide size={15} className="text-slate-500" />
                          </div>
                          <div>
                            <div className="font-medium text-slate-900">
                              {buildVehicleName(item.vehicleMake, item.vehicleModel) ||
                                item.vehicle ||
                                "-"}
                            </div>
                            <div className="text-xs font-medium text-slate-400">
                              {item.plateNo}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="text-sm font-medium text-slate-900">
                          {item.entryDate}
                        </div>
                        <div className="text-xs font-medium text-slate-400">
                          {item.entryTime}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                          {item.purpose || "-"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${badge.bg} ${badge.text} ${badge.ring}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                          {item.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-center">
                        {item.status === "Inspection Pending" && item.purpose === "Inspection" && (
                          <button
                            onClick={() => {
                              updateStatus(item.id, "Inside Workshop");
                              const legacy = splitVehicleName(item.vehicle);
                              localStorage.setItem(
                                "gatePassPrefill",
                                JSON.stringify({
                                  plateNo: item.plateNo,
                                  vehicleMake: item.vehicleMake ?? legacy.make ?? "",
                                  vehicleModel: item.vehicleModel ?? legacy.model ?? "",
                                  vehicle:
                                    buildVehicleName(
                                      item.vehicleMake,
                                      item.vehicleModel
                                    ) || item.vehicle || "",
                                })
                              );
                              navigate("/ocrVehicleIntake");
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700"
                          >
                            <FaCog size={11} />
                            Start Enquiry
                          </button>
                        )}

                        {item.status === "Inspection Pending" && item.purpose === "Visit" && (
                          <button
                            onClick={() => updateStatus(item.id, "Completed")}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-amber-700"
                          >
                            Vehicle Out
                          </button>
                        )}

                        {item.status === "Inside Workshop" && (
                          <button
                            onClick={() =>
                              updateStatus(item.id, "Completed")
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl bg-green-600 px-3.5 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-green-700"
                          >
                            Vehicle Out
                          </button>
                        )}

                        {item.status === "Completed" && (
                          <span className="text-xs font-semibold text-green-600">
                            Done
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => openEditForm(item)}
                            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            title="Edit"
                          >
                            <FaEdit size={14} />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(item)}
                            className="rounded-xl p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                            title="Delete"
                          >
                            <FaTrash size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingItem ? "Edit Record" : "New Record"}
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  {editingItem
                    ? "Update the vehicle entry details."
                    : "Enter the vehicle details manually."}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowFormModal(false);
                  setEditingItem(null);
                }}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <FaTimes size={16} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Plate Number
                </label>
                <input
                  value={formData.plateNo}
                  onChange={(e) =>
                    setFormData({ ...formData, plateNo: e.target.value })
                  }
                  placeholder="e.g. DXB-24567"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Vehicle Make
                  </label>
                  <input
                    value={formData.vehicleMake}
                    onChange={(e) =>
                      setFormData({ ...formData, vehicleMake: e.target.value })
                    }
                    placeholder="e.g. Toyota"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Vehicle Model
                  </label>
                  <input
                    value={formData.vehicleModel}
                    onChange={(e) =>
                      setFormData({ ...formData, vehicleModel: e.target.value })
                    }
                    placeholder="e.g. Land Cruiser"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Date
                  </label>
                  <input
                    type="date"
                    value={formData.entryDate}
                    onChange={(e) =>
                      setFormData({ ...formData, entryDate: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Time
                  </label>
                  <input
                    type="time"
                    value={formData.entryTime}
                    onChange={(e) =>
                      setFormData({ ...formData, entryTime: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
              <button
                onClick={() => {
                  setShowFormModal(false);
                  setEditingItem(null);
                }}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
              >
                {editingItem ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
              <FaTrash size={16} />
            </div>
            <h3 className="mt-4 text-center text-lg font-bold text-slate-900">
              Delete Record
            </h3>
            <p className="mt-2 text-center text-sm leading-relaxed text-slate-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-700">
                {deleteTarget.plateNo}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
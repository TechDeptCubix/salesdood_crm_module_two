import React, { useState, useEffect, useMemo } from "react";
import {
  FaUpload,
  FaUser,
  FaSearch,
  FaCheckCircle,
  FaTimes,
  FaHistory,
  FaIdCard,
  FaMagic,
  FaSpinner,
  FaTachometerAlt,
  FaGasPump,
  FaStickyNote,
  FaExclamationTriangle,
  FaRedo,
  FaCamera,
} from "react-icons/fa";
import axios from "axios";
import { BASE_URL, companyCode } from "../../databaseName";
import { useNavigate } from "react-router-dom";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import InstantCustomerHistory from "../InstantCustomerHistoryDirectory/InstantCustomerHistory";
import dayjs from "dayjs";


// --- MOCK DATABASE ---
const MOCK_CUSTOMER_POOL = [
  {
    id: "CUST-9012",
    name: "John Smith",
    mobile: "+971 50 123 4567",
    email: "john.smith@gmail.com",
    type: "VIP",
    historyCount: 4,
    lastVehicle: "Toyota Land Cruiser (DXB-24567)",
  },
  {
    id: "CUST-4581",
    name: "Sarah Connor",
    mobile: "+971 52 987 6543",
    email: "sconnor@cyberdyne.io",
    type: "Regular",
    historyCount: 2,
    lastVehicle: "Mercedes-Benz G63 (DXB-99999)",
  },
  {
    id: "CUST-3329",
    name: "Ali Al-Mansoori",
    mobile: "+971 56 333 8811",
    email: "ali.mansoori@dubai.ae",
    type: "Corporate",
    historyCount: 12,
    lastVehicle: "Nissan Patrol (SHJ-88219)",
  },
  {
    id: "CUST-1102",
    name: "Emma Watson",
    mobile: "+971 58 444 5566",
    email: "emma@h-parts.com",
    type: "Regular",
    historyCount: 1,
    lastVehicle: "Audi R8 (DXB-10024)",
  },
];

export default function OcrVehicleIntake({ onComplete }) {
  const fileInputRef = React.useRef(null);
  const videoRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const streamRef = React.useRef(null);
  const [mulkiyaImages, setMulkiyaImages] = useState([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);

  // Customer Pool States
  const [searchQuery, setSearchQuery] = useState("");
  const [showCustDropdown, setShowCustDropdown] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
 const [customerDataPrefilled, setCustomerDataPrefilled] = useState(false);
  // Form Fields (Auto-filled by OCR/Customer Pool, yet editable)
  const [formData, setFormData] = useState({
    customerName: "",
    mobile: "",
    email: "",
    customerType: "Regular",
    customerId: "",

    // Vehicle Details
    plateNo: "",
    plateSource: "Dubai",
    vehicleMake: "",
    vehicleModel: "",
    vehicleYear: "",
    vehicleColor: "",
    chassisNo: "",
    numberOfCylinders: "",
    engineCapacity: "",

    // Additional Fields
    odometerReading: "",
    fuelLevel: "",
    additionalInfo: "",

    // Scan Info
    ocrConfidence: "",
    logoConfidence: "",
    chassisConfidence: "",
  });

  // Filtered customer list for search drop-down
  const filteredCustomers = useMemo(() => {
    if (!searchQuery) return MOCK_CUSTOMER_POOL;
    return MOCK_CUSTOMER_POOL.filter(
      (c) =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.mobile.includes(searchQuery) ||
        c.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  // Load prefill data from GatePass
  useEffect(() => {
    const prefill = localStorage.getItem("gatePassPrefill");
    if (prefill) {
      try {
        const { plateNo, vehicle, vehicleMake, vehicleModel } = JSON.parse(prefill);
        const parts = String(vehicle || "").trim().split(/\s+/);
        const make = vehicleMake ?? parts[0] ?? "";
        const model = vehicleModel ?? parts.slice(1).join(" ");
        setFormData((prev) => ({
          ...prev,
          plateNo: plateNo || "",
          vehicleMake: make,
          vehicleModel: model,
        }));
      } catch (e) {
        console.error("Failed to parse gate pass prefill", e);
      }
      localStorage.removeItem("gatePassPrefill");
    }
  }, []);

  const handleAddImages = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setScanError(null);

    const readers = files.map(
      (file) =>
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve({ id: Date.now() + "_" + Math.random().toString(36).slice(2, 9), dataUrl: reader.result, file, selected: true });
          reader.readAsDataURL(file);
        })
    );

    const newImages = await Promise.all(readers);
    setMulkiyaImages((prev) => [...prev, ...newImages]);
    e.target.value = "";
  };

  const startCamera = async () => {
    setScanError(null);
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      setScanError("Camera access denied. Please allow camera permissions.");
      setShowCamera(false);
    }
  };

  const captureSnapshot = async () => {
    const video = videoRef.current;
    if (!video) return;
    setIsCapturing(true);

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);

    canvas.toBlob(async (blob) => {
      const file = new File([blob], `capture_${Date.now()}.jpg`, { type: "image/jpeg" });

      const reader = new FileReader();
      reader.onload = () => {
        const newImg = {
          id: Date.now() + "_" + Math.random().toString(36).slice(2, 9),
          dataUrl: reader.result,
          file,
          selected: true,
        };
        setMulkiyaImages((prev) => [...prev, newImg]);
      };
      reader.readAsDataURL(file);

      setIsCapturing(false);
    }, "image/jpeg");
  };

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const toggleImageSelection = (id) => {
    setMulkiyaImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, selected: !img.selected } : img))
    );
  };

  const removeImage = (id) => {
    setMulkiyaImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleScanSelected = async () => {
    const selected = mulkiyaImages.filter((img) => img.selected);
    if (!selected.length) {
      setScanError("No images selected. Please select at least one image.");
      return;
    }
    await runMulkiyaScan(selected.map((img) => img.file));
  };
  
  const PLATE_CODE_MAP = {
    Dubai: "DXB",
    "Abu Dhabi": "AD",
    Sharjah: "SHJ",
    Ajman: "AJ",
    Fujairah: "FUJ",
    "Ras Al Khaimah": "RAK",
    "Umm Al Quwain": "UAQ",
  };
  
  const runMulkiyaScan = async (files) => {
    console.log("Selected Mulkiya Files in API call:",files)
    if (!files || !files.length) return;
    setIsScanning(true);
    setScanError(null);

    // try {
      const mulkiyaFormData = new FormData();
      files.forEach((f) => mulkiyaFormData.append("files", f));

      console.log("Mulkya payload:",mulkiyaFormData)

// temporary solution 
      // const { data } = await axios.post(
      //   "http://cubixweberp.com:221/api/Mulkiya/upload",
      //   mulkiyaFormData,
      //   { headers: { "Content-Type": "multipart/form-data" } }
      // );

    //   const rawPlate = data.plateNumber || "";
    //   const source = formData.plateSource || "Dubai";
    //   const code = PLATE_CODE_MAP[source] || "";
    //   const fullPlateNo = code ? `${code}/${rawPlate}` : rawPlate;

    //   setFormData((prev) => ({
    //     ...prev,
    //     plateNo: fullPlateNo || prev.plateNo,
    //     vehicleMake: data.make || prev.vehicleMake,
    //     vehicleModel: data.vehicleClass || prev.vehicleModel,
    //     vehicleYear: data.model || prev.vehicleYear,
    //     vehicleColor: data.color || prev.vehicleColor,
    //     chassisNo: data.chassisNumber || prev.chassisNo,
    //     customerName: data.ownerName || prev.customerName,
    //   }));

    //   if (data.expiryDate) {
    //     const parts = data.expiryDate.split("-");
    //     if (parts.length === 3) {
    //       setInsuranceExpiryDate(dayjs(`${parts[2]}-${parts[1]}-${parts[0]}`));
    //     }
    //   }

    //   if (data.registrationDate) {
    //     const parts = data.registrationDate.split("-");
    //     if (parts.length === 3) {
    //       setPurchaseDate(dayjs(`${parts[2]}-${parts[1]}-${parts[0]}`));
    //     }
    //   }
    // } catch (err) {
    //   setScanError(err.message || "Mulkiya scan failed. Please try again.");
    // } finally {
    //   setIsScanning(false);
    // }
  };

  const resetMulkiyaScan = () => {
    setMulkiyaImages([]);
    setScanError(null);
  };

  // Manual Customer Linking
  const handleSelectCustomer = (customer) => {
    setSelectedCustomer(customer);
    const plateMatch = customer.lastVehicle?.match(/\(([^)]+)\)/);
    setFormData((prev) => ({
      ...prev,
      customerName: customer.name,
      mobile: customer.mobile,
      email: customer.email,
      customerType: customer.type,
      customerId: customer.id,
      plateNo: plateMatch ? plateMatch[1] : prev.plateNo,
    }));
    setSearchQuery("");
    setShowCustDropdown(false);
      setCustomerDataPrefilled(true);
  };

  // History Modal
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyPlate, setHistoryPlate] = useState("");

  // snackbar
  const [openSuccess, setOpenSuccess] = useState(false);
  const [openSuccessMessage, setOpenSuccessMessage] = useState("");
  const [openError, setOpenError] = useState(false);

  const handleCloseSuccess = (event, reason) => {
    if (reason === "clickaway") return;
    setOpenSuccess(false);
  };

  const handleCloseError = (event, reason) => {
    if (reason === "clickaway") return;
    setOpenError(false);
  };


  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const justtoday = new Date().toISOString().split("T")[0];


    const [insuranceExpiryDate, setInsuranceExpiryDate] = useState(dayjs());
  const [purchaseDate, setPurchaseDate] = useState(dayjs());

  const mapFormDataToApiPayload = (data) => {
    return {
      mode: "NEW_ENQ",
      account: "00000000",
      // msg: data.customerId ? "1" : "0",
      msg: "0",
      address1: "",
      address2: "",
      address3: "",
      phone: data.mobile.trim() || "",
      // phone:"501234567",
      hasWhatsapp: "",
      fax: "",
      address4: "",
      ref: "",
      sub: "",
      trDate: justtoday,
      date: justtoday,
      remark: data.additionalInfo || "",
      email: data.email || "",
      country: "",
      salesman: "",
      deptCode: "HO",
      areaCode: "",
      street: "",
      additionalStreet: "",
      buildingNo: "",
      additionalNo: "",
      city: "",
      state: "",
      countryCode: "",
      district: "",
      occupation: "",
      organisation: "",
      message1: "",
      customerGrp: data.customerType || "",
      customerTag: "",
      additionalInfo: data.additionalInfo || "",
      b2B: "No",
      custConsent: "No",
      accDesc: data.customerName || "",
      accType: "",
      currency: "",
      openBal: 0,
      trn: "",
      terms: "",
      crLimit: 0,
      dueDays: 0,
      crMethod: "",
      grade: "",
      active: "",
      plateNo: data.plateNo || "",
      vinNo: "",
      chassisNo: data.chassisNo || "",
      model: data.vehicleModel || "",
      make: data.vehicleMake || "",
      year: data.vehicleYear ? String(data.vehicleYear) : "",
      noCylinder: data.noCylinder ? String(data.noCylinder) : "",
      engCapacity: data.engCapacity ? String(data.engCapacity) : "",
      Odometer: data.odometerReading
      ? String(data.odometerReading)
      : "",
      fuelLevel: data.fuelLevel ? String(data.fuelLevel) : "",
      color: data.vehicleColor || "",
      engineNumber: "",
      insuranceProvider: "",
      taxNo: "",
      insuranceAddr: "",
      // purchaseDate: formData.purchaseDate
      //   ? new Date(formData.purchaseDate).toISOString()
      //   : null,
      purchaseDate: purchaseDate,
      
      registrationCertificate: "",
      policyNumber: "",
      // insuranceExpiryDate: formData.insuranceExpiryDate
      //   ? new Date(formData.insuranceExpiryDate).toISOString()
      //   : null,
      insuranceExpiryDate: insuranceExpiryDate,
      
      insuranceDocument: "",
      jno: Math.floor(Date.now() / 1000) + "",
      invTotal: 0,
      advAmount: 0,
      disc_amt: 0,

      jobDetails: [{
        slno: "",
        matCode: "ENQUIRY",
        matName: "Enquiry Service",
        categ: "SERVICE",
        qty: 1,
        price: "10",
        amt: 10,
        remarks: "New vehicle enquiry",
      }],
      referStatus: data.referStatus || "No",
      hasAdditionalWhatsapp: data.hasAdditionalWhatsapp || "",
      referredByName: data.referredByName || "",
      referredByNumber: data.referredByNumber || "0",
      referredByRemarks: data.referredByRemarks || "",
    };
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    if (!formData.customerName || !formData.mobile || !formData.plateNo) {
      alert("Customer Name, Mobile Number, and Plate Number are required.");
      return;
    }
    setIsSubmitting(true);

    if (onComplete) {
      onComplete(formData);
    }

    try {
      const payload = mapFormDataToApiPayload(formData);
      const response = await axios.post(
        `${BASE_URL}/api/JobCard?CmpCode=${companyCode}`,
        payload,
        { headers: { "Content-Type": "application/json" } },
      );
      console.log("Enquiry submitted successfully:", response.data);
      setOpenSuccessMessage(`Enquiry submitted successfully!`);
      setOpenSuccess(true);
      setTimeout(() => {
        navigate("/enquiryDashboard");
      }, 1500);
    } catch (error) {
      console.error("Error submitting enquiry:", error);
      setOpenError(true);
    } finally {
      setIsSubmitting(false);
    }
    // navigate("/enquiryDashboard");
  };

  const fieldBg = (value) =>
    customerDataPrefilled ? (value ? "bg-gray-100" : "bg-white") : "bg-white";

  return (
    <div className="mx-auto  max-w-7xl  overflow-hidden font-sans text-slate-800">

      {/* Top Banner */}
      <div className=" px-6 py-6 text-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div>


          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
            Enquiry Form
          </h1>
          {/* <h1 className="text-md font-bold flex items-center gap-2">
            <FaMagic className="text-indigo-600 animate-pulse" />
            AI Intake & Customer Matching Desk
          </h1> */}
          <p className="text-xs text-slate-800 ">
            {/* Capture or upload license plates and chassis numbers. The AI will extract vehicle details and auto-link customers instantly. */}
            Upload Mulkiya (Vehicle Registration Card) both sides. The AI will extract details.
          </p>
        </div>
      </div>

      <div className="px-3 py-2">

        {/* Mulkiya Card Scan */}
        <div className="mb-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 relative overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold flex items-center gap-2 text-slate-700">
                <FaCamera className="text-indigo-600" />
                Mulkiya Card Scan
              </h2>
              {formData.chassisNo && (
                <span className="text-xs bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <FaCheckCircle /> Auto-filled
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-400 -mt-1 mb-2">
              Upload Mulkiya card images. Select which to scan and tap &quot;Scan Selected&quot;.
            </p>

            <div className="relative min-h-[12rem] rounded-lg bg-slate-900 flex flex-col items-center justify-center border border-slate-300 overflow-hidden shadow-inner group">

              {/* Thumbnail grid */}
              {mulkiyaImages.length > 0 && (
                <div className="w-full p-3">
                  <div className="grid grid-cols-3 gap-2">
                    {mulkiyaImages.map((img) => (
                      <div
                        key={img.id}
                        onClick={() => toggleImageSelection(img.id)}
                        className={`relative aspect-square rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                          img.selected
                            ? 'border-indigo-500 ring-2 ring-indigo-400'
                            : 'border-transparent opacity-50 hover:opacity-90'
                        }`}
                      >
                        <img src={img.dataUrl} alt="Mulkiya card" className="w-full h-full object-cover" />
                        <div className={`absolute top-1 left-1 w-5 h-5 rounded-full flex items-center justify-center ${
                          img.selected ? 'bg-indigo-600' : 'bg-slate-800/70'
                        }`}>
                          {img.selected && <FaCheckCircle className="text-white" size={12} />}
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); removeImage(img.id); }}
                          className="absolute top-1 right-1 bg-slate-900/70 hover:bg-red-600 text-white rounded-full p-0.5 transition-colors"
                        >
                          <FaTimes size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between mt-2 px-1">
                    <span className="text-[10px] text-slate-400">
                      {mulkiyaImages.filter((i) => i.selected).length} of {mulkiyaImages.length} selected
                    </span>
                  </div>
                </div>
              )}

              {/* Empty state */}
              {mulkiyaImages.length === 0 && (
                <div className="text-center p-6">
                  <div className="mx-auto w-10 h-10 rounded-full bg-slate-800 text-indigo-400 flex items-center justify-center mb-2">
                    <FaCamera size={18} />
                  </div>
                  <p className="text-xs font-medium text-slate-300">Upload Mulkiya Cards</p>
                  <p className="text-[10px] text-slate-500 mt-1">Take photos or upload Mulkiya card images to auto-fill the form</p>
                </div>
              )}

              {/* Scan Active Overlay */}
              {isScanning && (
                <div className="absolute inset-0 bg-slate-950/90 z-20 flex flex-col items-center justify-center p-4">
                  <FaSpinner className="animate-spin text-indigo-400 mb-2" size={18} />
                  <p className="text-[11px] font-medium text-slate-200 text-center font-mono">
                    Reading Mulkiya card...
                  </p>
                  <div className="absolute left-0 right-0 h-0.5 bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,1)] animate-pulse z-30" style={{ top: '50%' }}></div>
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isScanning}
                className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] px-2.5 py-1.5 rounded transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FaUpload size={10} /> Upload Photos
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf"
                multiple
                className="hidden"
                onChange={handleAddImages}
              />
              <button
                onClick={startCamera}
                disabled={isScanning}
                className="inline-flex items-center gap-1.5 bg-slate-700 hover:bg-slate-800 text-white text-[11px] px-2.5 py-1.5 rounded transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FaCamera size={10} /> Capture Photo
              </button>

              {mulkiyaImages.length > 0 && (
                <>
                  <button
                    onClick={handleScanSelected}
                    disabled={isScanning || !mulkiyaImages.some((i) => i.selected)}
                    className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] px-2.5 py-1.5 rounded transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FaMagic size={10} /> Scan Selected
                  </button>
                  <button
                    onClick={resetMulkiyaScan}
                    disabled={isScanning}
                    className="inline-flex items-center gap-1.5 bg-transparent border border-slate-300 text-slate-500 hover:text-red-600 hover:border-red-300 text-[11px] px-2.5 py-1.5 rounded transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FaTimes size={10} /> Clear All
                  </button>
                </>
              )}
            </div>

            {/* Error / warning message */}
            {scanError && (
              <div className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2.5">
                <FaExclamationTriangle className="text-amber-500 mt-0.5 shrink-0" size={13} />
                <p className="text-xs font-medium text-amber-800">{scanError}</p>
              </div>
            )}
          </div>
        </div>

        {/* Customer Pool Search & Final Intake Form */}
        <div className="space-y-6 mt-6">

          {/* Section A: Customer Pool & CRM Linking */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <FaUser className="text-indigo-600" />
              Customer Association Pool
            </h3>

            {/* Customer Search input with dynamic dropdown */}
            <div className="relative">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <FaSearch size={14} />
                  </span>
                  <input
                    type="text"
                    placeholder="Search existing customer by Name, Mobile or ID..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowCustDropdown(true);
                    }}
                    onFocus={() => setShowCustDropdown(true)}
                    className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        setShowCustDropdown(false);
                      }}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                    >
                      <FaTimes size={12} />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCustomer(null);
                    setFormData((prev) => ({
                      ...prev,
                      customerName: "",
                      mobile: "",
                      email: "",
                      customerType: "Regular",
                      customerId: "",
                    }));
                    setCustomerDataPrefilled(false);
                  }}
                  className="px-3 py-2 border border-slate-300 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-semibold flex items-center gap-1"
                >
                  New Profile
                </button>
              </div>

              {/* CRM Matching Dropdown list */}
              {showCustDropdown && searchQuery && (
                <div className="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg max-h-56 overflow-y-auto">
                  {filteredCustomers.length > 0 ? (
                    filteredCustomers.map((cust) => (
                      <div
                        key={cust.id}
                        onClick={() => handleSelectCustomer(cust)}
                        className="px-4 py-2.5 hover:bg-slate-50 cursor-pointer border-b border-slate-100 flex items-center justify-between text-left"
                      >
                        <div>
                          <div className="font-semibold text-xs text-slate-900">{cust.name}</div>
                          <div className="text-[10px] text-slate-500 flex items-center gap-2 mt-0.5">
                            <span>ID: {cust.id}</span>
                            <span>•</span>
                            <span>{cust.mobile}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span
                            className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${cust.type === "VIP"
                              ? "bg-amber-100 text-amber-800"
                              : cust.type === "Corporate"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-slate-100 text-slate-800"
                              }`}
                          >
                            {cust.type}
                          </span>
                          <div className="text-[9px] text-slate-400 mt-1">GP In History: {cust.historyCount}</div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-xs text-slate-400">
                      No customer match found. Click "New Profile" to register manually.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Selected Customer profile card */}
            {selectedCustomer ? (
              <div
                // onClick={() => {
                //   const match = selectedCustomer.lastVehicle?.match(/\(([^)]+)\)/);
                //   if (match) {
                //     setHistoryPlate(match[1]);
                //     setShowHistoryModal(true);
                //   }
                // }}
                className="flex items-center gap-3 p-3.5 bg-indigo-50/50 border border-indigo-100 rounded-xl cursor-pointer hover:bg-indigo-100/50 transition-colors"
              >
                <div className=" w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
                  {selectedCustomer.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-slate-900">{selectedCustomer.name}</span>
                    <span className="text-[9px] font-bold px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full">
                      Linked ({selectedCustomer.type})
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">Mobile: {selectedCustomer.mobile} | Email: {selectedCustomer.email}</p>
                </div>
                <button
                 onClick={(e) => {
                  const match = selectedCustomer.lastVehicle?.match(/\(([^)]+)\)/);
                  e.stopPropagation();
                  if (match) {
                    setHistoryPlate(match[1]);
                    setShowHistoryModal(true);
                  }
                }}
                  className="text-xs text-slate-400 hover:text-red-500 border bg-white font-semibold p-1"
                  title="View History"
                >
                  View History
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedCustomer(null);
                    setFormData((prev) => ({
                      ...prev,
                      customerName: "",
                      mobile: "",
                      email: "",
                      customerId: "",
                    }));
                    setCustomerDataPrefilled(false);
                  }}
                  className="text-xs text-slate-400 hover:text-red-500 border bg-white font-semibold p-1"
                  title="Unlink Customer"
                >
                  Clear
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 p-3 bg-amber-50/60 border border-amber-100 text-[11px] text-amber-800 rounded-xl font-medium">
                <FaHistory className="flex-shrink-0" />
                <span>No profile linked. Registering as a new walk-in customer. Details entered below will save as a new client profile.</span>
              </div>
            )}
          </div>
           {customerDataPrefilled && (
                <p className="text-[10px] text-emerald-600 font-medium mt-1 flex items-center gap-1">
                  <FaCheckCircle size={10} /> Customer data filled in enquiry form
                </p>
              )}

          <hr className="border-slate-100" />

          {/* Section B: Intake Fields Form (Interactive & Edit-friendly) */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <FaIdCard className="text-indigo-600" />
              Verified Vehicle & Customer Data
            </h3>

            {/* Core Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Customer Fields */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Customer Name *</label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  placeholder="e.g. John Doe"
                  className={`w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${fieldBg(formData.customerName)}`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Mobile Number *</label>
                <input
                  type="text"
                  required
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  placeholder="e.g. +971 50 123 4567"
                  className={`w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${fieldBg(formData.mobile)}`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. customer@gmail.com"
                  className={`w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${fieldBg(formData.email)}`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Customer Category</label>
                <select
                  value={formData.customerType}
                  onChange={(e) => setFormData({ ...formData, customerType: e.target.value })}
                  className={`w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${fieldBg(formData.customerType)}`}
                >
                  <option value="Regular">Regular Walk-In</option>
                  <option value="VIP">VIP Client</option>
                  <option value="Corporate">Corporate Fleet</option>
                </select>
              </div>

              {/* Vehicle Fields (Auto-filled by OCR) */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500 flex items-center justify-between">
                  <span>Plate Number *</span>
                  {formData.ocrConfidence && (
                    <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-1.5 rounded">
                      OCR confidence: {formData.ocrConfidence}
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  required
                  value={formData.plateNo}
                  onChange={(e) => setFormData({ ...formData, plateNo: e.target.value })}
                  placeholder="e.g. DXB-24567"
                  className={`w-full px-3 py-2 border rounded-lg text-xs font-mono font-bold uppercase transition-colors ${formData.plateNo ? "border-emerald-300 bg-emerald-50/20 focus:ring-emerald-500/20" : "border-slate-300 focus:ring-indigo-500/20"
                    }`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Plate Origin (Emirate/Region)</label>
                <select
                  value={formData.plateSource}
                  onChange={(e) => setFormData({ ...formData, plateSource: e.target.value })}
                  className={`w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${fieldBg(formData.plateSource)}`}
                >
                  <option value="Dubai">Dubai</option>
                  <option value="Abu Dhabi">Abu Dhabi</option>
                  <option value="Sharjah">Sharjah</option>
                  <option value="Ajman">Ajman</option>
                  <option value="Fujairah">Fujairah</option>
                  <option value="Ras Al Khaimah">Ras Al Khaimah</option>
                  <option value="Umm Al Quwain">Umm Al Quwain</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Vehicle Brand / Make</label>
                <input
                  type="text"
                  value={formData.vehicleMake}
                  onChange={(e) => setFormData({ ...formData, vehicleMake: e.target.value })}
                  placeholder="e.g. Toyota"
                  className={`w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${fieldBg(formData.vehicleMake)}`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Vehicle Model</label>
                <input
                  type="text"
                  value={formData.vehicleModel}
                  onChange={(e) => setFormData({ ...formData, vehicleModel: e.target.value })}
                  placeholder="e.g. Land Cruiser"
                  className={`w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${fieldBg(formData.vehicleModel)}`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Vehicle Year / Color</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={formData.vehicleYear}
                    onChange={(e) => setFormData({ ...formData, vehicleYear: e.target.value })}
                    placeholder="Year"
                    className={`w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${fieldBg(formData.vehicleYear)}`}
                  />
                  <input
                    type="text"
                    value={formData.vehicleColor}
                    onChange={(e) => setFormData({ ...formData, vehicleColor: e.target.value })}
                    placeholder="Color"
                    className={`w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${fieldBg(formData.vehicleColor)}`}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">No. of Cylinders</label>
                <input
                  type="number"
                  value={formData.numberOfCylinders}
                  onChange={(e) => setFormData({ ...formData, numberOfCylinders: e.target.value })}
                  placeholder="e.g. 6"
                  className={`w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${fieldBg(formData.numberOfCylinders)}`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Engine Capacity (cc)</label>
                <input
                  type="number"
                  value={formData.engineCapacity}
                  onChange={(e) => setFormData({ ...formData, engineCapacity: e.target.value })}
                  placeholder="e.g. 3500"
                  className={`w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${fieldBg(formData.engineCapacity)}`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500 flex items-center justify-between">
                  <span>Chassis / VIN Number</span>
                  {formData.chassisNo && (
                    <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-1.5 rounded">
                      Chassis OCR confidence: {formData.chassisConfidence}
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  maxLength={17}
                  value={formData.chassisNo}
                  onChange={(e) => setFormData({ ...formData, chassisNo: e.target.value.toUpperCase() })}
                  placeholder="17-character VIN number"
                  className={`w-full px-3 py-2 border rounded-lg text-xs font-mono tracking-wider transition-colors ${formData.chassisNo ? "border-emerald-300 bg-emerald-50/20 focus:ring-emerald-500/20" : "border-slate-300 focus:ring-indigo-500/20"
                    }`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                  <FaTachometerAlt className="text-slate-400" size={11} />
                  Odometer Reading (km)
                </label>
                <input
                  type="number"
                  value={formData.odometerReading}
                  onChange={(e) => setFormData({ ...formData, odometerReading: e.target.value })}
                  placeholder="e.g. 45000"
                  className={`w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${fieldBg(formData.odometerReading)}`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                  <FaGasPump className="text-slate-400" size={11} />
                  Fuel Level
                </label>

                <select
                  value={formData.fuelLevel}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      fuelLevel: Number(e.target.value),
                    })
                  }
                  className={`w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${fieldBg(formData.fuelLevel)}`}
                >
                  <option value="">Select fuel level</option>
                  <option value="0">Empty</option>
                  <option value="0.25">1/4</option>
                  <option value="0.5">1/2</option>
                  <option value="0.75">3/4</option>
                  <option value="1">Full</option>
                </select>
              </div>

            </div>

            <div className="mt-4">
              <label className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 mb-1">
                <FaStickyNote className="text-slate-400" size={11} />
                Additional Notes
              </label>
              <textarea
                value={formData.additionalInfo}
                onChange={(e) => setFormData({ ...formData, additionalInfo: e.target.value })}
                placeholder="Any additional information about the vehicle or customer..."
                rows={2}
                className={`w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none ${fieldBg(formData.additionalInfo)}`}
              />
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => {
                resetMulkiyaScan();
                setSelectedCustomer(null);
                setFormData({
                  customerName: "",
                  mobile: "",
                  email: "",
                  customerType: "Regular",
                  customerId: "",
                  plateNo: "",
                  plateSource: "Dubai",
                  vehicleMake: "",
                  vehicleModel: "",
                  vehicleYear: "",
                  vehicleColor: "",
                  chassisNo: "",
                  numberOfCylinders: "",
                  engineCapacity: "",
                  odometerReading: "",
                  fuelLevel: "",
                  additionalInfo: "",
                  ocrConfidence: "",
                  logoConfidence: "",
                  chassisConfidence: "",
                });
                 setCustomerDataPrefilled(false);
              }}
              className="px-4 py-2 text-xs font-semibold text-slate-500 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Reset All
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-md hover:shadow-indigo-500/20 transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? <FaSpinner className="animate-spin" size={12} /> : <FaCheckCircle size={12} />}
              {isSubmitting ? "Submitting..." : "Confirm & Save Enquiry"}
            </button>
          </div>

        </div>

      </div>

      {/* Camera Modal */}
      {showCamera && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-0">
          <div className="relative w-full max-w-lg mx-auto flex flex-col items-center justify-center h-full">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full max-h-[80vh] object-contain rounded-xl"
            />
            <div className="absolute bottom-8 left-0 right-0 flex items-center justify-center gap-6">
              <button
                onClick={captureSnapshot}
                disabled={isCapturing}
                className="w-16 h-16 rounded-full bg-white border-4 border-slate-300 hover:border-indigo-500 transition-colors flex items-center justify-center shadow-xl disabled:opacity-50"
              >
                <div className="w-12 h-12 rounded-full bg-white border-2 border-slate-400" />
              </button>
            </div>
            <button
              onClick={closeCamera}
              className="absolute top-6 right-6 bg-white/20 hover:bg-white/30 text-white rounded-full p-3 transition-colors"
            >
              <FaTimes size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Customer History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-6xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-slate-900">Customer History</h2>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <FaTimes />
              </button>
            </div>
            <div className="p-2">
              <InstantCustomerHistory initialPlate={historyPlate} />
            </div>
          </div>
        </div>
      )}

      {/* Snackbar Notifications */}
      <Snackbar
        open={openSuccess}
        autoHideDuration={4000}
        onClose={handleCloseSuccess}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert onClose={handleCloseSuccess} severity="success" variant="filled">
          {openSuccessMessage}
        </Alert>
      </Snackbar>
      <Snackbar
        open={openError}
        autoHideDuration={4000}
        onClose={handleCloseError}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert onClose={handleCloseError} severity="error" variant="filled">
          Something went wrong while submitting the enquiry.
        </Alert>
      </Snackbar>

    </div>
  );
}
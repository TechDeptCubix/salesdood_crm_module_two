import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import {
    Car,
    Phone,
    Plus,
    Trash2,
    Download,
    Upload,
    Save,
    FileText,
    Receipt,
    RotateCcw,
    ShieldCheck,
    ClipboardList,
    ClipboardCheck,
    CircleDollarSign,
    UserRound,
    Mail,
    Hash,
    Check,
} from "lucide-react";
import Modal from "../components/common/CommonModal";
import StockManagement from "../components/stock/StockManagement";
import APItemCheck from "./APItemChek";
import UnifiedQuotation from "../components/salesInvoice/UnifiedQuotation";

const PRIMARY = "#2563EB";

const inputClass = "placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-transparent border border-gray-200 text-gray-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10";
const tableInputClass = "w-full p-1 text-sm rounded text-gray-700 bg-transparent outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/10";
const tdInput = "w-full rounded  px-2 py-1 text-sm text-gray-700 outline-none transition-all ";

const APWIP = () => {
    const location = useLocation();
    const enquiryState = location.state || {};

    const [form, setForm] = useState({
        leadChannel: "Walk-in",
        vehicle: "",
        vin: "",
        patron: "",
        patronType: "",
        primaryTel: "",
        personAccName: "",
        organization: "",
        invoice: false,
        priority: "Low",
        enquiryNo: "1082",
        regNo: "14",
        tcp: "",
        user: "System Admin",
        branch: "TDB1",
        assignTo: "ADMIN",
        ...enquiryState.form,
    });

    const [requirements, setRequirements] = useState(enquiryState.requirements || []);
    const [partNumberModal, setPartNumberModal] = useState(null);
    const [itemCheckRow, setItemCheckRow] = useState(null);
    const [showQuoteModal, setShowQuoteModal] = useState(false);

    const [showVehicleModal, setShowVehicleModal] = useState(false);
    const [showNewFleetModal, setShowNewFleetModal] = useState(false);
    const [selectedVehicleId, setSelectedVehicleId] = useState(null);

    const [vehicles] = useState([
        { id: 1, year: "2018", make: "Toyota", model: "Camry", code: "ACV40", cyl: "4", eng: "2.5L", vin: "4T1BF1FK5JU123456", comments: "Fleet A" },
        { id: 2, year: "2020", make: "Honda", model: "Civic", code: "FC1", cyl: "4", eng: "1.5L", vin: "2HGFC2F59LH543210", comments: "Service due" },
        { id: 3, year: "2019", make: "Ford", model: "Ranger", code: "PX3", cyl: "6", eng: "3.2L", vin: "MNAUMFF50KW223344", comments: "Heavy duty" },
        { id: 4, year: "2021", make: "Nissan", model: "Navara", code: "D23", cyl: "4", eng: "2.3L", vin: "MNTDD231XNR778899", comments: "" },
        { id: 5, year: "2017", make: "Toyota", model: "Hilux", code: "GUN126", cyl: "4", eng: "2.4L", vin: "MR1FZ29D0H1990011", comments: "Fleet B" },
        { id: 6, year: "2022", make: "Mazda", model: "CX-5", code: "KF", cyl: "4", eng: "2.0L", vin: "JMZKF5W7A00112233", comments: "New arrival" },
        { id: 7, year: "2016", make: "Isuzu", model: "D-Max", cyl: "4", eng: "3.0L", code: "TF-C", vin: "PADLC18Y0G7554433", comments: "Commercial" },
        { id: 8, year: "2023", make: "Hyundai", model: "Tucson", code: "NX4", cyl: "4", eng: "2.0L", vin: "KM8J3CA40PU667788", comments: "" },
    ]);

    const tableHeaders = ["Image", "VIN", "Info", "Year", "Make", "Model", "Code", "Cyl", "Engine", "Comments"];

    const yearOptions = Array.from({ length: 30 }, (_, i) => String(new Date().getFullYear() - i));

    const makeOptions = ["Toyota", "Honda", "Ford", "Nissan", "Mazda", "Isuzu", "Hyundai", "Suzuki", "Mitsubishi", "Kia"];

    const modelOptions = {
        Toyota: ["Camry", "Hilux", "Corolla", "Land Cruiser", "Prado"],
        Honda: ["Civic", "Accord", "CR-V", "Fit"],
        Ford: ["Ranger", "Focus", "Everest", "Escape"],
        Nissan: ["Navara", "Sunny", "X-Trail", "Patrol"],
        Mazda: ["CX-5", "CX-3", "Mazda3", "BT-50"],
        Isuzu: ["D-Max", "MU-X", "Elf"],
        Hyundai: ["Tucson", "Elantra", "Santa Fe", "i10"],
        Suzuki: ["Swift", "Vitara", "Carry", "Ertiga"],
        Mitsubishi: ["Triton", "Pajero", "Outlander", "Lancer"],
        Kia: ["Sportage", "Rio", "Sorento", "Picanto"],
    };

    const cylinderOptions = ["3", "4", "5", "6", "8", "10", "12"];

    const partNameOptions = [
        "Brake Pad Set",
        "Brake Disc",
        "Brake Shoe",
        "Clutch Kit",
        "Clutch Plate",
        "Air Filter",
        "Oil Filter",
        "Fuel Filter",
        "Cabin Filter",
        "Spark Plug",
        "Timing Belt",
        "Radiator",
        "Water Pump",
        "Alternator",
        "Starter Motor",
        "Battery",
        "Headlight",
        "Tail Light",
        "Shock Absorber",
        "Coil Spring",
        "Control Arm",
        "Tie Rod End",
        "Wheel Bearing",
        "CV Joint",
        "Belt Tensioner",
        "Idler Pulley",
        "Injector",
        "Turbocharger",
        "AC Compressor",
        "Wiper Blade",
        "Mirror Assembly",
        "Door Hinge",
        "Exhaust Muffler",
        "Catalytic Converter",
        "Fuel Pump",
        "Sensor - Oxygen",
        "Sensor - ABS",
        "Sensor - Coolant",
        "Window Regulator",
        "Seat Belt",
    ];

    const fitmentOptions = [
        "Left Front",
        "Right Front",
        "Left Rear",
        "Right Rear",
        "Front Pair",
        "Rear Pair",
        "Front Axle",
        "Rear Axle",
        "Left Front Upper",
        "Left Front Lower",
        "Right Front Upper",
        "Right Front Lower",
        "Left Outer",
        "Left Inner",
        "Right Outer",
        "Right Inner",
        "Upper",
        "Lower",
        "Front",
        "Rear",
        "Left",
        "Right",
        "Center",
        "Outer",
        "Inner",
        "Driver Side",
        "Passenger Side",
        "All Four",
        "Cylinder 1-4",
        "Cylinder 5-8",
        "Other",
    ];

    const emptyFleetVehicle = () => ({
        id: Date.now() + Math.random(),
        image: null,
        vin: "",
        info: "",
        year: "",
        make: "",
        model: "",
        code: "",
        cylinder: "",
        engine: "",
        comments: "",
    });

    const [fleetVehicles, setFleetVehicles] = useState([
        emptyFleetVehicle(),
        emptyFleetVehicle(),
        emptyFleetVehicle(),
    ]);

    const handleAddFleet = () => {
        setFleetVehicles((prev) => [...prev, emptyFleetVehicle()]);
    };

    const handleRemoveFleet = () => {
        setFleetVehicles((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    };

    const handleVehicleChange = (id, field, value) => {
        setFleetVehicles((prev) =>
            prev.map((v) => (v.id === id ? { ...v, [field]: value } : v))
        );
    };

    const handleImageUpload = (id, file) => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => handleVehicleChange(id, "image", e.target.result);
        reader.readAsDataURL(file);
    };

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const addRequirement = () => {
        setRequirements((prev) => [
            ...prev,
            {
                id: Date.now(),
                serialNo: prev.length + 1,
                partName: "",
                fitment: "",
                partNumber: "",
                brand: "",
                unitPrice: "",
                availability: "",
                image: null,
                general: false,
                approved: false,
                premium: false,
                qty: 1,
            },
        ]);
    };

    const removeRequirement = () => {
        setRequirements((prev) => prev.slice(0, -1));
    };

    const updateRequirement = (id, field, value) => {
        setRequirements((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, [field]: value } : item
            )
        );
    };

    const handlePartNameChange = (id, partName) => {
        setRequirements((prev) => {
            const existing = prev.find(
                (item) => item.id !== id && item.partName === partName
            );
            const updates = { partName };
            if (existing) {
                updates.fitment = existing.fitment || "";
            }
            return prev.map((item) =>
                item.id === id ? { ...item, ...updates } : item
            );
        });
    };

    const handlePartNumberKeyDown = (e, id) => {
        if (e.key === "F2") {
            e.preventDefault();
            setPartNumberModal(id);
        }
    };

    const handleStockSelect = (product) => {
        if (!partNumberModal) return;
        updateRequirement(partNumberModal, "partNumber", product.Code || "");
        updateRequirement(partNumberModal, "brand", product.Brand || "");
        updateRequirement(partNumberModal, "unitPrice", product.Price ?? "");
        updateRequirement(partNumberModal, "availability", product.Stock ?? "");
        setPartNumberModal(null);
    };

    return (
        <div className="min-h-screen mb-12">
            {/* HEADER */}
            <div className="mx-auto max-w-[1640px] flex items-center justify-between mb-2 px-4 py-3">
                <div>
                    <h2 className="text-2xl font-semibold text-gray-800">{"Enquiry > WIP"}</h2>
                    <p className="text-sm text-gray-400">Vehicle service enquiry WIP</p>
                </div>
                <button
                    className="flex h-9 items-center gap-1.5 rounded px-3 text-sm font-medium text-white transition-all hover:shadow-md active:scale-[0.98]"
                    style={{ backgroundColor: PRIMARY }}
                >
                    <ClipboardList size={14} />
                    Enq/WIP List
                </button>
            </div>

            {/* MAIN CARD */}
            <div className="mx-auto max-w-[1640px] overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md">

                {/* CUSTOMER / VEHICLE FIELDS */}
                <div className="border-b border-gray-200 px-4 py-4">
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

                        {/* LEFT */}
                        <div className="space-y-3">
                            <div className="flex justify-between items-center gap-4"> 
                            <div className="w-[30%]">
                                <label className="block text-sm font-medium mb-1 flex items-center">
                                    <UserRound className="mr-2 text-gray-600" size={14} /> Lead Channel
                                </label>
                                <select
                                    value={form.leadChannel}
                                    onChange={(e) => handleChange("leadChannel", e.target.value)}
                                    className={inputClass}
                                >
                                    <option>Walk-in</option>
                                    <option>Phone</option>
                                    <option>Website</option>
                                    <option>Referral</option>
                                    <option>WhatsApp</option>
                                </select>
                            </div>

                            <div className="w-full">
                                <label className="block text-sm font-medium mb-1 flex items-center">
                                    <Car className="mr-2 text-gray-600" size={14} /> Vehicle
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        value={form.vehicle}
                                        onChange={(e) => handleChange("vehicle", e.target.value)}
                                        placeholder="Vehicle"
                                        className={inputClass}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowVehicleModal(true)}
                                        className="flex shrink-0 items-center gap-1.5 rounded border border-gray-200 bg-gray-100 px-3 text-sm font-medium text-gray-700 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 active:scale-[0.98]"
                                    >
                                        <Car size={14} />
                                        Select
                                    </button>
                                </div>
                            </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1 flex items-center">
                                    <Hash className="mr-2 text-gray-600" size={14} /> VIN
                                </label>
                                <input
                                    value={form.vin}
                                    onChange={(e) => handleChange("vin", e.target.value)}
                                    placeholder="VIN"
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* RIGHT */}
                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium mb-1 flex items-center">
                                    <UserRound className="mr-2 text-gray-600" size={14} /> Patron
                                </label>
                                <div className="flex gap-2">
                                    <select
                                        value={form.patron}
                                        onChange={(e) => handleChange("patron", e.target.value)}
                                        className={inputClass}
                                    >
                                        <option value="">Select Patron</option>
                                        <option>CAR FARE AUTO WORKSHOP</option>
                                        <option>Fleet</option>
                                        <option>Insurance</option>
                                    </select>
                                    <select
                                        value={form.patronType}
                                        onChange={(e) => handleChange("patronType", e.target.value)}
                                        className={`${inputClass} max-w-[160px]`}
                                    >
                                        <option value="">Patron Type</option>
                                        <option>Customer</option>
                                        <option>Fleet</option>
                                        <option>Insurance</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1 flex items-center">
                                    <Phone className="mr-2 text-gray-600" size={14} /> Primary Tel
                                </label>
                                <input
                                    value={form.primaryTel}
                                    onChange={(e) => handleChange("primaryTel", e.target.value)}
                                    placeholder="Primary telephone"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1 flex items-center">
                                    <UserRound className="mr-2 text-gray-600" size={14} /> Person/Acc Name
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        value={form.personAccName}
                                        onChange={(e) => handleChange("personAccName", e.target.value)}
                                        className={inputClass}
                                    />
                                    <span className="flex items-center px-2 text-xs font-semibold text-red-500">
                                        0
                                    </span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1 flex items-center">
                                    <Mail className="mr-2 text-gray-600" size={14} /> Organization
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        value={form.organization}
                                        onChange={(e) => handleChange("organization", e.target.value)}
                                        className={inputClass}
                                    />
                                    <label className="flex shrink-0 cursor-pointer items-center gap-1.5">
                                        <input
                                            type="checkbox"
                                            checked={form.invoice}
                                            onChange={(e) => handleChange("invoice", e.target.checked)}
                                            className="w-5 h-5 rounded-md border-gray-400 accent-blue-600"
                                        />
                                        <span className="text-xs font-medium text-gray-500 whitespace-nowrap">Invoice</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* REQUIREMENT HEADER */}
                <div className="border-b border-gray-200 px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Requirement</h3>

                        <div className="flex items-center gap-1.5">
                            <button
                                onClick={addRequirement}
                                className="flex h-8 items-center gap-1.5 rounded border border-gray-200 bg-gray-100 px-2.5 text-sm font-medium text-gray-700 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 active:scale-[0.98]"
                                title="Add"
                            >
                                <Plus size={14} />
                            </button>
                            <button
                                onClick={removeRequirement}
                                className="flex h-8 items-center gap-1.5 rounded border border-gray-200 bg-gray-100 px-2.5 text-sm font-medium text-gray-700 transition-all hover:border-red-300 hover:bg-red-50 hover:text-red-600 active:scale-[0.98]"
                                title="Remove"
                            >
                                <Trash2 size={14} />
                            </button>
                            <div className="h-4 w-px bg-gray-200" />
                            <button
                                className="flex h-8 items-center gap-1.5 rounded border border-gray-200 bg-gray-100 px-2.5 text-sm font-medium text-gray-700 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 active:scale-[0.98]"
                                title="Import"
                            >
                                <Download size={14} />
                            </button>
                            <button
                                className="flex h-8 items-center gap-1.5 rounded border border-gray-200 bg-gray-100 px-2.5 text-sm font-medium text-gray-700 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 active:scale-[0.98]"
                                title="Export"
                            >
                                <Upload size={14} />
                            </button>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-600">Priority</span>
                            <select
                                value={form.priority}
                                onChange={(e) => handleChange("priority", e.target.value)}
                                className="h-8 rounded border border-gray-200 bg-gray-100 px-2 text-sm text-gray-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                            >
                                <option>Low</option>
                                <option>Medium</option>
                                <option>High</option>
                                <option>Urgent</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* TABLE */}
                <div className="overflow-hidden">
                    <div className="overflow-auto max-h-[28vh]">
                        <table className="w-full min-w-[1500px] text-sm">
                            <thead className="sticky top-0 z-10 border-b border-gray-200 bg-gray-100">
                                <tr>
                                    <th className="w-10 border-r border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-600 last:border-r-0"></th>
                                    <th className="w-12 border-r border-gray-200 px-2 py-2 text-left text-sm font-medium text-gray-600 last:border-r-0">Sl</th>
                                    <th className="min-w-[190px] border-r border-gray-200 px-2 py-2 text-left text-sm font-medium text-gray-600 last:border-r-0">Part Name</th>
                                    <th className="min-w-[200px] border-r border-gray-200 px-2 py-2 text-left text-sm font-medium text-gray-600 last:border-r-0">Fitment / Detail</th>
                                    <th className="w-12 border-r border-gray-200 px-2 py-2 text-center text-sm font-medium text-gray-600 last:border-r-0">Img</th>
                                    <th className="w-12 border-r border-gray-200 px-2 py-2 text-center text-sm font-medium text-gray-600 last:border-r-0">Gen</th>
                                    <th className="w-12 border-r border-gray-200 px-2 py-2 text-center text-sm font-medium text-gray-600 last:border-r-0">Aft</th>
                                    <th className="w-12 border-r border-gray-200 px-2 py-2 text-center text-sm font-medium text-gray-600 last:border-r-0">Pre</th>
                                    <th className="w-20 border-r border-gray-200 px-2 py-2 text-right text-sm font-medium text-gray-600 last:border-r-0">Qty</th>
                                    <th className="min-w-[100px] border-r border-gray-200 px-2 py-2 text-right text-sm font-medium text-gray-600 last:border-r-0">Unit Price</th>
                                    <th className="min-w-[100px] border-r border-gray-200 px-2 py-2 text-right text-sm font-medium text-gray-600 last:border-r-0">Line Total</th>
                                    <th className="min-w-[90px] border-r border-gray-200 px-2 py-2 text-center text-sm font-medium text-gray-600 last:border-r-0">Availability</th>
                                    <th className="min-w-[150px] border-r border-gray-200 px-2 py-2 text-left text-sm font-medium text-gray-600 last:border-r-0">Part Number</th>
                                    <th className="min-w-[110px] border-r border-gray-200 px-2 py-2 text-left text-sm font-medium text-gray-600 last:border-r-0">Brand</th>
                                    <th className="w-24 px-2 py-2 text-center text-sm font-medium text-gray-600">Item Check</th>
                                </tr>
                            </thead>
                            <tbody>
                                {requirements.length === 0 ? (
                                    <tr>
                                        <td colSpan="15" className="h-40 text-center text-sm text-gray-400">
                                            No requirements added
                                        </td>
                                    </tr>
                                ) : (
                                    requirements.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="border-b border-gray-100 transition-colors last:border-0 hover:bg-blue-50/30"
                                        >
                                            <td className="border-r border-gray-200 px-3 py-2 last:border-r-0">
                                                <input type="checkbox" className="w-4 h-4 rounded accent-blue-600" />
                                            </td>
                                            <td className="border-r border-gray-200 px-2 py-2 text-gray-500 last:border-r-0">
                                                {item.serialNo}
                                            </td>
                                            <td className="border-r border-gray-200 px-2 py-2 last:border-r-0">
                                                <div className="flex items-center gap-1.5">
                                                    <select
                                                        value={item.partName}
                                                        onChange={(e) => handlePartNameChange(item.id, e.target.value)}
                                                        className={tableInputClass}
                                                    >
                                                        <option value="">Select part</option>
                                                        {partNameOptions.map((p) => (
                                                            <option key={p} value={p}>{p}</option>
                                                        ))}
                                                    </select>
                                                    {item.variantLabel && (
                                                        <span className="shrink-0 rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                                                            {item.variantLabel}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                           
                                            
                                            <td className="border-r border-gray-200 px-2 py-2 last:border-r-0">
                                                <select
                                                    value={item.fitment}
                                                    onChange={(e) => updateRequirement(item.id, "fitment", e.target.value)}
                                                    className={tableInputClass}
                                                >
                                                    <option value="">Select fitment</option>
                                                    {fitmentOptions.map((f) => (
                                                        <option key={f} value={f}>{f}</option>
                                                    ))}
                                                </select>
                                            </td>
                                            
                                            
                                            <td className="border-r border-gray-200 px-2 py-2 text-center last:border-r-0">
                                                <label className="mx-auto block cursor-pointer">
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                        onChange={(e) => updateRequirement(item.id, "image", e.target.files[0] ? URL.createObjectURL(e.target.files[0]) : null)}
                                                    />
                                                    {item.image ? (
                                                        <img
                                                            src={item.image}
                                                            alt="Part"
                                                            className="mx-auto h-8 w-8 rounded border border-gray-200 object-cover"
                                                        />
                                                    ) : (
                                                        <div className="mx-auto flex h-8 w-8 items-center justify-center rounded border border-dashed border-gray-300 bg-gray-100 transition-colors hover:border-blue-400 hover:bg-blue-50">
                                                            <Upload size={14} className="text-gray-400" />
                                                        </div>
                                                    )}
                                                </label>
                                            </td>
                                            {["general", "approved", "premium"].map((field) => (
                                                <td key={field} className="border-r border-gray-200 px-2 py-2 text-center last:border-r-0">
                                                    <input
                                                        type="checkbox"
                                                        checked={item[field]}
                                                        onChange={(e) => updateRequirement(item.id, field, e.target.checked)}
                                                        className="w-4 h-4 rounded accent-blue-600"
                                                    />
                                                </td>
                                            ))}
                                            <td className="border-r border-gray-200 px-2 py-2 last:border-r-0">
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={item.qty}
                                                    onChange={(e) => updateRequirement(item.id, "qty", e.target.value)}
                                                    className="w-full rounded border border-gray-200 bg-gray-100 px-2 py-1 text-right text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                                                />
                                            </td>
                                           <td className="border-r border-gray-200 px-2 py-2 last:border-r-0">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    value={item.unitPrice || ""}
                                                    onChange={(e) => updateRequirement(item.id, "unitPrice", e.target.value)}
                                                    placeholder="0.00"
                                                    className="w-full rounded border border-gray-200 bg-gray-100 px-2 py-1 text-right text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                                                />
                                            </td>
                                             <td className="border-r border-gray-200 px-2 py-2 text-right text-sm font-medium text-gray-700 last:border-r-0">
                                                {((Number(item.unitPrice) || 0) * (Number(item.qty) || 0)).toFixed(2)}
                                            </td>
                                            <td className="border-r border-gray-200 px-2 py-2 text-center last:border-r-0">
                                                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${Number(item.availability) > 0 ? "text-emerald-700" : "text-red-600"}`}>
                                                    {item.availability || 0}
                                                </span>
                                            </td>
                                             <td className="border-r border-gray-200 px-2 py-2 last:border-r-0">
                                                <input
                                                    type="text"
                                                    value={item.partNumber || ""}
                                                    onChange={(e) => updateRequirement(item.id, "partNumber", e.target.value)}
                                                    onKeyDown={(e) => handlePartNumberKeyDown(e, item.id)}
                                                    placeholder="Part No (F2)"
                                                    title="Press F2 to search stock"
                                                    className={tableInputClass}
                                                />
                                            </td>
                                            <td className="border-r border-gray-200 px-2 py-2 last:border-r-0">
                                                <input
                                                    type="text"
                                                    value={item.brand || ""}
                                                    onChange={(e) => updateRequirement(item.id, "brand", e.target.value)}
                                                    placeholder="Brand"
                                                    className={tableInputClass}
                                                />
                                            </td>
                                            <td className="px-2 py-2 text-center">
                                                <button
                                                    type="button"
                                                    onClick={() => setItemCheckRow(item)}
                                                    title="Item Check"
                                                    className="mx-auto flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-gray-600 transition-colors hover:bg-blue-50 hover:text-blue-600"
                                                >
                                                    <ClipboardCheck size={14} />
                                                    Item Check
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* ENQUIRY META + ACTIONS */}
                <div className="border-t border-gray-200 px-4 py-3">
                    {/* Metadata bar */}
                    <div className="mb-4 flex flex-wrap justify-between items-center gap-x-4 gap-y-1 rounded border border-gray-200 bg-gray-100 px-3 py-2">
                        <InfoItem label="WIP #" value={form.enquiryNo} />
                        <InfoItem label="Reg#" value={form.regNo} />
                        <InfoItem label="User" value={form.user} />
                        <InfoItem label="Branch" value={form.branch} />
                        <InfoItem label="Date" value="21/09/2026 04:32 PM" />
                        <InfoItem label="Assign To" value={form.assignTo} />
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-600">TCP:</span>
                            <select
                                value={form.tcp}
                                onChange={(e) => handleChange("tcp", e.target.value)}
                                className="w-32 px-2 py-1 text-sm rounded bg-white border border-gray-200 text-gray-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                            >
                                <option value="">Select</option>
                                <option>TCP 1</option>
                                <option>TCP 2</option>
                                <option>TCP 3</option>
                            </select>
                        </div>
                       
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-2 xl:flex-row xl:items-center xl:justify-between">
                        <div className="flex flex-wrap gap-2">
                            <FooterButton icon={<FileText size={12} />} text="Quotes" />
                            <FooterButton icon={<Receipt size={12} />} text="Invoices" />
                            <FooterButton icon={<RotateCcw size={12} />} text="Returns" />
                            <FooterButton icon={<ShieldCheck size={12} />} text="Warranty" />
                            <FooterButton icon={<ClipboardList size={12} />} text="Statement" />
                            <FooterButton icon={<CircleDollarSign size={12} />} text="Outstanding" />
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <ActionButton text="Stock Query" />
                            <ActionButton text="Quote" primary color="#0D9488" onClick={() => setShowQuoteModal(true)} />
                            
                            <ActionButton text="Save" primary icon={<Save size={13} />} />
                            <ActionButton text="Edit" primary />
                            <ActionButton
                                text="Clear"
                                onClick={() =>
                                    setForm({
                                        ...form,
                                        vehicle: "",
                                        vin: "",
                                        patron: "",
                                        patronType: "",
                                        primaryTel: "",
                                        personAccName: "",
                                        organization: "",
                                    })
                                }
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* IDENTIFY VEHICLE MODAL */}
            {showVehicleModal && (
                <div className="fixed inset-0  z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="px-4 flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
                            <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-800">
                                <Car size={18} className="text-blue-600" />
                                Identify Vehicle
                            </h3>
                            <button
                                type="button"
                                onClick={() => setShowVehicleModal(false)}
                                className="flex h-8 w-8 items-center justify-center rounded text-gray-500 transition-all hover:bg-gray-100 hover:text-gray-700"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto">
                            <table className="w-full min-w-[800px] text-sm border ">
                                <thead className="sticky top-0 z-10 border-b border-gray-200 bg-gray-100">
                                    <tr>
                                        <th className="border-r border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-600">Year</th>
                                        <th className="border-r border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-600">Make</th>
                                        <th className="border-r border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-600">Model</th>
                                        <th className="border-r border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-600">Code</th>
                                        <th className="border-r border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-600">Cyl</th>
                                        <th className="border-r border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-600">Eng</th>
                                        <th className="border-r border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-600">VIN</th>
                                        <th className="px-3 py-2 text-left text-sm font-medium text-gray-600">Comments</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {vehicles.map((v) => (
                                        <tr
                                            key={v.id}
                                            onClick={() => setSelectedVehicleId(v.id)}
                                            className={`cursor-pointer border-b border-gray-100 transition-colors last:border-0 hover:bg-blue-50/30 ${
                                                selectedVehicleId === v.id ? "bg-blue-50/60" : ""
                                            }`}
                                        >
                                            <td className="border-r border-gray-200 px-3 py-2 text-gray-700">{v.year}</td>
                                            <td className="border-r border-gray-200 px-3 py-2 text-gray-700">{v.make}</td>
                                            <td className="border-r border-gray-200 px-3 py-2 text-gray-700">{v.model}</td>
                                            <td className="border-r border-gray-200 px-3 py-2 text-gray-700">{v.code}</td>
                                            <td className="border-r border-gray-200 px-3 py-2 text-gray-700">{v.cyl}</td>
                                            <td className="border-r border-gray-200 px-3 py-2 text-gray-700">{v.eng}</td>
                                            <td className="border-r border-gray-200 px-3 py-2 font-mono text-xs text-gray-700">{v.vin}</td>
                                            <td className="px-3 py-2 text-gray-700">{v.comments}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
                            <span className="text-sm text-gray-500">
                                {selectedVehicleId !== null ? "1 vehicle selected" : "No vehicle selected"}
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowNewFleetModal(true)}
                                    className="flex h-9 items-center gap-1.5 rounded border border-gray-200 bg-gray-100 px-3 text-sm font-medium text-gray-700 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 active:scale-[0.98]"
                                >
                                    <Plus size={14} />
                                    New
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowVehicleModal(false)}
                                    className="h-9 rounded border border-gray-200 bg-gray-100 px-4 text-sm font-medium text-gray-700 transition-all hover:bg-gray-200 active:scale-[0.98]"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const selected = vehicles.find((v) => v.id === selectedVehicleId);
                                        if (selected) {
                                            handleChange("vehicle", `${selected.year} ${selected.make} ${selected.model}`);
                                            handleChange("vin", selected.vin);
                                        }
                                        setShowVehicleModal(false);
                                    }}
                                    className="h-9 rounded px-4 text-sm font-medium text-white transition-all hover:shadow-md active:scale-[0.98]"
                                    style={{ backgroundColor: PRIMARY }}
                                >
                                    Select
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* NEW FLEET MODAL */}
            {showNewFleetModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
                    <div className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-lg bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
                            <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-800">
                                <Plus size={18} className="text-blue-600" />
                                New Fleet
                            </h3>
                            <button
                                type="button"
                                onClick={() => setShowNewFleetModal(false)}
                                className="flex h-8 w-8 items-center justify-center rounded text-gray-500 transition-all hover:bg-gray-100 hover:text-gray-700"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="px-4 py-4">
                            <div className="mb-3 flex items-center gap-2">
                                <button
                                    onClick={handleAddFleet}
                                    className="flex h-9 items-center gap-1.5 rounded border border-gray-200 bg-gray-100 px-3 text-sm font-medium text-gray-700 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 active:scale-[0.98]"
                                >
                                    <Car size={14} />
                                    Add Fleet
                                </button>
                                <button
                                    onClick={handleRemoveFleet}
                                    className="flex h-9 items-center gap-1.5 rounded border border-gray-200 bg-gray-100 px-3 text-sm font-medium text-gray-700 transition-all hover:border-red-300 hover:bg-red-50 hover:text-red-600 active:scale-[0.98]"
                                >
                                    <Trash2 size={14} />
                                    Remove Fleet
                                </button>
                                <button
                                    className="flex h-9 items-center gap-1.5 rounded border border-gray-200 bg-gray-100 px-3 text-sm font-medium text-gray-700 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 active:scale-[0.98]"
                                >
                                    <Plus size={14} />
                                    New Make
                                </button>
                                <button
                                    className="flex h-9 items-center gap-1.5 rounded border border-gray-200 bg-gray-100 px-3 text-sm font-medium text-gray-700 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 active:scale-[0.98]"
                                >
                                    <Plus size={14} />
                                    New Model
                                </button>
                            </div>

                            <div className="overflow-hidden rounded border border-gray-200">
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[1100px] text-sm">
                                        <thead className="sticky top-0 z-10 border-b border-gray-200 bg-gray-100">
                                            <tr>
                                                {tableHeaders.map((h) => (
                                                    <th
                                                        key={h}
                                                        className="whitespace-nowrap border-r border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-600 last:border-r-0"
                                                    >
                                                        {h}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {fleetVehicles.map((v) => (
                                                <tr
                                                    key={v.id}
                                                    className="bg-transparent border-b border-gray-100 transition-colors last:border-0 hover:bg-blue-50/30"
                                                >
                                                    <td className="border-r border-gray-200 px-2 py-1 last:border-r-0">
                                                        <label className="block cursor-pointer">
                                                            <input
                                                                type="file"
                                                                accept="image/*"
                                                                className="hidden"
                                                                onChange={(e) => handleImageUpload(v.id, e.target.files[0])}
                                                            />
                                                            {v.image ? (
                                                                <img
                                                                    src={v.image}
                                                                    alt="Vehicle"
                                                                    className="h-10 w-10 rounded border border-gray-200 object-cover"
                                                                />
                                                            ) : (
                                                                <div className="h-10 w-10 rounded border border-dashed border-gray-300 bg-gray-100 flex items-center justify-center hover:border-blue-400 hover:bg-blue-50 transition-colors">
                                                                    <Car size={16} className="text-gray-400" />
                                                                </div>
                                                            )}
                                                        </label>
                                                    </td>

                                                    <td className="border-r border-gray-200 px-2 py-1 last:border-r-0">
                                                        <input type="text" value={v.vin} onChange={(e) => handleVehicleChange(v.id, "vin", e.target.value)} placeholder="VIN" className={tdInput} />
                                                    </td>

                                                    <td className="border-r border-gray-200 px-2 py-1 last:border-r-0">
                                                        <input type="text" value={v.info} onChange={(e) => handleVehicleChange(v.id, "info", e.target.value)} placeholder="Info" className={tdInput} />
                                                    </td>

                                                    <td className="border-r border-gray-200 px-2 py-1 last:border-r-0">
                                                        <select value={v.year} onChange={(e) => handleVehicleChange(v.id, "year", e.target.value)} className={tdInput}>
                                                            <option value="">Year</option>
                                                            {yearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
                                                        </select>
                                                    </td>
                                                    <td className="border-r border-gray-200 px-2 py-1 last:border-r-0">
                                                        <select
                                                            value={v.make}
                                                            onChange={(e) => { handleVehicleChange(v.id, "make", e.target.value); handleVehicleChange(v.id, "model", ""); }}
                                                            className={tdInput}
                                                        >
                                                            <option value="">Make</option>
                                                            {makeOptions.map((m) => <option key={m} value={m}>{m}</option>)}
                                                        </select>
                                                    </td>
                                                    <td className="border-r border-gray-200 px-2 py-1 last:border-r-0">
                                                        <select value={v.model} onChange={(e) => handleVehicleChange(v.id, "model", e.target.value)} className={tdInput} disabled={!v.make}>
                                                            <option value="">Model</option>
                                                            {(modelOptions[v.make] || []).map((m) => <option key={m} value={m}>{m}</option>)}
                                                        </select>
                                                    </td>
                                                    <td className="border-r border-gray-200 px-2 py-1 last:border-r-0">
                                                        <input type="text" value={v.code} onChange={(e) => handleVehicleChange(v.id, "code", e.target.value)} placeholder="Code" className={tdInput} />
                                                    </td>
                                                    <td className="border-r border-gray-200 px-2 py-1 last:border-r-0">
                                                        <select value={v.cylinder} onChange={(e) => handleVehicleChange(v.id, "cylinder", e.target.value)} className={tdInput}>
                                                            <option value="">Cyl</option>
                                                            {cylinderOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                                                        </select>
                                                    </td>
                                                    <td className="border-r border-gray-200 px-2 py-1 last:border-r-0">
                                                        <input type="text" value={v.engine} onChange={(e) => handleVehicleChange(v.id, "engine", e.target.value)} placeholder="Engine" className={tdInput} />
                                                    </td>
                                                    <td className="px-2 py-1">
                                                        <input type="text" value={v.comments} onChange={(e) => handleVehicleChange(v.id, "comments", e.target.value)} placeholder="Comments" className={tdInput} />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 border-t border-gray-200 px-4 py-3">
                            <button
                                type="button"
                                onClick={() => setShowNewFleetModal(false)}
                                className="h-9 rounded border border-gray-200 bg-gray-100 px-4 text-sm font-medium text-gray-700 transition-all hover:bg-gray-200 active:scale-[0.98]"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowNewFleetModal(false)}
                                className="h-9 rounded px-4 text-sm font-medium text-white transition-all hover:shadow-md active:scale-[0.98]"
                                style={{ backgroundColor: PRIMARY }}
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* PART NUMBER STOCK LOOKUP */}
            <Modal
                isOpen={partNumberModal !== null}
                onClose={() => setPartNumberModal(null)}
                title="Stock Management - Select a part"
                // size="xxxl"
                size="xl"
            >
                <div className="w-[1200px] max-w-[calc(92vw-2rem)]">
                    <StockManagement onProductSelect={handleStockSelect} />
                </div>
            </Modal>

            {/* ITEM CHECK */}
            <Modal
                isOpen={itemCheckRow !== null}
                onClose={() => setItemCheckRow(null)}
                title="Item Check"
                size="xl"
            >
                {itemCheckRow && (
                    <APItemCheck
                        embed
                        prefill={{ partNumber: itemCheckRow.partNumber || "" }}
                        onClose={() => setItemCheckRow(null)}
                        onCreate={(payload) => console.log("Item Check Payload:", payload)}
                    />
                )}
            </Modal>

            {/* QUOTE */}
            <Modal
                isOpen={showQuoteModal}
                onClose={() => setShowQuoteModal(false)}
                // title="Quotation"
                size="xxl"
            >
                <UnifiedQuotation />
            </Modal>
        </div>
    );
};

/* =========================================================
   SHARED COMPONENTS
========================================================= */

const InfoItem = ({ label, value }) => (
    <span className="text-sm text-gray-500">
        <span className="font-medium text-gray-600">{label}:</span>{" "}
        <span className="text-gray-700">{value}</span>
    </span>
);

const FooterButton = ({ icon, text }) => (
    <button className="flex h-9 items-center gap-1.5 rounded border border-gray-200 bg-gray-100 px-3 text-sm font-medium text-gray-700 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 active:scale-[0.98]">
        {icon}
        {text}
    </button>
);


const ActionButton = ({ text, primary, onClick, color }) => {
    const bg = color || PRIMARY;
    return (
        <button
            onClick={onClick}
            className={`h-9 rounded px-3 text-sm font-medium transition-all active:scale-[0.98] ${primary
                ? "text-white hover:shadow-md"
                : "border border-gray-200 bg-gray-100 text-gray-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                }`}
            style={primary ? { backgroundColor: bg } : undefined}
        >
            {text}
        </button>
    );
};

export default APWIP;

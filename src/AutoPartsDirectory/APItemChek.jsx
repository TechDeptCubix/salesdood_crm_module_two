import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import {
    X,
    Plus,
    Image,
    Settings,
    FileText,
    ShieldCheck,
    Hash,
    Check,
    ClipboardList,
} from "lucide-react";
import Modal from "../components/common/CommonModal";
import ItemCreationAutoParts from "../components/ItemCreationDirectory/ItemCreationAutoParts";

const PRIMARY = "#2563EB";

const inputClass = "placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10";

const APItemCheck = ({ onClose, onCreate, embed = false, prefill = {} }) => {
    const location = useLocation();
    const prefilledPartNo = prefill?.partNumber || location?.state?.partNumber || "";

    const [activeTab, setActiveTab] = useState("Part Images");
    const [showCreation, setShowCreation] = useState(false);

    const [formData, setFormData] = useState({
        partNo: prefilledPartNo,
        brand: "XX",
        genuinePart: prefilledPartNo,
        partName: "bosch battery 70 ah din ty...",
        vehicleFamily: "",
        appYearFrom: "",
        appYearTo: "",
        partGroup: "",
        eanUpc: "",
        hsCode: "",
        description: "",
    });

    const [fitment, setFitment] = useState({
        Left: false,
        Upper: false,
        Front: false,
        Inner: false,
        Center: false,
        Outer: false,
        Rear: false,
        Lower: false,
        Right: false,
        Other: false,
    });

    const [dimensions, setDimensions] = useState({
        length: "",
        width: "",
        height: "",
        weight: "",
    });

    const [applications, setApplications] = useState([
        {
            sy: "",
            ey: "",
            make: "",
            model: "",
            code: "",
            cyl: "",
            eng: "",
            comments: "",
        },
    ]);

    const [genuineEquivalents, setGenuineEquivalents] = useState([
        {
            brand: "GEN",
            partNumber: "000884844",
            qty: "",
        },
    ]);

    const [alternateBrands, setAlternateBrands] = useState([
        {
            brand: "",
            partNo: "",
        },
    ]);

    const handleChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleFitmentChange = (key) => {
        setFitment((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const handleDimensionChange = (field, value) => {
        setDimensions((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleCreate = () => {
        const payload = {
            ...formData,
            fitment,
            dimensions,
            applications,
            genuineEquivalents,
            alternateBrands,
        };

        console.log("Item Check Payload:", payload);

        if (onCreate) {
            onCreate(payload);
        }

        setShowCreation(payload);
    };

    const tabs = [
        {
            label: "Part Images",
            icon: Image,
        },
        {
            label: "Tech Images",
            icon: Image,
        },
        {
            label: "Tech Specifications",
            icon: Settings,
        },
    ];

    return (
        <>
            <div className={embed ? "w-full" : "fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"}>
                <div className="w-full max-w-[1200px] overflow-hidden  border border-gray-200 bg-white shadow-md">

                    {/* Header */}
                    {!embed && (
                        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
                            <div className="flex items-center gap-2">
                                <div className="h-6 w-1 rounded-full" style={{ backgroundColor: PRIMARY }} />
                                <h2 className="text-lg font-semibold text-gray-800">
                                    Item Check
                                </h2>
                                <span className="hidden text-sm text-gray-400 sm:block">
                                    Part item details & check
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex h-8 w-8 items-center justify-center rounded text-gray-500 transition-all hover:bg-gray-100 hover:text-gray-700"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    )}

                    {/* Content */}
                    <div className={embed ? "p-4" : "max-h-[calc(100vh-140px)] overflow-y-auto p-4"}>

                    {/* Part # + Actions */}
                    <div className="mb-5 flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
                        <div className="w-full sm:max-w-xs">
                            <label className="mb-1 flex items-center text-sm font-medium text-gray-600">
                                <Hash className="mr-2 text-gray-600" size={14} /> Part #
                            </label>
                            <input
                                value={formData.partNo}
                                onChange={(e) => handleChange("partNo", e.target.value)}
                                className={inputClass}
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleCreate}
                                className="flex h-9 items-center gap-1.5 rounded px-4 text-sm font-medium text-white transition-all hover:shadow-md active:scale-[0.98]"
                                style={{ backgroundColor: PRIMARY }}
                            >
                                <Plus size={14} />
                                Create
                            </button>
                            
                        </div>
                    </div>

                    {/* Top form grid */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <FormField label="Brand" icon={<ShieldCheck size={14} />}>
                            <select
                                value={formData.brand}
                                onChange={(e) => handleChange("brand", e.target.value)}
                                className={inputClass}
                            >
                                <option>XX</option>
                                <option>Bosch</option>
                                <option>AC Delco</option>
                                <option>Varta</option>
                            </select>
                        </FormField>

                        <FormField label="Genuine Part" icon={<Check size={14} />}>
                            <input
                                value={formData.genuinePart}
                                onChange={(e) => handleChange("genuinePart", e.target.value)}
                                className={inputClass}
                            />
                        </FormField>

                        <FormField label="EAN / UPC">
                            <input
                                value={formData.eanUpc}
                                onChange={(e) => handleChange("eanUpc", e.target.value)}
                                placeholder="EAN / UPC"
                                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-400 italic outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                            />
                        </FormField>

                        <FormField label="Part Name" icon={<ClipboardList size={14} />}>
                            <input
                                value={formData.partName}
                                onChange={(e) => handleChange("partName", e.target.value)}
                                className={inputClass}
                            />
                        </FormField>

                        <FormField label="Vehicle Family">
                            <select
                                value={formData.vehicleFamily}
                                onChange={(e) => handleChange("vehicleFamily", e.target.value)}
                                className={inputClass}
                            >
                                <option value=""> </option>
                                <option>Toyota</option>
                                <option>BMW</option>
                                <option>Mercedes</option>
                                <option>Nissan</option>
                            </select>
                        </FormField>

                        <FormField label="HS Code">
                            <input
                                value={formData.hsCode}
                                onChange={(e) => handleChange("hsCode", e.target.value)}
                                placeholder="HS Code (Auto Fill)"
                                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-400 italic outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                            />
                        </FormField>

                        <FormField label="App. Years">
                            <div className="flex items-center gap-2">
                                <input
                                    value={formData.appYearFrom}
                                    onChange={(e) => handleChange("appYearFrom", e.target.value)}
                                    className={inputClass}
                                />
                                <span className="text-xs text-gray-500">to</span>
                                <input
                                    value={formData.appYearTo}
                                    onChange={(e) => handleChange("appYearTo", e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                        </FormField>

                        <FormField label="Part Group">
                            <input
                                value={formData.partGroup}
                                onChange={(e) => handleChange("partGroup", e.target.value)}
                                className={inputClass}
                            />
                        </FormField>

                        <FormField label="Description">
                            <input
                                value={formData.description}
                                onChange={(e) => handleChange("description", e.target.value)}
                                placeholder="Enter Description"
                                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-400 italic outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                            />
                        </FormField>
                    </div>

                    {/* Middle section */}
                    <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">

                        {/* Fitment */}
                        <div className="lg:col-span-4">
                            <SectionTitle title="Fitment" />
                            <div className="grid grid-cols-3 gap-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
                                {Object.keys(fitment).map((item) => (
                                    <label
                                        key={item}
                                        className="flex cursor-pointer items-center gap-1.5 text-xs text-gray-600"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={fitment[item]}
                                            onChange={() => handleFitmentChange(item)}
                                            className="h-4 w-4 rounded border-gray-300 accent-blue-600"
                                        />
                                        {item}
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Pack Dimensions */}
                        <div className="lg:col-span-3">
                            <SectionTitle title="Pack Dimensions" />
                            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                                <div className="grid grid-cols-3 gap-2">
                                    {["length", "width", "height"].map((field, index) => (
                                        <div key={field}>
                                            <input
                                                value={dimensions[field]}
                                                onChange={(e) => handleDimensionChange(field, e.target.value)}
                                                className={inputClass}
                                                placeholder={["L", "W", "H"][index]}
                                            />
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-1 text-center text-xs text-gray-500">cm</div>
                                <div className="mt-2 flex items-center gap-2">
                                    <input
                                        value={dimensions.weight}
                                        onChange={(e) => handleDimensionChange("weight", e.target.value)}
                                        className={inputClass}
                                        placeholder="Weight"
                                    />
                                    <span className="text-xs text-gray-500">Kg</span>
                                </div>
                            </div>
                        </div>

                        {/* Right side tabs */}
                        <div className="lg:col-span-5">
                            <SectionTitle title="Media & Specs" />
                            <div className="flex border-b border-gray-200">
                                {tabs.map((tab) => {
                                    const Icon = tab.icon;
                                    const active = activeTab === tab.label;
                                    return (
                                        <button
                                            key={tab.label}
                                            type="button"
                                            onClick={() => setActiveTab(tab.label)}
                                            className={`relative flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-all ${active
                                                    ? "text-blue-600"
                                                    : "text-gray-500 hover:text-gray-700"
                                                }`}
                                        >
                                            <Icon size={14} />
                                            {tab.label}
                                            {active && (
                                                <span
                                                    className="absolute bottom-0 left-3 right-3 h-[2px] rounded-t-full"
                                                    style={{ backgroundColor: PRIMARY }}
                                                />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex h-[110px] items-center justify-center rounded-b-lg border border-gray-200 border-t-0 bg-gray-50 p-4">
                                {activeTab === "Part Images" && (
                                    <div className="flex items-center text-sm text-gray-400">
                                        <Image size={18} className="mr-2" />
                                        No part images
                                    </div>
                                )}
                                {activeTab === "Tech Images" && (
                                    <div className="flex items-center text-sm text-gray-400">
                                        <Image size={18} className="mr-2" />
                                        No technical images
                                    </div>
                                )}
                                {activeTab === "Tech Specifications" && (
                                    <div className="flex items-center text-sm text-gray-400">
                                        <Settings size={18} className="mr-2" />
                                        No specifications
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                     {/* Supersession Tree */}
                    <div className="mt-6">
                        <SectionTitle title="Supersession Tree" />
                        <div className="flex h-20 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-400">
                            <FileText size={15} className="mr-2" />
                            No supersession records
                        </div>
                    </div>

                    {/* Lower tables */}
                    <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">

                        {/* Application */}
                        <div className="lg:col-span-5">
                            <SectionTitle title="Application" />
                            <DataTable
                                headers={["SY", "EY", "Make", "Model", "Code", "Cyl", "Eng", "Comments"]}
                                rows={applications}
                                emptyMessage="No application data"
                            />
                        </div>

                        {/* Genuine Equivalents */}
                        <div className="lg:col-span-3">
                            <SectionTitle title="Genuine Equivalents" />
                            <DataTable
                                headers={["OEM Brand", "Part Number", "Qty"]}
                                rows={genuineEquivalents}
                                emptyMessage="No equivalents"
                            />
                        </div>

                        {/* Alternate Brands */}
                        <div className="lg:col-span-4">
                            <SectionTitle title="Alternate Brands" />
                            <DataTable
                                headers={["Brand", "Part_No"]}
                                rows={alternateBrands}
                                emptyMessage="No alternate brands"
                            />
                        </div>
                    </div>

                   
                </div>
                </div>
            </div>

            {showCreation !== false && (
                <Modal
                    isOpen
                    onClose={() => setShowCreation(false)}
                    title="Item Creation Dashboard"
                    size="xxxl"
                    zIndex={embed ? 40 : 50}
                >
                    <ItemCreationAutoParts hideTitle />
                </Modal>
                //  <Modal
                //     isOpen
                //     onClose={() => setShowCreation(false)}
                //     title="Item Creation"
                //     size="xxl"
                //     zIndex={embed ? 40 : 50}
                // >
                //     <APItemCreation
                //         prefill={showCreation}
                //         onClose={() => setShowCreation(false)}
                //         onSave={() => setShowCreation(false)}
                //     />
                // </Modal>
            )}
        </>
    );
};

/* ---------------------------------------
   Form Field
--------------------------------------- */

const FormField = ({ label, icon, children }) => {
    return (
        <div>
            <label className="mb-1 flex items-center text-sm font-medium text-gray-600">
                {icon && <span className="mr-2 text-gray-600">{icon}</span>}
                {label}
            </label>
            <div>{children}</div>
        </div>
    );
};

/* ---------------------------------------
   Section Title
--------------------------------------- */

const SectionTitle = ({ title }) => {
    return (
        <div className="mb-2 flex items-center gap-2">
            <span className="text-sm font-semibold uppercase tracking-wider text-gray-500">
                {title}
            </span>
            <div className="h-px flex-1 bg-gray-200" />
        </div>
    );
};

/* ---------------------------------------
   Data Table
--------------------------------------- */

const DataTable = ({ headers, rows, emptyMessage }) => {
    return (
        <div className="overflow-hidden rounded-lg border border-gray-200">
            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr className="bg-gray-100">
                            {headers.map((header) => (
                                <th
                                    key={header}
                                    className="whitespace-nowrap border-r border-b border-gray-200 px-3 py-2 text-left font-medium text-gray-600 last:border-r-0"
                                >
                                    {header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.length === 0 && (
                            <tr>
                                <td colSpan={headers.length} className="h-12 text-center text-sm text-gray-400">
                                    {emptyMessage}
                                </td>
                            </tr>
                        )}
                        {rows.map((row, rowIndex) => (
                            <tr
                                key={rowIndex}
                                className="border-b border-gray-100 transition-colors hover:bg-blue-50/30"
                            >
                                {headers.map((header, cellIndex) => {
                                    const key = Object.keys(row)[cellIndex];
                                    return (
                                        <td
                                            key={`${rowIndex}-${cellIndex}`}
                                            className="border-r border-gray-200 px-3 py-2 text-gray-600 last:border-r-0"
                                        >
                                            {row[key] || ""}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                        {rows.length > 0 && (
                            <tr>
                                {headers.map((header) => (
                                    <td key={header} className="h-7 border-r border-gray-200 last:border-r-0" />
                                ))}
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default APItemCheck;
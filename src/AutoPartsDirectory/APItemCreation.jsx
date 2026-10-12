import React, { useState } from "react";
import {
    Plus,
    Save,
    RotateCcw,
    Image as ImageIcon,
    Search,
    ShieldCheck,
    Hash,
    FileText,
    ClipboardList,
    Settings,
    Check,
} from "lucide-react";

const PRIMARY = "#2563EB";

const inputClass = "placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10";

const APItemCreation = ({ onClose, onSave, prefill = {} }) => {
    const pf = prefill?.formData || {};
    const pd = prefill?.dimensions || {};

    const [formData, setFormData] = useState({
        brand: pf.brand || "",
        brandPart: "",
        genuinePart: pf.genuinePart || "0 092 S30 150T2",
        itemName: pf.partName || "",
        description: pf.description || "",
        origin: "",
        itemCategory: "",
        brandClass: "",
        eanUpc: pf.eanUpc || "",
        partGroup: pf.partGroup || "",
        vehicleFamily: pf.vehicleFamily || "",
        hsCode: pf.hsCode || "",
        appYearFrom: pf.appYearFrom || "",
        appYearTo: pf.appYearTo || "",
        length: pd.length || "",
        width: pd.width || "",
        height: pd.height || "",
        weight: pd.weight || "",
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
        ...(prefill?.fitment || {}),
    });

    const [activeTab, setActiveTab] = useState("Part Images");

    const [applications, setApplications] = useState(prefill?.applications || []);

    const [genuineEquivalents, setGenuineEquivalents] = useState(prefill?.genuineEquivalents || []);

    const [alternateBrands, setAlternateBrands] = useState(prefill?.alternateBrands || []);

    const [creator] = useState("Creator -");

    const [createdAt] = useState(new Date().toLocaleString());

    const [updatedAt] = useState(new Date().toLocaleString());

    const handleChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleFitment = (field) => {
        setFitment((prev) => ({
            ...prev,
            [field]: !prev[field],
        }));
    };

    const handleFetchData = () => {
        console.log("Fetch Data");
    };

    const handleAddNew = () => {
        setFormData({
            brand: "",
            brandPart: "",
            genuinePart: "",
            itemName: "",
            description: "",
            origin: "",
            itemCategory: "",
            brandClass: "",
            eanUpc: "",
            partGroup: "",
            vehicleFamily: "",
            hsCode: "",
            appYearFrom: "",
            appYearTo: "",
            length: "",
            width: "",
            height: "",
            weight: "",
        });

        setFitment({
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

        setApplications([]);
        setGenuineEquivalents([]);
        setAlternateBrands([]);
    };

    const handleSave = () => {
        const payload = {
            ...formData,
            fitment,
            applications,
            genuineEquivalents,
            alternateBrands,
            createdAt,
            updatedAt,
        };

        console.log("Item Creation Payload:", payload);

        if (onSave) {
            onSave(payload);
        }
    };

    const handleClearAndExit = () => {
        handleAddNew();
        if (onClose) {
            onClose();
        }
    };

    const tabs = [
        { label: "Part Images", icon: ImageIcon },
        { label: "Tech Images", icon: ImageIcon },
        { label: "Tech Specifications", icon: Settings },
    ];

    return (
        <div className="w-full p-6">

            {/* Top form grid */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                <FormField label="Brand" icon={<ShieldCheck size={14} />}>
                    <select
                        value={formData.brand}
                        onChange={(e) => handleChange("brand", e.target.value)}
                        className={inputClass}
                    >
                        <option value=""> </option>
                        <option>Bosch</option>
                        <option>AC Delco</option>
                        <option>Varta</option>
                        <option>Exide</option>
                        <option>XX</option>
                    </select>
                </FormField>

                <FormField label="Part Name" icon={<ClipboardList size={14} />}>
                    <select
                        value={formData.itemName}
                        onChange={(e) => handleChange("itemName", e.target.value)}
                        className={inputClass}
                    >
                        <option value=""> </option>
                        <option>Battery</option>
                        <option>Brake Pad</option>
                        <option>Oil Filter</option>
                        <option>Air Filter</option>
                        <option>Spark Plug</option>
                    </select>
                </FormField>

                <FormField label="Genuine Part" icon={<Check size={14} />}>
                    <input
                        value={formData.genuinePart}
                        onChange={(e) => handleChange("genuinePart", e.target.value)}
                        className={inputClass}
                    />
                </FormField>

                <FormField label="Brand Part">
                    <input
                        value={formData.brandPart}
                        onChange={(e) => handleChange("brandPart", e.target.value)}
                        className={inputClass}
                    />
                </FormField>

                <FormField label="EAN / UPC" icon={<Hash size={14} />}>
                    <input
                        value={formData.eanUpc}
                        onChange={(e) => handleChange("eanUpc", e.target.value)}
                        placeholder="EAN / UPC"
                        className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-400 italic outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                    />
                </FormField>

                <FormField label="HS Code">
                    <input
                        value={formData.hsCode}
                        onChange={(e) => handleChange("hsCode", e.target.value)}
                        placeholder="HS Code (Auto Fill)"
                        className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-400 italic outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                    />
                </FormField>

                <FormField label="Origin">
                    <input
                        value={formData.origin}
                        onChange={(e) => handleChange("origin", e.target.value)}
                        className={inputClass}
                    />
                </FormField>

                <FormField label="Item Category">
                    <select
                        value={formData.itemCategory}
                        onChange={(e) => handleChange("itemCategory", e.target.value)}
                        className={inputClass}
                    >
                        <option value=""> </option>
                        <option>Spare Parts</option>
                        <option>Consumables</option>
                        <option>Accessories</option>
                        <option>Tyres</option>
                        <option>Battery</option>
                    </select>
                </FormField>

                <FormField label="Part Group">
                    <select
                        value={formData.partGroup}
                        onChange={(e) => handleChange("partGroup", e.target.value)}
                        className={inputClass}
                    >
                        <option value=""> </option>
                        <option>Engine</option>
                        <option>Electrical</option>
                        <option>Body</option>
                        <option>Suspension</option>
                        <option>Brakes</option>
                    </select>
                </FormField>

                <FormField label="Vehicle Family">
                    <select
                        value={formData.vehicleFamily}
                        onChange={(e) => handleChange("vehicleFamily", e.target.value)}
                        className={inputClass}
                    >
                        <option value=""> </option>
                        <option>Toyota</option>
                        <option>Nissan</option>
                        <option>BMW</option>
                        <option>Mercedes</option>
                        <option>Honda</option>
                    </select>
                </FormField>

                <FormField label="Brand Class">
                    <select
                        value={formData.brandClass}
                        onChange={(e) => handleChange("brandClass", e.target.value)}
                        className={inputClass}
                    >
                        <option value=""> </option>
                        <option>Genuine</option>
                        <option>OEM</option>
                        <option>Aftermarket</option>
                    </select>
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

                <div className="lg:col-span-3">
                    <FormField label="Description">
                        <input
                            value={formData.description}
                            onChange={(e) => handleChange("description", e.target.value)}
                            placeholder="Enter Description"
                            className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-400 italic outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                        />
                    </FormField>
                </div>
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
                                    onChange={() => handleFitment(item)}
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
                                        value={formData[field]}
                                        onChange={(e) => handleChange(field, e.target.value)}
                                        className={inputClass}
                                        placeholder={["L", "W", "H"][index]}
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="mt-1 text-center text-xs text-gray-500">cm</div>
                        <div className="mt-2 flex items-center gap-2">
                            <input
                                value={formData.weight}
                                onChange={(e) => handleChange("weight", e.target.value)}
                                className={inputClass}
                                placeholder="Weight"
                            />
                            <span className="text-xs text-gray-500">Kg</span>
                        </div>
                    </div>
                </div>

                {/* Media & Specs */}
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
                                <ImageIcon size={18} className="mr-2" />
                                No part images
                            </div>
                        )}
                        {activeTab === "Tech Images" && (
                            <div className="flex items-center text-sm text-gray-400">
                                <ImageIcon size={18} className="mr-2" />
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

            {/* Footer */}
            <div className="mt-6 border-t border-gray-200 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
                        <span>
                            <strong className="font-medium text-gray-600">Creator:</strong> {creator}
                        </span>
                        <span className="text-gray-300">|</span>
                        <span>Created On</span>
                        <span className="rounded border border-gray-200 bg-gray-100 px-2 py-0.5 text-xs">
                            {createdAt}
                        </span>
                        <span>Updated</span>
                        <span className="rounded border border-gray-200 bg-gray-100 px-2 py-0.5 text-xs">
                            {updatedAt}
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <FooterButton onClick={handleFetchData} icon={<Search size={14} />}>
                            Fetch Data
                        </FooterButton>
                        <FooterButton onClick={handleAddNew} icon={<Plus size={14} />}>
                            Add New
                        </FooterButton>
                        <FooterButton icon={<ImageIcon size={14} />}>
                            Add Image
                        </FooterButton>
                        <FooterButton onClick={handleClearAndExit} icon={<RotateCcw size={14} />}>
                            Clear & Exit
                        </FooterButton>
                        <FooterButton onClick={handleSave} icon={<Save size={14} />} primary>
                            Save & Exit
                        </FooterButton>
                    </div>
                </div>
            </div>
        </div>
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

/* ---------------------------------------
   Footer Button
--------------------------------------- */

const FooterButton = ({ children, onClick, icon, primary = false }) => (
    <button
        type="button"
        onClick={onClick}
        className={`flex h-9 items-center gap-1.5 rounded px-3 text-sm font-medium transition-all active:scale-[0.98] ${
            primary
                ? "text-white hover:shadow-md"
                : "border border-gray-200 bg-gray-100 text-gray-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
        }`}
        style={primary ? { backgroundColor: PRIMARY } : undefined}
    >
        {icon}
        {children}
    </button>
);

export default APItemCreation;
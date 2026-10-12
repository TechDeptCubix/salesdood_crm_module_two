import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import {
    UserRound,
    Mail,
    MapPin,
    Hash,
    Phone,
    Car,
    ClipboardList,
    Trash2,
    Plus,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { ActionButton } from "./ContactView";

const PRIMARY = "#2563EB";

const inputClass = "placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10";

/* =========================================================
   DETAILS TAB (empty — registration)
========================================================= */

const RegistrationDetailsTab = ({ form, handleChange }) => {
    const titles = ["Mr", "Ms", "Engr", "Prof", "Capt"];

    return (


        <div className="bg-red-200">

            <div className="grid grid-cols-2 gap-6 bg-white">
                {/* LEFT SIDE */}
                <div>

                    {/* PRIMARY TEL */}
                    <div className="mb-3">
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <Phone className="mr-2 text-gray-600" size={14} /> Primary Tel
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                value={form.primaryTel}
                                onChange={(e) => handleChange("primaryTel", e.target.value)}
                                placeholder="Enter primary telephone"
                                disabled
                                className={`${inputClass} cursor-not-allowed opacity-60`}
                            />
                            <label className="flex shrink-0 cursor-pointer items-center gap-1" title="WhatsApp available">
                                <input
                                    type="checkbox"
                                    checked={form.primaryTelWhatsapp}
                                    onChange={(e) => handleChange("primaryTelWhatsapp", e.target.checked)}
                                    className="w-5 h-5 rounded-md border-gray-400 accent-emerald-600"
                                />
                                <FaWhatsapp size={22} className="text-green-500" />
                            </label>
                        </div>
                    </div>

                    {/* OTHER TEL */}
                    <div className="mb-3">
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <Phone className="mr-2 text-gray-600" size={14} /> Other Tel.
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                value={form.otherTel}
                                onChange={(e) => handleChange("otherTel", e.target.value)}
                                placeholder="Enter other telephone"
                                className={inputClass}
                            />
                            <label className="flex shrink-0 cursor-pointer items-center gap-1" title="WhatsApp available">
                                <input
                                    type="checkbox"
                                    checked={form.otherTelWhatsapp}
                                    onChange={(e) => handleChange("otherTelWhatsapp", e.target.checked)}
                                    className="w-5 h-5 rounded-md border-gray-400 accent-emerald-600"
                                />
                                <FaWhatsapp size={22} className="text-green-500" />
                            </label>
                        </div>
                    </div>

                    {/* TITLE RADIOS */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Title</label>
                        <div className="flex items-center gap-4">
                            {titles.map((t) => (
                                <label
                                    key={t}
                                    className={`flex items-center cursor-pointer select-none text-sm font-semibold ${form.title === t ? "text-blue-600" : "text-gray-700"}`}
                                >
                                    <input
                                        type="radio"
                                        name="title"
                                        checked={form.title === t}
                                        onChange={() => handleChange("title", t)}
                                        className="w-4 h-4 mr-1.5 accent-blue-600"
                                    />
                                    {t}
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* CUSTOMER NAME + EXCLUDE FROM DOCS */}
                    <div className="mb-3">
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <UserRound className="mr-2 text-gray-600" size={14} /> Customer Name
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                value={form.customerName}
                                onChange={(e) => handleChange("customerName", e.target.value)}
                                placeholder="Enter customer name"
                                className={inputClass}
                            />
                            <label className="flex shrink-0 cursor-pointer items-center gap-1.5" title="Exclude from documents">
                                <input
                                    type="checkbox"
                                    checked={form.excludeFromDocs}
                                    onChange={(e) => handleChange("excludeFromDocs", e.target.checked)}
                                    className="w-5 h-5 rounded-md border-gray-400 accent-emerald-600"
                                />
                                <span className="text-xs font-medium text-gray-500 whitespace-nowrap">Exclude from docs</span>
                            </label>
                        </div>
                    </div>

                    {/* NICKNAME */}
                    <div className="mb-3">
                        <label className="block text-sm font-medium mb-1">Nickname</label>
                        <input
                            type="text"
                            value={form.nickname}
                            onChange={(e) => handleChange("nickname", e.target.value)}
                            placeholder="Enter nickname"
                            className={inputClass}
                        />
                    </div>

                    {/* EMAIL */}
                    <div className="mb-3">
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <Mail className="mr-2 text-gray-600" size={14} /> Email
                        </label>
                        <input
                            type="email"
                            value={form.email}
                            onChange={(e) => handleChange("email", e.target.value)}
                            placeholder="Enter email"
                            className={inputClass}
                        />
                    </div>



                    {/* COMMENT / NOTE */}
                    <div>
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <ClipboardList className="mr-2 text-gray-600" size={14} /> Comment
                        </label>
                        <textarea
                            value={form.note}
                            onChange={(e) => handleChange("note", e.target.value)}
                            placeholder="Type any comment about this customer..."
                            className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 resize-none"
                            rows={3}
                        />
                    </div>
                </div>

                {/* RIGHT SIDE */}
                <div>

                    {/* PATRON + PATRON TYPE */}
                    <div className="grid grid-cols-2 gap-2 mb-3">
                        <div>
                            <label className="block text-sm font-medium mb-1 flex items-center">
                                <UserRound className="mr-2 text-gray-600" size={14} /> Patron
                            </label>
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
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1 flex items-center">
                                <UserRound className="mr-2 text-gray-600" size={14} /> Patron Type
                            </label>
                            <select
                                value={form.patronType}
                                onChange={(e) => handleChange("patronType", e.target.value)}
                                className={inputClass}
                            >
                                <option>Customer</option>
                                <option>Fleet</option>
                                <option>Insurance</option>
                            </select>
                        </div>
                        <div className="col-span-2">
                            <label className="block text-sm font-medium mb-1 flex items-center ">
                                <UserRound className="mr-2 text-gray-600" size={14} /> Verification
                            </label>
                            <select
                                value={form.verification}
                                onChange={(e) => handleChange("verification", e.target.value)}
                                className={inputClass}
                            >
                                <option></option>
                                <option>Fleet</option>
                                <option>Insurance</option>
                            </select>
                        </div>
                    </div>





                    {/* ORGANIZATION + INVOICE CHECKBOX */}
                    <div className="mb-3">
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <Mail className="mr-2 text-gray-600" size={14} /> Organization
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                value={form.organization}
                                onChange={(e) => handleChange("organization", e.target.value)}
                                placeholder="Enter organization"
                                className={inputClass}
                            />
                            <label className="flex shrink-0 cursor-pointer items-center gap-1.5" title="Invoice organization">
                                <input
                                    type="checkbox"
                                    checked={form.invoiceOrg}
                                    onChange={(e) => handleChange("invoiceOrg", e.target.checked)}
                                    className="w-5 h-5 rounded-md border-gray-400 accent-blue-600"
                                />
                                <span className="text-xs font-medium text-gray-500 whitespace-nowrap">Invoice</span>
                            </label>
                        </div>
                    </div>

                    {/* TRN */}
                    <div className="mb-3">
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <Hash className="mr-2 text-gray-600" size={14} /> TRN
                        </label>
                        <input
                            type="text"
                            value={form.trn}
                            onChange={(e) => handleChange("trn", e.target.value)}
                            placeholder="Enter TRN"
                            className={`${inputClass} font-mono`}
                        />
                    </div>

                    {/* PREFERRED LANGUAGE */}
                    <div className="mb-3">
                        <label className="block text-sm font-medium mb-1">Preferred Language</label>
                        <select
                            value={form.language}
                            onChange={(e) => handleChange("language", e.target.value)}
                            className={inputClass}
                        >
                            <option value="English">English</option>
                            <option value="Arabic">Arabic</option>
                            <option value="Hindi">Hindi</option>
                            <option value="Urdu">Urdu</option>
                            <option value="Filipino">Filipino</option>
                        </select>
                    </div>






                </div>
            </div>
        </div>
    );
};

/* =========================================================
   VEHICLES TAB (empty — registration)
========================================================= */

const RegistrationVehiclesTab = () => {
    const [vehicles, setVehicles] = useState([]);

    const yearOptions = ["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019", "2018", "2017", "2016", "2015"];
    const makeOptions = ["Toyota", "Nissan", "Honda", "Ford", "Chevrolet", "Hyundai", "Kia", "Mazda", "Subaru", "Mitsubishi", "BMW", "Mercedes-Benz", "Audi", "Volkswagen", "Lexus", "Infiniti", "Acura", "Jeep", "Ram", "Tesla"];
    const modelOptions = {
        "Toyota": ["Camry", "Corolla", "RAV4", "Highlander", "Prado", "Land Cruiser", "Hilux", "Yaris", "4Runner", "Tacoma"],
        "Nissan": ["Patrol", "Altima", "Maxima", "X-Trail", "Rogue", "Sunny", "Kicks", "Pathfinder", "Navara", "Micra"],
        "Honda": ["Accord", "Civic", "CR-V", "Pilot", "City", "HR-V", "Odyssey", "Ridgeline", "Fit", "Element"],
        "Ford": ["F-150", "Mustang", "Explorer", "Escape", "Edge", "Expedition", "Ranger", "Bronco", "Focus", "Fusion"],
        "Chevrolet": ["Silverado", "Malibu", "Camaro", "Tahoe", "Suburban", "Equinox", "Traverse", "Colorado", "Impala", "Blazer"],
        "Hyundai": ["Tucson", "Sonata", "Elantra", "Santa Fe", "Accent", "Kona", "Palisade", "Venue", "Ioniq", "Veloster"],
        "Kia": ["Sportage", "Sorento", "Forte", "Optima", "Seltos", "Telluride", "Stinger", "Rio", "Cadenza", "Soul"],
        "Mazda": ["CX-5", "Mazda3", "CX-9", "CX-30", "CX-50", "MX-5", "CX-7", "Mazda6", "BT-50", "CX-8"],
        "Subaru": ["Outback", "Forester", "Crosstrek", "Impreza", "Legacy", "Ascent", "WRX", "BRZ", "Tribeca", "Baja"],
        "Mitsubishi": ["Pajero", "L200", "Outlander", "ASX", "Xpander", "Montero", "Eclipse Cross", "Mirage", "Attrage", "Pajero Sport"],
        "BMW": ["X5", "X3", "3 Series", "5 Series", "X1", "7 Series", "X7", "4 Series", "2 Series", "Z4"],
        "Mercedes-Benz": ["C-Class", "E-Class", "S-Class", "GLC", "GLE", "A-Class", "CLA", "GLA", "G-Class", "GLS"],
        "Audi": ["A4", "Q5", "A6", "Q7", "A3", "Q3", "A8", "e-tron", "RS7", "TT"],
        "Volkswagen": ["Tiguan", "Passat", "Touareg", "Golf", "Polo", "Arteon", "ID.4", "Atlas", "T-Roc", "Jetta"],
        "Lexus": ["RX", "ES", "NX", "IS", "LS", "UX", "GX", "LX", "LC", "GS"],
        "Infiniti": ["QX60", "Q50", "QX50", "QX80", "Q60", "Q70", "QX30", "Q30", "FX", "G37"],
        "Acura": ["MDX", "RDX", "TLX", "ILX", "RLX", "ZDX", "TSX", "RL", "Integra", "Legend"],
        "Jeep": ["Grand Cherokee", "Wrangler", "Cherokee", "Compass", "Renegade", "Gladiator", "Commander", "Patriot", "Liberty", "Wagoneer"],
        "Ram": ["1500", "2500", "3500", "ProMaster", "ProMaster City"],
        "Tesla": ["Model 3", "Model Y", "Model S", "Model X", "Cybertruck"],
    };
    const cylinderOptions = ["2", "3", "4", "5", "6", "8", "10", "12"];

    const handleAddFleet = () => {
        const newId = vehicles.length > 0 ? Math.max(...vehicles.map(v => v.id), 0) + 1 : 1;
        setVehicles([...vehicles, {
            id: newId,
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
        }]);
    };

    const handleRemoveFleet = () => {
        if (vehicles.length > 0) {
            setVehicles(vehicles.slice(0, -1));
        }
    };

    const handleVehicleChange = (id, field, value) => {
        setVehicles(vehicles.map(v =>
            v.id === id ? { ...v, [field]: value } : v
        ));
    };

    const handleImageUpload = (id, file) => {
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                handleVehicleChange(id, "image", e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const tableHeaders = [
        "Image",
        "VIN",
        "Info",
        "Year",
        "Make",
        "Model",
        "Code",
        "Cylinder",
        "Engine",
        "Comments",
    ];

    const tdInput = "w-full p-1 text-sm rounded text-gray-700 outline-none bg-transparent";

    return (
        <div>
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
                            {vehicles.map((v) => (
                                <tr
                                    key={v.id}
                                    className="border-b border-gray-100 transition-colors last:border-0 hover:bg-blue-50/30"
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
    );
};

/* =========================================================
   ADDRESS TAB
========================================================= */

const AddressTab = ({ form, handleChange }) => {
    return (
        <div className="grid grid-cols-2 gap-6 bg-white">
            <div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                    <div>
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <MapPin className="mr-2 text-gray-600" size={14} /> Country
                        </label>
                        <select value={form.country} onChange={(e) => handleChange("country", e.target.value)} className={`${inputClass} w-full`}>
                            <option>United Arab Emirates</option>
                            <option>Saudi Arabia</option>
                            <option>Oman</option>
                            <option>Kuwait</option>
                            <option>Bahrain</option>
                            <option>Qatar</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <MapPin className="mr-2 text-gray-600" size={14} />
                            City / Town
                        </label>

                        <select
                            value={form.city}
                            onChange={(e) => handleChange("city", e.target.value)}
                            className={inputClass}
                        >
                            <option value="">Select city / town</option>
                            <option value="Dubai">Dubai</option>
                            <option value="Abu Dhabi">Abu Dhabi</option>
                            <option value="Sharjah">Sharjah</option>
                            <option value="Ajman">Ajman</option>
                            <option value="Ras Al Khaimah">Ras Al Khaimah</option>
                            <option value="Fujairah">Fujairah</option>
                            <option value="Umm Al Quwain">Umm Al Quwain</option>
                            <option value="Al Ain">Al Ain</option>
                        </select>
                    </div>
                    <div className="col-span-2">
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <MapPin className="mr-2 text-gray-600" size={14} /> Street Address
                        </label>
                        <input type="text" value={form.streetAddress} onChange={(e) => handleChange("streetAddress", e.target.value)} placeholder="Enter street address" className={inputClass} />
                    </div>
                    <div className="mb-4 col-span-2">
                        {/* <label className="block text-sm font-medium mb-2">Building / Villa Type</label> */}
                        <div className="flex items-center gap-5">
                            {["Apt", "Villa", "Shed", "Office", "Warehouse"].map((item) => (
                                <label
                                    key={item}
                                    className={`flex items-center cursor-pointer select-none text-sm font-semibold ${form.buildingType === item ? "text-blue-600" : "text-gray-700"}`}
                                >
                                    <input type="radio" name="buildingType" checked={form.buildingType === item} onChange={() => handleChange("buildingType", item)} className="w-5 h-5 mr-2 accent-blue-600" />
                                    {item}
                                </label>
                            ))}

                            <div className="ml-4">
                                <label className="block text-sm font-medium mb-1 flex items-center">
                                    <Hash className="mr-2 text-gray-600" size={14} /> Number
                                </label>
                                <input
                                    type="number"
                                    placeholder="Type No."
                                    className=" rounded border border-gray-200 bg-gray-100 px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                                />
                            </div>
                        </div>

                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <MapPin className="mr-2 text-gray-600" size={14} /> Location Map
                        </label>
                        <div className="flex items-center gap-2 placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 border-dashed">
                            <MapPin size={14} className="shrink-0 text-gray-400" />
                            <span className="flex-1 text-sm text-gray-400 italic">
                                Paste WhatsApp location link here...
                            </span>
                        </div>
                    </div>
                    <div className=" flex items-end justify-start">
                        <label className="flex items-end justify-center cursor-pointer select-none ">
                            <input type="checkbox" checked={form.deliveryCollection} onChange={(e) => handleChange("deliveryCollection", e.target.checked)} className="w-5 h-5 mr-2 rounded-md border-gray-400" />
                            <span className="text-gray-700 text-sm font-semibold">Use for Delivery / Collection</span>
                        </label>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <MapPin className="mr-2 text-gray-600" size={14} />
                            Area
                        </label>

                        <select
                            value={form.area}
                            onChange={(e) => handleChange("area", e.target.value)}
                            className={inputClass}
                        >
                            <option value="">Select area</option>
                            <option value="Downtown">Downtown</option>
                            <option value="Business Bay">Business Bay</option>
                            <option value="Dubai Marina">Dubai Marina</option>
                            <option value="Jumeirah">Jumeirah</option>
                            <option value="Al Barsha">Al Barsha</option>
                            <option value="Deira">Deira</option>
                        </select>
                    </div>




                </div>
            </div>


        </div>
    );
};

/* =========================================================
   MAIN COMPONENT
========================================================= */

const ContactRegistration = ({ onClose }) => {
    const location = useLocation();
    const passedPhone = location.state?.phone || "";

    const [activeTab, setActiveTab] = useState("Details");

    const [form, setForm] = useState({
        title: "",
        patron: "",
        patronType: "Customer",
        customerName: "",
        nickname: "",
        excludeFromDocs: false,
        organization: "",
        invoiceOrg: false,
        language: "English",
        verified: false,
        primaryTel: passedPhone,
        primaryTelWhatsapp: false,
        otherTel: "",
        otherTelWhatsapp: false,
        email: "",
        trn: "",
        enableTransactions: true,
        useTrnForAll: false,
        note: "",
        country: "United Arab Emirates",
        emirate: "",
        city: "",
        streetAddress: "",
        area: "",
        buildingNo: "",
        flatNo: "",
        poBox: "",
        autoId: "",
        locationMap: "",
        deliveryCollection: false,
        buildingType: "Apt",
    });

    const tabs = [
        { name: "Details", icon: UserRound },
        { name: "Vehicles", icon: Car },
        { name: "Address", icon: MapPin },
    ];

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    return (
        <div className="min-h-screen mb-12">
            <div className="mx-auto max-w-[1640px] flex items-center justify-between mb-2 px-4 py-3">
                <div>
                    <h2 className="text-2xl font-semibold text-gray-800">
                        Contact Registration
                    </h2>
                    <p className="text-sm text-gray-400">
                        Register a new contact
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-[1640px] overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md">

                {/* TABS */}
                <div className="border-b border-gray-200 px-4">
                    <div className="flex">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const active = activeTab === tab.name;
                            return (
                                <button
                                    key={tab.name}
                                    onClick={() => setActiveTab(tab.name)}
                                    className={`relative flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-all ${active
                                        ? "text-blue-600"
                                        : "text-gray-500 hover:text-gray-700"
                                        }`}
                                >
                                    <Icon size={14} />
                                    {tab.name}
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
                </div>

                {/* TAB CONTENT */}
                <div className="min-h-[400px] bg-white p-4">
                    {activeTab === "Details" && <RegistrationDetailsTab form={form} handleChange={handleChange} />}
                    {activeTab === "Vehicles" && <RegistrationVehiclesTab />}
                    {activeTab === "Address" && <AddressTab form={form} handleChange={handleChange} />}
                </div>

                {/* FOOTER */}
                <div className="border-t border-gray-200 px-4 py-3">
                    <div className="flex flex-col gap-2 xl:flex-row xl:items-center xl:justify-between">
                        <div className="flex flex-wrap gap-2">
                            <ActionButton text="Reset" />
                            <ActionButton text="Save Contact" primary />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactRegistration;

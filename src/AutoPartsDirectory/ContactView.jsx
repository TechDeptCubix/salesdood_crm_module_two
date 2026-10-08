import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
    Search,
    RefreshCw,
    Check,
    MessageCircle,
    FileText,
    Car,
    Settings,
    ClipboardList,
    UserRound,
    Edit3,
    Trash2,
    Plus,
    Phone,
    Mail,
    MapPin,
    Hash,
    CreditCard,
    Bell,
    Filter,
    AlertCircle,
    X,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import Modal from "../components/common/CommonModal";
import PurchaseOrder from "../components/purchaseOrder/PurchaseOrder";

const PRIMARY = "#2563EB";

const dummyContacts = [
    { id: 1, name: "Vipul Sharma", phone: "0501234567", email: "vsharma@carfareaws.com", trn: "100234567800003", organization: "CAR FARE AUTO WORKSHOP", patron: "CAR FARE AUTO WORKSHOP", patronType: "Customer", country: "United Arab Emirates", city: "Dubai", street: "Street 4B, Building 12", area: "Al Quoz Industrial Area 3", language: "English", outstanding: 0, days: 0, terms: 0 },
    { id: 2, name: "Ahmed Al Mansoori", phone: "0559876543", email: "ahmed@emiratesauto.com", trn: "100987654300001", organization: "Emirates Auto Services", patron: "Emirates Auto Services", patronType: "Fleet", country: "United Arab Emirates", city: "Abu Dhabi", street: "King Abdullah Road, Building 5", area: "Al Ain Industrial Area", language: "Arabic", outstanding: 1250, days: 30, terms: 30 },
    { id: 3, name: "Rajesh Patel", phone: "0567891234", email: "rajesh@gulfspareparts.com", trn: "100567891200005", organization: "Gulf Spare Parts Trading", patron: "Gulf Spare Parts Trading", patronType: "Customer", country: "United Arab Emirates", city: "Sharjah", street: "Industrial Street 8, Unit 12", area: "Sharjah Industrial Area 2", language: "Hindi", outstanding: 3200, days: 45, terms: 60 },
    { id: 4, name: "Fatima Hassan", phone: "0501112233", email: "fatima@falconmotors.ae", trn: "100111223300009", organization: "Falcon Motors LLC", patron: "Falcon Motors LLC", patronType: "Insurance", country: "United Arab Emirates", city: "Dubai", street: "Sheikh Zayed Road, Tower 3", area: "Dubai Internet City", language: "English", outstanding: 0, days: 0, terms: 15 },
    { id: 5, name: "Mohammed Al Rashid", phone: "0554443322", email: "m.rashid@speedgarage.com", trn: "100444332200007", organization: "Speed Garage Workshop", patron: "Speed Garage Workshop", patronType: "Customer", country: "United Arab Emirates", city: "Ajman", street: "Al Ittihad Road, Block C", area: "Ajman Industrial Area 1", language: "Arabic", outstanding: 750, days: 15, terms: 30 },
    { id: 6, name: "Suresh Kumar", phone: "0509998877", email: "suresh@precisioncars.ae", trn: "100999887700002", organization: "Precision Cars Service", patron: "Precision Cars Service", patronType: "Fleet", country: "United Arab Emirates", city: "Dubai", street: "Al Qusais Road, Warehouse 7", area: "Al Qusais Industrial Area", language: "Hindi", outstanding: 5600, days: 60, terms: 60 },
];

const ContactView = ({ onClose }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const passedPhone = location.state?.phone || "";
    const [activeTab, setActiveTab] = useState("Details");
    const [searchType, setSearchType] = useState("Telephone / Mobile");
    const [leadSource, setLeadSource] = useState("Walk-in");
    const [customerType, setCustomerType] = useState("walk-in");
    const [verified, setVerified] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [showCreatePopup, setShowCreatePopup] = useState(false);
    const [phoneError, setPhoneError] = useState("");
    const [showDropdown, setShowDropdown] = useState(false);
    const [selectedContact, setSelectedContact] = useState(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const [showPurchaseOrderModal, setShowPurchaseOrderModal] = useState(false);

    const tabs = [
        { name: "Details", icon: UserRound },
        { name: "Vehicles", icon: Car },
        { name: "Settings", icon: Settings },
    ];

    const leadSources = [
        "Walk-in",
        "Phone",
        "Whatsapp",
        "E-mail",
        "Online",
        "Channel Z",
    ];

    const searchTypes = [
        "Telephone / Mobile",
        "Person/Account Name",
        "Organization Name",
        "TRN",
        "VIN",
        "S Search",
    ];

    const filteredContacts = searchQuery.length > 0
        ? dummyContacts.filter((c) => {
            const q = searchQuery.toLowerCase();
            return (
                c.name.toLowerCase().includes(q) ||
                c.phone.includes(q) ||
                c.email.toLowerCase().includes(q) ||
                c.trn.includes(q) ||
                c.organization.toLowerCase().includes(q)
            );
        })
        : [];

    const handleSearchChange = (e) => {
        const val = e.target.value;
        setSearchQuery(val);
        setActiveIndex(0);
        setPhoneError("");
        if (val.length >= 1) {
            setShowDropdown(true);
        } else {
            setShowDropdown(false);
        }
    };

    const handleSelectContact = (contact) => {
        setSelectedContact(contact);
        setSearchQuery(contact.name);
        setShowDropdown(false);
        setCustomerType("registered");
        setVerified(true);
    };

    const handleSearchBlur = () => {
        setTimeout(() => setShowDropdown(false), 200);
    };

    const handleSearchKeyDown = (e) => {
        if (!showDropdown || filteredContacts.length === 0) {
            return;
        }
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex((prev) =>
                prev < filteredContacts.length - 1 ? prev + 1 : 0
            );
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((prev) =>
                prev > 0 ? prev - 1 : filteredContacts.length - 1
            );
        } else if (e.key === "Enter") {
            e.preventDefault();
            const contact = filteredContacts[activeIndex];
            if (contact) {
                handleSelectContact(contact);
            }
        } else if (e.key === "Escape") {
            setShowDropdown(false);
        }
    };

    const handleCreateContact = () => {
        setShowCreatePopup(false);
        navigate("/contactRegistration", { state: { phone: "+971" + searchQuery } });
    };

    return (
        <div>
            <div className="min-h-screen mb-12">
                <div>
                </div>

                <div className="mx-auto max-w-[1640px] flex items-center justify-between mb-2 px-4 py-3">
                    <div className="flex items-center gap-3">

                        <div>

                            <h2 className="text-2xl font-semibold text-gray-800 ">
                                Contact View
                            </h2>
                            <p className="text-sm text-gray-400">
                                Customer details & management
                            </p>
                        </div>
                    </div>
                    <button
                        className="flex h-9 items-center gap-1.5 rounded px-3 text-sm font-medium text-white transition-all hover:shadow-md active:scale-[0.98]"
                        style={{ backgroundColor: PRIMARY }}
                    >
                        <ClipboardList size={14} />
                        Enq/WIP List
                    </button>
                </div>
                <div className="flex justify-around items-center ">
                    <div className="max-h-[97vh] overflow-auto">
                        <div className="mx-auto max-w-[1680px] overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md">




                            {/* =========================================================
            SEARCH AREA
        ========================================================= */}
                            <div className="border-b border-gray-200  px-4 py-3">
                                {/* Lead Source */}
                                <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                                    <span className="text-sm font-medium text-gray-600">
                                        Lead Source:
                                    </span>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {leadSources.map((item) => (
                                            <label
                                                key={item}
                                                className={`flex cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-sm font-medium transition-all ${leadSource === item
                                                    ? "bg-blue-600 text-white"
                                                    : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                                                    }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="leadSource"
                                                    checked={leadSource === item}
                                                    onChange={() => setLeadSource(item)}
                                                    className="h-0 w-0 opacity-0"
                                                />
                                                {item}
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Search Row */}
                                <div className="flex flex-col gap-2 sm:flex-row">
                                    {/* <div className="flex h-9 w-full items-center rounded border border-gray-200 bg-gray-100 px-3 text-sm font-medium text-gray-500 sm:w-[90px]">
                            +971
                        </div> */}
                                    <div className="relative flex-1">
                                        <Search
                                            size={14}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                        />
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={handleSearchChange}
                                            onBlur={handleSearchBlur}
                                            onKeyDown={handleSearchKeyDown}
                                            onFocus={() => { setActiveIndex(0); searchQuery.length >= 1 && setShowDropdown(true); }}
                                            placeholder="Search by Mobile No, Name, or TRN..."
                                            className={`placeholder-gray-400 w-full rounded border bg-gray-100 pl-9 pr-3 py-2 text-sm text-gray-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 ${phoneError ? "border-red-400" : "border-gray-200"}`}
                                        />
                                        {showDropdown && filteredContacts.length > 0 && (
                                            <div className="absolute left-0 top-full z-50 mt-1 w-full max-h-64 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg" role="listbox">
                                                {filteredContacts.map((contact, index) => (
                                                    <button
                                                        key={contact.id}
                                                        role="option"
                                                        aria-selected={index === activeIndex}
                                                        ref={(el) => {
                                                            if (el && index === activeIndex) {
                                                                el.scrollIntoView({ block: "nearest" });
                                                            }
                                                        }}
                                                        onMouseDown={() => handleSelectContact(contact)}
                                                        onMouseEnter={() => setActiveIndex(index)}
                                                        className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors border-b border-gray-100 last:border-0 ${index === activeIndex ? "bg-blue-50" : "hover:bg-blue-50"}`}
                                                    >
                                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-semibold">
                                                            {contact.name.charAt(0)}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="font-medium text-gray-800 truncate">{contact.name}</div>
                                                            <div className="text-xs text-gray-500 truncate">{contact.organization} | +971{contact.phone}</div>
                                                        </div>
                                                        <span className="shrink-0 text-xs text-gray-400 font-mono">{contact.trn}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                        {showDropdown && searchQuery.length > 0 && filteredContacts.length === 0 && (
                                            <div className="absolute left-0 top-full z-50 mt-1 w-full rounded-lg border border-gray-200 bg-white shadow-lg p-4 text-center">
                                                <p className="text-sm text-gray-500">No contacts found</p>
                                                <p className="text-xs text-gray-400 mt-1">Try a different search term</p>
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        className="h-9 rounded px-4 text-sm font-medium text-white transition-all hover:shadow-md active:scale-[0.98]"
                                        style={{ backgroundColor: PRIMARY }}
                                    >
                                        Search
                                    </button>
                                    <button
                                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-gray-200 bg-gray-100 text-gray-400 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                                        title="Reset"
                                        onClick={() => { setSearchQuery(""); setPhoneError(""); setSelectedContact(null); setShowDropdown(false); setCustomerType("walk-in"); }}
                                    >
                                        <RefreshCw size={14} />
                                    </button>
                                </div>

                                {/* Phone Error */}
                                {phoneError && (
                                    <div className="mt-2 flex items-center gap-1.5 text-sm text-red-500">
                                        <AlertCircle size={14} />
                                        {phoneError}
                                    </div>
                                )}

                                {/* Search Type Filter */}
                                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                    <Filter size={13} className="mr-0.5 text-gray-400" />
                                    {searchTypes.map((item) => (
                                        <label
                                            key={item}
                                            className={`flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-sm transition-all ${searchType === item
                                                ? "bg-gray-200 font-medium text-gray-700"
                                                : "text-gray-500 hover:bg-gray-200/50 hover:text-gray-600"
                                                }`}
                                        >
                                            <input
                                                type="radio"
                                                name="searchType"
                                                checked={searchType === item}
                                                onChange={() => setSearchType(item)}
                                                className="h-0 w-0 opacity-0"
                                            />
                                            {item}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* =========================================================
            CUSTOMER HEADER
        ========================================================= */}
                            <div className="border-b border-gray-200 px-4 py-4">
                                {/* Badges + Actions */}
                                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="mb-2.5 flex items-center gap-3">
                                        <label className="flex cursor-pointer items-center gap-1.5 text-sm text-gray-600 transition-colors hover:text-gray-800">
                                            <input
                                                type="radio"
                                                name="customerType"
                                                checked={customerType === "walk-in"}
                                                onChange={() => setCustomerType("walk-in")}
                                                className="h-4 w-4 accent-blue-600"
                                            />
                                            Walk-In
                                        </label>
                                        <label className="flex cursor-pointer items-center gap-1.5 text-sm text-gray-600 transition-colors hover:text-gray-800">
                                            <input
                                                type="radio"
                                                name="customerType"
                                                checked={customerType === "registered"}
                                                onChange={() => setCustomerType("registered")}
                                                className="h-4 w-4 accent-blue-600"
                                            />
                                            Registered
                                        </label>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <StatusBadge
                                            icon={<CreditCard size={10} />}
                                            label="Points: 0"
                                            type="blue"
                                        />
                                        <button className="flex items-center gap-1.5 text-sm font-medium text-blue-600 transition-colors hover:text-blue-700">
                                            <Edit3 size={13} />
                                            Enable Edit
                                        </button>
                                        <div className="h-4 w-px bg-gray-200" />
                                        <button className="flex items-center gap-1.5 text-sm font-medium text-red-500 transition-colors hover:text-red-600">
                                            <Trash2 size={13} />
                                            Request Delete
                                        </button>
                                    </div>
                                </div>

                                {/* 3-Column Layout */}
                                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                                    {/* Identity */}
                                    <div className="lg:col-span-4 ">
                                        <div className="grid grid-cols-1 gap-2">
                                            <div>
                                                <label className="block text-sm font-medium mb-1 flex items-center">
                                                    <UserRound className="mr-2 text-gray-600" size={14} /> Patron
                                                </label>
                                                <select
                                                    className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                                                    value={selectedContact?.patron || "CAR FARE AUTO WORKSHOP"}
                                                    readOnly
                                                >
                                                    <option>{selectedContact?.patron || "CAR FARE AUTO WORKSHOP"}</option>
                                                    <option>Fleet</option>
                                                    <option>Insurance</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-1 flex items-center">
                                                    <UserRound className="mr-2 text-gray-600" size={14} /> Patron Type
                                                </label>
                                                <select
                                                    className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                                                    value={selectedContact?.patronType || "Customer"}
                                                    readOnly
                                                >
                                                    <option>{selectedContact?.patronType || "Customer"}</option>
                                                    <option>Fleet</option>
                                                    <option>Insurance</option>
                                                </select>
                                            </div>
                                            <div className="mt-2">
                                                <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                                                    <input
                                                        type="checkbox"
                                                        checked={verified}
                                                        onChange={(e) => setVerified(e.target.checked)}
                                                        className="w-5 h-5 rounded-md accent-emerald-600"
                                                    />
                                                    <span className="font-medium">Verified Contact</span>
                                                    {verified && (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">
                                                            <Check size={10} strokeWidth={3} />
                                                            Verified
                                                        </span>
                                                    )}
                                                </label>
                                            </div>

                                        </div>
                                    </div>

                                    {/* Contact Info */}
                                    <div className="lg:col-span-4">
                                        <div className="grid grid-cols-1 gap-2">
                                            <div>
                                                <label className="block text-sm font-medium mb-1 flex items-center">
                                                    <UserRound className="mr-2 text-gray-600" size={14} /> Customer
                                                </label>
                                                <div className="flex items-center gap-2 placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200">
                                                    <span className="flex-1 text-gray-700">{selectedContact?.name || "—"}</span>
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-1 flex items-center">
                                                    <Mail className="mr-2 text-gray-600" size={14} /> Organization
                                                </label>
                                                <div className="flex items-center gap-2 placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200">
                                                    <span className="flex-1 text-gray-700">{selectedContact?.organization || "—"}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Stats + Language */}
                                    <div className="grid grid-cols-3 gap-2 lg:col-span-4">
                                        <StatBox label="Outstanding" value={selectedContact?.outstanding?.toString() || "0"} type="danger" />
                                        <StatBox label="Days" value={selectedContact?.days?.toString() || "0"} type="warning" />
                                        <StatBox label="Terms" value={selectedContact?.terms?.toString() || "0"} type="success" />

                                        <div className="col-span-3 rounded-lg bg-white px-3 py-2">
                                            <label className="block text-sm font-medium mb-1 flex items-center">
                                                Language
                                            </label>

                                            <select
                                                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                                                value={selectedContact?.language || "English"}
                                                readOnly
                                            >

                                                <option value="English">English</option>
                                                <option value="Arabic">Arabic</option>
                                                <option value="Hindi">Hindi</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* =========================================================
            VERIFIED
        ========================================================= */}


                            {/* =========================================================
            TABS
        ========================================================= */}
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

                            {/* =========================================================
            TAB CONTENT
        ========================================================= */}
                            <div className="min-h-[400px] bg-white p-4 flex gap-4">
                                <div className="flex-1">
                                    {activeTab === "Details" && <DetailsTab phone={passedPhone} contact={selectedContact} />}
                                    {activeTab === "Vehicles" && <VehiclesTab />}
                                    {activeTab === "Settings" && <SettingsTab />}
                                </div>

                            </div>

                            {/* =========================================================
            FOOTER
        ========================================================= */}
                            <div className="border-t border-gray-200 px-4 py-3">
                                {/* METADATA */}
                                <div className="my-4 flex flex-wrap justify-between items-center gap-x-4 gap-y-1 rounded border border-gray-200 bg-gray-100 px-3 py-2">
                                    <InfoItem label="Reg#" value="TDB1-000000014-2026" />
                                    <InfoItem label="Reg Date" value="15/01/2024" />
                                    <InfoItem label="Updated" value="21/09/2026" />
                                    <InfoItem label="User" value="System Admin" />
                                    <div className="flex items-center gap-2 ">
                                        <span className="text-sm font-medium text-gray-600">TCP:</span>
                                        <select className="w-36 px-2 py-1 text-sm rounded bg-white border border-gray-200 text-gray-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10">
                                            <option></option>
                                            <option>TCP 1</option>
                                            <option>TCP 2</option>
                                            <option>TCP 3</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2 xl:flex-row xl:items-center xl:justify-between">
                                    <div className="flex flex-wrap gap-2">
                                        <FooterButton icon={<FileText size={12} />} text="Quotes" />
                                        <FooterButton icon={<FileText size={12} />} text="Invoices" />
                                        <FooterButton icon={<FileText size={12} />} text="Returns" />
                                        <FooterButton
                                            icon={<ClipboardList size={12} />}
                                            text="Warranty"
                                        />
                                        <FooterButton icon={<FileText size={12} />} text="Statement" />
                                        <FooterButton icon={<FileText size={12} />} text="Outstanding" />
                                    </div>

                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-16">

                        <div className="w-[140px] space-y-3 shrink-0 flex flex-col gap-2 ">
                            <ActionButton text="+ Enquiry" primary color="#03b8d8ff" onClick={() => navigate("/apEnquiryScreen")} />
                            <ActionButton text="+ Invoice" primary color="#059669" />
                            <ActionButton text="Stock Query" primary color="#7C3AED" />
                            <ActionButton text="Task" primary color="#D97706" />
                            <ActionButton text="CSPO" primary color="#0D9488" onClick={() => setShowPurchaseOrderModal(true)} />
                        </div>
                        <ActionButton text="Update Details" primary color="#DC2626" />
                    </div>
                </div>

                {/* Create Contact Popup */}
                {showCreatePopup && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                        <div className="mx-4 w-full max-w-sm rounded-lg border border-gray-200 bg-white p-6 shadow-xl">
                            <div className="mb-4 flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-gray-800">New Contact</h3>
                                <button
                                    onClick={() => setShowCreatePopup(false)}
                                    className="flex h-7 w-7 items-center justify-center rounded text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                            <p className="mb-5 text-sm text-gray-600">
                                Create a new contact using this number?
                            </p>
                            <p className="mb-5 rounded bg-gray-100 px-3 py-2 text-center font-mono text-sm font-semibold text-gray-800">
                                +971{searchQuery}
                            </p>
                            <div className="flex justify-end gap-2">
                                <button
                                    onClick={() => setShowCreatePopup(false)}
                                    className="rounded border border-gray-200 bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-all hover:bg-gray-200"
                                >
                                    No
                                </button>
                                <button
                                    onClick={handleCreateContact}
                                    className="rounded px-4 py-2 text-sm font-medium text-white transition-all hover:shadow-md"
                                    style={{ backgroundColor: PRIMARY }}
                                >
                                    Yes, Create
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* PURCHASE ORDER MODAL */}
            <Modal
                isOpen={showPurchaseOrderModal}
                onClose={() => setShowPurchaseOrderModal(false)}
                // title="Purchase Order"
                size="xxl"
            >
                <PurchaseOrder />
            </Modal>
        </div>
    );
};

/* =========================================================
   DETAILS TAB
========================================================= */

const DetailsTab = ({ phone, contact }) => {
    return (
        <div className="grid grid-cols-2 gap-6 bg-white ">
            {/* LEFT SIDE */}
            <div>


                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <Phone className="mr-2 text-gray-600" size={14} /> Primary Tel
                        </label>
                        <div className="flex items-center gap-2 placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200">
                            <span className="flex-1 text-gray-700">{phone || (contact ? "00971" + contact.phone : "0097148850590")}</span>
                            <label
                                className="flex shrink-0 cursor-pointer items-center gap-1"
                                title="WhatsApp available"
                            >
                                <input
                                    type="checkbox"
                                    defaultChecked
                                    className="w-5 h-5 rounded-md border-gray-400 accent-emerald-600"
                                />
                                <FaWhatsapp size={22} className="text-green-500" />
                            </label>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <Phone className="mr-2 text-gray-600" size={14} /> Other Tel.
                        </label>
                        <div className="flex items-center gap-2 placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200">
                            <span className="flex-1 text-gray-700">{contact?.name ? "00971555555555" : "00971501234567"}</span>
                            <label
                                className="flex shrink-0 cursor-pointer items-center gap-1"
                                title="WhatsApp available"
                            >
                                <input
                                    type="checkbox"
                                    className="w-5 h-5 rounded-md border-gray-400 accent-emerald-600"
                                />
                                <FaWhatsapp size={22} className="text-green-500" />
                            </label>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <Mail className="mr-2 text-gray-600" size={14} /> Email
                        </label>
                        <div className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-700">
                            {contact?.email || "vsharma@carfareaws.com"}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <Hash className="mr-2 text-gray-600" size={14} /> TRN
                        </label>
                        <div className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 font-mono text-gray-700">
                            {contact?.trn || "100234567800003"}
                        </div>
                    </div>
                </div>

                {/* CHECKBOXES */}
                <div className="flex justify-between items-center my-6 flex-wrap gap-2">
                    <label className="flex items-center cursor-pointer select-none">
                        <input
                            type="checkbox"
                            defaultChecked
                            className="w-5 h-5 mr-2 rounded-md border-gray-400"
                        />
                        <span className="text-gray-700 text-sm font-semibold">
                            Enable Transactions
                        </span>
                    </label>

                    {/* <label className="flex items-center cursor-pointer select-none">
            <input
              type="checkbox"
              defaultChecked
              className="w-5 h-5 mr-2 rounded-md border-gray-400"
            />
            <FaWhatsapp className="mr-2 text-gray-600" size={18} />
            <span className="text-gray-700 text-sm font-semibold">
              WhatsApp
            </span>
          </label> */}

                    <label className="flex items-center cursor-pointer select-none">
                        <input
                            type="checkbox"
                            defaultChecked
                            className="w-5 h-5 mr-2 rounded-md border-gray-400"
                        />
                        <span className="text-gray-700 text-sm font-semibold">
                            Use this TRN for all invoices
                        </span>
                    </label>
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1 flex items-center">
                        <ClipboardList className="mr-2 text-gray-600" size={14} /> Note
                    </label>
                    <textarea
                        placeholder="Type any note about this customer..."
                        className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 resize-none"
                        rows={3}
                    />
                </div>
            </div>

            {/* RIGHT SIDE */}
            <div>
                <div className="grid grid-cols-2 gap-2">
                    {/* COUNTRY & EMIRATE */}
                    <div className="w-full">
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <MapPin className="mr-2 text-gray-600" size={14} /> Country
                        </label>
                        <select
                            className="w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-700"
                            value={contact?.country || "United Arab Emirates"}
                            readOnly
                        >
                            <option>{contact?.country || "United Arab Emirates"}</option>
                        </select>
                    </div>

                    <div className="w-full">
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <MapPin className="mr-2 text-gray-600" size={14} /> City / Town
                        </label>
                        <select
                            className="w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-700"
                            value={contact?.city || "Dubai"}
                            readOnly
                        >
                            <option>{contact?.city || "Dubai"}</option>
                        </select>
                    </div>
                    <div className="col-span-2">
                        <label className="block text-sm font-medium mb-1 flex items-center ">
                            <MapPin className="mr-2 text-gray-600" size={14} /> Street Address
                        </label>
                        <div className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-700">
                            {contact?.street || "Street 4B, Building 12"}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <MapPin className="mr-2 text-gray-600" size={14} /> Area
                        </label>
                        <div className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 text-gray-700">
                            {contact?.area || "Al Quoz Industrial Area 3"}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <Hash className="mr-2 text-gray-600" size={14} /> Auto ID
                        </label>
                        <div className="flex items-center gap-2 placeholder-gray-400 w-full px-3 py-2 text-sm rounded bg-gray-100 border border-gray-200 font-mono text-gray-700">
                            {/* <Hash size={14} className="shrink-0 text-gray-400" /> */}
                            0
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


                    {/* DELIVERY / COLLECTION */}
                    <div className="flex justify-between items-end">

                        <label className="flex items-center cursor-pointer select-none">
                            <input
                                type="checkbox"
                                defaultChecked
                                className="ml-4 w-5 h-5 mr-2 rounded-md border-gray-400"
                            />
                            <span className="text-gray-700 text-sm font-semibold">
                                Delivery / Collection
                            </span>
                        </label>
                    </div>

                </div>


                {/* BUILDING TYPE */}
                <div className="my-4 flex justify-between ">
                    <div className="">
                        <label className="block text-sm font-medium mb-2">Building / Villa Type</label>
                        <div className="flex items-center gap-5">
                            {["Apt", "Villa", "Shed", "Office", "Warehouse"].map((item) => (
                                <label
                                    key={item}
                                    className={`flex items-center cursor-pointer select-none text-sm font-semibold ${item === "Warehouse" ? "text-blue-600" : "text-gray-700"
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name="addressType"
                                        checked={item === "Warehouse"}
                                        readOnly
                                        className="w-5 h-5 mr-2 accent-blue-600"
                                    />
                                    {item}
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1 flex items-center">
                            <Hash className="mr-2 text-gray-600" size={14} /> Number
                        </label>
                        <input
                            type="number"
                            placeholder="Type No."
                            className="ml-2 rounded border border-gray-200 bg-gray-100 px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                        />
                    </div>
                </div>






            </div>
        </div>
    );
};

/* =========================================================
   VEHICLES TAB
========================================================= */

const VehiclesTab = () => {
    const [vehicles, setVehicles] = useState([
        {
            id: 1,
            image: null,
            vin: "JTDKN3DU5A0123456",
            info: "Toyota Camry 2024",
            year: "2024",
            make: "Toyota",
            model: "Camry",
            code: "CAM-001",
            cylinder: "4",
            engine: "2.5L",
            comments: "Regular service",
        },
        {
            id: 2,
            image: null,
            vin: "JN8BTMND5HW123456",
            info: "Nissan Patrol 2023",
            year: "2023",
            make: "Nissan",
            model: "Patrol",
            code: "PAT-002",
            cylinder: "8",
            engine: "5.6L",
            comments: "VIP customer",
        },
        {
            id: 3,
            image: null,
            vin: "1HGCV1F34NA123456",
            info: "Honda Accord 2022",
            year: "2022",
            make: "Honda",
            model: "Accord",
            code: "ACC-003",
            cylinder: "4",
            engine: "1.5L",
            comments: "Warranty check",
        },
    ]);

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
        const newId = Math.max(...vehicles.map(v => v.id), 0) + 1;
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

    const inputClass = "w-full p-1 text-sm rounded  text-gray-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/10";

    const handleImageUpload = (id, file) => {
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                handleVehicleChange(id, "image", e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div>
            <div className="mb-3 flex items-center justify-between">

                <div className="flex items-center gap-2">

                    <button
                        onClick={handleAddFleet}
                        className="flex h-9 items-center gap-1.5 rounded border border-gray-200 bg-gray-100 px-3 text-sm font-medium text-gray-700 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 active:scale-[0.98]"
                    >
                        <Plus size={14} />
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
                                        <input
                                            type="text"
                                            value={v.vin}
                                            onChange={(e) => handleVehicleChange(v.id, "vin", e.target.value)}
                                            placeholder="VIN"
                                            className={inputClass}
                                        />
                                    </td>
                                    <td className="border-r border-gray-200 px-2 py-1 last:border-r-0">
                                        <input
                                            type="text"
                                            value={v.info}
                                            onChange={(e) => handleVehicleChange(v.id, "info", e.target.value)}
                                            placeholder="Info"
                                            className={inputClass}
                                        />
                                    </td>
                                    <td className="border-r border-gray-200 px-2 py-1 last:border-r-0">
                                        <select
                                            value={v.year}
                                            onChange={(e) => handleVehicleChange(v.id, "year", e.target.value)}
                                            className={inputClass}
                                        >
                                            <option value="">Year</option>
                                            {yearOptions.map((y) => (
                                                <option key={y} value={y}>{y}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="border-r border-gray-200 px-2 py-1 last:border-r-0">
                                        <select
                                            value={v.make}
                                            onChange={(e) => {
                                                handleVehicleChange(v.id, "make", e.target.value);
                                                handleVehicleChange(v.id, "model", "");
                                            }}
                                            className={inputClass}
                                        >
                                            <option value="">Make</option>
                                            {makeOptions.map((m) => (
                                                <option key={m} value={m}>{m}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="border-r border-gray-200 px-2 py-1 last:border-r-0">
                                        <select
                                            value={v.model}
                                            onChange={(e) => handleVehicleChange(v.id, "model", e.target.value)}
                                            className={inputClass}
                                            disabled={!v.make}
                                        >
                                            <option value="">Model</option>
                                            {(modelOptions[v.make] || []).map((m) => (
                                                <option key={m} value={m}>{m}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="border-r border-gray-200 px-2 py-1 last:border-r-0">
                                        <input
                                            type="text"
                                            value={v.code}
                                            onChange={(e) => handleVehicleChange(v.id, "code", e.target.value)}
                                            placeholder="Code"
                                            className={inputClass}
                                        />
                                    </td>
                                    <td className="border-r border-gray-200 px-2 py-1 last:border-r-0">
                                        <select
                                            value={v.cylinder}
                                            onChange={(e) => handleVehicleChange(v.id, "cylinder", e.target.value)}
                                            className={inputClass}
                                        >
                                            <option value="">Cyl</option>
                                            {cylinderOptions.map((c) => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="border-r border-gray-200 px-2 py-1 last:border-r-0">
                                        <input
                                            type="text"
                                            value={v.engine}
                                            onChange={(e) => handleVehicleChange(v.id, "engine", e.target.value)}
                                            placeholder="Engine"
                                            className={inputClass}
                                        />
                                    </td>
                                    <td className="px-2 py-1">
                                        <input
                                            type="text"
                                            value={v.comments}
                                            onChange={(e) => handleVehicleChange(v.id, "comments", e.target.value)}
                                            placeholder="Comments"
                                            className={inputClass}
                                        />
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
   SETTINGS TAB
========================================================= */

const SettingsTab = () => {
    const communicationSettings = [
        { label: "Enable WhatsApp Notifications", checked: true },
        { label: "Enable Transactions", checked: true },
        { label: "Allow SMS Notifications", checked: true },
        { label: "Email Statements", checked: false },
        { label: "Service Reminders", checked: true },
        { label: "Marketing Communications", checked: false },
    ];

    return (
        <div className="space-y-6">
            <div>
                <SectionTitle
                    title="Communication Settings"
                    icon={<MessageCircle size={14} />}
                />
                <div className="mt-3 grid grid-cols-1 gap-1 sm:grid-cols-2">
                    {communicationSettings.map((item, i) => (
                        <label
                            key={i}
                            className="flex cursor-pointer items-center gap-2 rounded px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50"
                        >
                            <input
                                type="checkbox"
                                checked={item.checked}
                                readOnly
                                className="w-5 h-5 rounded-md border-gray-400 accent-blue-600"
                            />
                            <span className="font-medium">{item.label}</span>
                        </label>
                    ))}
                </div>
            </div>

            <div>
                <SectionTitle
                    title="Invoice & Payment Settings"
                    icon={<CreditCard size={14} />}
                />
                <div className="mt-3 grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-2">
                    <FormRow label="Payment Terms">
                        <select className="placeholder-gray-400 w-full rounded bg-gray-100 border border-gray-200 px-3 py-2 text-sm text-gray-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10">
                            <option>Net 30 Days</option>
                            <option>Net 15 Days</option>
                            <option>Net 60 Days</option>
                            <option>Due on Receipt</option>
                        </select>
                    </FormRow>

                    <FormRow label="Credit Limit">
                        <div className="rounded border border-gray-200 bg-gray-100 px-3 py-2 font-mono text-sm text-gray-700">
                            50,000
                        </div>
                    </FormRow>

                    <FormRow label="Currency">
                        <select className="placeholder-gray-400 w-full rounded bg-gray-100 border border-gray-200 px-3 py-2 text-sm text-gray-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10">
                            <option>AED</option>
                            <option>USD</option>
                        </select>
                    </FormRow>

                    <FormRow label="Tax Type">
                        <select className="placeholder-gray-400 w-full rounded bg-gray-100 border border-gray-200 px-3 py-2 text-sm text-gray-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10">
                            <option>VAT Inclusive</option>
                            <option>VAT Exclusive</option>
                            <option>No Tax</option>
                        </select>
                    </FormRow>

                    <FormRow label="Discount (%)">
                        <div className="rounded border border-gray-200 bg-gray-100 px-3 py-2 font-mono text-sm text-gray-700">
                            5
                        </div>
                    </FormRow>

                    <FormRow label="Loyalty Points Rate">
                        <div className="rounded border border-gray-200 bg-gray-100 px-3 py-2 text-sm text-gray-700">
                            1 point per 10 AED
                        </div>
                    </FormRow>
                </div>
            </div>

            <div>
                <SectionTitle
                    title="Notification Preferences"
                    icon={<Bell size={14} />}
                />
                <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-3">
                    {[
                        {
                            title: "Service Due",
                            desc: "Notify 7 days before scheduled service",
                            checked: true,
                        },
                        {
                            title: "Payment Reminder",
                            desc: "Send reminder for overdue invoices",
                            checked: true,
                        },
                        {
                            title: "Birthday Wishes",
                            desc: "Send birthday greeting on customer birthday",
                            checked: false,
                        },
                    ].map((item, i) => (
                        <div
                            key={i}
                            className="rounded border border-gray-200 bg-white p-3 transition-all hover:border-gray-300"
                        >
                            <div className="mb-1.5 flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={item.checked}
                                    readOnly
                                    className="w-5 h-5 rounded-md border-gray-400 accent-blue-600"
                                />
                                <span className="text-sm font-semibold text-gray-700">
                                    {item.title}
                                </span>
                            </div>
                            <p className="text-sm leading-relaxed text-gray-500">
                                {item.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

};

/* =========================================================
   SMALL COMPONENTS
========================================================= */

const SectionTitle = ({ title, icon }) => (
    <div className="flex items-center gap-2.5">
        <div className="h-px flex-1 bg-gray-200" />
        <div className="flex items-center gap-1.5 whitespace-nowrap">
            {icon && <span className="text-gray-400">{icon}</span>}
            <span className="text-sm font-medium uppercase tracking-wider text-gray-500">
                {title}
            </span>
        </div>
        <div className="h-px flex-1 bg-gray-200" />
    </div>
);

const FormRow = ({ label, children }) => (
    <div className="grid grid-cols-[100px_1fr] items-center gap-2">
        <label className="block text-sm font-medium text-gray-600">
            {label}
        </label>
        <div>{children}</div>
    </div>
);

const InfoItem = ({ label, value }) => (
    <span className="text-sm text-gray-500">
        <span className="font-medium text-gray-600">{label}:</span>{" "}
        <span className="text-gray-700">{value}</span>
    </span>
);

const StatusBadge = ({ icon, label, type }) => {
    const styles = {
        gold: "border-amber-200 bg-amber-50 text-amber-700",
        success: "border-emerald-200 bg-emerald-50 text-emerald-700",
        blue: "border-blue-200 bg-blue-50 text-blue-700",
    };
    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-bold ${styles[type]}`}
        >
            {icon}
            {label}
        </span>
    );
};

const StatBox = ({ label, value, type = "blue" }) => {
    const styles = {
        danger: "border-red-200 bg-red-50",
        warning: "border-amber-200 bg-amber-50",
        success: "border-emerald-200 bg-emerald-50",
        blue: "border-blue-200 bg-blue-50",
    };
    const vc = {
        danger: "text-red-600",
        warning: "text-amber-600",
        success: "text-emerald-600",
        blue: "text-blue-600",
    };
    return (
        <div className={`rounded border px-3 py-2 ${styles[type]}`}>
            <div className="text-sm font-medium opacity-60">
                {label}
            </div>
            <div className={`mt-0.5 text-lg font-bold ${vc[type]}`}>{value}</div>
        </div>
    );
};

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

export { DetailsTab, VehiclesTab, SettingsTab, SectionTitle, FormRow, InfoItem, StatusBadge, StatBox, FooterButton, ActionButton };
export default ContactView;
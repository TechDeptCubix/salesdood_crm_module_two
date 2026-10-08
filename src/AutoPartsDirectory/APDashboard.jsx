import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ClipboardList,
    ShoppingCart,
    List,
    Package,
    X,
    Search,
    Filter,
    RefreshCw,
    AlertCircle,
} from "lucide-react";

const PRIMARY = "#2563EB";

const dummyContacts = [
    { id: 1, name: "Vipul Sharma", phone: "0501234567", email: "vsharma@carfareaws.com", trn: "100234567800003", vin: "WAUZZZ8T1CA123451", organization: "CAR FARE AUTO WORKSHOP" },
    { id: 2, name: "Ahmed Al Mansoori", phone: "0559876543", email: "ahmed@emiratesauto.com", trn: "100987654300001", vin: "JTHBE46S0A0112345", organization: "Emirates Auto Services" },
    { id: 3, name: "Rajesh Patel", phone: "0567891234", email: "rajesh@gulfspareparts.com", trn: "100567891200005", vin: "WBA3B3G53ENS17590", organization: "Gulf Spare Parts Trading" },
    { id: 4, name: "Fatima Hassan", phone: "0501112233", email: "fatima@falconmotors.ae", trn: "100111223300009", vin: "SB1KE3K39NS002345", organization: "Falcon Motors LLC" },
    { id: 5, name: "Mohammed Al Rashid", phone: "0554443322", email: "m.rashid@speedgarage.com", trn: "100444332200007", vin: "KMHJ35A43AU123456", organization: "Speed Garage Workshop" },
    { id: 6, name: "Suresh Kumar", phone: "0509998877", email: "suresh@precisioncars.ae", trn: "100999887700002", vin: "5YJSA1E44GF123456", organization: "Precision Cars Service" },
];

const APDashboard = () => {
    const navigate = useNavigate();
    const [showEnquiry, setShowEnquiry] = useState(false);
    const [leadSource, setLeadSource] = useState("Walk-in");
    const [searchType, setSearchType] = useState("Telephone / Mobile");
    const [searchQuery, setSearchQuery] = useState("");
    const [phoneError, setPhoneError] = useState("");
    const [showDropdown, setShowDropdown] = useState(false);
    const [showCreatePopup, setShowCreatePopup] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);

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
        "$ Search",
    ];

    const searchPlaceholders = {
        "Telephone / Mobile": "Search by Mobile No...",
        "Person/Account Name": "Search by Person / Account Name...",
        "Organization Name": "Search by Organization Name...",
        "TRN": "Search by TRN...",
        "VIN": "Search by VIN...",
        "$ Search": "Search across all fields...",
    };

    const menuItems = [
        {
            title: "Task Assign",
            icon: ClipboardList,
            description: "Assign and manage tasks",
        },
        {
            title: "Enquiry / Sales",
            icon: ShoppingCart,
            description: "Create and manage enquiries",
            onClick: () => setShowEnquiry(true),
        },
        {
            title: "EnqList",
            icon: List,
            description: "View enquiry list",
        },
        {
            title: "Stock List",
            icon: Package,
            description: "View available stock",
        },
    ];

    const filteredContacts = searchQuery.length > 0
        ? dummyContacts.filter((c) => {
            const q = searchQuery.toLowerCase();
            switch (searchType) {
                case "Telephone / Mobile":
                    return c.phone.toLowerCase().includes(q);
                case "Person/Account Name":
                    return c.name.toLowerCase().includes(q);
                case "Organization Name":
                    return c.organization.toLowerCase().includes(q);
                case "TRN":
                    return c.trn.toLowerCase().includes(q);
                case "VIN":
                    return c.vin.toLowerCase().includes(q);
                case "$ Search":
                default:
                    return (
                        c.name.toLowerCase().includes(q) ||
                        c.phone.includes(q) ||
                        c.email.toLowerCase().includes(q) ||
                        c.trn.includes(q) ||
                        c.vin.toLowerCase().includes(q) ||
                        c.organization.toLowerCase().includes(q)
                    );
            }
        })
        : [];

    const handleSearchChange = (e) => {
        const isPhoneType = searchType === "Telephone / Mobile";
        const val = isPhoneType ? e.target.value.replace(/\D/g, "") : e.target.value;
        setSearchQuery(val);
        setActiveIndex(0);
        setShowCreatePopup(false);
        if (val.length === 0) {
            setPhoneError("");
            setShowDropdown(false);
            return;
        }
        if (isPhoneType) {
            if (val.length !== 10) {
                setPhoneError("Phone number must be exactly 10 digits");
                setShowDropdown(true);
                return;
            }
            setPhoneError("");
            setShowDropdown(false);
            const matched = dummyContacts.find((c) => c.phone === val);
            if (matched) {
                setShowEnquiry(false);
                navigate("/contactView", { state: { phone: "+971" + matched.phone } });
            } else {
                setShowCreatePopup(true);
            }
        } else {
            setPhoneError("");
            setShowDropdown(true);
        }
    };

    const handleSelectContact = (contact) => {
        setSearchQuery(contact.name);
        setShowDropdown(false);
        setShowEnquiry(false);
        navigate("/contactView", { state: { phone: "+971" + contact.phone } });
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
        setShowEnquiry(false);
        navigate("/contactRegistration", { state: { phone: "+971" + searchQuery } });
    };

    return (
        <div className="min-h-screen p-2">
            <div className="mx-auto max-w-7xl">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-xl font-semibold text-gray-800">Dashboard</h1>
                    <p className="mt-1 text-sm text-gray-500">Quick access to your sales and inventory modules</p>
                </div>

                {/* Menu Buttons */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.title}
                                type="button"
                                onClick={item.onClick}
                                className="group rounded-lg border border-gray-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-300 hover:shadow-md"
                            >
                                <div className="mb-4 flex items-center justify-between">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-gray-100 text-gray-600 transition group-hover:bg-blue-50 group-hover:text-blue-600">
                                        <Icon size={20} />
                                    </div>
                                </div>
                                <h2 className="text-sm font-semibold text-gray-800">{item.title}</h2>
                                <p className="mt-1 text-xs text-gray-500">{item.description}</p>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ========== ENQUIRY MODAL ========== */}
            {showEnquiry && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="mx-4 w-full max-w-2xl overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl">

                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                    <ShoppingCart size={20} />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-800">New Enquiry</h2>
                                    <p className="text-xs text-gray-400">Select lead source and fill customer details</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowEnquiry(false)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Lead Source */}
                        <div className="px-6 pt-5 pb-3">
                            <label className="mb-3 block text-sm font-semibold text-gray-700">Lead Source</label>
                            <div className="grid grid-cols-3 gap-2">
                                {leadSources.map((item) => (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => setLeadSource(item)}
                                        className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
                                            leadSource === item
                                                ? "border-blue-500 bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-500/20"
                                                : "border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300 hover:bg-gray-100"
                                        }`}
                                    >
                                        {item}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Search */}
                        <div className="px-6 pb-3 my-6">
                             {phoneError && (
                                <div className="mb-2 flex items-center gap-1.5 text-xs text-red-500">
                                    <AlertCircle size={12} />
                                    {phoneError}
                                </div>
                            )}
                            <div className="flex flex-col gap-2 sm:flex-row">
                                {searchType === "Telephone / Mobile" && (
                                    <div className="flex h-9 w-full items-center rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm font-medium text-gray-500 sm:w-[90px]">
                                        +971
                                    </div>
                                )}
                                <div className="relative flex-1">
                                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type={searchType === "Telephone / Mobile" ? "tel" : "text"}
                                        inputMode={searchType === "Telephone / Mobile" ? "numeric" : "text"}
                                        maxLength={searchType === "Telephone / Mobile" ? 10 : undefined}
                                        value={searchQuery}
                                        onChange={handleSearchChange}
                                        onBlur={handleSearchBlur}
                                        onKeyDown={handleSearchKeyDown}
                                        onFocus={() => { setActiveIndex(0); searchQuery.length >= 1 && setShowDropdown(true); }}
                                        placeholder={searchPlaceholders[searchType]}
                                        className={`placeholder-gray-400 w-full rounded-lg border bg-gray-50 pl-9 pr-3 py-2 text-sm text-gray-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 ${phoneError ? "border-red-400" : "border-gray-200"}`}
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
                                            <p className="text-xs text-gray-400 mt-1">{searchType === "Telephone / Mobile" ? 'Enter a full 10-digit mobile number to create a new contact' : 'Try a different search query'}</p>
                                        </div>
                                    )}
                                </div>
                                <button
                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-400 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                                    title="Reset"
                                    onClick={() => { setSearchQuery(""); setPhoneError(""); setShowDropdown(false); setShowCreatePopup(false); }}
                                >
                                    <RefreshCw size={14} />
                                </button>
                            </div>
                           
                        </div>

                        {/* Search Type Filter */}
                        <div className="flex flex-wrap items-center gap-1.5 px-6 pb-5 ">
                            <Filter size={12} className="mr-0.5 text-gray-400" />
                            {searchTypes.map((item) => (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => { setSearchType(item); setActiveIndex(0); setShowDropdown(searchQuery.length > 0); }}
                                    className={`rounded-md px-2 py-1 text-xs font-medium transition-all ${
                                        searchType === item
                                            ? "bg-gray-200 text-gray-700"
                                            : "text-gray-500 hover:bg-gray-100 hover:text-gray-600"
                                    }`}
                                >
                                    {item}
                                </button>
                            ))}
                        </div>

                       

                        
                    </div>
                </div>
            )}

            {/* ========== CREATE CONTACT POPUP ========== */}
            {showCreatePopup && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="mx-4 w-full max-w-sm rounded-xl border border-gray-200 bg-white p-6 shadow-2xl">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-gray-800">New Contact</h3>
                            <button
                                onClick={() => setShowCreatePopup(false)}
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                            >
                                <X size={16} />
                            </button>
                        </div>
                        <p className="mb-4 text-sm text-gray-600">
                            No matching contact found. Create a new contact?
                        </p>
                        <div className="mb-5 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-center">
                            <span className="font-mono text-sm font-semibold text-gray-800">+971{searchQuery}</span>
                        </div>
                        <div className="flex justify-end gap-2">
                            <button
                                onClick={() => setShowCreatePopup(false)}
                                className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 transition-all hover:bg-gray-100"
                            >
                                No
                            </button>
                            <button
                                onClick={handleCreateContact}
                                className="rounded-lg px-4 py-2 text-sm font-medium text-white transition-all hover:shadow-md"
                                style={{ backgroundColor: PRIMARY }}
                            >
                                Yes, Create
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
        </div>
    );
};

export default APDashboard;

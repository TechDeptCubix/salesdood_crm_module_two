import React, { useState, useRef } from 'react';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Select } from '../components/Select';


// Mock Initial Records matching the legacy application's table rows exactly
const initialBuildings = [
    {
        build_key: "P001",
        build_name: "Al Manarah",
        plotNo: "124-A",
        location: "Downtown Dubai",
        department: "R&K PROPERTIES",
        ownerName: "Sheikh Mansoor",
        developer: "Emaar Properties",
        propertyType: "Residential",
        projectCommunity: "Downtown Dubai",
        numFloors: "15",
        numUnits: "120",
        numParking: "200",
        numElevators: "4",
        yearBuilt: "2018",
        status: "Active",
        buildingCategory: "Freehold",
        address: "Sheikh Mohammed Bin Rashid Blvd",
        city: "Dubai",
        state: "Dubai",
        country: "UAE",
        postalCode: "",
        gpsCoordinates: "25.1972° N, 55.2744° E",
        municipalityNo: "MUN-2021-00452",
        makaniNumber: "12345 67890",
        landArea: "25000",
        builtUpArea: "45000",
        totalRentalArea: "35000",
        commonArea: "5000",
        facilities: "Gym, Pool, Garden, Security, Parking",
        maintenanceCompany: "Facility Masters LLC",
        securityCompany: "SecureTech Solutions",
        insuranceDetails: "AXA Insurance - Policy #AXA-BLD-2024-8921",
        utilityProviders: "DEWA (Electricity/Water), Emirates Gas",
        buildingManager: "Ahmed Al Rashid",
        contactNumber: "+971 50 123 4567",
        email: "building.management@almanarah.ae",
        notes: "Prime location building with full amenities. Annual maintenance contract renewed in Q1 2024.",
        landlord: "R&K Investment LLC",
        landlordAddress: "Business Bay, Tower B",
        landlordPhone: "+971 4 123 4567",
        landlordEmail: "info@rkproperties.ae",
        // Primary Account Settings
        depositAcc: "20060001", settlementAcc: "21030001", cashAcc: "11010001",
        pdcAcc: "11030001", vatOutputAcc: "20070001", vatInputAcc: "11110002",
        ejariFixedAmt: "250",
        // Income Account Settings
        rentIncome: "40020001", rentPrepaid: "20050001",
        serviceIncome: "40050002", servicePrepaid: "",
        ejariIncome: "", ejariPrepaid: "",
        commissionIncome: "", commissionPrepaid: "",
        parkingIncome: "", parkingPrepaid: "",
        othersIncome: "", othersPrepaid: "",
        rentMode: "Daily"
    },
    {
        build_key: "P002",
        build_name: "Blue2",
        plotNo: "55-C",
        location: "Marina Heights",
        department: "R&K PROPERTIES",
        ownerName: "Al Maktoum Trust",
        landlord: "Blue Properties Group",
        landlordAddress: "Dubai Marina",
        landlordPhone: "+971 4 987 6543",
        landlordEmail: "contact@blue2.ae",
        depositAcc: "20060001", settlementAcc: "21030001", cashAcc: "11010001",
        pdcAcc: "11030001", vatOutputAcc: "20070001", vatInputAcc: "11110002",
        ejariFixedAmt: "200",
        rentIncome: "40020001", rentPrepaid: "20060001",
        serviceIncome: "40050002", servicePrepaid: "",
        rentMode: "Monthly"
    }
];

const emptyFormState = {
    build_key: "", build_name: "", plotNo: "", location: "", department: "R&K PROPERTIES",
    ownerName: "", developer: "", propertyType: "Residential", projectCommunity: "",
    numFloors: "", numUnits: "", numParking: "", numElevators: "",
    yearBuilt: "", status: "Active", buildingCategory: "Freehold",
    address: "", city: "", state: "", country: "UAE", postalCode: "",
    gpsCoordinates: "", municipalityNo: "", makaniNumber: "",
    landArea: "", builtUpArea: "", totalRentalArea: "", commonArea: "",
    facilities: "", maintenanceCompany: "", securityCompany: "",
    insuranceDetails: "", utilityProviders: "",
    buildingManager: "", contactNumber: "", email: "",
    notes: "",
    landlord: "", landlordAddress: "", landlordPhone: "", landlordEmail: "",
    depositAcc: "", settlementAcc: "", cashAcc: "", pdcAcc: "", vatOutputAcc: "", vatInputAcc: "", ejariFixedAmt: "",
    rentIncome: "", rentPrepaid: "", serviceIncome: "", servicePrepaid: "", ejariIncome: "", ejariPrepaid: "",
    commissionIncome: "", commissionPrepaid: "", parkingIncome: "", parkingPrepaid: "", othersIncome: "", othersPrepaid: "",
    rentMode: "Monthly"
};

export default function BuildingRegister() {
    const [activeTab, setActiveTab] = useState('building_info'); // 'building_info' | 'account_setting'
    const [buildings, setBuildings] = useState(initialBuildings);
    const [formData, setFormData] = useState(emptyFormState);
    const [searchQuery, setSearchQuery] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [images, setImages] = useState([]);
    const [showImageViewer, setShowImageViewer] = useState(false);
    const fileInputRef = useRef(null);
    const cameraInputRef = useRef(null);

    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleFacilityToggle = (facility) => {
        setFormData(prev => {
            const facilities = prev.facilities ? prev.facilities.split(',').map(f => f.trim()).filter(Boolean) : [];
            const exists = facilities.includes(facility);
            const updated = exists
                ? facilities.filter(f => f !== facility)
                : [...facilities, facility];
            return { ...prev, facilities: updated.join(', ') };
        });
    };

    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files);
        const newImages = files.map(file => ({
            id: URL.createObjectURL(file),
            url: URL.createObjectURL(file),
            name: file.name
        }));
        setImages(prev => [...prev, ...newImages]);
        e.target.value = '';
    };

    const handleRemoveImage = (id) => {
        setImages(prev => prev.filter(img => img.id !== id));
    };

    const handleSelectRow = (building) => {
        setFormData(building);
        setIsEditing(true);
    };

    const handleCreateNew = () => {
        setFormData(emptyFormState);
        setIsEditing(false);
    };

    const handleSave = (e) => {
        e.preventDefault();
        if (!formData.build_key || !formData.build_name) {
            alert("Building Code and Building Name are mandatory structural parameters.");
            return;
        }

        if (isEditing) {
            setBuildings(prev => prev.map(b => b.build_key === formData.build_key ? formData : b));
        } else {
            // Avoid key duplication
            if (buildings.some(b => b.build_key === formData.build_key)) {
                alert("Building Code already exists.");
                return;
            }
            setBuildings(prev => [...prev, formData]);
        }
        handleCreateNew();
    };

    const handleDelete = (key) => {
        setConfirmDelete(key);
    };

    const filteredBuildings = buildings.filter(b =>
        b.build_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.build_key.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-slate-50/50 p-4 md:p-8 text-slate-800 font-sans">

            {/* Title & Top Bar Actions */}
            <div className=" mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Building Register</h1>
                    {/* <p className="text-sm text-slate-500">Configure core operational property data matrices and financial account routing</p> */}
                </div>

            </div>

            <div className=" mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left/Middle Column: Workspace Master Configuration Panels */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="!p-0 overflow-hidden">
                        {/* Dynamic Segmented Tab Header Control */}
                        <div className="flex border-b border-slate-200 bg-slate-50">
                            <button
                                onClick={() => setActiveTab('building_info')}
                                className={`flex-1 py-3.5 px-6 font-medium text-sm border-b-2 transition-all flex items-center justify-center gap-2 ${activeTab === 'building_info'
                                        ? 'border-blue-600 text-blue-600 bg-white font-semibold'
                                        : 'border-transparent text-slate-500 hover:text-slate-800'
                                    }`}
                            >
                                Building Information
                            </button>
                            <button
                                onClick={() => setActiveTab('account_setting')}
                                className={`flex-1 py-3.5 px-6 font-medium text-sm border-b-2 transition-all flex items-center justify-center gap-2 ${activeTab === 'account_setting'
                                        ? 'border-blue-600 text-blue-600 bg-white font-semibold'
                                        : 'border-transparent text-slate-500 hover:text-slate-800'
                                    }`}
                            >
                                Account Settings
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="p-6 space-y-6">

                            {/* TAB 1: BUILDING INFO */}
                            {activeTab === 'building_info' && (
                                <div className="space-y-6 animate-fadeIn">
                                    {/* Section 1: Basic Information */}
                                    <div>
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Basic Information</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <Input label="Building Code" id="build_key" value={formData.build_key} onChange={handleInputChange} placeholder="e.g., B001" disabled={isEditing} required />
                                            <Input label="Building Name" id="build_name" value={formData.build_name} onChange={handleInputChange} placeholder="e.g., Al Manarah" required />
                                            <Select label="Property Type" id="propertyType" value={formData.propertyType} onChange={handleInputChange}
                                                options={[
                                                    { value: "Residential", label: "Residential" },
                                                    { value: "Commercial", label: "Commercial" },
                                                    { value: "Mixed Use", label: "Mixed Use" },
                                                    { value: "Warehouse", label: "Warehouse" },
                                                    { value: "Villa", label: "Villa" }
                                                ]}
                                            />
                                            <Input label="Project/Community" id="projectCommunity" value={formData.projectCommunity} onChange={handleInputChange} placeholder="Community or project name" />
                                            <Input label="Owner" id="ownerName" value={formData.ownerName} onChange={handleInputChange} placeholder="Building owner/company" />
                                            <Input label="Developer" id="developer" value={formData.developer} onChange={handleInputChange} placeholder="Developer name" />
                                        </div>
                                    </div>

                                    {/* Image Capture & Upload */}
                                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 space-y-4">
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Building Images</h4>
                                        <div className="flex flex-wrap items-center gap-3">
                                            <input
                                                ref={cameraInputRef}
                                                type="file"
                                                accept="image/*"
                                                capture="environment"
                                                onChange={handleImageUpload}
                                                className="hidden"
                                            />
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/*"
                                                multiple
                                                onChange={handleImageUpload}
                                                className="hidden"
                                            />
                                            {/* <button
                                                type="button"
                                                onClick={() => cameraInputRef.current?.click()}
                                                className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-sm font-medium rounded-lg transition-all flex items-center gap-2"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                                Capture
                                            </button> */}
                                            <button
                                                type="button"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-sm font-medium rounded-lg transition-all flex items-center gap-2"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                                                Upload
                                            </button>
                                            {images.length > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => setShowImageViewer(true)}
                                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-all flex items-center gap-2 shadow-sm"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                                    View Images ({images.length})
                                                </button>
                                            )}
                                        </div>
                                        {images.length > 0 && (
                                            <div className="flex flex-wrap gap-2 pt-2">
                                                {images.map(img => (
                                                    <div key={img.id} className="relative group w-16 h-16 rounded-lg overflow-hidden border border-slate-200">
                                                        <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveImage(img.id)}
                                                            className="absolute top-0.5 right-0.5 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                                        >
                                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Section 2: Building Specifications */}
                                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 space-y-4">
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Building Specifications</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <Input label="Number of Floors" id="numFloors" type="number" value={formData.numFloors} onChange={handleInputChange} placeholder="Total floors" />
                                            <Input label="Number of Units" id="numUnits" type="number" value={formData.numUnits} onChange={handleInputChange} placeholder="Total apartments/offices/shops" />
                                            <Input label="Parking Spaces" id="numParking" type="number" value={formData.numParking} onChange={handleInputChange} placeholder="Total parking slots" />
                                            <Input label="Number of Elevators" id="numElevators" type="number" value={formData.numElevators} onChange={handleInputChange} placeholder="Total lifts" />
                                            <Input label="Year Built" id="yearBuilt" type="number" value={formData.yearBuilt} onChange={handleInputChange} placeholder="e.g., 2020" />
                                            <Select label="Status" id="status" value={formData.status} onChange={handleInputChange}
                                                options={[
                                                    { value: "Active", label: "Active" },
                                                    { value: "Under Construction", label: "Under Construction" },
                                                    { value: "Sold", label: "Sold" },
                                                    { value: "Closed", label: "Closed" }
                                                ]}
                                            />
                                            <Select label="Building Category" id="buildingCategory" value={formData.buildingCategory} onChange={handleInputChange}
                                                options={[
                                                    { value: "Freehold", label: "Freehold" },
                                                    { value: "Leasehold", label: "Leasehold" }
                                                ]}
                                            />
                                        </div>
                                    </div>

                                    {/* Section 3: Address Information */}
                                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 space-y-4">
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Address</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="md:col-span-2">
                                                <Input label="Address" id="address" value={formData.address} onChange={handleInputChange} placeholder="Full address" />
                                            </div>
                                            <Input label="City" id="city" value={formData.city} onChange={handleInputChange} placeholder="City" />
                                            <Input label="State/Province" id="state" value={formData.state} onChange={handleInputChange} placeholder="State/Province" />
                                            <Input label="Country" id="country" value={formData.country} onChange={handleInputChange} placeholder="Country" />
                                            <Input label="Postal Code" id="postalCode" value={formData.postalCode} onChange={handleInputChange} placeholder="ZIP/Postal code" />
                                            <div className="md:col-span-2">
                                                <Input label="GPS Coordinates" id="gpsCoordinates" value={formData.gpsCoordinates} onChange={handleInputChange} placeholder="Latitude & Longitude" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Section 4: Registration & Plot Info */}
                                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 space-y-4">
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Registration & Land Information</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <Input label="Municipality No" id="municipalityNo" value={formData.municipalityNo} onChange={handleInputChange} placeholder="Municipality registration number" />
                                            <Input label="Makani Number (UAE)" id="makaniNumber" value={formData.makaniNumber} onChange={handleInputChange} placeholder="Dubai Makani Number" />
                                            <Input label="Plot Number" id="plotNo" value={formData.plotNo} onChange={handleInputChange} placeholder="Plot/Land number" />
                                            <Input label="Land Area (sq ft)" id="landArea" type="number" value={formData.landArea} onChange={handleInputChange} placeholder="Plot size" />
                                            <Input label="Built-up Area (sq ft)" id="builtUpArea" type="number" value={formData.builtUpArea} onChange={handleInputChange} placeholder="Total built-up area" />
                                            <Input label="Total Rental Area (sq ft)" id="totalRentalArea" type="number" value={formData.totalRentalArea} onChange={handleInputChange} placeholder="Rentable area" />
                                            <Input label="Common Area (sq ft)" id="commonArea" type="number" value={formData.commonArea} onChange={handleInputChange} placeholder="Common area size" />
                                        </div>
                                    </div>

                                    {/* Section 5: Facilities & Management */}
                                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 space-y-4">
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Facilities & Management</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="md:col-span-2">
                                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Facilities</label>
                                                <div className="flex flex-wrap gap-6">
                                                    {["Gym", "Pool", "Garden", "Security"].map(facility => {
                                                        const facilities = formData.facilities ? formData.facilities.split(',').map(f => f.trim()) : [];
                                                        return (
                                                            <label key={facility} className="flex items-center gap-2 cursor-pointer group">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={facilities.includes(facility)}
                                                                    onChange={() => handleFacilityToggle(facility)}
                                                                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer"
                                                                />
                                                                <span className="text-sm text-slate-700 group-hover:text-slate-900 font-medium">{facility}</span>
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                            <Input label="Maintenance Company" id="maintenanceCompany" value={formData.maintenanceCompany} onChange={handleInputChange} placeholder="Service provider" />
                                            <Input label="Security Company" id="securityCompany" value={formData.securityCompany} onChange={handleInputChange} placeholder="Security contractor" />
                                            <div className="md:col-span-2">
                                                <Input label="Insurance Details" id="insuranceDetails" value={formData.insuranceDetails} onChange={handleInputChange} placeholder="Policy information" />
                                            </div>
                                            <div className="md:col-span-2">
                                                <Input label="Utility Providers" id="utilityProviders" value={formData.utilityProviders} onChange={handleInputChange} placeholder="Electricity, Water, Gas" />
                                            </div>
                                            <Input label="Building Manager" id="buildingManager" value={formData.buildingManager} onChange={handleInputChange} placeholder="Property manager" />
                                            <Input label="Contact Number" id="contactNumber" value={formData.contactNumber} onChange={handleInputChange} placeholder="Manager phone" />
                                            <div className="md:col-span-2">
                                                <Input label="Email" id="email" type="email" value={formData.email} onChange={handleInputChange} placeholder="Building email" />
                                            </div>
                                        </div>
                                    </div>

                                    

                                    {/* Sub Section Container: Landlord Details */}
                                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 space-y-4">
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Landlord Reference Matrix</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <Input label="Landlord Legal Name" id="landlord" value={formData.landlord} onChange={handleInputChange} />
                                            <Input label="Landlord Phone" id="landlordPhone" value={formData.landlordPhone} onChange={handleInputChange} placeholder="+971" />
                                            <div className="md:col-span-2">
                                                <Input label="Landlord Corporate Address" id="landlordAddress" value={formData.landlordAddress} onChange={handleInputChange} />
                                            </div>
                                            <div className="md:col-span-2">
                                                <Input label="Landlord Business E-mail" id="landlordEmail" type="email" value={formData.landlordEmail} onChange={handleInputChange} placeholder="name@domain.com" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Section 6: Notes */}
                                    <div>
                                        <Input label="Notes" id="notes" value={formData.notes} onChange={handleInputChange} placeholder="Remarks" />
                                    </div>
                                </div>
                            )}

                            {/* TAB 2: ACCOUNT SETTINGS ROUTING */}
                            {activeTab === 'account_setting' && (
                                <div className="space-y-6 animate-fadeIn">

                                    {/* Primary General Ledger Mappings */}
                                    <div>
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Primary Accounts Settings</h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                            <Input label="Deposit A/C" id="depositAcc" value={formData.depositAcc} onChange={handleInputChange} placeholder="20060001" />
                                            <Input label="Settlement A/C" id="settlementAcc" value={formData.settlementAcc} onChange={handleInputChange} placeholder="21030001" />
                                            <Input label="Cash A/C" id="cashAcc" value={formData.cashAcc} onChange={handleInputChange} placeholder="11010001" />
                                            <Input label="PDC A/C" id="pdcAcc" value={formData.pdcAcc} onChange={handleInputChange} placeholder="11030001" />
                                            <Input label="VAT Output A/C" id="vatOutputAcc" value={formData.vatOutputAcc} onChange={handleInputChange} placeholder="20070001" />
                                            <Input label="VAT Input A/C" id="vatInputAcc" value={formData.vatInputAcc} onChange={handleInputChange} placeholder="11110002" />
                                            <Input label="Ejari Fixed Amt (AED)" id="ejariFixedAmt" type="number" value={formData.ejariFixedAmt} onChange={handleInputChange} placeholder="250" />
                                        </div>
                                    </div>

                                    <hr className="border-slate-200" />

                                    {/* Operational Ledger Income Allocation Columns */}
                                    <div>
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Income & Deferral Account Configuration</h4>
                                        <div className="space-y-3">
                                            {/* Grid Row Header */}
                                            <div className="hidden sm:grid grid-cols-3 gap-4 text-xs font-semibold text-slate-400 uppercase tracking-wider px-1">
                                                <div>Revenue Stream</div>
                                                <div>Income A/C Map</div>
                                                <div>Prepaid / Deferred A/C Map</div>
                                            </div>

                                            {[
                                                { label: "Rent Matrix", incId: "rentIncome", prepId: "rentPrepaid" },
                                                { label: "Service Surcharges", incId: "serviceIncome", prepId: "servicePrepaid" },
                                                { label: "Ejari Processing", incId: "ejariIncome", prepId: "ejariPrepaid" },
                                                { label: "Brokerage Commission", incId: "commissionIncome", prepId: "commissionPrepaid" },
                                                { label: "Parking Space Assets", incId: "parkingIncome", prepId: "parkingPrepaid" },
                                                { label: "Auxiliary / Others", incId: "othersIncome", prepId: "othersPrepaid" }
                                            ].map((row, idx) => (
                                                <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center bg-slate-50/50 p-2 sm:p-0 rounded-lg sm:bg-transparent">
                                                    <span className="text-xs font-medium text-slate-700 sm:pl-1">{row.label}</span>
                                                    <Input id={row.incId} value={formData[row.incId]} onChange={handleInputChange} placeholder="Income G/L Code" />
                                                    <Input id={row.prepId} value={formData[row.prepId]} onChange={handleInputChange} placeholder="Prepaid G/L Code" />
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <hr className="border-slate-200" />

                                    {/* Rent Operational Mode Toggle */}
                                    <div className="bg-blue-50/40 border border-blue-100 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                        <div>
                                            <h4 className="text-sm font-semibold text-blue-900">Rent Operational Billing Mode</h4>
                                            <p className="text-xs text-blue-600/80">Establishes the default runtime interval calculations for leases mapped to this entity.</p>
                                        </div>
                                        <div className="flex items-center gap-4 bg-white p-1.5 rounded-lg border border-blue-200 shadow-2xs">
                                            {["Monthly", "Daily"].map((mode) => (
                                                <label key={mode} className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider cursor-pointer transition-all ${formData.rentMode === mode ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
                                                    }`}>
                                                    <input
                                                        type="radio" name="rentMode" value={mode}
                                                        checked={formData.rentMode === mode}
                                                        onChange={(e) => setFormData(prev => ({ ...prev, rentMode: e.target.value }))}
                                                        className="sr-only"
                                                    />
                                                    {mode}
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                </div>
                            )}

                            {/* Action Save Control Dock */}
                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={handleCreateNew}
                                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors"
                                >
                                    Clear Fields
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-all shadow-sm"
                                >
                                    {isEditing ? "Apply Schema Changes" : "Commit New Record"}
                                </button>
                            </div>
                        </form>
                    </Card>
                </div>

                {/* Right Column: Database Grid Real-Time Overview Record Feed */}
                <div className="lg:col-span-1 space-y-4">
                    <Card className="!p-4 flex flex-col h-full max-h-[720px]">
                        <div className="mb-3">
                            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Committed Entities</h3>
                            <p className="text-xs text-slate-400">Search and select active records below to initialize direct configuration payload adjustments.</p>
                        </div>

                        {/* Search Sub-component */}
                        <div className="relative mb-3">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                            </span>
                            <input
                                type="text"
                                placeholder="Search by code or name..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-slate-100 border-none rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                            />
                        </div>

                        {/* Scrollable Mini-Cards instead of an unreadable wide data table */}
                        <div className="overflow-y-auto flex-1 space-y-2.5 pr-1">
                            {filteredBuildings.length === 0 ? (
                                <div className="text-center py-8 text-xs text-slate-400">No matching buildings found.</div>
                            ) : (
                                filteredBuildings.map((building) => (
                                    <div
                                        key={building.build_key}
                                        onClick={() => handleSelectRow(building)}
                                        className={`p-3.5 rounded-xl border transition-all cursor-pointer relative group ${formData.build_key === building.build_key
                                                ? 'bg-blue-50/70 border-blue-300 ring-1 ring-blue-300'
                                                : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                                            }`}
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <div>
                                                <span className="text-[10px] font-bold tracking-widest text-blue-600 uppercase bg-blue-100/60 px-1.5 py-0.5 rounded">
                                                    {building.build_key}
                                                </span>
                                                <h4 className="text-sm font-semibold text-slate-800 mt-1">{building.build_name}</h4>
                                            </div>

                                            {/* Inline Record Erasure */}
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); handleDelete(building.build_key); }}
                                                className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 p-1 rounded transition-all"
                                                title="Delete record"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-2 gap-y-1.5 gap-x-2 pt-2 mt-2 border-t border-slate-100 text-[11px] text-slate-500">
                                            <div><strong className="text-slate-400 font-normal">Plot:</strong> {building.plotNo || 'N/A'}</div>
                                            <div><strong className="text-slate-400 font-normal">Type:</strong> {building.propertyType || 'N/A'}</div>
                                            <div><strong className="text-slate-400 font-normal">Units:</strong> {building.numUnits || 'N/A'}</div>
                                            <div><strong className="text-slate-400 font-normal">Status:</strong> {building.status || 'N/A'}</div>
                                            <div className="col-span-2 truncate"><strong className="text-slate-400 font-normal">Location:</strong> {building.city || building.location || 'N/A'}</div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>
                </div>

            </div>

            {/* Image Viewer Modal */}
            {showImageViewer && (
                <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setShowImageViewer(false)}>
                    <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                            <h3 className="font-bold text-slate-800">Building Images ({images.length})</h3>
                            <button
                                type="button"
                                onClick={() => setShowImageViewer(false)}
                                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-all"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-6">
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                {images.map(img => (
                                    <div key={img.id} className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-square">
                                        <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <p className="text-xs text-white truncate">{img.name}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveImage(img.id)}
                                            className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-7 h-7 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-lg"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => { setImages([]); setShowImageViewer(false); }}
                                className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            >
                                Remove All
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowImageViewer(false)}
                                className="px-5 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-all shadow-sm"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
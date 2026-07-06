import React, { useState, useMemo } from 'react';
import {
    Building2,
    Search,
    Printer,
    UserPlus,
    CalendarCheck,
    PenSquare,
    Plus,
    AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { initialUnits, buildingsMap, buildingTypes, defaultUnitForm } from '../data/unitData';
import StatusBadge from '../components/StatusBadge';
import MetricCard from '../components/MetricCard';
import Toast from '../components/Toast';
import UnitFormPage from '../components/UnitFormPage';

const RentalUnitDashboard = ({
    units,
    selectedBuilding,
    setSelectedBuilding,
    selectedBuildingType,
    setSelectedBuildingType,
    selectedStatus,
    setSelectedStatus,
    searchTerm,
    setSearchTerm,
    highlightedRowId,
    setHighlightedRowId,
    onOpenForm,
    showToast,
    toastMessage,
    closeToast,
}) => {
    const metrics = useMemo(() => {
        const total = units.length;
        const vacant = units.filter(u => u.status === "OPEN").length;
        const occupied = units.filter(u => u.status === "OCCUPIED").length;
        const maintenance = units.filter(u => u.status === "MAINTENANCE").length;
        const totalValue = units.reduce((acc, curr) => acc + parseFloat(curr.current_rent || 0), 0);
        return { total, vacant, occupied, maintenance, totalValue };
    }, [units]);

    const filteredUnits = useMemo(() => {
        return units.filter(unit => {
            const building = buildingsMap[unit.building_id];
            const matchesBuilding = selectedBuilding === "ALL" || unit.building_id === selectedBuilding;
            const matchesBuildingType = selectedBuildingType === "All" || (building && building.type === selectedBuildingType);
            const matchesStatus = selectedStatus === "ALL" || unit.status === selectedStatus;
            const matchesSearch = searchTerm === "" ||
                unit.unit_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                unit.building_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                unit.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                unit.type.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesBuilding && matchesBuildingType && matchesStatus && matchesSearch;
        });
    }, [units, selectedBuilding, selectedBuildingType, selectedStatus, searchTerm]);

    const navigate = useNavigate()
    const onTenantRegistration = () => {
        showToast("Directing user to tenant registration schema onboarder...")
        navigate('/tenantRegister')
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50/50 text-slate-800">
            <div className="mt-6 text-gray-700 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Rental Units Dashboard</h2>
                </div>
                <div className="flex gap-2.5 items-center justify-center">
                    <button
                        onClick={onTenantRegistration}
                        className="w-full sm:w-auto px-5 py-2.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 hover:text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 border border-slate-700"
                    >
                        <UserPlus className="w-4 h-4" />
                        Tenant Registration
                    </button>
                    <button
                        onClick={() => showToast("Opening Lease Reservation Workflow Panel...")}
                        className="w-full sm:w-auto px-5 py-2.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 hover:text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 border border-slate-700"
                    >
                        <CalendarCheck className="w-4 h-4" />
                        New Booking
                    </button>
                    <button
                        onClick={() => onOpenForm("add")}
                        className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md shadow-emerald-500/10 transition-all flex items-center justify-center gap-2"
                    >
                        <Plus className="w-4 h-4" />
                        New Unit Entry
                    </button>
                </div>
            </div>

            <section className="py-4">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        <MetricCard title="Total Units" value={metrics.total} color="slate" />
                        <MetricCard title="Open (Vacant)" value={metrics.vacant} color="emerald" />
                        <MetricCard title="Occupied" value={metrics.occupied} color="blue" />
                        <MetricCard title="In Maintenance" value={metrics.maintenance} color="amber" />
                        <MetricCard title="Total Projected Rent" value={metrics.totalValue} gradient />
                    </div>
                </div>
            </section>

            <main className="flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col">
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm mb-6">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 flex-1">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Building Code</label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                                        <Building2 className="w-3.5 h-3.5" />
                                    </span>
                                    <select
                                        value={selectedBuilding}
                                        onChange={(e) => setSelectedBuilding(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all cursor-pointer"
                                    >
                                        <option value="ALL">All Active Buildings</option>
                                        <option value="P001">P001 (Al Manarah)</option>
                                        <option value="P002">P002 (Blue2)</option>
                                        <option value="P003">P003 (Business Tower)</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Building Type</label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                                        <Building2 className="w-3.5 h-3.5" />
                                    </span>
                                    <select
                                        value={selectedBuildingType}
                                        onChange={(e) => setSelectedBuildingType(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all cursor-pointer"
                                    >
                                        {buildingTypes.map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Operational Status</label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                                        <AlertCircle className="w-3.5 h-3.5" />
                                    </span>
                                    <select
                                        value={selectedStatus}
                                        onChange={(e) => setSelectedStatus(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all cursor-pointer"
                                    >
                                        <option value="ALL">All Available Statuses</option>
                                        <option value="OPEN">AVAILABLE (OPEN)</option>
                                        <option value="OCCUPIED">OCCUPIED</option>
                                        <option value="MAINTENANCE">UNDER MAINTENANCE</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Global Unit Search</label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                                        <Search className="w-3.5 h-3.5" />
                                    </span>
                                    <input
                                        type="text"
                                        placeholder="Search by ID, location, or unit details..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => window.print()}
                                className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-xl transition-all flex items-center gap-2 border border-slate-200"
                            >
                                <Printer className="w-4 h-4" />
                                Print Index
                            </button>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm flex-1 flex flex-col overflow-hidden">
                    <div className="flex-1 overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className='bg-slate-200/60'>
                                <tr className="bg-slate-50/50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                    <th className="py-4 px-6 text-center w-12">Sl No</th>
                                    <th className="py-4 px-4">Building ID</th>
                                    <th className="py-4 px-4">Building Name</th>
                                    <th className="py-4 px-4">Unit ID</th>
                                    <th className="py-4 px-4">Type</th>
                                    <th className="py-4 px-4">Status</th>
                                    <th className="py-4 px-4">Details</th>
                                    <th className="py-4 px-4">Location</th>
                                    <th className="py-4 px-4">Rent Availability</th>
                                    <th className="py-4 px-4">Available From</th>
                                    <th className="py-4 px-4 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredUnits.length === 0 ? (
                                    <tr>
                                        <td colSpan="11" className="py-12 text-center text-sm text-slate-400 font-medium">
                                            No assets match current configuration query.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredUnits.map((unit, idx) => {
                                        const isHighlighted = highlightedRowId === unit.id;
                                        return (
                                            <tr
                                                key={unit.id}
                                                onClick={() => setHighlightedRowId(unit.id)}
                                                className={`group hover:bg-blue-50/30 cursor-pointer transition-all ${isHighlighted ? 'bg-blue-50/70 font-medium' : ''
                                                    }`}
                                            >
                                                <td className="py-4 px-6 text-center text-xs text-slate-400">
                                                    <span className="text-blue-600">
                                                        {idx + 1}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-4 text-sm font-semibold text-slate-700">{unit.building_id}</td>
                                                <td className="py-4 px-4 text-sm text-slate-600">
                                                    {buildingsMap[unit.building_id]?.name || '-'}
                                                </td>
                                                <td className="py-4 px-4 text-sm">
                                                    <span className="font-mono bg-slate-100 text-slate-800 px-2 py-0.5 rounded text-xs border border-slate-200">
                                                        {unit.unit_id}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-4 text-sm text-slate-600">{unit.type}</td>
                                                <td className="py-4 px-4 text-sm">
                                                    <StatusBadge status={unit.status} />
                                                </td>
                                                <td className="py-4 px-4 text-sm text-slate-500 max-w-[150px] truncate" title={unit.details}>{unit.details || '-'}</td>
                                                <td className="py-4 px-4 text-sm text-slate-600">{unit.location || '-'}</td>
                                                <td className="py-4 px-4 text-sm font-semibold">
                                                    <span className={unit.status === 'OPEN' ? 'text-emerald-600' : 'text-slate-500'}>
                                                        {unit.status === 'OPEN' ? `AED ${parseFloat(unit.current_rent).toLocaleString()} / VACANT` : unit.rent_availability}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-4 text-sm text-slate-500">{unit.available_from}</td>
                                                <td className="py-4 px-4 text-center">
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); onOpenForm("edit", unit); }}
                                                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-[10px] uppercase tracking-wider rounded-lg transition-all flex items-center gap-1.5 mx-auto shadow-sm"
                                                    >
                                                        <PenSquare className="w-3 h-3" />
                                                        Edit
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>

            {toastMessage && (
                <Toast message={toastMessage} onClose={closeToast} />
            )}
        </div>
    );
};

const RentalUnitDashboardWrapper = () => {
    const [units, setUnits] = useState(initialUnits);
    const [selectedBuilding, setSelectedBuilding] = useState("ALL");
    const [selectedBuildingType, setSelectedBuildingType] = useState("All");
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [searchTerm, setSearchTerm] = useState("");
    const [highlightedRowId, setHighlightedRowId] = useState(1);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formMode, setFormMode] = useState("add");
    const [formState, setFormState] = useState(defaultUnitForm);
    const [toastMessage, setToastMessage] = useState(null);

    const showToast = (msg) => {
        setToastMessage(msg);
    };

    const closeToast = () => {
        setToastMessage(null);
    };

    const handleSaveUnit = (formData) => {
        if (formMode === "add") {
            if (units.some(u => u.unit_id.toLowerCase() === formData.unit_id.toLowerCase())) {
                alert("A Unit with this Unit ID already exists.");
                return;
            }

            const newRecord = {
                ...formData,
                id: Date.now(),
                rent_availability: formData.status === "OPEN" ? "0.000 VACANT" : formData.status === "OCCUPIED" ? "Rented" : "Maintenance",
                available_from: formData.status === "OPEN" ? "Available" : formData.status === "OCCUPIED" ? "Rented" : "Under Maintenance"
            };

            setUnits([...units, newRecord]);
            showToast(`Successfully registered new unit: ${formData.unit_id}`);
        } else {
            const updated = units.map(u => {
                if (u.id === formData.id) {
                    return {
                        ...formData,
                        rent_availability: formData.status === "OPEN" ? "0.000 VACANT" : formData.status === "OCCUPIED" ? "Rented" : "Maintenance",
                        available_from: formData.status === "OPEN" ? "Available" : formData.status === "OCCUPIED" ? "Rented" : "Under Maintenance"
                    };
                }
                return u;
            });
            setUnits(updated);
            showToast(`Updated details for unit: ${formData.unit_id}`);
        }
        setIsFormOpen(false);
    };

    const handleOpenForm = (mode, data) => {
        setFormMode(mode);
        if (mode === "add") {
            setFormState({
                ...defaultUnitForm,
                unit_id: `${selectedBuilding !== "ALL" ? selectedBuilding : "P001"}-${Math.floor(100 + Math.random() * 900)}`
            });
        } else {
            setFormState({ ...data });
        }
        setIsFormOpen(true);
    };

    const handleCloseForm = () => {
        setIsFormOpen(false);
    };

    if (isFormOpen) {
        return (
            <>
                <UnitFormPage
                    onClose={handleCloseForm}
                    onSave={handleSaveUnit}
                    mode={formMode}
                    initialData={formState}
                />
                {toastMessage && (
                    <Toast message={toastMessage} onClose={closeToast} />
                )}
            </>
        );
    }

    return <RentalUnitDashboard
        units={units}
        selectedBuilding={selectedBuilding}
        setSelectedBuilding={setSelectedBuilding}
        selectedBuildingType={selectedBuildingType}
        setSelectedBuildingType={setSelectedBuildingType}
        selectedStatus={selectedStatus}
        setSelectedStatus={setSelectedStatus}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        highlightedRowId={highlightedRowId}
        setHighlightedRowId={setHighlightedRowId}
        onOpenForm={handleOpenForm}
        showToast={showToast}
        toastMessage={toastMessage}
        closeToast={closeToast}
    />;
};

export default RentalUnitDashboardWrapper;

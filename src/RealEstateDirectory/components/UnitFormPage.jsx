import { useState, useEffect, useRef } from 'react';
import {
    X, CloudUpload, Layers, Home, ChevronLeft, Plus, Minus,
    Image as ImageIcon, MapPin, LocateFixed, Trash2, Search, ExternalLink,
} from 'lucide-react';
import { defaultUnitForm } from '../data/unitData';

const UnitFormPage = ({ onClose, onSave, mode, initialData }) => {
    const [formState, setFormState] = useState(initialData || defaultUnitForm);
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [locating, setLocating] = useState(false);
    const [locationError, setLocationError] = useState('');
    const [addressInput, setAddressInput] = useState('');
    const [geocoding, setGeocoding] = useState(false);
    const imageInputRef = useRef(null);

    useEffect(() => {
        if (initialData) {
            setFormState(initialData);
        }
    }, [initialData]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formState.unit_id) {
            alert("Please input a valid Unit ID");
            return;
        }
        onSave(formState);
    };

    const updateField = (field, value) => {
        setFormState({ ...formState, [field]: value });
    };

    const updateNestedField = (parent, field, value) => {
        setFormState({
            ...formState,
            [parent]: {
                ...formState[parent],
                [field]: value
            }
        });
    };

    /* ---------------- Image upload ---------------- */

    const handleImageSelect = (e) => {
        const files = e.target.files;
        if (!files?.length) return;
        const newImages = Array.from(files).map((f) => ({
            id: `${Date.now()}-${Math.random()}`,
            url: URL.createObjectURL(f),
            name: f.name,
            file: f,
        }));
        setFormState((f) => ({
            ...f,
            unit_images: [...(f.unit_images || []), ...newImages],
        }));
        e.target.value = '';
    };

    const removeImage = (id) => {
        setFormState((f) => ({
            ...f,
            unit_images: (f.unit_images || []).filter((img) => img.id !== id),
        }));
    };

    /* ---------------- Location ---------------- */

    const useCurrentLocation = () => {
        if (!navigator.geolocation) {
            setLocationError('Geolocation is not supported by this browser.');
            return;
        }
        setLocating(true);
        setLocationError('');
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setFormState((f) => ({
                    ...f,
                    location: {
                        lat: pos.coords.latitude,
                        lng: pos.coords.longitude,
                    },
                }));
                setLocating(false);
            },
            (err) => {
                setLocationError(err.message || 'Unable to fetch location.');
                setLocating(false);
            }
        );
    };

    const clearLocation = () => {
        setFormState((f) => ({ ...f, location: null }));
        setAddressInput('');
    };

    const searchAddress = async () => {
        if (!addressInput.trim()) return;
        setGeocoding(true);
        setLocationError('');
        try {
            // Nominatim (OpenStreetMap) — free, no API key required.
            // Please keep lookups light per their usage policy: https://operations.osmfoundation.org/policies/nominatim/
            const res = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(addressInput)}`
            );
            const data = await res.json();
            if (data && data.length > 0) {
                const { lat, lon, display_name } = data[0];
                setFormState((f) => ({
                    ...f,
                    location: { lat: parseFloat(lat), lng: parseFloat(lon), address: display_name },
                }));
            } else {
                setLocationError('No results found for that address.');
            }
        } catch (err) {
            setLocationError('Failed to search address. Please try again.');
        } finally {
            setGeocoding(false);
        }
    };

    const loc = formState.location;
    const mapEmbedUrl = loc
        ? `https://www.openstreetmap.org/export/embed.html?bbox=${loc.lng - 0.004}%2C${loc.lat - 0.003}%2C${loc.lng + 0.004}%2C${loc.lat + 0.003}&layer=mapnik&marker=${loc.lat}%2C${loc.lng}`
        : null;
    const googleMapsUrl = loc ? `https://www.google.com/maps?q=${loc.lat},${loc.lng}` : null;

    // Helper for checkbox fields
    const CheckboxField = ({ label, field, parent = null }) => (
        <label className="flex items-center gap-2.5 cursor-pointer group">
            <input
                type="checkbox"
                checked={parent ? formState[parent]?.[field] : formState[field]}
                onChange={(e) => {
                    if (parent) {
                        updateNestedField(parent, field, e.target.checked);
                    } else {
                        updateField(field, e.target.checked);
                    }
                }}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer"
            />
            <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">{label}</span>
        </label>
    );

    // Helper for input fields with consistent styling
    const InputField = ({ label, field, type = "text", placeholder = "", parent = null, step = null, disabled = false, required = false, options = null }) => (
        <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                {label}
                {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            {options ? (
                <select
                    value={parent ? formState[parent]?.[field] || '' : formState[field] || ''}
                    onChange={(e) => {
                        if (parent) {
                            updateNestedField(parent, field, e.target.value);
                        } else {
                            updateField(field, e.target.value);
                        }
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 cursor-pointer"
                >
                    <option value="">Select {label}</option>
                    {options.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                    ))}
                </select>
            ) : (
                <input
                    type={type}
                    value={parent ? formState[parent]?.[field] || '' : formState[field] || ''}
                    onChange={(e) => {
                        const val = type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value;
                        if (parent) {
                            updateNestedField(parent, field, val);
                        } else {
                            updateField(field, val);
                        }
                    }}
                    placeholder={placeholder}
                    disabled={disabled}
                    required={required}
                    step={step}
                    className={`w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                />
            )}
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50/50 flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center gap-2.5 mx-6 mt-4">
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Units Master</h2>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="group flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow hover:border-sky-500 hover:bg-sky-50 hover:text-sky-600 transition-all"
                    >
                        <ChevronLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
                        Back
                    </button>

                </div>
            </div>

            <div className="flex-1 overflow-y-auto">
                <form onSubmit={handleSubmit} className="mx-auto py-4 px-4 ">
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-6 space-y-6">
                            {/* Unit Identifier + Image + Location */}
                            <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
                                {/* Unit Identifier */}
                                <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-2xl p-4 flex flex-col justify-center">
                                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest block">Unit Identifier Key</span>
                                    <input
                                        type="text"
                                        required
                                        value={formState.unit_id}
                                        onChange={(e) => updateField('unit_id', e.target.value)}
                                        placeholder="P001-101"
                                        disabled={mode === "edit"}
                                        className="bg-transparent border-b border-slate-300 font-mono text-xl font-bold text-emerald-800 focus:outline-none focus:border-emerald-500 mt-1 placeholder-emerald-800/40 py-0.5 disabled:opacity-75 w-full"
                                    />
                                </div>

                                {/* Image upload */}
                                {/* <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                            <ImageIcon size={12} />
                                            Unit Images
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => imageInputRef.current?.click()}
                                            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                                        >
                                            <Plus size={13} />
                                            Add
                                        </button>
                                        <input
                                            ref={imageInputRef}
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            className="hidden"
                                            onChange={handleImageSelect}
                                        />
                                    </div>

                                    {(formState.unit_images || []).length === 0 ? (
                                        <button
                                            type="button"
                                            onClick={() => imageInputRef.current?.click()}
                                            className="w-full h-16 rounded-xl border border-dashed border-slate-300 text-xs text-slate-400 hover:border-blue-400 hover:text-blue-500 transition-colors"
                                        >
                                            No images yet — click to upload
                                        </button>
                                    ) : (
                                        <div className="flex flex-wrap gap-2">
                                            {formState.unit_images.map((img) => (
                                                <div key={img.id} className="relative group w-14 h-14 rounded-lg overflow-hidden border border-slate-200">
                                                    <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeImage(img.id)}
                                                        className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                                                    >
                                                        <Trash2 size={14} className="text-white" />
                                                    </button>
                                                </div>
                                            ))}
                                            <button
                                                type="button"
                                                onClick={() => imageInputRef.current?.click()}
                                                className="w-14 h-14 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-slate-400 hover:border-blue-400 hover:text-blue-500 transition-colors"
                                            >
                                                <Plus size={16} />
                                            </button>
                                        </div>
                                    )}
                                </div> */}

                                {/* Location */}
                                {/* <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                            <MapPin size={12} />
                                            Location
                                        </span>
                                        {loc && (
                                            <button
                                                type="button"
                                                onClick={clearLocation}
                                                className="text-xs font-semibold text-slate-400 hover:text-rose-500 flex items-center gap-1"
                                            >
                                                <Trash2 size={12} />
                                                Clear
                                            </button>
                                        )}
                                    </div>

                                    <div className="flex gap-1.5 mb-1.5">
                                        <input
                                            type="text"
                                            value={addressInput}
                                            onChange={(e) => setAddressInput(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    searchAddress();
                                                }
                                            }}
                                            placeholder="Type an address..."
                                            className="flex-1 min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500"
                                        />
                                        <button
                                            type="button"
                                            onClick={searchAddress}
                                            disabled={geocoding || !addressInput.trim()}
                                            className="shrink-0 rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-2.5 flex items-center justify-center transition-colors disabled:opacity-50"
                                            title="Find address"
                                        >
                                            <Search size={14} />
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-2 my-1.5">
                                        <span className="h-px flex-1 bg-slate-200" />
                                        <span className="text-[10px] font-semibold text-slate-400 uppercase">or</span>
                                        <span className="h-px flex-1 bg-slate-200" />
                                    </div>

                                    <button
                                        type="button"
                                        onClick={useCurrentLocation}
                                        disabled={locating}
                                        className="w-full rounded-lg border border-slate-200 bg-white hover:border-blue-400 hover:text-blue-600 text-slate-500 text-xs font-semibold py-2 flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                                    >
                                        <LocateFixed size={13} />
                                        {locating ? "Locating..." : "Use current location"}
                                    </button>

                                    {locationError && (
                                        <p className="mt-1.5 text-[11px] text-rose-500">{locationError}</p>
                                    )}

                                    {loc && (
                                        <div className="mt-3">
                                            <div className="w-full h-16 rounded-lg overflow-hidden border border-slate-200">
                                                <iframe
                                                    title="location-preview"
                                                    src={mapEmbedUrl}
                                                    className="w-full h-full pointer-events-none"
                                                    loading="lazy"
                                                />
                                            </div>
                                            {loc.address && (
                                                <p className="mt-1.5 text-[11px] text-slate-600 truncate" title={loc.address}>
                                                    {loc.address}
                                                </p>
                                            )}
                                            <p className="text-[11px] font-mono text-slate-400 truncate">
                                                {loc.lat.toFixed(5)}, {loc.lng.toFixed(5)}
                                            </p>
                                            <a
                                                href={googleMapsUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="mt-2 w-full rounded-lg border border-slate-200 bg-white hover:border-blue-400 hover:text-blue-600 text-slate-500 text-xs font-semibold py-2 flex items-center justify-center gap-1.5 transition-colors"
                                            >
                                                <ExternalLink size={13} />
                                                Open in Google Maps
                                            </a>
                                        </div>
                                    )}
                                </div> */}
                            </div>

                            {/* Basic Information */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <span className="bg-slate-200 h-px flex-1"></span>
                                    Basic Information
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <InputField label="Unit Code" field="unit_code" placeholder="A-101" />
                                    <InputField label="Unit Number" field="unit_number" placeholder="101" />
                                    <InputField
                                        label="Building"
                                        field="building_id"
                                        placeholder="P001"
                                        options={['P001 (Al Manarah)', 'P002 (Blue2)', 'P003 (Business Tower)']}
                                    />
                                    <InputField label="Block/Tower" field="block_tower" placeholder="Tower A" />
                                    <InputField label="Floor" field="floor" placeholder="5" type="number" />
                                    <InputField
                                        label="Unit Type"
                                        field="unit_type"
                                        options={['Apartment', 'Villa', 'Office', 'Shop', 'Warehouse', 'Plot']}
                                    />
                                    <InputField
                                        label="Category"
                                        field="category"
                                        options={['Residential', 'Commercial', 'Industrial']}
                                    />
                                    <InputField
                                        label="Bedroom Type"
                                        field="bedroom_type"
                                        options={['Studio', '1BR', '2BR', '3BR', '4BR', '5BR+']}
                                    />
                                    <InputField
                                        label="Status"
                                        field="status"
                                        options={['Vacant', 'Occupied', 'Reserved', 'Under Maintenance', 'Sold']}
                                    />
                                    <InputField
                                        label="Ownership Type"
                                        field="ownership_type"
                                        options={['Freehold', 'Leasehold']}
                                    />
                                    <InputField
                                        label="Facing"
                                        field="facing"
                                        options={['North', 'South', 'East', 'West', 'North-East', 'North-West', 'South-East', 'South-West']}
                                    />
                                    <InputField
                                        label="Furnishing"
                                        field="furnishing"
                                        options={['Unfurnished', 'Semi-Furnished', 'Fully Furnished']}
                                    />
                                    <div className="flex items-center gap-6 pt-6">
                                        <CheckboxField label="Corner Unit" field="corner_unit" />
                                    </div>
                                </div>
                            </div>

                            {/* Area Details */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <span className="bg-slate-200 h-px flex-1"></span>
                                    Area Details
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <InputField label="Built-up Area" field="built_up_area" type="number" step="0.01" placeholder="1200" />
                                    <InputField label="Carpet Area" field="carpet_area" type="number" step="0.01" placeholder="950" />
                                    <InputField label="Balcony Area" field="balcony_area" type="number" step="0.01" placeholder="50" />
                                    <InputField label="Terrace Area" field="terrace_area" type="number" step="0.01" placeholder="30" />
                                    <InputField label="Garden Area" field="garden_area" type="number" step="0.01" placeholder="200" />
                                    <InputField label="Total Area" field="total_area" type="number" step="0.01" placeholder="1500" />
                                    <InputField
                                        label="Area Unit"
                                        field="area_unit"
                                        options={['Sq. Ft.', 'Sq. Mtr.']}
                                    />
                                </div>
                            </div>

                            {/* Rent & Sales Details */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <span className="bg-slate-200 h-px flex-1"></span>
                                    Rent & Sales Details
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <InputField label="Sale Price (AED)" field="sale_price" type="number" step="0.01" placeholder="1,200,000" />
                                    <InputField label="Market Value (AED)" field="market_value" type="number" step="0.01" placeholder="1,150,000" />
                                    <InputField label="Monthly Rent (AED)" field="monthly_rent" type="number" step="0.01" placeholder="8,500" />
                                    <InputField label="Annual Rent (AED)" field="current_rent" type="number" step="0.01" placeholder="102,000" />
                                    <InputField label="Security Deposit (AED)" field="security_deposit" type="number" step="0.01" placeholder="8,500" />
                                    <InputField label="Service Charge" field="service_charge" type="number" step="0.01" placeholder="12,000" />
                                    <InputField label="Municipality Tax (AED)" field="municipality_tax" type="number" step="0.01" placeholder="5,000" />
                                   <InputField
                                        label="Payment Frequency"
                                        field="payment_frequency"
                                        options={['Monthly', 'Quarterly', 'Half-Yearly', 'Yearly']}
                                    />
                                    <div className="flex items-center justify-around">
                                    <div className="flex items-center gap-6 pt-6">
                                        <CheckboxField label="VAT Applicable" field="vat_applicable" />
                                    </div>
                                    <InputField label="VAT %" field="vat_percentage" type="number" step="0.01" placeholder="5" />
                                    </div>
                                    
                                </div>
                            </div>

                            {/* Ownership Details */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <span className="bg-slate-200 h-px flex-1"></span>
                                    Ownership Details
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <InputField label="Owner" field="owner" placeholder="Owner Name / ID" />
                                    <InputField label="Ownership %" field="ownership_percentage" type="number" step="0.01" placeholder="100" />
                                    <InputField label="Purchase Date" field="purchase_date" type="date" />
                                    <InputField label="Purchase Price (AED)" field="purchase_price" type="number" step="0.01" placeholder="950,000" />
                                    <InputField
                                        label="Ownership Status"
                                        field="ownership_status"
                                        options={['Owned', 'Joint Ownership']}
                                    />
                                </div>
                            </div>

                            {/* Tenant Information */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <span className="bg-slate-200 h-px flex-1"></span>
                                    Tenant Information
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <InputField label="Current Tenant" field="current_tenant" placeholder="Tenant Name / ID" />
                                    <InputField label="Lease Number" field="lease_number" placeholder="L-2024-001" />
                                    <InputField label="Lease Start" field="lease_start" type="date" />
                                    <InputField label="Lease End" field="lease_end" type="date" />
                                    <InputField label="Ejari Number (UAE)" field="ejari_number" placeholder="EJ-2024-XXXXX" />
                                    <InputField label="Rent Amount (AED)" field="rent_amount" type="number" step="0.01" placeholder="102,000" />
                                    <InputField
                                        label="Payment Mode"
                                        field="payment_mode"
                                        options={['Cash', 'Cheque', 'Bank Transfer']}
                                    />
                                    <div className="flex items-center gap-6 pt-6">
                                        <CheckboxField label="Renewal Option" field="renewal_option" />
                                    </div>
                                </div>
                            </div>

                            {/* Utility Details */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <span className="bg-slate-200 h-px flex-1"></span>
                                    Utility Details
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <InputField label="Electricity Account" field="electricity_account" placeholder="DEWA/SEWA/FEWA Account" />
                                    <InputField label="Water Account" field="water_account" placeholder="Utility Account #" />
                                    <InputField label="Gas Account" field="gas_account" placeholder="Gas Account #" />
                                    <InputField label="Internet Provider" field="internet_provider" placeholder="ISP Name" />
                                    <InputField label="Chiller Account" field="chiller_account" placeholder="Cooling Account #" />
                                </div>
                            </div>

                            {/* Parking Information */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <span className="bg-slate-200 h-px flex-1"></span>
                                    Parking Information
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <div className='flex justify-around items-center' >

                                    <div className="flex items-center gap-6 pt-6">
                                        <CheckboxField label="Parking Available" field="parking_available" />
                                    </div>
                                    <InputField label="Parking Slot No." field="parking_slot_no" placeholder="P-101" />
                                    </div>
                                    <InputField
                                        label="Parking Type"
                                        field="parking_type"
                                        options={['Covered', 'Open', 'Basement']}
                                    />
                                    <InputField label="Additional Parking" field="additional_parking" type="number" placeholder="2" />
                                </div>
                            </div>

                            {/* Maintenance */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <span className="bg-slate-200 h-px flex-1"></span>
                                    Maintenance
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <InputField
                                        label="Maintenance Schedule"
                                        field="maintenance_schedule"
                                        options={['Monthly', 'Quarterly', 'Semi-Annually', 'Annually']}
                                    />
                                    <InputField label="Last Maintenance" field="last_maintenance" type="date" />
                                    <InputField label="Next Maintenance" field="next_maintenance" type="date" />
                                    <InputField label="Warranty Expiry" field="warranty_expiry" type="date" />
                                    <InputField label="AMC Number" field="amc_number" placeholder="AMC-2024-001" />
                                </div>
                            </div>

                            {/* Amenities */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <span className="bg-slate-200 h-px flex-1"></span>
                                    Amenities
                                </h4>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    <CheckboxField label="Balcony" field="balcony" />
                                    <CheckboxField label="Maid Room" field="maid_room" />
                                    <CheckboxField label="Store Room" field="store_room" />
                                    <CheckboxField label="Laundry Room" field="laundry_room" />
                                    <CheckboxField label="Private Garden" field="private_garden" />
                                    <CheckboxField label="Swimming Pool" field="swimming_pool" />
                                    <CheckboxField label="Gym Access" field="gym_access" />
                                    <CheckboxField label="Children's Play Area" field="childrens_play_area" />
                                    <CheckboxField label="Smart Home" field="smart_home" />
                                    <CheckboxField label="Central AC" field="central_ac" />
                                    <CheckboxField label="Split AC" field="split_ac" />
                                    <CheckboxField label="Sea View" field="sea_view" />
                                    <CheckboxField label="Park View" field="park_view" />
                                    <CheckboxField label="Burj View" field="burj_view" />
                                </div>
                            </div>

                            {/* Additional Notes */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <span className="bg-slate-200 h-px flex-1"></span>
                                    Additional Notes
                                </h4>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Notes / Remarks</label>
                                    <textarea
                                        value={formState.notes || ''}
                                        onChange={(e) => updateField('notes', e.target.value)}
                                        rows="3"
                                        placeholder="Any additional information about the unit..."
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 resize-y"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="bg-slate-50 border-t border-slate-100 p-4 flex items-center justify-between gap-3 flex-wrap">
                            <div className="text-xs text-slate-400">
                                {mode === "edit" ? "Updating existing unit record" : "Creating new unit record"}
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="px-5 py-2.5 bg-white hover:bg-slate-100 text-slate-600 font-semibold text-xs uppercase tracking-wider rounded-xl transition-all border border-slate-200 flex items-center gap-2 shadow-sm"
                                >
                                    Close
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-slate-900/10 flex items-center gap-2"
                                >
                                    <CloudUpload className="w-4 h-4" />
                                    {mode === "edit" ? "Update Entity" : "Create Unit"}
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UnitFormPage;
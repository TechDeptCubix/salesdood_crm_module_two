import React, { useState, useMemo } from "react";
import {
  FaCar,
  FaPhone,
  FaEnvelope,
  FaCalendarAlt,
  FaWrench,
  FaStar,
  FaTools,
  FaSearch,
  FaExclamationTriangle,
  FaFileInvoiceDollar,
  FaPlus,
  FaUserCheck,
  FaHistory,
  FaUser,
} from "react-icons/fa";

// --- MOCK INTEGRATED VEHICLE DATABASE & VISIT HISTORY ---
const MOCK_HISTORY_DATABASE = {
  "DXB-24567": {
    plateNo: "DXB-24567",
    plateSource: "Dubai",
    make: "Toyota",
    model: "Land Cruiser V8",
    year: "2022",
    color: "Pearl White",
    chassisNo: "1FM5K8F81HGD90124",
    ownerName: "John Smith",
    mobile: "+971 50 123 4567",
    email: "john.smith@gmail.com",
    membership: "VIP Gold",
    lifetimeSpent: "AED 18,450",
    visitCount: 4,
    activeAlerts: [
      "Rear brake pads are at 15% life (recommended to replace on next visit).",
      "Slight seepage noticed in front shock absorbers during last multi-point inspection."
    ],
    history: [
      {
        id: "JC-1049",
        date: "2026-03-12",
        mileage: "122,400 km",
        advisor: "Ahmed Al-Harbi",
        technician: "Sajid Khan (Master Mechanic)",
        complaint: "Routine 120K Major Service & Engine oil change. Customer also complained of minor squeal from rear brakes.",
        status: "Completed",
        totalBill: "AED 2,850",
        rating: 5,
        jobsDone: [
          "Replaced synthetic engine oil (0W-20) & OEM oil filter",
          "Replaced engine air filter & cabin pollen filter",
          "Cleaned and adjusted rear brake pads & caliper pins",
          "Completed full 50-point safety and fluid checklist"
        ],
        partsReplaced: [
          { name: "Toyota Engine Oil 0W-20 (8L)", cost: "AED 320" },
          { name: "OEM Engine Air Filter", cost: "AED 110" },
          { name: "OEM Cabin Air Filter", cost: "AED 95" },
          { name: "OEM Oil Filter Cartridge", cost: "AED 45" }
        ]
      },
      {
        id: "JC-0922",
        date: "2025-09-05",
        mileage: "105,100 km",
        advisor: "Ahmed Al-Harbi",
        technician: "Alex Miller (AC Specialist)",
        complaint: "AC cooling is weak when vehicle is idling in traffic.",
        status: "Completed",
        totalBill: "AED 4,200",
        rating: 4,
        jobsDone: [
          "Conducted AC system pressure test & leakage inspection",
          "Flushed refrigerant & recharged system with R134a gas",
          "Replaced damaged AC condenser cooling fan assembly"
        ],
        partsReplaced: [
          { name: "AC Condenser Fan Motor", cost: "AED 1,850" },
          { name: "AC refrigerant gas (R134a)", cost: "AED 250" },
          { name: "Compressor oil and seals", cost: "AED 150" }
        ]
      },
      {
        id: "JC-0810",
        date: "2025-02-18",
        mileage: "91,500 km",
        advisor: "Manoj Kumar",
        technician: "Sajid Khan (Master Mechanic)",
        complaint: "Front brakes grinding noise while braking from high speed.",
        status: "Completed",
        totalBill: "AED 3,600",
        rating: 5,
        jobsDone: [
          "Replaced front brake pads and front brake discs/rotors",
          "Brake fluid bleed & system pressure test"
        ],
        partsReplaced: [
          { name: "OEM Front Brake Disc Rotors (Pair)", cost: "AED 1,600" },
          { name: "OEM Front Brake Pads (Set)", cost: "AED 480" },
          { name: "DOT 4 High Temp Brake Fluid", cost: "AED 85" }
        ]
      },
      {
        id: "JC-0604",
        date: "2024-08-10",
        mileage: "75,000 km",
        advisor: "Manoj Kumar",
        technician: "John Doe",
        complaint: "First visit: Oil service + Spark plugs replacement requested.",
        status: "Completed",
        totalBill: "AED 7,800",
        rating: 5,
        jobsDone: [
          "Minor oil service completed",
          "Replaced Iridium spark plugs (set of 8)",
          "Replaced worn engine drive belt & tensioner pulley"
        ],
        partsReplaced: [
          { name: "Iridium Spark Plugs Set", cost: "AED 880" },
          { name: "Engine Drive Belt OEM", cost: "AED 350" },
          { name: "Drive Belt Tensioner Pulley Assembly", cost: "AED 640" }
        ]
      }
    ]
  },
  "DXB-99999": {
    plateNo: "DXB-99999",
    plateSource: "Dubai",
    make: "Mercedes-Benz",
    model: "G63 AMG V8 BiTurbo",
    year: "2023",
    color: "Matte Black",
    chassisNo: "WDBYF74X6DA458129",
    ownerName: "Sarah Connor",
    mobile: "+971 52 987 6543",
    email: "sconnor@cyberdyne.io",
    membership: "Regular Client",
    lifetimeSpent: "AED 32,800",
    visitCount: 2,
    activeAlerts: [
      "Engine oil level sensor showing intermittent readings. Recommended sensor inspection.",
      "Front windshield wipers are dry and leaving streaks (recommended to replace)."
    ],
    history: [
      {
        id: "JC-1105",
        date: "2026-04-18",
        mileage: "32,600 km",
        advisor: "Ziad Ghori",
        technician: "Vikram Rathore (Euro Specialist)",
        complaint: "Check engine light (MIL) illuminated on instrument cluster. Rough idle in mornings.",
        status: "Completed",
        totalBill: "AED 9,300",
        rating: 5,
        jobsDone: [
          "Connected OBD-II diagnostic scanner - Code P0302 (Cylinder 2 Misfire)",
          "Replaced ignition coil pack on Cylinder 2 & Cylinder 4",
          "Cleaned fuel injectors with professional solvent flush",
          "Cleared error codes and road-tested for 15 km"
        ],
        partsReplaced: [
          { name: "OEM Mercedes Ignition Coil Packs (2)", cost: "AED 1,450" },
          { name: "OEM Spark Plugs (8)", cost: "AED 960" },
          { name: "Fuel Injector O-Ring Kits", cost: "AED 180" }
        ]
      },
      {
        id: "JC-0785",
        date: "2025-01-15",
        mileage: "18,400 km",
        advisor: "Manoj Kumar",
        technician: "Vikram Rathore (Euro Specialist)",
        complaint: "A-Service routine maintenance. Minor steering wheel vibration at 120km/h.",
        status: "Completed",
        totalBill: "AED 23,500",
        rating: 4,
        jobsDone: [
          "Completed Mercedes A-Service schedule (oil, filter, fluids check)",
          "Conducted computerized 4-wheel alignment and high-speed balancing",
          "Replaced all 4 tyres with Michelin Pilot Sport 4 SUV tyres"
        ],
        partsReplaced: [
          { name: "Michelin Pilot Sport 4 SUV Tyres (295/40 R22) - 4 units", cost: "AED 18,200" },
          { name: "Mercedes OEM Oil & Filter Kit", cost: "AED 650" }
        ]
      }
    ]
  },
  "SHJ-88219": {
    plateNo: "SHJ-88219",
    plateSource: "Sharjah",
    make: "Nissan",
    model: "Patrol V8",
    year: "2021",
    color: "Metallic Grey",
    chassisNo: "JN8AS0MP2CK332901",
    ownerName: "Ali Al-Mansoori",
    mobile: "+971 56 333 8811",
    email: "ali.mansoori@dubai.ae",
    membership: "Corporate Fleet (Dubai Govt)",
    lifetimeSpent: "AED 11,200",
    visitCount: 1,
    activeAlerts: [
      "Rear shock absorber bush shows signs of cracking (monitor at next service)."
    ],
    history: [
      {
        id: "JC-1014",
        date: "2026-02-01",
        mileage: "89,000 km",
        advisor: "Ziad Ghori",
        technician: "Sajid Khan (Master Mechanic)",
        complaint: "Clunking noise from front suspension when passing over speed bumps.",
        status: "Completed",
        totalBill: "AED 11,200",
        rating: 5,
        jobsDone: [
          "Inspected suspension bushings, links, and dampers",
          "Replaced worn front lower control arm assemblies (Left & Right)",
          "Replaced sway bar link rods & sway bar stabilizer bushes",
          "Wheel alignment & test drive"
        ],
        partsReplaced: [
          { name: "Nissan Patrol Lower Control Arms OEM (Pair)", cost: "AED 4,800" },
          { name: "Sway Bar End Links OEM (Pair)", cost: "AED 580" },
          { name: "Stabilizer Bushings OEM", cost: "AED 220" }
        ]
      }
    ]
  }
};

export default function InstantCustomerHistory({ initialPlate = "DXB-24567" }) {
  const [selectedPlate, setSelectedPlate] = useState(initialPlate);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedJobCard, setExpandedJobCard] = useState(null);

  // Fetch record
  const currentRecord = useMemo(() => {
    return MOCK_HISTORY_DATABASE[selectedPlate];
  }, [selectedPlate]);

  // Handle clicking search plate or direct select
  const handleSelectPlate = (plate) => {
    setSelectedPlate(plate);
    setExpandedJobCard(null);
    setSearchQuery("");
  };

  // Filter keys for search input
  const foundPlates = useMemo(() => {
    if (!searchQuery) return [];
    return Object.keys(MOCK_HISTORY_DATABASE).filter((plate) =>
      plate.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const toggleExpandJob = (id) => {
    setExpandedJobCard((prev) => (prev === id ? null : id));
  };

  return (
    <div className="mx-auto max-w-[90vw]  overflow-hidden font-sans text-slate-800">
      
      {/* Search Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 px-6 py-5 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <FaHistory className="text-indigo-400" />
            Instant Customer History Desk
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Displaying complete previous job logs, customer contact details, and workshop checklists automatically at gate entry.
          </p>
        </div>
        
        {/* Plate Search input */}
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <FaSearch size={12} />
          </span>
          <input
            type="text"
            placeholder="Type plate (e.g. DXB-24567)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value.toUpperCase())}
            className="w-full bg-slate-800/80 border border-slate-700/60 rounded-lg pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
          {foundPlates.length > 0 && (
            <div className="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-xl max-h-36 overflow-y-auto text-slate-900 text-xs">
              {foundPlates.map((plate) => (
                <div
                  key={plate}
                  onClick={() => handleSelectPlate(plate)}
                  className="px-4 py-2 hover:bg-slate-100 cursor-pointer flex justify-between"
                >
                  <span className="font-semibold">{plate}</span>
                  <span className="text-slate-400">{MOCK_HISTORY_DATABASE[plate].make}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick selection tags */}
      <div className="px-6 py-3.5 bg-white border-b border-slate-200 flex flex-wrap items-center gap-3">
        <span className="text-xs text-slate-400 font-semibold uppercase">Active Intake Gate Scans:</span>
        {Object.keys(MOCK_HISTORY_DATABASE).map((p) => (
          <button
            key={p}
            onClick={() => handleSelectPlate(p)}
            className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition-all border ${
              selectedPlate === p
                ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200"
            }`}
          >
            {p} ({MOCK_HISTORY_DATABASE[p].make})
          </button>
        ))}
      </div>

      {/* Main Content Layout */}
      {currentRecord ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
          
          {/* Left Column: Customer & Vehicle Stats Profile (4 cols) */}
          <div className="lg:col-span-4 space-y-5">
            
            {/* Owner Contact Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 bg-indigo-50 text-indigo-700 flex items-center justify-center rounded-lg font-bold text-sm">
                  {currentRecord.ownerName.split(" ").map(n=>n[0]).join("")}
                </div>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                  {currentRecord.membership}
                </span>
              </div>
              
              <h3 className="font-bold text-base text-slate-900">{currentRecord.ownerName}</h3>
              <p className="text-[10px] text-slate-400 font-medium">Customer Profile # {currentRecord.chassisNo.slice(-6)}</p>

              <div className="mt-4 space-y-3 text-xs border-t border-slate-100 pt-4">
                <div className="flex items-center gap-3 text-slate-600">
                  <FaPhone className="text-slate-400 flex-shrink-0" size={12} />
                  <span className="font-medium text-slate-800">{currentRecord.mobile}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <FaEnvelope className="text-slate-400 flex-shrink-0" size={12} />
                  <span className="truncate">{currentRecord.email}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <FaFileInvoiceDollar className="text-slate-400 flex-shrink-0" size={12} />
                  <span>Lifetime Spend: <strong className="text-slate-900">{currentRecord.lifetimeSpent}</strong></span>
                </div>
              </div>
            </div>

            {/* Vehicle Identification Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Vehicle Details</h4>
              
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-slate-100 text-slate-700 flex items-center justify-center rounded-lg">
                  <FaCar size={16} />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900">{currentRecord.make} {currentRecord.model}</h4>
                  <p className="text-[10px] text-slate-500">{currentRecord.color} • {currentRecord.year}</p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs border-t border-slate-100 pt-3.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Plate Number</span>
                  <span className="font-mono font-bold text-slate-900">{currentRecord.plateSource} {currentRecord.plateNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Chassis (VIN)</span>
                  <span className="font-mono text-[11px] text-slate-700">{currentRecord.chassisNo}</span>
                </div>
              </div>
            </div>

            {/* Dynamic Alerts and Safety Flags */}
            {currentRecord.activeAlerts && currentRecord.activeAlerts.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 shadow-sm">
                <h4 className="text-xs font-bold text-amber-800 flex items-center gap-1.5 mb-2.5">
                  <FaExclamationTriangle className="text-amber-500" />
                  Advisor Flag & Recommendations
                </h4>
                <ul className="space-y-2 text-xs text-amber-800">
                  {currentRecord.activeAlerts.map((alert, idx) => (
                    <li key={idx} className="flex gap-2 items-start">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0"></span>
                      <span>{alert}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

          </div>

          {/* Right Column: Lifetime Visit Timeline (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            
            {/* Metric counters header */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 bg-emerald-50 text-emerald-700 flex items-center justify-center rounded-lg font-bold text-sm">
                  {currentRecord.visitCount}
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900">Total Visits Logged</h4>
                  <p className="text-[10px] text-slate-500">Previous job cards matching this car</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2.5 py-1 rounded-full">
                  Status: Registered
                </span>
              </div>
            </div>

            {/* Timeline of Visits */}
            <div className="space-y-4 relative before:absolute before:left-6 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              
              {currentRecord.history.map((job, idx) => (
                <div key={job.id} className="relative pl-12 group">
                  
                  {/* Timeline node icon */}
                  <div className="absolute left-3.5 top-1.5 w-5 h-5 rounded-full bg-white border-2 border-indigo-600 flex items-center justify-center text-[10px] text-indigo-600 font-bold z-10">
                    {currentRecord.history.length - idx}
                  </div>

                  {/* Visit Card Box */}
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-200 group-hover:border-indigo-200">
                    
                    {/* Collapsed Header */}
                    <div
                      onClick={() => toggleExpandJob(job.id)}
                      className="px-5 py-4 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/50"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-xs text-slate-950">{job.id}</span>
                          <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded">
                            {job.date}
                          </span>
                          <span className="text-[10px] text-slate-500">• Mileage: {job.mileage}</span>
                        </div>
                        <h5 className="font-medium text-xs text-slate-700 mt-1 truncate max-w-md">
                          {job.complaint}
                        </h5>
                      </div>
                      <div className="flex items-center gap-4 justify-between sm:justify-end">
                        <div className="text-right">
                          <div className="font-bold text-xs text-slate-900">{job.totalBill}</div>
                          <span className="text-[9px] text-slate-400">Advisor: {job.advisor.split(" ")[0]}</span>
                        </div>
                        <div className="flex text-amber-400 text-[10px]">
                          {[...Array(5)].map((_, i) => (
                            <FaStar key={i} className={i < job.rating ? "fill-current" : "text-slate-200"} />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Expandable Details Area */}
                    {expandedJobCard === job.id && (
                      <div className="border-t border-slate-100 bg-slate-50/40 p-5 space-y-4 text-xs">
                        
                        {/* Advisor Complaint & Tech Assignment */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-white rounded-lg p-3 border border-slate-150">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Customer Complaint</span>
                            <p className="text-slate-700 leading-relaxed text-[11px]">{job.complaint}</p>
                          </div>
                          <div className="bg-white rounded-lg p-3 border border-slate-150">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Technician Log</span>
                            <p className="text-slate-700 leading-relaxed text-[11px] font-medium flex items-center gap-1.5">
                              <FaTools className="text-indigo-600" />
                              Assigned: {job.technician}
                            </p>
                          </div>
                        </div>

                        {/* Labor Checklist */}
                        <div>
                          <h6 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                            <FaWrench size={10} className="text-slate-500" />
                            Labor Jobs & Diagnostic Procedures
                          </h6>
                          <div className="bg-white rounded-lg border border-slate-150 overflow-hidden">
                            <ul className="divide-y divide-slate-100">
                              {job.jobsDone.map((work, wIdx) => (
                                <li key={wIdx} className="px-3.5 py-2 text-[11px] text-slate-700 flex items-center gap-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                                  {work}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Replaced Parts breakdown */}
                        <div>
                          <h6 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider mb-2">
                            Spare Parts Used
                          </h6>
                          <div className="bg-white rounded-lg border border-slate-150 overflow-hidden">
                            <table className="w-full text-left">
                              <thead>
                                <tr className="bg-slate-50 text-[10px] text-slate-500 border-b border-slate-100">
                                  <th className="px-3.5 py-1.5 font-semibold">Part Description</th>
                                  <th className="px-3.5 py-1.5 text-right font-semibold">Unit Price</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 text-[11px] text-slate-700">
                                {job.partsReplaced.map((part, pIdx) => (
                                  <tr key={pIdx}>
                                    <td className="px-3.5 py-2">{part.name}</td>
                                    <td className="px-3.5 py-2 text-right font-mono font-medium">{part.cost}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

          </div>

        </div>
      ) : (
        <div className="p-12 text-center text-slate-400">
          <FaCar className="mx-auto text-slate-300 mb-3" size={32} />
          <p className="text-sm">No historical logs found for this vehicle.</p>
        </div>
      )}
    </div>
  );
}

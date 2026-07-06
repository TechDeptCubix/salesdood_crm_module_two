import React, { useState, useMemo } from 'react';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Select } from '../components/Select';

export default function TenancyContractRegister() {
  // Global Workspace Tabs matching all 5 legacy attachment layouts
  const [activeTab, setActiveTab] = useState('contract_info'); 

  // Global Workspace Header States
  const [globalHeader, setGlobalHeader] = useState({
    contractNo: '15387',
    date: '2026-07-02',
    status: 'APPROVED',
    type: 'NEW',
    renewedFrom: '',
    oldServiceCharge: '0.00',
    roomType: 'Studio'
  });

  // Tab 1: Contract Info Sub-States
  const [contractInfo, setContractInfo] = useState({
    building: 'Al Manarah',
    tenancyType: 'RESIDENTIAL',
    periodFrom: '2026-07-02',
    periodTo: '2027-07-01',
    subject: '',
    terms: '',
    modeOfPay: '4 Cheques',
    tenantName: 'Husainu Corp',
    tenantAccount: 'ACC-99201',
    tenantTRN: '100239482100003',
    rent: 14575,
    vatPercent: 5,
    serviceCharge: 1200,
    discount: 0,
    ejariFee: 220,
    otherFee: 0,
    parkingFee: 500,
    observations: ''
  });

  // Dynamic Date Delta Parser (Years, Months, Days calculation)
  const dateMetrics = useMemo(() => {
    const from = new Date(contractInfo.periodFrom);
    const to = new Date(contractInfo.periodTo);
    if (isNaN(from) || isNaN(to) || to < from) return { years: 0, months: 0, days: 0 };
    
    let years = to.getFullYear() - from.getFullYear();
    let months = to.getMonth() - from.getMonth();
    let days = to.getDate() - from.getDate();

    if (days < 0) {
      months -= 1;
      days += new Date(to.getFullYear(), to.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    return { years, months, days: days + 1 };
  }, [contractInfo.periodFrom, contractInfo.periodTo]);

  // Dynamic Finance Math Parsers
  const financeTotals = useMemo(() => {
    const rent = Number(contractInfo.rent) || 0;
    const vatAmt = rent * ((Number(contractInfo.vatPercent) || 0) / 100);
    const service = Number(contractInfo.serviceCharge) || 0;
    const disc = Number(contractInfo.discount) || 0;
    const parking = Number(contractInfo.parkingFee) || 0;
    const ejari = Number(contractInfo.ejariFee) || 0;
    const other = Number(contractInfo.otherFee) || 0;

    const netRent = rent + vatAmt;
    const totalIncome = rent + service + parking + ejari + other - disc;
    const vatTotal = vatAmt; 

    return { vatAmt, netRent, totalIncome, vatTotal };
  }, [contractInfo]);

  // Tab 2: Rent Allocation Table Rows State
  const [allocations, setAllocations] = useState([
    { pdate: '2026-07-01', desc: 'HUSAINU/Rent 01-Jul-2026 to 31-Jul-2026', amount: 1214.58, voucherNo: 'INV-1050' },
    { pdate: '2026-08-01', desc: 'HUSAINU/Rent 01-Aug-2026 to 31-Aug-2026', amount: 1214.58, voucherNo: 'INV-1051' },
    { pdate: '2026-09-01', desc: 'HUSAINU/Rent 01-Sep-2026 to 30-Sep-2026', amount: 1214.58, voucherNo: 'INV-1052' }
  ]);

  // Tab 3: Settlement Workspace States
  const [settlement, setSettlement] = useState({
    settlementDate: '2027-07-02',
    vacatingDate: '2027-07-02',
    cancellationFee: '0.00',
    repairingCharge: '0.00',
    electricityWaterDue: '0.00',
    otherCharges: '0.00',
    settleAmount: '0.00',
    accountMap: '2900',
    balance: '-2900'
  });

  // Tab 4: PDC Receipt Sub-ledger Array
  const [receipts, setReceipts] = useState([
    { slno: 1, rvNum: '1008', date: '2026-07-02', desc: 'Rent Deposit CHQ 1', amount: 14575, chqNo: '343434', chqDate: '2026-08-04', bank: '11030001', type: 'PDC' },
    { slno: 2, rvNum: '1008', date: '2026-07-02', desc: 'Rent Deposit CHQ 2', amount: 14575, chqNo: '545454', chqDate: '2026-10-04', bank: '11030001', type: 'PDC' }
  ]);

  // Tab 5: Other Logistics Fields
  const [logistics, setLogistics] = useState({
    shopId: '',
    elecMeterNo: '', elecOpenReading: '0', elecMeterCharge: '0.00', elecRate: '0.00',
    waterMeterNo: '', waterOpenReading: '0', waterMeterCharge: '0.00', waterRate: '0.00'
  });

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-6 text-slate-800 font-sans">
      
      {/* Universal Sticky Command Bar Header Context */}
      <div className="  mx-auto bg-white rounded-xl border border-slate-200 shadow-xs p-4 mb-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900 mt-0.5">Tenancy Contract Register</h1>
            <span className="text-[10px] font-bold tracking-widest text-blue-600 uppercase bg-blue-50 px-2 py-0.5 rounded">
              Module Segment
            </span>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex items-center gap-3 w-full lg:w-auto">
            <Input label="Contract No" id="g_contractNo" value={globalHeader.contractNo} onChange={(e)=>setGlobalHeader({...globalHeader, contractNo: e.target.value})} />
            <Input label="Doc Date" id="g_date" type="date" value={globalHeader.date} onChange={(e)=>setGlobalHeader({...globalHeader, date: e.target.value})} />
            <Select label="State" id="g_type" value={globalHeader.type} options={[{value:'NEW', label:'NEW'}, {value:'RENEWAL', label:'RENEWAL'}]} onChange={(e)=>setGlobalHeader({...globalHeader, type: e.target.value})} />
            <Select label="Approval" id="g_status" value={globalHeader.status} options={[{value:'APPROVED', label:'APPROVED'}, {value:'DRAFT', label:'DRAFT'}]} onChange={(e)=>setGlobalHeader({...globalHeader, status: e.target.value})} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 pt-4 border-t border-slate-100 text-xs">
          <Input label="Renewed From Contract" id="g_renewedFrom" value={globalHeader.renewedFrom} placeholder="N/A" onChange={(e)=>setGlobalHeader({...globalHeader, renewedFrom: e.target.value})} />
          <Input label="Prior Service Charge Mapping" id="g_oldService" value={globalHeader.oldServiceCharge} onChange={(e)=>setGlobalHeader({...globalHeader, oldServiceCharge: e.target.value})} />
          <Select label="Premises Room Profile" id="g_roomType" value={globalHeader.roomType} options={[{value:'Studio', label:'Studio'}, {value:'1BHK', label:'1BHK'}, {value:'2BHK', label:'2BHK'}]} onChange={(e)=>setGlobalHeader({...globalHeader, roomType: e.target.value})} />
        </div>
      </div>

      {/* Primary Workspace Nav tabs */}
      <div className="  mx-auto mb-6">
        <div className="flex overflow-x-auto bg-slate-200/60 p-1 rounded-xl scrollbar-none">
          {[
            { id: 'contract_info', label: 'Contract Information' },
            { id: 'rent_allocation', label: 'Rent Allocation Schedules' },
            { id: 'settlement', label: 'Settlement Matrices' },
            { id: 'receipt_details', label: 'Receipt Ledger & Checks' },
            { id: 'other_info', label: 'Utility Logistics Mapping' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-nowrap whitespace-nowrap px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === tab.id ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Workspace Frame */}
      <div className="  mx-auto">
        
        {/* TAB 1: CONTRACT INFORMATION */}
        {activeTab === 'contract_info' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
            
            {/* Left Hand Core Information Form Fields */}
            <div className="lg:col-span-2 space-y-6">
              <Card title="Primary Core Parameters">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="Assigned Building" id="building" value={contractInfo.building} onChange={(e)=>setContractInfo({...contractInfo, building: e.target.value})} />
                  <Select label="Tenancy Operational Profile" id="tenancyType" value={contractInfo.tenancyType} options={[{value:'RESIDENTIAL', label:'RESIDENTIAL'}, {value:'COMMERCIAL', label:'COMMERCIAL'}]} onChange={(e)=>setContractInfo({...contractInfo, tenancyType: e.target.value})} />
                  <Input label="Period Scope From" id="periodFrom" type="date" value={contractInfo.periodFrom} onChange={(e)=>setContractInfo({...contractInfo, periodFrom: e.target.value})} />
                  <Input label="Period Scope To" id="periodTo" type="date" value={contractInfo.periodTo} onChange={(e)=>setContractInfo({...contractInfo, periodTo: e.target.value})} />
                </div>

                {/* Live Dynamic Timeline Counter Display */}
                <div className="grid grid-cols-3 gap-2 mt-4 p-3 bg-slate-50 border border-slate-200/60 rounded-lg text-center">
                  <div><span className="block text-sm font-bold text-slate-800">{dateMetrics.years}</span><span className="text-[10px] uppercase font-medium text-slate-400">Years</span></div>
                  <div><span className="block text-sm font-bold text-slate-800">{dateMetrics.months}</span><span className="text-[10px] uppercase font-medium text-slate-400">Months</span></div>
                  <div><span className="block text-sm font-bold text-slate-800">{dateMetrics.days}</span><span className="text-[10px] uppercase font-medium text-slate-400">Days Active</span></div>
                </div>

                <div className="space-y-3 mt-4">
                  <Input label="Contract Subject Matter" id="subject" value={contractInfo.subject} onChange={(e)=>setContractInfo({...contractInfo, subject: e.target.value})} />
                  <Input label="Special Terms / Clauses" id="terms" value={contractInfo.terms} onChange={(e)=>setContractInfo({...contractInfo, terms: e.target.value})} />
                  <Input label="Payment Frequency Mode" id="modeOfPay" value={contractInfo.modeOfPay} onChange={(e)=>setContractInfo({...contractInfo, modeOfPay: e.target.value})} />
                </div>
              </Card>

              {/* Tenant Entity Corporate Section Mapping */}
              <Card title="Tenant Profile Parameters">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <Input label="Tenant Legal Registered Identity" id="tenantName" value={contractInfo.tenantName} onChange={(e)=>setContractInfo({...contractInfo, tenantName: e.target.value})} />
                  </div>
                  <Input label="Internal System Account ID" id="tenantAccount" value={contractInfo.tenantAccount} onChange={(e)=>setContractInfo({...contractInfo, tenantAccount: e.target.value})} />
                  <div className="md:col-span-3">
                    <Input label="Federal Tax Registration Number (TRN)" id="tenantTRN" value={contractInfo.tenantTRN} onChange={(e)=>setContractInfo({...contractInfo, tenantTRN: e.target.value})} />
                  </div>
                </div>
              </Card>

              {/* Sub Units Sub-Splitter Data View */}
              <Card title="Assigned Rental Asset Units List">
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                        <th className="p-3">Unit ID Reference</th>
                        <th className="p-3">Allocated Base Rent</th>
                        <th className="p-3">Service Charges</th>
                        <th className="p-3">Closed Date Indicator</th>
                        <th className="p-3">Parking ID</th>
                        <th className="p-3">Fee Mapping</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      <tr>
                        <td className="p-3 font-medium text-slate-900">STUDIO-101</td>
                        <td className="p-3">14,575.00</td>
                        <td className="p-3">1,200.00</td>
                        <td className="p-3 text-slate-400">Active Lease</td>
                        <td className="p-3">PK-99</td>
                        <td className="p-3">500.00</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>

            {/* Right Hand Side Live Financial Summary Card Widget Block */}
            <div className="space-y-6">
              <Card title="Financial Settlement Ledger Summary" className="bg-slate-900 text-white border-none shadow-md">
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Base Contract Rent:</span>
                    <span className="font-semibold text-slate-100">{Number(contractInfo.rent).toLocaleString()} AED</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-2">
                    <span className="text-slate-400">VAT Allocation Amount:</span>
                    <span className="font-semibold text-slate-100">{financeTotals.vatAmt.toLocaleString()} AED</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Calculated Net Rent:</span>
                    <span className="font-semibold text-emerald-400">{financeTotals.netRent.toLocaleString()} AED</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Surcharges / Service Cost:</span>
                    <span className="font-semibold text-slate-100">{Number(contractInfo.serviceCharge).toLocaleString()} AED</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Ejari & Asset Logistics Fees:</span>
                    <span className="font-semibold text-slate-100">{(Number(contractInfo.ejariFee) + Number(contractInfo.parkingFee)).toLocaleString()} AED</span>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-sm font-bold text-slate-300">Total Net Contract Income:</span>
                    <span className="text-xl font-bold text-blue-400">{financeTotals.totalIncome.toLocaleString()} AED</span>
                  </div>
                </div>
              </Card>

              {/* Supplementary Operational Entry Box */}
              <Card title="Internal Auditing Remarks">
                <textarea 
                  rows={4}
                  id="observations"
                  value={contractInfo.observations}
                  onChange={(e)=>setContractInfo({...contractInfo, observations: e.target.value})}
                  className="w-full text-xs rounded-lg border border-slate-200 bg-white p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/10 placeholder-slate-400"
                  placeholder="Insert localized processing notices here..."
                />
              </Card>
            </div>
          </div>
        )}

        {/* TAB 2: RENT ALLOCATION */}
        {activeTab === 'rent_allocation' && (
          <div className="space-y-4 animate-fadeIn">
            <Card title="Monthly Installment Matrix Splitting Configuration">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-xs">
                  <span className="font-semibold text-slate-700 block">Total Ledger Aggregation Match</span>
                  <span className="text-slate-500">Rent scheduled timelines must clear out fully to avoid accounting discrepancies.</span>
                </div>
                <button type="button" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg transition-all shadow-xs">
                  Generate Execution Schedule
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                      <th className="p-3.5">Posting/Processing Execution Date</th>
                      <th className="p-3.5">Internal Journal Allocation Clause Description</th>
                      <th className="p-3.5 text-right">Target Billing Installment Amount</th>
                      <th className="p-3.5 text-right">Assigned Voucher Invoicing ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700 font-mono">
                    {allocations.map((row, index) => (
                      <tr key={index} className="hover:bg-slate-50/60 transition-colors">
                        <td className="p-3.5">{row.pdate}</td>
                        <td className="p-3.5 text-slate-600 font-sans">{row.desc}</td>
                        <td className="p-3.5 text-right font-semibold text-slate-900">{row.amount.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                        <td className="p-3.5 text-right"><span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-sans text-[11px] font-medium">{row.voucherNo}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* TAB 3: SETTLEMENT WORKSPACES */}
        {activeTab === 'settlement' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
            <div className="lg:col-span-2 space-y-4">
              <Card title="Settlement Closeout Processing Parameters">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="Settlement Audit Initiation Date" type="date" value={settlement.settlementDate} onChange={(e)=>setSettlement({...settlement, settlementDate: e.target.value})} />
                  <Input label="Official Premises Vacating Date" type="date" value={settlement.vacatingDate} onChange={(e)=>setSettlement({...settlement, vacatingDate: e.target.value})} />
                  <Input label="Early Termination / Cancellation Surcharges" type="number" value={settlement.cancellationFee} onChange={(e)=>setSettlement({...settlement, cancellationFee: e.target.value})} />
                  <Input label="Premises Repairing / Maintenance Deductions" type="number" value={settlement.repairingCharge} onChange={(e)=>setSettlement({...settlement, repairingCharge: e.target.value})} />
                  <Input label="Electricity & Water Utility Balance Owed" type="number" value={settlement.electricityWaterDue} onChange={(e)=>setSettlement({...settlement, electricityWaterDue: e.target.value})} />
                  <Input label="Miscellaneous Supplemental Charges" type="number" value={settlement.otherCharges} onChange={(e)=>setSettlement({...settlement, otherCharges: e.target.value})} />
                </div>
              </Card>

              {/* Settlement History Log Grid */}
              <Card title="Settlement Execution Ledger History Log">
                <div className="text-center py-6 text-xs text-slate-400 font-medium">
                  No previous historical transaction vouchers are logged against this execution lifecycle frame.
                </div>
              </Card>
            </div>

            {/* Right Settlement Control Summary Side Container */}
            <div className="space-y-4">
              <Card title="Liquidation Ledger Metrics" className="bg-slate-50 border border-slate-200">
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between items-center"><span className="text-slate-500">Gross Deductions:</span><span className="font-semibold text-slate-900">0.00 AED</span></div>
                  <div className="flex justify-between items-center"><span className="text-slate-500">Account Mapping Link:</span><span className="font-mono bg-white px-1.5 py-0.5 border border-slate-200 rounded font-semibold">{settlement.accountMap}</span></div>
                  <hr className="border-slate-200" />
                  <div className="flex justify-between items-center"><span className="text-slate-600 font-medium">Final Net Variance Balance:</span><span className="text-sm font-bold text-red-600">{settlement.balance} AED</span></div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* TAB 4: RECEIPT DETAILS */}
        {activeTab === 'receipt_details' && (
          <div className="space-y-4 animate-fadeIn">
            <Card title="PDC Safe Ledger & Escrow Clearing Logs">
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                      <th className="p-3.5">SL</th>
                      <th className="p-3.5">Receipt Vol No</th>
                      <th className="p-3.5">Log Date</th>
                      <th className="p-3.5">Allocation Text</th>
                      <th className="p-3.5 text-right">Face Value Amount</th>
                      <th className="p-3.5">Check / Draft Serial</th>
                      <th className="p-3.5">Clearing Date</th>
                      <th className="p-3.5">Bank GL Code Link</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700 font-mono">
                    {receipts.map((row, index) => (
                      <tr key={index} className="hover:bg-slate-50/60 transition-colors">
                        <td className="p-3.5 font-sans text-slate-400">{row.slno}</td>
                        <td className="p-3.5 text-blue-600 font-sans font-medium">{row.rvNum}</td>
                        <td className="p-3.5">{row.date}</td>
                        <td className="p-3.5 text-slate-600 font-sans">{row.desc}</td>
                        <td className="p-3.5 text-right font-semibold text-slate-900">{row.amount.toLocaleString()}</td>
                        <td className="p-3.5 font-semibold text-slate-800">{row.chqNo}</td>
                        <td className="p-3.5 text-amber-600">{row.chqDate}</td>
                        <td className="p-3.5"><span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{row.bank}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* TAB 5: OTHER INFORMATION UTILITIES LOGISTICS */}
        {activeTab === 'other_info' && (
          <div className="space-y-6 animate-fadeIn">
            <Card title="Asset Architectural & Structural Asset IDs">
              <div className="max-w-xs">
                <Input label="Commercial Shop ID Tag Mapping" id="shopId" value={logistics.shopId} placeholder="e.g., RET-SHP-004" onChange={(e)=>setLogistics({...logistics, shopId: e.target.value})} />
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Electricity Node */}
              <Card title="DEWA Electricity Meter Parameters">
                <div className="space-y-4">
                  <Input label="Physical Meter Hardware Serial No" id="elecMeterNo" value={logistics.elecMeterNo} onChange={(e)=>setLogistics({...logistics, elecMeterNo: e.target.value})} />
                  <div className="grid grid-cols-3 gap-3">
                    <Input label="Open Reading" type="number" id="elecOpenReading" value={logistics.elecOpenReading} onChange={(e)=>setLogistics({...logistics, elecOpenReading: e.target.value})} />
                    <Input label="Standing Charge" id="elecMeterCharge" value={logistics.elecMeterCharge} onChange={(e)=>setLogistics({...logistics, elecMeterCharge: e.target.value})} />
                    <Input label="Tariff Rate" id="elecRate" value={logistics.elecRate} onChange={(e)=>setLogistics({...logistics, elecRate: e.target.value})} />
                  </div>
                </div>
              </Card>

              {/* Water Node */}
              <Card title="DEWA Water Sub-Meter Parameters">
                <div className="space-y-4">
                  <Input label="Physical Meter Hardware Serial No" id="waterMeterNo" value={logistics.waterMeterNo} onChange={(e)=>setLogistics({...logistics, waterMeterNo: e.target.value})} />
                  <div className="grid grid-cols-3 gap-3">
                    <Input label="Open Reading" type="number" id="waterOpenReading" value={logistics.waterOpenReading} onChange={(e)=>setLogistics({...logistics, waterOpenReading: e.target.value})} />
                    <Input label="Standing Charge" id="waterMeterCharge" value={logistics.waterMeterCharge} onChange={(e)=>setLogistics({...logistics, waterMeterCharge: e.target.value})} />
                    <Input label="Tariff Rate" id="waterRate" value={logistics.waterRate} onChange={(e)=>setLogistics({...logistics, waterRate: e.target.value})} />
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

      </div>

      {/* Persistent Global Control Execution Footer Bar */}
      <div className="  mx-auto mt-8 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 pb-12">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5">
            Print Legal Contract
          </button>
          <button type="button" className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5">
            Export Invoice
          </button>
          <button type="button" className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5">
            Dispatch Renewal Notice
          </button>
        </div>

        <div className="flex items-center gap-3 ml-auto w-full sm:w-auto justify-end">
          <button type="button" className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors">
            Discard
          </button>
          <button type="button" className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-sm transition-all">
            Commit & Save Contract
          </button>
        </div>
      </div>

    </div>
  );
}
import React, { useState, useMemo, useCallback } from 'react';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Select } from '../components/Select';

export default function TenancyContractRegister() {
  const [activeTab, setActiveTab] = useState('contract_info');
  const [saving, setSaving] = useState(false);

  const [data, setData] = useState({
    header: {
      contractNo: '15387',
      date: '2026-07-02',
      status: 'APPROVED',
      type: 'NEW',
      renewedFrom: '',
      oldServiceCharge: '0.00',
      roomType: 'Studio'
    },
    contract: {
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
    },
    rentAlloc: {
      totalIncome: '',
      invoiceNumber: 'INV-1050',
      rows: [
        { pdate: '2026-07-01', desc: 'HUSAINU/Rent 01-Jul-2026 to 31-Jul-2026', amount: 1214.58, voucherNo: 'INV-1050' },
        { pdate: '2026-08-01', desc: 'HUSAINU/Rent 01-Aug-2026 to 31-Aug-2026', amount: 1214.58, voucherNo: 'INV-1051' },
        { pdate: '2026-09-01', desc: 'HUSAINU/Rent 01-Sep-2026 to 30-Sep-2026', amount: 1214.58, voucherNo: 'INV-1052' }
      ]
    },
    settlement: {
      settlementDate: '2027-07-02',
      vacatingDate: '2027-07-02',
      total: '',
      rent: '',
      grossPeriod: '',
      cancellationFee: '0.00',
      cancellationRef: '',
      repairingCharge: '0.00',
      repairingRef: '',
      electricityWaterDue: '0.00',
      elecWaterRef: '',
      otherCharges: '0.00',
      otherRef: '',
      settleAmount: '0.00',
      accountMap: '2900',
      balance: '-2900',
      settle: '',
      account: '',
      ledger: [
        { slno: 1, pvNum: 'PV-2001', date: '2027-07-02', desc: 'Security Deposit Refund', amount: 14575, chqNo: '789012', chqDate: '2027-07-05', bank: '11030001', type: 'BANK' },
        { slno: 2, pvNum: 'PV-2002', date: '2027-07-02', desc: 'Cancellation Fee Deduction', amount: 0, chqNo: '', chqDate: '', bank: '11030001', type: 'ADJ' }
      ]
    },
    receipts: {
      date: '2026-07-02',
      vrNo: '1008',
      printFormat: 'receipt_single',
      rows: [
        { slno: 1, rvNum: '1008', date: '2026-07-02', desc: 'Rent Deposit CHQ 1', amount: 14575, chqNo: '343434', chqDate: '2026-08-04', bank: '11030001', type: 'PDC' },
        { slno: 2, rvNum: '1008', date: '2026-07-02', desc: 'Rent Deposit CHQ 2', amount: 14575, chqNo: '545454', chqDate: '2026-10-04', bank: '11030001', type: 'PDC' }
      ]
    },
    logistics: {
      shopId: '',
      elecMeterNo: '', elecOpenReading: '0', elecMeterCharge: '0.00', elecRate: '0.00',
      waterMeterNo: '', waterOpenReading: '0', waterMeterCharge: '0.00', waterRate: '0.00'
    },
    printSelection: 'P1',
    relatedDocs: []
  });

  const update = useCallback((section, field, value) => {
    setData(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  }, []);

  const dateMetrics = useMemo(() => {
    const from = new Date(data.contract.periodFrom);
    const to = new Date(data.contract.periodTo);
    if (isNaN(from) || isNaN(to) || to < from) return { years: 0, months: 0, days: 0 };
    let years = to.getFullYear() - from.getFullYear();
    let months = to.getMonth() - from.getMonth();
    let days = to.getDate() - from.getDate();
    if (days < 0) { months -= 1; days += new Date(to.getFullYear(), to.getMonth(), 0).getDate(); }
    if (months < 0) { years -= 1; months += 12; }
    return { years, months, days: days + 1 };
  }, [data.contract.periodFrom, data.contract.periodTo]);

  const financeTotals = useMemo(() => {
    const rent = Number(data.contract.rent) || 0;
    const vatAmt = rent * ((Number(data.contract.vatPercent) || 0) / 100);
    const service = Number(data.contract.serviceCharge) || 0;
    const disc = Number(data.contract.discount) || 0;
    const parking = Number(data.contract.parkingFee) || 0;
    const ejari = Number(data.contract.ejariFee) || 0;
    const other = Number(data.contract.otherFee) || 0;
    const netRent = rent + vatAmt;
    const totalIncome = rent + service + parking + ejari + other - disc;
    return { vatAmt, netRent, totalIncome };
  }, [data.contract]);

  const handleSaveContract = useCallback(() => {
    setSaving(true);
    setTimeout(() => setSaving(false), 1500);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-6 text-slate-800 font-sans">

      {/* Universal Sticky Command Bar Header Context */}
      <div className="mx-auto bg-white rounded-xl border border-slate-200 shadow-xs p-4 mb-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900 mt-0.5">Tenancy Contract Register</h1>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex items-center gap-3 w-full lg:w-auto">
            <Input label="Contract No" id="g_contractNo" value={data.header.contractNo} onChange={(e) => update('header', 'contractNo', e.target.value)} />
            <Input label="Date" id="g_date" type="date" value={data.header.date} onChange={(e) => update('header', 'date', e.target.value)} />
            <Select label="State" id="g_type" value={data.header.type} options={[{ value: 'NEW', label: 'NEW' }, { value: 'RENEWAL', label: 'RENEWAL' }, { value: 'MODIFY', label: 'MODIFY' }]} onChange={(e) => update('header', 'type', e.target.value)} />
            <Select label="Approval" id="g_status" value={data.header.status} options={[{ value: 'APPROVED', label: 'APPROVED' }, { value: 'DRAFT', label: 'DRAFT' }]} onChange={(e) => update('header', 'status', e.target.value)} />
          </div>
        </div>
      </div>

      {/* Primary Workspace Nav tabs */}
      <div className="mx-auto mb-6">
        <div className="flex overflow-x-auto bg-slate-200/60 p-1 rounded-xl scrollbar-none">
          {[
            { id: 'contract_info', label: 'Contract Information' },
            { id: 'rent_allocation', label: 'Rent Allocation' },
            { id: 'settlement', label: 'Settlement' },
            { id: 'receipt_details', label: 'Receipt Details' },
            { id: 'other_info', label: 'Other Information' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-nowrap whitespace-nowrap px-4 py-2 text-xs font-semibold rounded-lg transition-all ${activeTab === tab.id ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Workspace Frame */}
      <div className="mx-auto">

        {/* TAB 1: CONTRACT INFORMATION */}
        {activeTab === 'contract_info' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
            <div className="lg:col-span-2 space-y-6">
              <Card title="Primary Core Parameters">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="Assigned Building" id="building" value={data.contract.building} onChange={(e) => update('contract', 'building', e.target.value)} />
                  <Select label="Tenancy Operational Profile" id="tenancyType" value={data.contract.tenancyType} options={[{ value: 'RESIDENTIAL', label: 'RESIDENTIAL' }, { value: 'COMMERCIAL', label: 'COMMERCIAL' }]} onChange={(e) => update('contract', 'tenancyType', e.target.value)} />
                  <Input label="Period Scope From" id="periodFrom" type="date" value={data.contract.periodFrom} onChange={(e) => update('contract', 'periodFrom', e.target.value)} />
                  <Input label="Period Scope To" id="periodTo" type="date" value={data.contract.periodTo} onChange={(e) => update('contract', 'periodTo', e.target.value)} />
                </div>
                <div className="grid grid-cols-3 gap-2 mt-4 p-3 bg-slate-50 border border-slate-200/60 rounded-lg text-center">
                  <div><span className="block text-sm font-bold text-slate-800">{dateMetrics.years}</span><span className="text-[10px] uppercase font-medium text-slate-400">Years</span></div>
                  <div><span className="block text-sm font-bold text-slate-800">{dateMetrics.months}</span><span className="text-[10px] uppercase font-medium text-slate-400">Months</span></div>
                  <div><span className="block text-sm font-bold text-slate-800">{dateMetrics.days}</span><span className="text-[10px] uppercase font-medium text-slate-400">Days Active</span></div>
                </div>
                <div className="space-y-3 mt-4">
                  <Input label="Contract Subject Matter" id="subject" value={data.contract.subject} onChange={(e) => update('contract', 'subject', e.target.value)} />
                  <Input label="Special Terms / Clauses" id="terms" value={data.contract.terms} onChange={(e) => update('contract', 'terms', e.target.value)} />
                  <Input label="Payment Frequency Mode" id="modeOfPay" value={data.contract.modeOfPay} onChange={(e) => update('contract', 'modeOfPay', e.target.value)} />
                </div>
              </Card>

              <Card title="Tenant Profile Parameters">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <Input label="Tenant Legal Registered Identity" id="tenantName" value={data.contract.tenantName} onChange={(e) => update('contract', 'tenantName', e.target.value)} />
                  </div>
                  <Input label="Internal System Account ID" id="tenantAccount" value={data.contract.tenantAccount} onChange={(e) => update('contract', 'tenantAccount', e.target.value)} />
                  <div className="md:col-span-3">
                    <Input label="Federal Tax Registration Number (TRN)" id="tenantTRN" value={data.contract.tenantTRN} onChange={(e) => update('contract', 'tenantTRN', e.target.value)} />
                  </div>
                </div>
              </Card>

              <Card title="Assigned Rental Asset Units List">
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                        <th className="p-3">Unit ID</th>
                        <th className="p-3">Rent</th>
                        <th className="p-3">Service</th>
                        <th className="p-3">Closed Date</th>
                        <th className="p-3">Parking No</th>
                        <th className="p-3">Parking Fee</th>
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

            <div className="space-y-6">
              <Card title="Financial Settlement Ledger Summary" className="bg-slate-900 text-white border-none shadow-md">
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Base Contract Rent:</span>
                    <span className="font-semibold text-slate-100">{Number(data.contract.rent).toLocaleString()} AED</span>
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
                    <span className="font-semibold text-slate-100">{Number(data.contract.serviceCharge).toLocaleString()} AED</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Ejari & Asset Logistics Fees:</span>
                    <span className="font-semibold text-slate-100">{(Number(data.contract.ejariFee) + Number(data.contract.parkingFee)).toLocaleString()} AED</span>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-sm font-bold text-slate-300">Total Net Contract Income:</span>
                    <span className="text-xl font-bold text-blue-400">{financeTotals.totalIncome.toLocaleString()} AED</span>
                  </div>
                </div>
              </Card>

              <Card title="Internal Auditing Remarks">
                <textarea
                  rows={4}
                  id="observations"
                  value={data.contract.observations}
                  onChange={(e) => update('contract', 'observations', e.target.value)}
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
            <Card>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-semibold text-slate-800 w-[400px]">Rent Allocation</h3>
                  <Input label="Invoice Number" id="invoiceNumber" value={data.rentAlloc.invoiceNumber} onChange={(e) => update('rentAlloc', 'invoiceNumber', e.target.value)} />
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition-all shadow-xs mt-6">
                    Generate
                  </button>
                  <Input label="Total Income" id="totalIncome" type="number" value={data.rentAlloc.totalIncome} onChange={(e) => update('rentAlloc', 'totalIncome', e.target.value)} />
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                      <th className="p-3.5">PDate</th>
                      <th className="p-3.5">Description</th>
                      <th className="p-3.5 text-right">Amount</th>
                      <th className="p-3.5 text-right">Voucher No</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700 font-mono">
                    {data.rentAlloc.rows.map((row, index) => (
                      <tr key={index} className="hover:bg-slate-50/60 transition-colors">
                        <td className="p-3.5">{row.pdate}</td>
                        <td className="p-3.5 text-slate-600 font-sans">{row.desc}</td>
                        <td className="p-3.5 text-right text-slate-900">{row.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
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
          <div className="grid grid-cols-1 gap-6 animate-fadeIn">
            <div className="lg:col-span-2 space-y-4">
              <Card title="Settlement Entries">
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex flex-col items-center gap-4">
                    <div className="flex justify-center items-center gap-4 w-full">
                      <Input label="Settlement Date" type="date" value={data.settlement.settlementDate} onChange={(e) => update('settlement', 'settlementDate', e.target.value)} />
                      <Input label="Vacating Date" type="date" value={data.settlement.vacatingDate} onChange={(e) => update('settlement', 'vacatingDate', e.target.value)} />
                    </div>
                    <Input label="Total" type="number" value={data.settlement.total} onChange={(e) => update('settlement', 'total', e.target.value)} />
                    <Input label="Rent" type="number" value={data.settlement.rent} onChange={(e) => update('settlement', 'rent', e.target.value)} />
                    <Input label="Gross Period" value={data.settlement.grossPeriod} onChange={(e) => update('settlement', 'grossPeriod', e.target.value)} />
                  </div>

                  <div className="mt-4 overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                          <th className="p-3.5">Extra Charges Description</th>
                          <th className="p-3.5 text-right">Amount</th>
                          <th className="p-3.5">Statement Reference</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {[
                          { key: 'cancellationFee', refKey: 'cancellationRef', label: 'Cancellation Fee' },
                          { key: 'repairingCharge', refKey: 'repairingRef', label: 'Repairing' },
                          { key: 'electricityWaterDue', refKey: 'elecWaterRef', label: 'Electricity & Water' },
                          { key: 'otherCharges', refKey: 'otherRef', label: 'Other Charges' }
                        ].map(({ key, refKey, label }) => (
                          <tr key={key} className="hover:bg-slate-50/60 transition-colors">
                            <td className="p-3.5 font-medium text-slate-900">{label}</td>
                            <td className="p-3.5 text-right">
                              <input type="number" value={data.settlement[key]} onChange={(e) => update('settlement', key, e.target.value)} className="w-32 text-right text-xs rounded-lg border border-slate-200 bg-white p-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/10" />
                            </td>
                            <td className="p-3.5">
                              <input type="text" value={data.settlement[refKey]} onChange={(e) => update('settlement', refKey, e.target.value)} className="w-full text-xs rounded-lg border border-slate-200 bg-white p-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/10" placeholder="Ref" />
                            </td>
                          </tr>
                        ))}
                        <tr className="bg-slate-100/60 font-semibold">
                          <td className="p-3.5 text-slate-800">Total Charges</td>
                          <td className="p-3.5 text-right text-slate-900">
                            {(Number(data.settlement.cancellationFee) + Number(data.settlement.repairingCharge) + Number(data.settlement.electricityWaterDue) + Number(data.settlement.otherCharges)).toFixed(2)}
                          </td>
                          <td className="p-3.5 text-slate-400"></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="flex flex-col items-center gap-3 my-8">
                    <Input label="Settle" id="settle" value={data.settlement.settle} onChange={(e) => update('settlement', 'settle', e.target.value)} />
                    <Input label="A/C" id="account" value={data.settlement.account} onChange={(e) => update('settlement', 'account', e.target.value)} />
                    <Input label="Balance" id="balance" value={data.settlement.balance} onChange={(e) => update('settlement', 'balance', e.target.value)} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-8 mb-4">
                  <button type="button" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-all shadow-xs">Payment Voucher</button>
                  <button type="button" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-all shadow-xs">Receipt Voucher</button>
                  <button type="button" className="px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-all shadow-xs">Settlement Print</button>
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                        <th className="p-3.5">Sl No</th>
                        <th className="p-3.5">PV_NUM</th>
                        <th className="p-3.5">Date</th>
                        <th className="p-3.5">Description</th>
                        <th className="p-3.5 text-right">Amount</th>
                        <th className="p-3.5">Chq No</th>
                        <th className="p-3.5">Chq Date</th>
                        <th className="p-3.5">Bank</th>
                        <th className="p-3.5">Type</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700 font-mono">
                      {data.settlement.ledger.map((row, index) => (
                        <tr key={index} className="hover:bg-slate-50/60 transition-colors">
                          <td className="p-3.5 font-sans text-slate-400">{row.slno}</td>
                          <td className="p-3.5 text-blue-600 font-sans font-medium">{row.pvNum}</td>
                          <td className="p-3.5">{row.date}</td>
                          <td className="p-3.5 text-slate-600 font-sans">{row.desc}</td>
                          <td className="p-3.5 text-right font-semibold text-slate-900">{row.amount.toLocaleString()}</td>
                          <td className="p-3.5 font-semibold text-slate-800">{row.chqNo || '—'}</td>
                          <td className="p-3.5 text-amber-600">{row.chqDate || '—'}</td>
                          <td className="p-3.5"><span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{row.bank}</span></td>
                          <td className="p-3.5"><span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-sans text-[11px] font-medium">{row.type}</span></td>
                        </tr>
                      ))}
                      {data.settlement.ledger.length === 0 && (
                        <tr>
                          <td colSpan={9} className="text-center py-6 text-xs text-slate-400 font-medium font-sans">
                            No previous historical transaction vouchers are logged against this execution lifecycle frame.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* TAB 4: RECEIPT DETAILS */}
        {activeTab === 'receipt_details' && (
          <div className="space-y-4 animate-fadeIn">
            <Card title="Receipts">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <button type="button" className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-sm mt-6 font-semibold rounded-lg transition-all shadow-xs">Hold</button>
                <button type="button" className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm mt-6 font-semibold rounded-lg transition-all shadow-xs">Unhold</button>
                <button type="button" className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-sm mt-6 font-semibold rounded-lg transition-all shadow-xs">Reverse</button>
                <button type="button" className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm mt-6 font-semibold rounded-lg transition-all shadow-xs">PDC Transfers</button>
                <button type="button" className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-sm mt-6 font-semibold rounded-lg transition-all shadow-xs">Bounce Re-depo</button>
                <div className="flex gap-2 items-center justify-center">
                  <Input label="Date" type="date" value={data.receipts.date} onChange={(e) => update('receipts', 'date', e.target.value)} />
                  <Input label="VR No" value={data.receipts.vrNo} onChange={(e) => update('receipts', 'vrNo', e.target.value)} />
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                      <th className="p-3.5">SL</th>
                      <th className="p-3.5">Receipt No</th>
                      <th className="p-3.5">Date</th>
                      <th className="p-3.5">Description</th>
                      <th className="p-3.5 text-right">Amount</th>
                      <th className="p-3.5">Cheque No</th>
                      <th className="p-3.5">Cheque Date</th>
                      <th className="p-3.5">Bank</th>
                      <th className="p-3.5">Type</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700 font-mono">
                    {data.receipts.rows.map((row, index) => (
                      <tr key={index} className="hover:bg-slate-50/60 transition-colors">
                        <td className="p-3.5 font-sans text-slate-400">{row.slno}</td>
                        <td className="p-3.5 text-blue-600 font-sans font-medium">{row.rvNum}</td>
                        <td className="p-3.5">{row.date}</td>
                        <td className="p-3.5 text-slate-600 font-sans">{row.desc}</td>
                        <td className="p-3.5 text-right font-semibold text-slate-900">{row.amount.toLocaleString()}</td>
                        <td className="p-3.5 font-semibold text-slate-800">{row.chqNo}</td>
                        <td className="p-3.5 text-amber-600">{row.chqDate}</td>
                        <td className="p-3.5"><span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{row.bank}</span></td>
                        <td className="p-3.5"><span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{row.type}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center gap-3 mt-4">
                <button type="button" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm mt-6 font-semibold rounded-lg transition-all shadow-xs">New Receipt</button>
                <button type="button" className="px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white text-sm mt-6 font-semibold rounded-lg transition-all shadow-xs">View/Modify Receipt</button>
                <div className="ml-2">
                  <Select label="Print Format" id="receiptPrintFormat" value={data.receipts.printFormat} options={[{ value: 'receipt_single', label: 'Receipt Single' }, { value: 'receipt_multi', label: 'Receipt Multi' }]} onChange={(e) => update('receipts', 'printFormat', e.target.value)} />
                </div>
                <button type="button" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm mt-6 font-semibold rounded-lg transition-all shadow-xs">Receipt Print</button>
              </div>
            </Card>
          </div>
        )}

        {/* TAB 5: OTHER INFORMATION UTILITIES LOGISTICS */}
        {activeTab === 'other_info' && (
          <div className="space-y-6 animate-fadeIn">
            <Card>
              <div className="max-w-xs">
                <h3 className="text-base font-semibold text-slate-800 w-[400px] mb-2">Shop ID</h3>
                <Input id="shopId" value={data.logistics.shopId} placeholder="e.g., RET-SHP-004" onChange={(e) => update('logistics', 'shopId', e.target.value)} />
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card title="Electricity">
                <div className="space-y-4">
                  <Input label="Meter No" id="elecMeterNo" value={data.logistics.elecMeterNo} onChange={(e) => update('logistics', 'elecMeterNo', e.target.value)} />
                  <div className="grid grid-cols-3 gap-3">
                    <Input label="Open Reading" type="number" id="elecOpenReading" value={data.logistics.elecOpenReading} onChange={(e) => update('logistics', 'elecOpenReading', e.target.value)} />
                    <Input label="Meter Charge" id="elecMeterCharge" value={data.logistics.elecMeterCharge} onChange={(e) => update('logistics', 'elecMeterCharge', e.target.value)} />
                    <Input label="Rate" id="elecRate" value={data.logistics.elecRate} onChange={(e) => update('logistics', 'elecRate', e.target.value)} />
                  </div>
                </div>
              </Card>

              <Card title="Water">
                <div className="space-y-4">
                  <Input label="Meter No" id="waterMeterNo" value={data.logistics.waterMeterNo} onChange={(e) => update('logistics', 'waterMeterNo', e.target.value)} />
                  <div className="grid grid-cols-3 gap-3">
                    <Input label="Open Reading" type="number" id="waterOpenReading" value={data.logistics.waterOpenReading} onChange={(e) => update('logistics', 'waterOpenReading', e.target.value)} />
                    <Input label="Meter Charge" id="waterMeterCharge" value={data.logistics.waterMeterCharge} onChange={(e) => update('logistics', 'waterMeterCharge', e.target.value)} />
                    <Input label="Rate" id="waterRate" value={data.logistics.waterRate} onChange={(e) => update('logistics', 'waterRate', e.target.value)} />
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

      </div>

      {/* Persistent Global Control Execution Footer Bar */}
      <div className="mx-auto mt-8 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 pb-12">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-600">Select Print Mode:</span>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="radio" name="printSelection" value="P1" checked={data.printSelection === 'P1'} onChange={(e) => update('printSelection', null, e.target.value)} className="w-3.5 h-3.5 text-blue-600 border-slate-300 focus:ring-blue-500" />
              <span className="text-xs font-medium text-slate-700">P1</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="radio" name="printSelection" value="P2" checked={data.printSelection === 'P2'} onChange={(e) => update('printSelection', null, e.target.value)} className="w-3.5 h-3.5 text-blue-600 border-slate-300 focus:ring-blue-500" />
              <span className="text-xs font-medium text-slate-700">P2</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5">Print Contract</button>
            <button type="button" className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5">Print Details</button>
            <button type="button" className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5">Print Invoice</button>
            <button type="button" className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5">Print Renewal Notice</button>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-600">Related Documents:</label>
            <label className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
              Upload File
              <input type="file" multiple className="hidden" onChange={(e) => setData(prev => ({ ...prev, relatedDocs: [...prev.relatedDocs, ...Array.from(e.target.files)] }))} />
            </label>
            {data.relatedDocs.length > 0 && (
              <span className="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{data.relatedDocs.length} file(s) attached</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 ml-auto w-full sm:w-auto justify-end">
          <button type="button" className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors">Discard</button>
          <button onClick={handleSaveContract} disabled={saving} type="button" className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-sm transition-all">
            {saving ? "Saving..." : "Save Contract"}
          </button>
        </div>
      </div>

    </div>
  );
}

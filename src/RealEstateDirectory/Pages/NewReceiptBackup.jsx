import React, { useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Plus, Save, Printer, Trash2, ArrowLeft } from 'lucide-react';
import { Card } from '../components/Card';
import { Input } from '../components/Input';

const TY_STYLES = {
  D: 'bg-emerald-600 text-white',
  C: 'bg-rose-600 text-white',
};

const emptyRow = () => ({
  id: crypto.randomUUID(),
  account: '',
  accountName: '',
  description: '',
  ty: 'D',
  amount: 0,
  chqNo: '',
  chqDate: '',
  bank: '',
});

export default function NewReceiptBackup() {
  const location = useLocation();
  const navigate = useNavigate();
  const tenantCode = location.state?.tenantCode || '';
  const tenantName = location.state?.tenantName || '';
  const [rvNo] = useState('1026');
  const [rvDate, setRvDate] = useState(new Date().toISOString().split('T')[0]);
  const [custCode, setCustCode] = useState(tenantCode);
  const [custName, setCustName] = useState(tenantName);
  const [bank, setBank] = useState('');
  const [noOfCheques, setNoOfCheques] = useState(4);
  const [amount, setAmount] = useState('');
  const [flags, setFlags] = useState({
    cash: false,
    deposit: true,
    ejari: true,
    commission: false,
    chequeFirst: false,
  });

  const [rows, setRows] = useState([
    { id: '1', account: '11030001', accountName: 'PDC RECEIVED', description: 'Rent', ty: 'D', amount: 10000, chqNo: '1225', chqDate: '2026-01-01', bank: '' },
    { id: '2', account: '11030001', accountName: 'PDC RECEIVED', description: 'Rent', ty: 'D', amount: 10000, chqNo: '5588', chqDate: '2026-04-01', bank: '' },
    { id: '3', account: '11030001', accountName: 'PDC RECEIVED', description: 'Rent', ty: 'D', amount: 10000, chqNo: '7747', chqDate: '2026-07-01', bank: '' },
    { id: '4', account: '11030001', accountName: 'PDC RECEIVED', description: 'Rent', ty: 'D', amount: 10000, chqNo: '2258', chqDate: '2026-10-01', bank: '' },
    { id: '5', account: '20060001', accountName: 'RENT DEPOSIT PAYABLE', description: 'Deposit (Refundable)', ty: 'D', amount: 2000, chqNo: '', chqDate: '2026-01-01', bank: '' },
    { id: '6', account: '11010001', accountName: 'Main Cash', description: 'Ejari', ty: 'D', amount: 300, chqNo: '', chqDate: '2026-01-01', bank: '' },
  ]);

  const pdcAccount = '11030001';
  const pdcProvAccount = '31030001';
  const statementDescription = `${rows.filter(r => r.chqNo).length} CHQ PAID`;

  const [receiptList, setReceiptList] = useState([
    { rvNo: '1025', rvDate: '2026-07-09', customer: 'AKHIL RAJAN', remarks: 'TC Nojuly09 4 c', amount: 42300, comments: 'july09' },
  ]);
  const [selectedFormat, setSelectedFormat] = useState('RECEIPT SINGLE');

  const totalDebit = useMemo(
    () => rows.filter(r => r.ty === 'D').reduce((sum, r) => sum + (Number(r.amount) || 0), 0),
    [rows]
  );
  const totalCredit = useMemo(
    () => rows.filter(r => r.ty === 'C').reduce((sum, r) => sum + (Number(r.amount) || 0), 0),
    [rows]
  );
  const balanced = totalDebit === totalCredit;

  const updateRow = (id, field, value) => {
    setRows(prev => prev.map(r => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const addRow = () => setRows(prev => [...prev, emptyRow()]);
  const removeRow = (id) => setRows(prev => prev.filter(r => r.id !== id));

  const toggleTy = (id) => {
    setRows(prev =>
      prev.map(r => (r.id === id ? { ...r, ty: r.ty === 'D' ? 'C' : 'D' } : r))
    );
  };

  const toggleFlag = (key) => setFlags(prev => ({ ...prev, [key]: !prev[key] }));

  const handleAddToList = () => {
    setReceiptList(prev => [
      { rvNo, rvDate, customer: custName, remarks: statementDescription, amount: totalDebit, comments: '' },
      ...prev,
    ]);
  };

  const handleClear = () => {
    setRows([emptyRow()]);
    setAmount('');
    setBank('');
    setFlags({ cash: false, deposit: false, ejari: false, commission: false, chequeFirst: false });
  };

  const fmt = (n) =>
    Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-6 text-slate-800 font-sans">
      <div className="mx-auto  space-y-4">

        {/* Sticky Command Bar Header */}
        <div className="mx-auto bg-white rounded-xl border border-slate-200 shadow-xs p-4 mb-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div className="flex items-center gap-3">

              <h1 className="text-xl font-bold text-slate-900 mt-0.5">New Receipt</h1>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex items-center gap-3 w-full lg:w-auto">
              <Input label="RV No" id="g_rvNo" value={rvNo} disabled />
              <Input label="RV Date" id="g_rvDate" type="date" value={rvDate} onChange={(e) => setRvDate(e.target.value)} />
              <Input label="Customer Code" id="g_custCode" value={custCode} onChange={(e) => setCustCode(e.target.value)} />
              <Input label="Customer Name" id="g_custName" value={custName} onChange={(e) => setCustName(e.target.value)} />
              <Input label="Bank" id="g_bank" value={bank} onChange={(e) => setBank(e.target.value)} />
            </div>

            <button
              onClick={() => navigate('/tenancyContractRegister', { state: { activeTab: 'receipt_details' } })}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 shadow-xs"
            >
              <ArrowLeft size={16} /> Back
            </button>
          </div>
        </div>

        {/* Flags + Controls */}
        <Card>
          <div className="flex flex-wrap items-center gap-3 ">
            <div className="flex gap-3">
              <Input label="No. of cheques" id="noOfCheques" type="number" value={noOfCheques} onChange={(e) => setNoOfCheques(e.target.value)} className="w-28" />
              <Input label="Amount" id="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="w-32" />
            </div>
            <div className="flex items-center gap-1.5 rounded-xl bg-slate-50 px-2 py-1.5">
              {[
                { key: 'cash', label: 'Cash' },
                { key: 'deposit', label: 'Deposit' },
                { key: 'ejari', label: 'Ejari' },
                { key: 'commission', label: 'Commission' },
              ].map(({ key, label }) => (
                <label key={key} className="flex cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-white">
                  <input type="checkbox" checked={flags[key]} onChange={() => toggleFlag(key)} className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500/30" />
                  {label}
                </label>
              ))}
            </div>
            <button className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98]">
              Generate
            </button>
            <label className="flex cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-white">
              <input type="checkbox" checked={flags.chequeFirst} onChange={() => toggleFlag('chequeFirst')} className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500/30" />
              Cheque first
            </label>
            {/* <button
              onClick={handleClear}
              className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Clr
            </button> */}
          </div>

          {/* <div className="flex flex-wrap items-end gap-4">
            <Input label="Bank" id="bank" value={bank} onChange={(e) => setBank(e.target.value)} placeholder="Select bank" className="w-48" />
          </div> */}
        </Card>

        {/* Grid Card */}
        <Card>
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="p-3.5">Slno</th>
                  <th className="p-3.5">Account</th>
                  <th className="p-3.5">Account Name</th>
                  <th className="p-3.5">Description</th>
                  <th className="p-3.5">Ty</th>
                  <th className="p-3.5 text-right">Amount</th>
                  <th className="p-3.5">Chq No</th>
                  <th className="p-3.5">Chq Date</th>
                  <th className="p-3.5">Bank</th>
                  <th className="p-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-mono">
                {rows.map((row, idx) => (
                  <tr key={row.id} className="group hover:bg-slate-50/60 transition-colors">
                    <td className="p-3.5 font-sans text-slate-400">{idx + 1}</td>
                    <td className="p-3.5">
                      <input value={row.account} onChange={(e) => updateRow(row.id, 'account', e.target.value)} className="w-full rounded-md border border-transparent px-2 py-1 text-slate-700 focus:border-blue-400 focus:bg-white focus:outline-none" />
                    </td>
                    <td className="p-3.5">
                      <input value={row.accountName} onChange={(e) => updateRow(row.id, 'accountName', e.target.value)} className="w-full rounded-md border border-transparent px-2 py-1 text-slate-700 focus:border-blue-400 focus:bg-white focus:outline-none" />
                    </td>
                    <td className="p-3.5">
                      <input value={row.description} onChange={(e) => updateRow(row.id, 'description', e.target.value)} className="w-full rounded-md border border-transparent px-2 py-1 text-slate-700 focus:border-blue-400 focus:bg-white focus:outline-none" />
                    </td>
                    <td className="p-3.5">
                      <button onClick={() => toggleTy(row.id)} className={`h-6 w-9 rounded-md text-xs font-bold transition ${TY_STYLES[row.ty]}`}>{row.ty}</button>
                    </td>
                    <td className="p-3.5">
                      <input type="number" value={row.amount} onChange={(e) => updateRow(row.id, 'amount', e.target.value)} className="w-full rounded-md border border-transparent px-2 py-1 text-right font-medium text-slate-800 focus:border-blue-400 focus:bg-white focus:outline-none" />
                    </td>
                    <td className="p-3.5">
                      <input value={row.chqNo} onChange={(e) => updateRow(row.id, 'chqNo', e.target.value)} className="w-full rounded-md border border-transparent px-2 py-1 text-slate-700 focus:border-blue-400 focus:bg-white focus:outline-none" />
                    </td>
                    <td className="p-3.5">
                      <input type="date" value={row.chqDate} onChange={(e) => updateRow(row.id, 'chqDate', e.target.value)} className="w-full rounded-md border border-transparent px-2 py-1 text-slate-700 focus:border-blue-400 focus:bg-white focus:outline-none" />
                    </td>
                    <td className="p-3.5">
                      <input value={row.bank} onChange={(e) => updateRow(row.id, 'bank', e.target.value)} className="w-full rounded-md border border-transparent px-2 py-1 text-slate-700 focus:border-blue-400 focus:bg-white focus:outline-none" />
                    </td>
                    <td className="p-3.5 text-center">
                      <button onClick={() => removeRow(row.id)} className="rounded-md p-1 text-slate-300 opacity-0 transition hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button onClick={addRow} className="flex w-full items-center justify-center gap-1.5 border-t border-dashed border-slate-200 py-2.5 text-sm font-medium text-blue-600 transition hover:bg-blue-50/50">
            <Plus size={15} /> Add row
          </button>

          {/* Totals + Statement */}
          <div className="flex flex-wrap items-end gap-6 border-t border-slate-100 px-5 py-4">
  {/* Left: Debit & Credit */}
  <div className="flex flex-col gap-2">
    <div className="flex items-center gap-3">
      <span className="w-28 text-xs font-semibold uppercase tracking-wide text-slate-400">Total debit</span>
      <span className="text-lg font-bold text-emerald-600">{fmt(totalDebit)}</span>
    </div>
    <div className="flex items-center gap-3">
      <span className="w-28 text-xs font-semibold uppercase tracking-wide text-slate-400">Total credit</span>
      <span className="text-lg font-bold text-rose-600">{fmt(totalCredit)}</span>
    </div>
    {!balanced && (
      <p className="text-xs font-medium text-amber-600">Debit and credit totals don't match</p>
    )}
  </div>

  {/* Middle: PDC Accounts */}
  <div className="flex items-end gap-4">
    <div>
      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">PDC a/c</label>
      <input value={pdcAccount} disabled className="w-32 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700" />
    </div>
    <div>
      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">PDC prov. a/c</label>
      <input value={pdcProvAccount} disabled className="w-32 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700" />
    </div>
  </div>

  {/* Right: Statement Description */}
  <div className="flex-1 min-w-[220px]">
    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Statement description</label>
    <input value={statementDescription} disabled className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700" />
  </div>
</div>
        </Card>

        {/* Receipt List Card */}
        <Card title="Receipt List">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="text-xs font-medium text-slate-400">Select format</span>
            <select
              value={selectedFormat}
              onChange={(e) => setSelectedFormat(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option>RECEIPT SINGLE</option>
              <option>RECEIPT DETAILED</option>
              <option>RECEIPT SUMMARY</option>
            </select>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="p-3.5">RV No</th>
                  <th className="p-3.5">RV Date</th>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Remarks</th>
                  <th className="p-3.5 text-right">Amount</th>
                  <th className="p-3.5">Comments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-mono">
                {receiptList.map((r) => (
                  <tr key={r.rvNo} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-3.5 font-sans text-blue-600 font-medium">{r.rvNo}</td>
                    <td className="p-3.5">{r.rvDate}</td>
                    <td className="p-3.5 font-sans font-medium text-slate-800">{r.customer}</td>
                    <td className="p-3.5 text-slate-600 font-sans">{r.remarks}</td>
                    <td className="p-3.5 text-right font-semibold text-slate-900">{fmt(r.amount)}</td>
                    <td className="p-3.5 text-slate-500">{r.comments}</td>
                  </tr>
                ))}
                {receiptList.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-sm text-slate-400 font-sans">No receipts added yet</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-4">
            <button className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100">
              <Save size={16} /> Save
            </button>
            <button className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
              <Printer size={16} /> Print
            </button>
          </div>
        </Card>

      </div>
    </div>
  );
}

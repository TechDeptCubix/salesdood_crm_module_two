import React, { useState, useEffect, useMemo } from 'react';
import {
  Building2,
  UserCheck,
  FileSpreadsheet,
  Search,
  ChevronDown,
  ChevronUp,
  Phone,
  RefreshCw,
  Layers,
  AlertCircle
} from 'lucide-react';

const EInvoicingDashboard = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedRow, setExpandedRow] = useState(null);

  // Fetch API Data
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        'https://cubixweberp.com:406/api/ContactEntity/get-contact-entities?compcode=CUBIX'
      );
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }
      const json = await response.json();
      setData(json);
    } catch (err) {
      setError(err.message || 'Failed to load records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Compute Metrics for Dashboard
  const metrics = useMemo(() => {
    let totalContacts = data.length;
    let totalEntities = 0;
    let totalSalesInvoices = 0;
    let totalPurchaseInvoices = 0;

    data.forEach((contact) => {
      if (Array.isArray(contact.entities)) {
        totalEntities += contact.entities.length;
        contact.entities.forEach((entity) => {
          totalSalesInvoices += entity.salesInvoiceMetrics?.totalPerAnnum || 0;
          totalPurchaseInvoices += entity.operationalMetrics?.purchaseInvoicesPerAnnum || 0;
        });
      }
    });

    return {
      totalContacts,
      totalEntities,
      totalSalesInvoices,
      totalPurchaseInvoices,
    };
  }, [data]);

  // Search/Filter Logic across contacts and nested entities
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;

    const term = searchTerm.toLowerCase();
    return data.filter((item) => {
      const nameMatch = item.contactName?.toLowerCase().includes(term);
      const phoneMatch = item.phoneNumber?.toLowerCase().includes(term);
      const entityMatch = item.entities?.some((e) =>
        e.entityName?.toLowerCase().includes(term)
      );

      return nameMatch || phoneMatch || entityMatch;
    });
  }, [data, searchTerm]);

  const toggleRow = (index) => {
    setExpandedRow(expandedRow === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 text-slate-800">
      <div className=" mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              UAE E-Invoicing Registrations
            </h1>
            <p className="text-sm text-slate-500">
              Overview of registered contacts and their associated legal entities.
            </p>
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by contact name, phone, or company entity name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
              />
            </div>
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition disabled:opacity-50 text-sm font-medium"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Top Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Contacts
              </p>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                {metrics.totalContacts}
              </h3>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <UserCheck className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Registered Entities
              </p>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                {metrics.totalEntities}
              </h3>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
              <Building2 className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Est. Sales Vol. / Yr
              </p>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                {metrics.totalSalesInvoices.toLocaleString()}
              </h3>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Est. Purchase Vol. / Yr
              </p>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                {metrics.totalPurchaseInvoices.toLocaleString()}
              </h3>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
              <Layers className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Filter Section */}
        {/* <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by contact name, phone, or company entity name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
            />
          </div>
        </div> */}

        {/* Main List Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-slate-500 font-medium">
              Loading e-invoicing registrations...
            </div>
          ) : error ? (
            <div className="p-8 text-center text-rose-500 flex flex-col items-center gap-2">
              <AlertCircle className="w-8 h-8" />
              <span>Failed to load data: {error}</span>
            </div>
          ) : filteredData.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              No matching client records found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 w-8"></th>
                    <th className="py-3 px-4">Contact Name</th>
                    <th className="py-3 px-4">Phone Number</th>
                    <th className="py-3 px-4 text-center">Entities Count</th>
                    <th className="py-3 px-4 text-right">Aggregated Sales Vol.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredData.map((item, idx) => {
                    const isExpanded = expandedRow === idx;
                    const entityCount = item.entities?.length || 0;
                    const totalSales = item.entities?.reduce(
                      (acc, curr) => acc + (curr.salesInvoiceMetrics?.totalPerAnnum || 0),
                      0
                    );

                    return (
                      <React.Fragment key={idx}>
                        <tr
                          onClick={() => toggleRow(idx)}
                          className="hover:bg-slate-50 cursor-pointer transition-colors"
                        >
                          <td className="py-3 px-4 text-slate-400">
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            {item.contactName || 'N/A'}
                          </td>
                          <td className="py-3 px-4 text-slate-600">
                            <span className="inline-flex items-center gap-1.5">
                              <Phone className="w-3.5 h-3.5 text-slate-400" />
                              {item.phoneNumber || '—'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                              {entityCount} {entityCount === 1 ? 'Entity' : 'Entities'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-medium text-slate-900">
                            {totalSales.toLocaleString()}
                          </td>
                        </tr>

                        {/* Collapsible Sub-Table for Entities */}
                        {isExpanded && (
                          <tr className="bg-slate-50/70">
                            <td colSpan="5" className="p-4 border-inner">
                              <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-3">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                  Associated Entities for {item.contactName}
                                </h4>
                                <div className="divide-y divide-slate-100">
                                  {item.entities && item.entities.length > 0 ? (
                                    item.entities.map((entity, eIdx) => (
                                      <div
                                        key={eIdx}
                                        className="py-3 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4"
                                      >
                                        <div>
                                          <p className="font-semibold text-slate-800">
                                            {entity.entityName}
                                          </p>
                                          {entity.vendorPortal?.hasPortal && (
                                            <p className="text-xs text-slate-500 mt-0.5">
                                              Vendor Portal:{' '}
                                              <span className="font-medium text-slate-700">
                                                {entity.vendorPortal.nameAndVersion}
                                              </span>
                                            </p>
                                          )}
                                        </div>

                                        <div className="flex flex-wrap gap-6 text-xs text-slate-600">
                                          <div>
                                            <span className="block text-slate-400 uppercase text-[10px] font-bold">
                                              Sales / Annum
                                            </span>
                                            <span className="font-semibold text-slate-800">
                                              {entity.salesInvoiceMetrics?.totalPerAnnum?.toLocaleString() || 0}
                                            </span>
                                          </div>
                                          <div>
                                            <span className="block text-slate-400 uppercase text-[10px] font-bold">
                                              Purchases / Annum
                                            </span>
                                            <span className="font-semibold text-slate-800">
                                              {entity.operationalMetrics?.purchaseInvoicesPerAnnum?.toLocaleString() || 0}
                                            </span>
                                          </div>
                                          <div>
                                            <span className="block text-slate-400 uppercase text-[10px] font-bold">
                                              Branches
                                            </span>
                                            <span className="font-semibold text-slate-800">
                                              {entity.operationalMetrics?.locationsBranches || 0}
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                    ))
                                  ) : (
                                    <p className="text-xs text-slate-400 italic">
                                      No entity details found for this contact.
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default EInvoicingDashboard;
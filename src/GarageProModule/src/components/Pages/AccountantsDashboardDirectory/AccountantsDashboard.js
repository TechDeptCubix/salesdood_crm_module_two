import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaMoneyBillWave,
  FaWallet,
  FaPercentage,
  FaCheckCircle,
  FaClock,
  FaEye,
} from "react-icons/fa";
import axios from "axios";
import { BASE_URL, companyCode } from "../../databaseName";

export default function AccountantDashboard() {
  const navigate = useNavigate();
  const [allJobs, setAllJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllJobs();
  }, []);

  const fetchAllJobs = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST&deptno=HO&JobNo=NA&searchKey=NA`
      );
      setAllJobs(response.data || []);
    } catch (err) {
      console.error("Error fetching jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  const invoices = useMemo(() => {
    return (allJobs || []).filter(
      (job) =>
        job.inv_no &&
        String(job.inv_no).trim() !== "" &&
        job.inv_no !== 0 &&
        job.inv_no !== "0"
    );
  }, [allJobs]);

  const summary = useMemo(() => {
    const revenue = invoices.reduce(
      (sum, item) => sum + (Number(item.inv_total) || 0),
      0
    );

    const collected = invoices.reduce(
      (sum, item) => sum + (Number(item.adv_amount) || 0),
      0
    );

    const outstanding = revenue - collected;

    return {
      revenue,
      collected,
      outstanding,
      invoiceCount: invoices.length,
    };
  }, [invoices]);

  const todayInvoices = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return invoices.filter((inv) => {
      const invDate = inv.inv_ddate ? inv.inv_ddate.slice(0, 10) : "";
      return invDate === today;
    });
  }, [invoices]);

  const paidInvoices = invoices.filter(
    (inv) => Number(inv.adv_amount) >= Number(inv.inv_total)
  );

  const pendingInvoices = invoices.filter(
    (inv) =>
      Number(inv.adv_amount) < Number(inv.inv_total) && Number(inv.inv_total) > 0
  );

  const collectionRate =
    summary.revenue > 0
      ? Math.round((summary.collected / summary.revenue) * 100)
      : 0;

  const onViewJob = (jno) => {
    navigate(`/vehicle-ready-detail/${jno}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">
              Accountant Dashboard
            </h1>
            <p className="mt-1 text-slate-500">
              {loading
                ? "Loading..."
                : `${invoices.length} invoices across ${allJobs.length} total jobs`}
            </p>
          </div>
        </div>

        {/* KPI CARDS */}
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4 mb-8">
          <StatCard
            title="Total Revenue"
            value={`AED ${summary.revenue.toLocaleString()}`}
            icon={<FaMoneyBillWave />}
          />
          <StatCard
            title="Collected Payments"
            value={`AED ${summary.collected.toLocaleString()}`}
            icon={<FaWallet />}
          />
          <StatCard
            title="Outstanding"
            value={`AED ${summary.outstanding.toLocaleString()}`}
            icon={<FaClock />}
          />
          <StatCard
            title="Total Invoices"
            value={invoices.length}
            icon={<FaCheckCircle />}
          />
        </div>

        {/* Revenue Summary */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-semibold text-lg">Financial Overview</h3>
            <div className="grid grid-cols-3 gap-5 mt-6">
              <Metric title="Invoices Today" value={todayInvoices.length} />
              <Metric title="Paid Invoices" value={paidInvoices.length} />
              <Metric
                title="Pending Invoices"
                value={pendingInvoices.length}
              />
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-semibold text-lg">Collection Rate</h3>
            <div className="mt-8">
              <h2 className="text-5xl font-bold text-green-600">
                {collectionRate}%
              </h2>
              <p className="mt-2 text-slate-500 text-sm">
                Based on {paidInvoices.length} paid of {invoices.length} total
                invoices.
              </p>
            </div>
          </div>
        </div>

        {/* Invoices Table */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden mb-8">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="font-semibold text-lg">Invoices</h2>
            {loading && (
              <span className="text-sm text-slate-400">Loading...</span>
            )}
          </div>

          {loading ? (
            <div className="p-10 text-center text-slate-400">Loading...</div>
          ) : invoices.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
              No invoices found. Create an invoice from a Vehicle Ready job to
              see it here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-5 py-4 text-left text-xs uppercase text-slate-500">
                      Invoice
                    </th>
                    <th className="px-5 py-4 text-left text-xs uppercase text-slate-500">
                      Customer
                    </th>
                    <th className="px-5 py-4 text-left text-xs uppercase text-slate-500">
                      Amount
                    </th>
                    <th className="px-5 py-4 text-left text-xs uppercase text-slate-500">
                      Paid
                    </th>
                    <th className="px-5 py-4 text-left text-xs uppercase text-slate-500">
                      Due
                    </th>
                    <th className="px-5 py-4 text-center text-xs uppercase text-slate-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice, idx) => {
                    const total = Number(invoice.inv_total) || 0;
                    const paid = Number(invoice.adv_amount) || 0;
                    const due = total - paid;
                    const isPaid = paid >= total;

                    return (
                      <tr
                        key={invoice.Jno || idx}
                        className="border-t hover:bg-slate-50"
                      >
                        <td className="px-5 py-4 font-medium">
                          {invoice.inv_no}
                        </td>
                        <td className="px-5 py-4">
                          {invoice.accdesc || invoice.Customer || "N/A"}
                        </td>
                        <td className="px-5 py-4 font-semibold">
                          AED {total.toLocaleString()}
                        </td>
                        <td className="px-5 py-4 font-semibold text-green-600">
                          AED {paid.toLocaleString()}
                        </td>
                        <td className="px-5 py-4 font-semibold text-red-600">
                          AED {due.toLocaleString()}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => onViewJob(invoice.Jno)}
                              className="rounded-lg border px-3 py-2 hover:bg-slate-100 transition-colors"
                              title="View Job"
                            >
                              <FaEye />
                            </button>
                          </div>
                        </td>
                      </tr>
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
}

function StatCard({ title, value, icon }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h2 className="mt-2 text-2xl font-bold">{value}</h2>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
          {icon}
        </div>
      </div>
    </div>
  );
}

function Metric({ title, value }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-sm text-slate-500">{title}</p>
      <h3 className="mt-2 text-2xl font-bold">{value}</h3>
    </div>
  );
}

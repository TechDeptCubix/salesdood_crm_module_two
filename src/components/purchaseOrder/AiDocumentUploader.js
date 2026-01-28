import React, { useState } from "react";
import {
  Upload,
  FileText,
  Loader2,
  XCircle,
  AlertTriangle,
  Sparkles,
  RefreshCw,
  Hash,
  Calendar,
  Save,
} from "lucide-react";

const AiDocumentUploader = ({ onClose }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);

  const handleItemChange = (index, field, value) => {
    const newItems = [...response.items];
    newItems[index][field] = value;
    // Recalculate line total for display
    setResponse({ ...response, items: newItems });
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setIsLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append("file", selectedFile);
    try {
      const res = await fetch(
        `https://cubixweberp.com:213/api/CRMUploadInvoiceAIControllerDummy/upload-invoice`,
        {
          method: "POST",
          body: formData,
        },
      );
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setResponse(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative bg-white overflow-hidden h-full flex flex-col font-sans">
      {!response ? (
        /* --- ORIGINAL SPACIOUS UPLOAD SECTION --- */
        <div className="p-6 space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-600 text-xs font-bold mb-2">
              <Sparkles className="w-3 h-3" /> AI POWERED
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Document Intelligence
            </h2>
            <p className="text-slate-500 text-sm">
              Fast, accurate data extraction from your PDFs
            </p>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              setSelectedFile(e.dataTransfer.files[0]);
            }}
            className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 ${
              isDragging
                ? "border-purple-400 bg-purple-50/50"
                : "border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300"
            }`}
          >
            {!selectedFile ? (
              <label className="cursor-pointer group">
                <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-white shadow-lg shadow-purple-100 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                  <Upload className="text-purple-600 w-7 h-7" />
                </div>
                <p className="text-slate-700 font-semibold">
                  Drop invoice here
                </p>
                <p className="text-slate-400 text-sm mt-1">
                  or click to browse files
                </p>
                <input
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                />
              </label>
            ) : (
              <div className="flex flex-col items-center">
                <div className="p-3 bg-white rounded-xl shadow-md mb-2">
                  <FileText className="w-8 h-8 text-indigo-500" />
                </div>
                <span className="text-slate-900 font-semibold text-sm">
                  {selectedFile.name}
                </span>
                <button
                  onClick={() => setSelectedFile(null)}
                  className="mt-3 text-xs font-bold text-red-500 uppercase tracking-wider hover:text-red-600"
                >
                  Change File
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-100">
              <XCircle className="w-4 h-4 text-red-500 shrink-0" />
              <p className="text-xs text-red-700">{error}</p>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={!selectedFile || isLoading}
            className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-bold shadow-lg shadow-slate-200 hover:bg-slate-800 transition-all active:scale-[0.98] disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
          >
            {isLoading ? (
              <Loader2 className="animate-spin w-4 h-4" />
            ) : (
              <Sparkles className="w-4 h-4 text-purple-400" />
            )}
            {isLoading ? "Processing with AI..." : "Start AI Extraction"}
          </button>
        </div>
      ) : (
        /* --- LISTING SECTION --- */
        <div className="flex flex-col h-full overflow-hidden">
          {/* Minimal Header Bar */}
          <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
            <div className="flex gap-8 items-center">
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                  Vendor
                </p>
                <p className="text-sm font-bold">{response.vendorName}</p>
              </div>
              <div className="flex gap-6 border-l border-slate-700 pl-6">
                <div className="flex items-center gap-2">
                  <Hash size={14} className="text-blue-400" />
                  <span className="text-xs font-medium text-slate-300">
                    {response.invoiceNumber}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={14} className="text-blue-400" />
                  <span className="text-xs font-medium text-slate-300">
                    {response.invoiceDate}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20">
              <AlertTriangle size={14} />
              <span className="text-[10px] font-bold uppercase">
                Review Extraction
              </span>
            </div>
          </div>

          {/* Table Area */}
          <div className="flex-1 overflow-auto bg-white">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                <tr className="text-[11px] font-black text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-4 w-12 text-center">#</th>
                  <th className="px-2 py-4">Item Code</th>
                  <th className="px-2 py-4 w-1/2">Description</th>
                  <th className="px-2 py-4 text-right">Qty</th>
                  <th className="px-2 py-4 text-right">Unit Price</th>
                  <th className="px-6 py-4 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {response.items.map((item, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-blue-50/20 transition-colors group"
                  >
                    <td className="px-6 py-3 text-[11px] text-slate-400 font-bold text-center">
                      {idx + 1}
                    </td>
                    <td className="px-2 py-3">
                      <input
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-blue-100 outline-none"
                        value={item.code}
                        onChange={(e) =>
                          handleItemChange(idx, "code", e.target.value)
                        }
                      />
                    </td>
                    <td className="px-2 py-3">
                      <input
                        className="w-full bg-transparent border-none rounded px-3 py-2 text-xs text-slate-600 focus:ring-1 focus:ring-blue-200 outline-none"
                        value={item.description}
                        onChange={(e) =>
                          handleItemChange(idx, "description", e.target.value)
                        }
                      />
                    </td>
                    <td className="px-2 py-3">
                      <input
                        type="number"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-right font-bold focus:ring-2 focus:ring-blue-100"
                        value={item.quantity}
                        onChange={(e) =>
                          handleItemChange(
                            idx,
                            "quantity",
                            parseFloat(e.target.value),
                          )
                        }
                      />
                    </td>
                    <td className="px-2 py-3">
                      <input
                        type="number"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-right font-bold focus:ring-2 focus:ring-blue-100"
                        value={item.unitPrice}
                        onChange={(e) =>
                          handleItemChange(
                            idx,
                            "unitPrice",
                            parseFloat(e.target.value),
                          )
                        }
                      />
                    </td>
                    <td className="px-6 py-3 text-right text-xs font-black text-slate-900">
                      {(item.quantity * item.unitPrice).toLocaleString(
                        undefined,
                        { minimumFractionDigits: 2 },
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* FOOTER SECTION - BLUE THEME */}
          <div className="bg-slate-50 border-t border-slate-200 p-6 flex justify-between items-center">
            <button
              onClick={() => {
                setResponse(null);
                setSelectedFile(null);
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 text-slate-600 text-xs font-bold hover:bg-white hover:border-blue-400 hover:text-blue-600 transition-all"
            >
              <RefreshCw size={14} /> Clear All
            </button>

            <div className="flex items-center gap-10">
              <div className="space-y-1">
                <div className="flex justify-between gap-12">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">
                    Vat Amount
                  </span>
                  <span className="text-sm font-bold text-slate-700">
                    {response.taxAmount?.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between gap-12 border-t border-slate-200 pt-1">
                  <span className="text-xs font-black text-slate-900 uppercase">
                    Net Amount
                  </span>
                  <span className="text-2xl font-black text-blue-700">
                    <span className="text-sm font-bold mr-1 italic text-blue-500">
                      AED
                    </span>
                    {response.netTotal?.toLocaleString()}
                  </span>
                </div>
              </div>

              <button className="h-14 px-10 bg-blue-600 text-white rounded-2xl font-bold text-sm shadow-xl shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all flex items-center gap-3">
                <Save size={20} /> Finalize Purchase Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiDocumentUploader;

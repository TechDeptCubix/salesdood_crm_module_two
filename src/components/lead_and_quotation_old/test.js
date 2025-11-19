{/* === Right side section === */}
        {type === "invoice" ? (
          <div className="text-sm text-gray-500 italic">
            Invoice Summary Here...
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            {/* ALL / OPEN toggle */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-gray-600 whitespace-nowrap">View:</span>
              <div className="inline-flex rounded-lg border border-gray-200 shadow-sm bg-white overflow-hidden">
                {["ALL", "OPEN"].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setShowType(opt)}
                    className={`px-4 py-1.5 text-xs font-semibold transition-all ${
                      showType === opt
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-white text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="hidden sm:block w-px h-6 bg-gray-200"></div>

            {/* Action buttons group */}
            <div className="flex items-center gap-2">
              {/* Print dropdown */}
              <div className="relative group">
                <button className="flex items-center gap-1.5 bg-white border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm transition-all">
                  <Printer className="w-3.5 h-3.5" />
                  Print
                  <ChevronDown className="w-3 h-3 ml-0.5" />
                </button>
                <div className="absolute hidden group-hover:flex flex-col right-0 mt-1 w-32 bg-white border border-gray-200 rounded-lg shadow-lg z-20 overflow-hidden">
                  <button
                    onClick={() => onPrint("DO")}
                    className="text-xs text-left px-3 py-2 hover:bg-indigo-50 transition-colors"
                  >
                    Print DO
                  </button>
                  <button
                    onClick={() => onPrint("DONC")}
                    className="text-xs text-left px-3 py-2 hover:bg-indigo-50 transition-colors border-t border-gray-100"
                  >
                    Print DONC
                  </button>
                </div>
              </div>

              {/* Export button */}
              <button
                onClick={onExport}
                className="flex items-center gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700 px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm transition-all"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Export
              </button>
            </div>
          </div>
        )}
import {
  DataGrid,
  useGridApiRef,
  gridPaginatedVisibleSortedGridRowIdsSelector,
} from "@mui/x-data-grid";
import React, { useEffect, useState, useRef, useCallback } from "react";
import { Package, Edit, Eye, X, GripHorizontal, FileText } from "lucide-react";
import Modal from "../salesInvoice/CommonModal";
import dayjs from "dayjs";

const InvoiceDataGrid = ({
  setColumnVisibilityModel,
  columnVisibilityModel,
  rows,
  columns,
  loading,
  selectionModel,
  setSelectionModel,
  setSelectedRowData,
  selectedRowData,
  onEdit,
  onView,
  pageNumber,
  setPageNumber,
  currentEnd,
  totalCount,
  currentStart,
  showSidebar,
  docLabel,
  enableF5Action = false,
  config,
  refreshDocumentList,
  f5Mode,
}) => {
  const apiRef = useGridApiRef();
  const [showActionBar, setShowActionBar] = useState(false);
  const [position, setPosition] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const actionBarRef = useRef(null);
  const containerRef = useRef(null);
  const [isF5ModalOpen, setIsF5ModalOpen] = useState(false);
  const [f5InputValue, setF5InputValue] = useState("");
  const [f5Loading, setF5Loading] = useState(false);

  const calculateInitialPosition = useCallback(() => {
    if (containerRef.current && actionBarRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect();
      const actionBarRect = actionBarRef.current.getBoundingClientRect();

      return {
        x: Math.max(0, containerRect.width - actionBarRect.width - 16),
        y: 100,
      };
    }
    return { x: 16, y: 100 };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (showActionBar && position) {
        const newPosition = calculateInitialPosition();
        setPosition(newPosition);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [showActionBar, position, calculateInitialPosition]);

  useEffect(() => {
    if (rows?.length > 0 && apiRef.current) {
      setTimeout(() => {
        const visibleRows =
          gridPaginatedVisibleSortedGridRowIdsSelector(apiRef);
        if (visibleRows.length > 0) {
          const firstRowId = visibleRows[0];
          const firstRowData = apiRef.current.getRow(firstRowId);
          if (firstRowData) {
            setSelectionModel([firstRowId]);
            setSelectedRowData(firstRowData);
            setShowActionBar(true);
          }
        }
      }, 100);
    }
  }, [rows]);

  useEffect(() => {
    if (rows?.length > 0) {
      setPosition(null);
    }
  }, [rows]);

  useEffect(() => {
    if (showActionBar && !position) {
      setTimeout(() => {
        setPosition(calculateInitialPosition());
      }, 0);
    }
  }, [showActionBar, calculateInitialPosition]);

  const handleRowClick = (params) => {
    setSelectionModel([params.id]);
    setSelectedRowData(params.row);
    setShowActionBar(true);
  };

  const handleMouseDown = (e) => {
    if (!position) return;

    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !containerRef.current || !actionBarRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const actionBarRect = actionBarRef.current.getBoundingClientRect();

    const newX = e.clientX - dragStart.x;
    const newY = e.clientY - dragStart.y;

    // Constrain to container bounds
    const maxX = containerRect.width - actionBarRect.width;
    const maxY = containerRect.height - actionBarRect.height;

    const constrainedX = Math.max(0, Math.min(newX, maxX));
    const constrainedY = Math.max(0, Math.min(newY, maxY));

    setPosition({ x: constrainedX, y: constrainedY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.userSelect = "none";
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.userSelect = "";
    };
  }, [isDragging, dragStart, position]);

  useEffect(() => {
    if (showActionBar && showSidebar !== undefined) {
      const timeout = setTimeout(() => {
        setPosition(calculateInitialPosition());
      }, 300);

      return () => clearTimeout(timeout);
    }
  }, [showSidebar, showActionBar, calculateInitialPosition]);

  const handleF5Action = useCallback((rowData) => {
    const status = (
      rowData["STATUS"] ||
      rowData["Status"] ||
      rowData["status"] ||
      ""
    ).toUpperCase();
    const billStatus = (rowData["Bill Status"] || "").toUpperCase();

    console.log("Row Data", rowData);
    console.log("Bill status", billStatus);
    console.log("Status", status);

    if (
      ["Y", "INVOICED", "CLOSED"].includes(status) ||
      billStatus === "INVOICED"
    ) {
      alert("This document is already CLOSED or INVOICED!");
      return;
    }

    setIsF5ModalOpen(true);
    setF5InputValue("");
  }, []);

  useEffect(() => {
    if (!enableF5Action) return;

    const handleKeyDown = (e) => {
      if (e.key === "F5" && selectedRowData) {
        e.preventDefault();
        handleF5Action(selectedRowData);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enableF5Action, selectedRowData, handleF5Action]);

  //Close DOCUMENT
  const handleF5Submit = async () => {
    if (!f5InputValue.trim()) {
      alert("Please enter a value");
      return;
    }

    setF5Loading(true);
    try {
      const payload = [
        {
          CmpCode: config.COMPANY_CODE,
          mode: f5Mode,
          DocNo: selectedRowData["DO NO"] || selectedRowData["SO NO"],
          deptno: config.DEPARTMENT_NO,
          Status: "CLOSED",
          Comments: f5InputValue,
          UserId: config?.CURRENT_USER,
          created_on: dayjs().format("YYYY-MM-DDTHH:mm:ss"),
        },
      ];

      const response = await fetch(`${config.BASE_URL}/api/ProposalStatus`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to process request");
      }

      const result = await response.json();

      alert(`${docLabel} Closed successfully!`);
      setIsF5ModalOpen(false);
      setF5InputValue("");

      await refreshDocumentList();
    } catch (error) {
      console.error("Error processing F5 action:", error);
      alert("Failed to process action: " + error.message);
    } finally {
      setF5Loading(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative border border-gray-200 rounded-lg overflow-hidden"
      style={{ height: 600, width: "100%" }}
    >
      {/* Draggable Floating Action Bar */}
      {showActionBar && selectedRowData && (
        <div
          ref={actionBarRef}
          className="absolute z-10 transition-all duration-200 ease-out"
          style={{
            left: position?.x || 0,
            top: position?.y || 24,
            visibility: position ? "visible" : "hidden",
            maxWidth: "calc(100% - 40px)",
          }}
        >
          <div className="bg-white/95 backdrop-blur-sm border border-gray-200/50 rounded-xl shadow-lg shadow-black/10 p-3 flex items-center gap-3 w-full max-w-md">
            {/* Drag Handle */}
            <div
              className={`flex-shrink-0 p-1.5 rounded-lg transition-all duration-200 ${
                isDragging
                  ? "bg-blue-100 text-blue-600 cursor-grabbing"
                  : "text-gray-400 hover:text-gray-600 hover:bg-gray-100 cursor-grab"
              }`}
              onMouseDown={handleMouseDown}
            >
              <GripHorizontal size={16} />
            </div>

            <div className="flex-1 flex items-center gap-2 min-w-0">
              <div className="p-1.5 bg-blue-50 rounded-lg flex-shrink-0">
                <FileText size={14} className="text-blue-600" />
              </div>
              <div className="text-sm min-w-0 flex-1">
                <div className="font-semibold text-gray-800 truncate">
                  {selectedRowData?.INVNO ||
                    selectedRowData["DO NO"] ||
                    selectedRowData["SO NO"] ||
                    selectedRowData["QUOT NO"] ||
                    selectedRowData["SR_NO"] ||
                    "N/A"}
                </div>
                <div
                  className="text-xs text-gray-500 truncate"
                  title={
                    selectedRowData?.CUSTOMER ||
                    selectedRowData?.CUST_ACC ||
                    `${docLabel} Selected`
                  }
                >
                  {selectedRowData?.CUSTOMER
                    ? selectedRowData?.INVNO !== selectedRowData?.CUSTOMER
                      ? selectedRowData.CUSTOMER
                      : `${docLabel} Selected`
                    : selectedRowData?.CUST_ACC || `${docLabel} Selected`}
                </div>
              </div>
            </div>

            <div className="flex gap-1.5 flex-shrink-0">
              {/* F5 Action Button - Only show on mobile/tablet if enabled */}
              {enableF5Action && (
                <button
                  onClick={() => handleF5Action?.(selectedRowData)}
                  className="lg:hidden px-2 sm:px-3 py-2 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-lg text-sm flex items-center gap-1.5 transition-all duration-200 shadow-sm hover:shadow-md active:scale-95"
                  title="Quick Action (F5)"
                >
                  <span className="text-xs font-bold">F5</span>
                </button>
              )}

              <button
                onClick={() => onView?.(selectedRowData)}
                className="px-2 sm:px-3 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg text-sm flex items-center gap-1.5 transition-all duration-200 shadow-sm hover:shadow-md active:scale-95"
                title="View Invoice"
              >
                <Eye size={14} />
                <span className="hidden md:inline">View</span>
              </button>

              <button
                onClick={() => onEdit?.(selectedRowData)}
                className="px-2 sm:px-3 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white rounded-lg text-sm flex items-center gap-1.5 transition-all duration-200 shadow-sm hover:shadow-md active:scale-95"
                title="Edit Invoice"
              >
                <Edit size={14} />
                <span className="hidden md:inline">Edit</span>
              </button>

              <button
                onClick={() => {
                  setShowActionBar(false);
                  setPosition(null);
                }}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200 active:scale-95"
                title="Close"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        ref={containerRef}
        className="relative border border-gray-200 rounded-lg overflow-hidden"
        style={{
          height: "calc(100vh - 145px)",
          width: "100%",
        }}
      >
        <div className="flex flex-col border rounded-lg overflow-hidden h-full">
          <div className="flex-1 min-h-0 overflow-auto">
            <DataGrid
              apiRef={apiRef}
              rows={rows}
              columns={columns}
              loading={loading}
              rowSelectionModel={selectionModel}
              onRowSelectionModelChange={(newSelection) => {
                setSelectionModel(newSelection);
                if (apiRef.current && newSelection.length > 0) {
                  const row = apiRef.current.getRow(newSelection[0]);
                  setSelectedRowData(row);
                  setShowActionBar(true);
                } else {
                  setShowActionBar(false);
                  setPosition(null);
                }
              }}
              onRowClick={handleRowClick}
              pagination={false}
              checkboxSelection={false}
              columnVisibilityModel={columnVisibilityModel}
              onColumnVisibilityModelChange={setColumnVisibilityModel}
              rowHeight={35}
              sx={{
                border: "none",
                borderRadius: "10px",
                fontFamily: '"Figtree", sans-serif',

                // --- Header styling ---
                "& .MuiDataGrid-columnHeaders": {
                  background: "#e2e8f0",
                  color: "black",
                  fontSize: "0.9rem",
                  borderBottom: "2px solid rgba(255, 255, 255, 0.2)",
                },
                "& .MuiDataGrid-columnHeaderTitle": {
                  letterSpacing: "0.03em",
                },

                "& .MuiDataGrid-cell": {
                  borderBottom: "1px solid rgba(0, 0, 0, 0.06)",
                  padding: "1px 8px",
                  fontSize: "0.85rem",
                },

                "& .MuiDataGrid-row": {
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    backgroundColor: "rgba(0, 0, 0, 0.04)",
                  },
                },

                "& .MuiDataGrid-row.Mui-selected": {
                  backgroundColor: "rgba(59, 130, 246, 0.08)",
                  borderLeft: "3px solid rgb(59, 130, 246)",
                },

                "& .MuiDataGrid-footerContainer": {
                  display: "none",
                },
              }}
              slotProps={{
                loadingOverlay: { variant: "linear-progress" },
              }}
              slots={{
                noRowsOverlay: () => (
                  <div className="flex flex-col items-center justify-center h-full space-y-4">
                    <Package className="h-16 w-16 text-gray-300" />
                    <h3 className="text-lg font-semibold text-gray-600">
                      No products found
                    </h3>
                    <p className="text-gray-400">
                      Try adjusting your search criteria
                    </p>
                  </div>
                ),
              }}
            />
          </div>

          {/* Custom Pagination */}
          <div className="flex items-center justify-between px-4 py-2 border-t border-gray-200 bg-gray-200 ">
            {rows?.length > 0 ? (
              <span className="text-sm text-gray-600">
                Showing {currentStart}–{currentEnd} of {totalCount}
              </span>
            ) : (
              <span className="text-sm text-gray-500 italic">
                No results found
              </span>
            )}
            <div className="space-x-2">
              <button
                onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                disabled={pageNumber === 1}
                className="px-3 py-1.5 rounded border border-gray-300 text-sm hover:bg-gray-100 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setPageNumber((p) => p + 1)}
                disabled={currentEnd >= totalCount}
                className="px-3 py-1.5 rounded border border-gray-300 text-sm hover:bg-gray-100 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
      <Modal
        isOpen={isF5ModalOpen}
        onClose={() => setIsF5ModalOpen(false)}
        title={`Close ${docLabel}`}
      >
        <div className="space-y-4 p-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Document Number
            </label>
            <input
              type="text"
              value={
                selectedRowData?.["DO NO"] ||
                selectedRowData?.["SO NO"] ||
                selectedRowData?.["QUOT NO"] ||
                ""
              }
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Comments <span className=" text-red-500">*</span>
            </label>
            <textarea
              type="text"
              value={f5InputValue}
              rows={3}
              onChange={(e) => setF5InputValue(e.target.value)}
              placeholder="Enter comments here..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleF5Submit();
                }
              }}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleF5Submit}
              disabled={f5Loading || !f5InputValue.trim()}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {f5Loading ? "Processing..." : `Close ${docLabel}`}
            </button>
            <button
              onClick={() => setIsF5ModalOpen(false)}
              disabled={f5Loading}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default InvoiceDataGrid;

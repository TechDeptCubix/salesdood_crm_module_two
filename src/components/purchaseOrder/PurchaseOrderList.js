import React, { useState } from "react";
import InvoiceDataGrid from "../invoiceList/InvoiceDataGrid";
import InvoiceActivityLogs from "../invoiceList/InvoiceActivityLogs";
import DocumentHeader from "../invoiceList/DocumentHeader";
import useDocumentList, { exportToCSV } from "../../hooks/useDocumentList";
import Modal from "../common/CommonModal";

const PurchaseOrderList = () => {
  const [p1Value, setP1Value] = useState("ALL");
  const [modalType, setModalType] = useState(null);
  const [barcodeModalOpen, setBarcodeModalOpen] = useState(false);
  const [newArrivalModalOpen, setNewArrivalModalOpen] = useState(false);

  const {
    config,
    searchTerm,
    setSearchTerm,
    searchType,
    setSearchType,
    showSidebar,
    setShowSidebar,
    columnVisibilityModel,
    setColumnVisibilityModel,
    documentData,
    columns,
    rows,
    selectionModel,
    setSelectionModel,
    selectedRowData,
    setSelectedRowData,
    loading,
    handleEdit,
    handleView,
    pageNumber,
    setPageNumber,
    currentEnd,
    currentStart,
    totalCount,
    refreshDocumentList,
  } = useDocumentList({
    docType: "PO",
    p1Value,
    p2Value: "-",
    docNoField: "PONO",
    editRoute: "/purchase_order",
    screenCode: "POCOUNT",
    initialSearchType: "-",
  });
  const handleExport = () => {
    exportToCSV(columns, rows, "PurchaseOrderList");
  };
  const handleBarcodeClick = () => {
    setBarcodeModalOpen(true);
  };

  const handleNewArrivalClick = () => {
    setNewArrivalModalOpen(true);
  };

  return (
    <div className=" bg-gray-50">
      <DocumentHeader
        showSidebar={showSidebar}
        setShowSidebar={setShowSidebar}
        BASE_URL={config.BASE_URL}
        COMPANY_CODE={config.COMPANY_CODE}
        DEPARTMENT={config.DEPARTMENT_NO}
        title="Purchase Order"
        searchTerm={searchTerm}
        searchType={searchType}
        setSearchTerm={setSearchTerm}
        setSearchType={setSearchType}
        filteredDocs={documentData}
        showType={p1Value}
        setShowType={setP1Value}
        total={totalCount}
        onExport={handleExport}
        documentType={"PURCHASE_ORDER"}
        config={config}
        selectedRowData={selectedRowData}
        doctype="PONO"
        showFilter={true}
        onBarcodeClick={handleBarcodeClick}
        onNewArrivalClick={handleNewArrivalClick}
      />
      <div className="max-w-full mx-auto py-0 space-y-1">
        <div className="grid grid-cols-12 gap-4">
          {showSidebar && (
            <InvoiceActivityLogs
              invoiceId={selectedRowData["PONO"]}
              COMPANY_CODE={config.COMPANY_CODE}
              BASE_URL={config.BASE_URL}
              modificationType={"POTIMELINE"}
              printType={"POPRINTTIMELINE"}
              DEPARTMENT={config.DEPARTMENT_NO}
            />
          )}
          <div
            className={`col-span-12 ${
              showSidebar ? "lg:col-span-9" : "lg:col-span-12"
            } transition-all duration-300`}
          >
            <InvoiceDataGrid
              rows={rows}
              columns={columns}
              loading={loading}
              selectionModel={selectionModel}
              setSelectionModel={setSelectionModel}
              setSelectedRowData={setSelectedRowData}
              selectedRowData={selectedRowData}
              onEdit={handleEdit}
              onView={handleView}
              columnVisibilityModel={columnVisibilityModel}
              setColumnVisibilityModel={setColumnVisibilityModel}
              pageNumber={pageNumber}
              setPageNumber={setPageNumber}
              currentStart={currentStart}
              currentEnd={currentEnd}
              totalCount={totalCount}
              showSidebar={showSidebar}
              docLabel={"SRV"}
              enableF5Action={true}
              config={config}
              refreshDocumentList={refreshDocumentList}
              modalType={"manager"}
              setModalType={setModalType}
            />
          </div>
        </div>
      </div>

      <Modal
        isOpen={newArrivalModalOpen}
        onClose={() => setNewArrivalModalOpen(false)}
        title="Register New Arrival"
        size="xl"
      >
        {/* <NewArrivalModal
          config={config}
          onClose={() => setNewArrivalModalOpen(false)}
          onSuccess={() => {
            setNewArrivalModalOpen(false);
            refreshDocumentList();
          }}
        /> */}
        New arrival Listing Modal
      </Modal>
    </div>
  );
};

export default PurchaseOrderList;

import React, { useEffect, useRef, useState } from "react";
import DocumentHeader from "./DocumentHeader";
import useDocumentList, { exportToCSV } from "../../hooks/useDocumentList";
import InvoiceDataGrid from "./InvoiceDataGrid";
import InvoiceActivityLogs from "./InvoiceActivityLogs";

const QuotationList = () => {
  const [p1Value, setP1Value] = useState("-");
  const [qtodayData, setQtodayData] = useState(null);
  const [qcmonthData, setQcmonthData] = useState(null);
  const [qbmonthData, setQbmonthData] = useState(null);
  const [modalType, setModalType] = useState(null);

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
    docType: "QUOT",
    docLabel: "Quotations",
    p1Value,
    p2Value: "-",
    docNoField: "QUOT NO",
    editRoute: "/quotation_entry",
    screenCode: "QOCOUNT",
    initialSearchType: "-",
  });

  const handleExport = () => {
    exportToCSV(columns, rows, "Quotations");
  };

  const fetchedRef = useRef(false);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const params = ["QTODAY", "QCMONTH", "QBMONTH"];

    const fetchData = async () => {
      try {
        const responses = await Promise.all(
          params.map((param) =>
            fetch(
              `${config.BASE_URL}/api/CpaysCount/${config.COMPANY_CODE}/${param}/${config.CURRENT_USER}/-`
            ).then((res) => {
              if (!res.ok) throw new Error(`Error fetching ${param}`);
              return res.json();
            })
          )
        );

        setQtodayData(responses[0][0]?.Column1 || 0);
        setQcmonthData(responses[1][0]?.Column1 || 0);
        setQbmonthData(responses[2][0]?.Column1 || 0);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <DocumentHeader
        title="Quotations"
        documentType="QUOTATION"
        todayQuotationsCount={qtodayData || 0}
        monthQuotationsCount={qcmonthData || 0}
        billedQuotationsCount={qbmonthData}
        showSidebar={showSidebar}
        setShowSidebar={setShowSidebar}
        BASE_URL={config.BASE_URL}
        COMPANY_CODE={config.COMPANY_CODE}
        DEPARTMENT={config.DEPARTMENT_NO}
        searchTerm={searchTerm}
        searchType={searchType}
        setSearchTerm={setSearchTerm}
        setSearchType={setSearchType}
        filteredDocs={documentData}
        showType={p1Value}
        setShowType={setP1Value}
        total={totalCount}
        onExport={handleExport}
        config={config}
        selectedRowData={selectedRowData}
        doctype="QUOT NO"
      />
      <div className="max-w-full mx-auto py-2 space-y-4">
        <div className="grid grid-cols-12 gap-4">
          {showSidebar && (
            <InvoiceActivityLogs
              invoiceId={selectedRowData["QUOT NO"]}
              COMPANY_CODE={config.COMPANY_CODE}
              BASE_URL={config.BASE_URL}
              modificationType={"QOTIMELINE"}
              printType={"QOTPRINTIMELINE"}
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
              docLabel={"QT"}
              enableF5Action={true}
              config={config}
              refreshDocumentList={refreshDocumentList}
              f5Mode={"QOSETTLEMENT"}
              modalType={"close"}
              setModalType={setModalType}
            />
          </div>
        </div>
      </div>{" "}
    </div>
  );
};

export default QuotationList;

import React, { lazy, Suspense, useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Navigate,
  Outlet,
} from "react-router-dom";
import "./css/App.css";

// ---------------------------------------------------------------
// EAGER imports: small, needed on first paint (shell, guards, login)
// ---------------------------------------------------------------
import { BreadcrumbsProvider } from "./modals/BreadcrumbsContext";
import { PreviousRouteProvider } from "./utils/RouteTracker.jsx";
import ProtectedRouteMachine from "./components/lead_and_quotation/ProtectedRouteMachine.js";
import ProtectedRouteLogin from "./components/lead_and_quotation/ProtectedRouteLogin.js";
import LoginPage from "./components/lead_and_quotation/LoginPage";
import MachineRegistration from "./components/lead_and_quotation/MachineRegistration.js";
import NotFound from "./components/lead_and_quotation/NotFound.js";
import { DOCUMENT_TYPES } from "./components/config/DocumentConfig.js";

// ---------------------------------------------------------------
// LAZY imports: each page becomes its own chunk, loaded on demand
// (all of these must use `export default`)
// ---------------------------------------------------------------

// Lead & quotation
const Leads = lazy(() => import("./components/lead_and_quotation/Leads"));
const QualifiedLeads = lazy(() => import("./components/lead_and_quotation/QualifiedLeads"));
const Contacts = lazy(() => import("./components/lead_and_quotation/Contacts"));
const Emails = lazy(() => import("./components/lead_and_quotation/Emails"));
const Settings = lazy(() => import("./components/lead_and_quotation/Settings"));
const LeadForm = lazy(() => import("./components/lead_and_quotation/LeadForm"));
const AllEntriesForm = lazy(() => import("./components/lead_and_quotation/allEntriesForm"));
const Home = lazy(() => import("./components/lead_and_quotation/Home"));
const Deals = lazy(() => import("./components/lead_and_quotation/Deals"));
const Quotations = lazy(() => import("./components/lead_and_quotation/Quotations"));
const QuotationPage = lazy(() => import("./components/lead_and_quotation/QuotationPage"));
const StockList = lazy(() => import("./components/lead_and_quotation/StockList"));

// Modals used as pages
const QuotationComponent = lazy(() => import("./modals/QuoteLead"));
const QuotationComponentAdmin = lazy(() => import("./modals/QuoteLeadAdmin"));
const QuotationsListViewFull = lazy(() => import("./modals/QuotationsListViewFull"));
const ConvertToSalesOrderScreen = lazy(() => import("./modals/ConverToSalesOrderScreen"));
const SalesOrderListViewFull = lazy(() => import("./modals/SalesOrderListViewFull"));
const SalesOrderDetailsUser = lazy(() => import("./modals/SalesOrderDetailsUser"));
const SalesOrderDetailsAdmin = lazy(() => import("./modals/SalesOrderDetailsAdmin"));
const SampleApprovalListViewFull = lazy(() => import("./modals/SampleApprovalListViewFull"));
const WorkOrderApprovalListViewFull = lazy(() => import("./modals/WorkOrderApprovalListViewFull"));

// Sales / purchase documents
const InvoiceList = lazy(() => import("./components/invoiceList/InvoiceList.js"));
const DoList = lazy(() => import("./components/invoiceList/DoList.js"));
const DoLogisticList = lazy(() => import("./components/invoiceList/DoLogisticList.js"));
const SalesOrderList = lazy(() => import("./components/invoiceList/SalesOrderList.js"));
const QuotationList = lazy(() => import("./components/invoiceList/QuotationList.js"));
const UnifiedSalesInvoice = lazy(() => import("./components/salesInvoice/UnifiedSalesInvoice.js"));
const SalesOrder = lazy(() => import("./components/salesInvoice/SalesOrder.js"));
const UnifiedDeliveryOrder = lazy(() => import("./components/salesInvoice/UnifiedDeliveryOrder.js"));
const UnifiedQuotation = lazy(() => import("./components/salesInvoice/UnifiedQuotation.js"));
const SalesReturn = lazy(() => import("./components/salesReturn/SalesReturn.js"));
const SalesReturnList = lazy(() => import("./components/salesReturn/SalesReturnList.js"));
const PurchaseInvoice = lazy(() => import("./components/purchaseInvoice/PurchaseInvoice.js"));
const PurchaseInvoiceList = lazy(() => import("./components/purchaseInvoice/PurchaseInvoiceList.js"));
const PurchaseOrder = lazy(() => import("./components/purchaseOrder/PurchaseOrder.js"));
const PurchaseOrderList = lazy(() => import("./components/purchaseOrder/PurchaseOrderList.js"));
const PurchaseReturn = lazy(() => import("./components/purchase return/PurchaseReturn.js"));
const PurchaseReturnList = lazy(() => import("./components/purchase return/PurchaseReturnList.js"));
const PurchaseEnquiry = lazy(() => import("./components/purchaseEnquiry/PurchaseEnquiry.js"));
const PurchaseEnquiryList = lazy(() => import("./components/purchaseEnquiry/PurchaseEnquiryList.js"));

// Customer control
const Roles = lazy(() => import("./customer_control/Roles"));
const Users = lazy(() => import("./customer_control/Users"));
const UserRights = lazy(() => import("./customer_control/UserRights"));
const GLVoucherSettings = lazy(() => import("./customer_control/GLVoucherSettings"));
const GroupAndLedgerManagement = lazy(() => import("./customer_control/GroupAndLedgerManagement"));
const BusinessPartner = lazy(() => import("./customer_control/BusinessPartner"));
const BusinessPartnerRegister = lazy(() => import("./customer_control/BusinessPartnerRegister"));
const DeviceDetails = lazy(() => import("./customer_control/DeviceDetails.jsx"));

// Task management
const Templates = lazy(() => import("./taskManagement/Templates.js"));
const NewJobForm = lazy(() => import("./taskManagement/NewJobForm.js"));
const JobDashboard = lazy(() => import("./JobDashboard/JobDashboard.jsx"));

// Statements, receipts, payments, vouchers
const Statements = lazy(() => import("./StatementsFolder/statements.js"));
const StatementPreview = lazy(() => import("./StatementsFolder/StatementPreview.js"));
const OutstandingPreview = lazy(() => import("./StatementsFolder/OutstandingPreview.js"));
const Reciept = lazy(() => import("./RecieptFolder/Reciept.js"));
const RecieptView = lazy(() => import("./RecieptFolder/RecieptView.js"));
const RecieptPreview = lazy(() => import("./RecieptFolder/RecieptPreview.js"));
const Payment = lazy(() => import("./PaymentFolder/Payment.js"));
const PaymentPreview = lazy(() => import("./PaymentFolder/PaymentPreview.js"));
const PaymentView = lazy(() => import("./PaymentFolder/PaymentView.js"));
const Voucher = lazy(() => import("./VoucherFolder/Voucher.js"));
const VoucherView = lazy(() => import("./VoucherFolder/VoucherView.js"));
const VoucherPrint = lazy(() => import("./VoucherFolder/VoucherPrint.js"));

// Customers, suppliers, partners, items
const CustomerCreation = lazy(() => import("./CustomerCreation/CustomerCreation.js"));
const CustomerView = lazy(() => import("./CustomerCreation/CustomerView.js"));
const BusinessPartnersDashboard = lazy(() => import("./components/BusinessPartners/BusinessPartnersDashboard.js"));
const SupplierCreation = lazy(() => import("./components/SupplierCreation/SupplierCreation.js"));
const ItemCreation = lazy(() => import("./components/ItemCreationDirectory/ItemCreation.js"));
const ItemCreationAutoParts = lazy(() => import("./components/ItemCreationDirectory/ItemCreationAutoParts.js"));
const SalespersonCreation = lazy(() => import("./components/SalespersonCreationDirectory/SalespersonCreation.js"));
const CoordinatorCreation = lazy(() => import("./components/CoordinatorCreationDirectory/CoordinatorCreation.js"));

// Finance
const PDCDashboard = lazy(() => import("./components/PDCDirectory/PDCDashboard.js"));
const PDCReportPrint = lazy(() => import("./components/PDCDirectory/PDCReportPrint.js"));
const VoucherAnalysis = lazy(() => import("./components/VoucherAnalysisDirectory/VoucherAnalysis.js"));
const PettyCash = lazy(() => import("./components/PettyCashDirectory/PettyCash.js"));
const PettyCashView = lazy(() => import("./components/PettyCashDirectory/PettyCashView.js"));
const PettyCashPrint = lazy(() => import("./components/PettyCashDirectory/PettyCashPrint.js"));
const FinanceDashboard = lazy(() => import("./components/FinanceDashboardDirectory/FinanceDashboard.js"));
const HomeNew = lazy(() => import("./components/FinanceMainDashboardDirectory/NewFinanceDashboardDirectory/HomeNew.jsx"));
const BankReconciliation = lazy(() => import("./components/BankReconciliationDirectory/BankReconciliation.js"));
const BillAllocation = lazy(() => import("./components/BillAllocationDirectory/BillAllocation.js"));
const BillAllocationMultiple = lazy(() => import("./components/BillAllocationDirectory_Multiple/BillAllocationMultiple.js"));
const ChequeRegister = lazy(() => import("./components/chequePrint/ChequeRegister.js"));
const BudgetAllocation = lazy(() => import("./components/budget/BudgetAllocation.js"));
const BudgetAnalysis = lazy(() => import("./components/budget/BudgetAnalysis.js"));
const AssetRegisterList = lazy(() => import("./components/asset/AssetRegisterList.js"));
const RegisterAsset = lazy(() => import("./components/asset/RegisterAsset.js"));
const EInvoicingDashboard = lazy(() => import("./components/e_invoicing/EInvoicingDashboard.jsx"));

// Reports
const TrialBalanceReport = lazy(() => import("./financial_reports/TrialBalanceReport.js"));
const BalanceSheetReport = lazy(() => import("./financial_reports/BalanceSheetReport.js"));
const ProfitAndLossReport = lazy(() => import("./financial_reports/ProfitAndLossReport.js"));
const SalesAnalysisReport = lazy(() => import("./reports/sales_analysis_report/SalesAnalysisReport.js"));
const InvoiceProfitAnalysisReport = lazy(() => import("./reports/InvoiceProfitAnalysis/InvoiceProfitAnalysisReport.js"));
const PurchaseAnalysisReport = lazy(() => import("./reports/purchase_analysis_report/PurchaseAnalysisReport.js"));
const VATReport = lazy(() => import("./reports/vat_report/VATReport.js"));
const StockReport = lazy(() => import("./reports/stock_report/StockReport.js"));
const QuotationReport = lazy(() => import("./reports/quotation_report/QuotationReport.js"));
const StockLedgerMovement = lazy(() => import("./components/StockLedgerMovementDirectory/StockLedgerMovement.js"));
const DeliveryOrderReports = lazy(() => import("./components/DeliveryOrderReportsDirectory/DeliveryOrderReports.js"));
const SalesOrderReports = lazy(() => import("./components/SalesOrderReportsDirectory/SalesOrderReport.js"));
const CRMStageReport = lazy(() => import("./components/SalesOrderReportsDirectory/CRMStageReport.js"));
const SalesmanPerformanceReport = lazy(() => import("./components/SalesOrderReportsDirectory/SalesmanPerformanceReport.js"));
const FinancialAnalysisReport = lazy(() => import("./components/FinancialAnalysisReportDirectory/FinancialAnalysisReport.js"));

// Stimulsoft reports (very heavy library, now only loaded on these routes)
const ReportViewerScreen = lazy(() => import("./components/stimulsoftreport/ReportViewerScreen.jsx"));
const ReportDesignerScreen = lazy(() => import("./components/stimulsoftreport/ReportDesigner"));
const ReportListScreen = lazy(() => import("./components/stimulsoftreport/ReportListScreen"));

// Work orders, production, samples, distribution
const WorkOrder = lazy(() => import("./components/workOrder/WorkOrder.js"));
const WorkOrderList = lazy(() => import("./components/workOrder/WorkOrderList.js"));
const JobForm = lazy(() => import("./components/workOrder/JobForm.js"));
const DistributionDashboard = lazy(() => import("./components/distributionDashboard/DistributionDashboard.js"));
const ProductionDashboard = lazy(() => import("./components/productionDashboard/ProductionDashboard.js"));
const Production = lazy(() => import("./components/productionDashboard/Production.js"));
const AssembleDisamble = lazy(() => import("./components/productionDashboard/AssembleDisamble.js"));
const SampleIssue = lazy(() => import("./components/sampleIssue/SampleIssue.js"));
const SampleIssueList = lazy(() => import("./components/sampleIssue/SampleIssueList.js"));
const SampleReturn = lazy(() => import("./components/sampleReturn.js/SampleReturn.js"));
const SampleReturnList = lazy(() => import("./components/sampleReturn.js/SampleReturnList.js"));
const VisitManager = lazy(() => import("./components/customerVisitEntry/VisitManager.js"));

// Stock, transfers, logistics
const StockUpload = lazy(() => import("./components/stock/StockUpload.js"));
const StockManagement = lazy(() => import("./components/stock/StockManagement.js"));
const StockTransfer = lazy(() => import("./components/stockTransfer/StockTransferIn.js"));
const StockTransferOutList = lazy(() => import("./components/stockTransfer/StockTransferOutList.js"));
const StockTransferInList = lazy(() => import("./components/stockTransfer/StockTransferInList.js"));
const BranchTransferList = lazy(() => import("./components/stockTransfer/BranchTransferList.js"));
const BranchTransferInList = lazy(() => import("./components/stockTransfer/BranchTransferInList.js"));
const LocationTransfer = lazy(() => import("./components/locationTransfer/LocationTransfer.js"));
const LocationTransferList = lazy(() => import("./components/locationTransfer/LocationTransferList.js"));
const PhysicalStockEntry = lazy(() => import("./components/physicalStock/PhysicalStockEntry.js"));
const PhysicalStockView = lazy(() => import("./components/physicalStock/PhysicalStockView.js"));
const GitHome = lazy(() => import("./components/goodsInTransit/GitHome.js"));
const GitList = lazy(() => import("./components/goodsInTransit/GitList.js"));
const WarrantyClaim = lazy(() => import("./components/warrentyClaim/WarrentyClaim.js"));
const WarrantyClaimList = lazy(() => import("./components/warrentyClaim/WarrentyClaimList.js"));
const LogisticManagementDashboard = lazy(() => import("./components/LogisticManagement/LogisticManagementDashboard.js"));

// Dashboards & misc
const SalesDashboard = lazy(() => import("./components/SalesDirectory/SalesDashboard.js"));
const ProjectsDashboard = lazy(() => import("./components/ProjectsDashboardDirectory/ProjectsDashboard.js"));
const ApplicationUtilities = lazy(() => import("./components/applicationUtilities/ApplicationUtilities.js"));
const PriceUpdater = lazy(() => import("./components/priceUpdater/PriceUpdater"));
const PriceManager = lazy(() => import("./priceManager/PriceManager.js"));
const ContractQuotationScreen = lazy(() => import("./contractQuotation/ContractQuotation.js"));
const ContractingQuotation = lazy(() => import("./contractQuotation/ContractQuotation.js"));
const ContractDashboard = lazy(() => import("./contractQuotation/ContractDashboard.js"));

// Masters
const UnitMaster = lazy(() => import("./components/mastercreation/UnitMaster.js"));
const AreaCodeMaster = lazy(() => import("./components/mastercreation/AreaCodeMaster.js"));
const CurrencyMaster = lazy(() => import("./components/mastercreation/CurrencyMaster.js"));
const SalesmanMaster = lazy(() => import("./components/mastercreation/SalesmanMaster.js"));
const SubgroupMaster = lazy(() => import("./components/mastercreation/SubgroupMaster.js"));
const GroupMaster = lazy(() => import("./components/mastercreation/GroupMaster.js"));
const CategoryMaster = lazy(() => import("./components/mastercreation/CategoryMaster.js"));
const SubcategoryMaster = lazy(() => import("./components/mastercreation/SubCategoryMaster.js"));
const LocationMaster = lazy(() => import("./components/mastercreation/LocationMaster.js"));
const CommonMasterCreation = lazy(() => import("./components/mastercreation/CommonMasterCreation.js"));

// WMS
const WarehouseDashboard = lazy(() => import("./components/wms/WmsDashboard.jsx"));
const ServiceDashboard = lazy(() => import("./components/wms/ServiceDashboard.jsx"));
const SalesPersonRequirement = lazy(() => import("./components/wms/SalesPersonRequirement.jsx"));
const ServiceScheduler = lazy(() => import("./components/wms/ServiceScheduler.js"));
const DailyBriefingPage = lazy(() => import("./components/wms/DailyBrief.js"));

// Real Estate
const BuildingRegister = lazy(() => import("./RealEstateDirectory/Pages/BuildingRegister.jsx"));
const RentalUnitDashboardWrapper = lazy(() => import("./RealEstateDirectory/Pages/RentalUnitsDashboard.jsx"));
const TenantRegister = lazy(() => import("./RealEstateDirectory/Pages/TenantRegister.jsx"));
const TenantCreation = lazy(() => import("./RealEstateDirectory/Pages/TenantCreation.jsx"));
const RSRV = lazy(() => import("./RealEstateDirectory/Pages/RSRV.jsx"));
const TenancyContractRegister = lazy(() => import("./RealEstateDirectory/Pages/TenancyContractRegister.jsx"));
const TenancyContractList = lazy(() => import("./RealEstateDirectory/Pages/TenancyContractList.jsx"));
const ContractAnalysis = lazy(() => import("./RealEstateDirectory/Pages/ContractAnalysis.jsx"));
const RSInspection = lazy(() => import("./RealEstateDirectory/Pages/RSInspection.jsx"));
const RSDashboard = lazy(() => import("./RealEstateDirectory/Pages/RSDashboard.jsx"));
const ReceiptRealEstate = lazy(() => import("./RealEstateDirectory/Pages/ReceiptRealEstate.jsx"));
const NewReceipt = lazy(() => import("./RealEstateDirectory/Pages/NewReceipt.jsx"));
const RecieptPreviewRE = lazy(() => import("./RealEstateDirectory/Pages/ReceiptPreviewRE.jsx"));
const SettlementReciept = lazy(() => import("./RealEstateDirectory/Pages/SettlementRecieptFolder/Reciept.js"));
const SettlementPayment = lazy(() => import("./RealEstateDirectory/Pages/SettlementPaymentFolder/Payment.js"));
const VacancyLossAnalysis = lazy(() => import("./RealEstateDirectory/Pages/VacancyLossAnalysis.jsx"));
const MaintenanceRegister = lazy(() => import("./RealEstateDirectory/Pages/MaintenanceRegister.jsx"));
const MaintenanceRequestFormPage = lazy(() => import("./RealEstateDirectory/Pages/MaintenanceRequestFormPage.jsx"));
const PreventiveMaintenance = lazy(() => import("./RealEstateDirectory/Pages/PreventiveMaintenance/index.jsx"));
const AIAssistant = lazy(() => import("./RealEstateDirectory/AIAssistantDirectory/AIAssistant.jsx"));
const StaffAssignments = lazy(() => import("./RealEstateDirectory/Pages/StaffAssignments.jsx"));
const ItemRequestPage = lazy(() => import("./RealEstateDirectory/Pages/ItemRequestPage.jsx"));
const StoreDashboard = lazy(() => import("./RealEstateDirectory/Pages/StoreDashboard.jsx"));
const TeamManagementDashboard = lazy(() => import("./RealEstateDirectory/TeamManagementDirectory/TeamManagementDashboard.js"));

// Auto Parts
const ContactView = lazy(() => import("./AutoPartsDirectory/ContactView.jsx"));
const ContactRegistration = lazy(() => import("./AutoPartsDirectory/ContactRegistration.jsx"));
const APEnquiryScreen = lazy(() => import("./AutoPartsDirectory/APEnquiryScreen.jsx"));
const APDashboard = lazy(() => import("./AutoPartsDirectory/APDashboard.jsx"));
const APWIP = lazy(() => import("./AutoPartsDirectory/APWIP.jsx"));
const APItemCheck = lazy(() => import("./AutoPartsDirectory/APItemChek.jsx"));
const APItemCreation = lazy(() => import("./AutoPartsDirectory/APItemCreation.jsx"));

// CRM model two
const CrmModelTwoParent = lazy(() => import("./crm_model_two/CrmModelTwoParent.jsx"));

// ---------------------------------------------------------------
// Loading fallback shown while a page chunk is downloading
// ---------------------------------------------------------------
const PageLoader = () => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      height: "100vh",
      fontFamily: "system-ui, sans-serif",
      color: "#475569",
    }}
  >
    Loading...
  </div>
);

// Admin-only route guard
const AdminRoute = () => {
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "[]");
  const isAdmin = currentUser[0]?.accessgrp?.trim()?.toUpperCase() === "ADMIN";
  return isAdmin ? <Outlet /> : <Navigate to="/home" replace />;
};

function AppContent() {
  const [rowsPerPage, setRowsPerPage] = useState("5");
  const location = useLocation();

  useEffect(() => {
    const CURRENT_RUNNING_VERSION = process.env.REACT_APP_VERSION;

    async function checkForUpdates() {
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, {
          cache: "no-store",
          headers: {
            "Cache-Control": "no-cache",
            Pragma: "no-cache",
          },
        });

        const serverData = await res.json();

        console.log("SERVER VERSION:", serverData.version);
        console.log(
          "VERSION MATCH:",
          serverData.version === CURRENT_RUNNING_VERSION,
        );

        if (
          serverData?.version &&
          serverData.version !== CURRENT_RUNNING_VERSION
        ) {
          triggerForceUpdateBanner();
        }
      } catch (err) {
        console.error("Version check error:", err);
      }
    }

    function triggerForceUpdateBanner() {
      if (document.getElementById("erp-update-banner")) return;

      const banner = document.createElement("div");
      banner.id = "erp-update-banner";
      banner.style.cssText = `
          position: fixed; bottom: 24px; right: 24px; 
          background: #1e293b; color: #f8fafc; padding: 16px 20px; 
          border-radius: 12px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.3);
          z-index: 99999; display: flex; align-items: center; gap: 16px;
          font-family: system-ui, sans-serif; border: 1px solid #334155;
      `;

      banner.innerHTML = `
          <span style="font-size: 14px; font-weight: 500;">A new SALESDOOD update is available.</span>
          <button id="update-btn" style="background: #2563eb; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">
              Update Now
          </button>
      `;

      document.body.appendChild(banner);

      document.getElementById("update-btn").addEventListener("click", () => {
        if (caches && caches.keys) {
          caches.keys().then((names) => {
            for (let name of names) caches.delete(name);
          });
        }
        window.location.reload(true);
      });
    }

    checkForUpdates();
  }, [location.pathname]);

  return (
    <div className="flex lg:h-screen max-h-[100vh] overflow-y-auto scrollbar-thin">
      <div className="flex-1 flex flex-col lg:h-screen ">
        <main className="flex-1  " style={{ backgroundColor: "#f8f8f8 " }}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/">
                <Route element={<ProtectedRouteMachine />}>
                  {/* if machine registered can come inside else go to machine registration */}
                  <Route path="" element={<LoginPage />} />

                  <Route element={<ProtectedRouteLogin />}>
                    {/* All other routes that you want to protect will go inside here */}
                    <Route path="/leads" element={<Leads />} />
                    <Route path="qualifiedLeadsTable" element={<QualifiedLeads />} />
                    <Route path="contacts" element={<Contacts />} />
                    <Route path="emails" element={<Emails />} />
                    <Route
                      path="settings"
                      element={
                        <Settings
                          rowsPerPage={rowsPerPage}
                          setRowsPerPage={setRowsPerPage}
                        />
                      }
                    />
                    <Route path="leadForm" element={<LeadForm />} />
                    <Route path="allEntriesForm" element={<AllEntriesForm />} />
                    <Route path="/home" element={<Home />} />
                    <Route path="deals" element={<Deals rowsPerPage={rowsPerPage} />} />
                    <Route path="quotations" element={<Quotations />} />
                    <Route path="quotationsListViewFull" element={<QuotationsListViewFull />} />
                    <Route path="wms_dashboard" element={<WarehouseDashboard />} />
                    <Route path="service_dashboard" element={<ServiceDashboard />} />
                    <Route path="dailybrief_dashboard" element={<DailyBriefingPage />} />
                    <Route path="service_scheduler" element={<ServiceScheduler />} />
                    <Route path="salesperson_requirement" element={<SalesPersonRequirement />} />
                    <Route path="salesOrderListViewFull" element={<SalesOrderListViewFull />} />
                    <Route path="sampleRequestListViewFull" element={<SampleApprovalListViewFull />} />
                    <Route path="workOrderListViewFull" element={<WorkOrderApprovalListViewFull />} />
                    <Route path="quotationPage" element={<QuotationPage />} />
                    <Route path="stockList" element={<StockList />} />
                    <Route path="quoteLead" element={<QuotationComponent />} />
                    {/* NOTE: duplicate path "quoteLead" (admin version) is never matched. Kept as in original. */}
                    <Route path="quoteLead" element={<QuotationComponentAdmin />} />
                    <Route path="convert_to_sales_order" element={<ConvertToSalesOrderScreen />} />
                    {/* ------------ Athul ------------- */}
                    <Route path="sales_order_details_user" element={<SalesOrderDetailsUser />} />
                    <Route path="sales_order_details_admin" element={<SalesOrderDetailsAdmin />} />
                    <Route path="/sales_invoice" element={<UnifiedSalesInvoice />} />
                    <Route path="/delivery_order" element={<UnifiedDeliveryOrder />} />
                    <Route path="/quotation_entry" element={<UnifiedQuotation />} />
                    <Route path="/sales_return" element={<SalesReturn />} />
                    <Route path="/sales_order" element={<SalesOrder />} />
                    <Route path="/purchase_invoice" element={<PurchaseInvoice />} />
                    <Route path="/purchase_order" element={<PurchaseOrder />} />
                    <Route path="/purchase_return" element={<PurchaseReturn />} />
                    <Route path="/purchase_return_list" element={<PurchaseReturnList />} />
                    <Route path="/purchase_enquiry" element={<PurchaseEnquiry />} />
                    <Route path="/purchase_enquiry_list" element={<PurchaseEnquiryList />} />
                    <Route path="/work_order" element={<WorkOrder />} />
                    <Route path="/work_order_list" element={<WorkOrderList />} />
                    <Route path="/job_form" element={<JobForm />} />
                    <Route path="/invoice_list" element={<InvoiceList />} />
                    <Route path="/document_list" element={<DoList />} />
                    <Route path="/document_list_logistic" element={<DoLogisticList />} />
                    <Route path="/sales_order_list" element={<SalesOrderList />} />
                    <Route path="/quotationList" element={<QuotationList />} />
                    <Route path="/salesreturnList" element={<SalesReturnList />} />
                    <Route path="/purchaseInvoiceList" element={<PurchaseInvoiceList />} />
                    <Route path="/stock-list" element={<StockManagement />} />
                    <Route path="/purchase_order_list" element={<PurchaseOrderList />} />
                    <Route path="/sample_issue_list" element={<SampleIssueList />} />
                    <Route path="/sample_return_list" element={<SampleReturnList />} />
                    <Route path="/sample_return" element={<SampleReturn />} />
                    <Route path="/distribution_dashboard" element={<DistributionDashboard />} />
                    <Route path="/production_dashboard" element={<ProductionDashboard />} />
                    <Route path="/production" element={<Production />} />
                    <Route path="/assemble_disamble" element={<AssembleDisamble />} />
                    <Route path="/sample_issue" element={<SampleIssue />} />
                    <Route path="/customer_visit_entry" element={<VisitManager />} />
                    <Route
                      path="/stock_transfer_in"
                      element={<StockTransfer documentType={DOCUMENT_TYPES.STOCKTRANSFERIN} />}
                    />
                    <Route
                      path="/stock_transfer_out"
                      element={<StockTransfer documentType={DOCUMENT_TYPES.STOCKTRANSFEROUT} />}
                    />
                    <Route
                      path="/branch_transfer"
                      element={<StockTransfer documentType={DOCUMENT_TYPES.BRANCH_TRANSFER} />}
                    />
                    <Route
                      path="/material_issue"
                      element={<StockTransfer documentType={DOCUMENT_TYPES.MATERIAL_ISSUE} />}
                    />
                    <Route
                      path="/branch_transfer_in"
                      element={<StockTransfer documentType={DOCUMENT_TYPES.BRANCH_TRANSFER_IN} />}
                    />
                    <Route path="/branch_transfer_list" element={<BranchTransferList />} />
                    <Route path="/branch_transfer_in_list" element={<BranchTransferInList />} />
                    <Route path="/stock_transfer_out_list" element={<StockTransferOutList />} />
                    <Route path="/stock_transfer_in_list" element={<StockTransferInList />} />
                    <Route path="/goods_in_transit" element={<GitHome />} />
                    <Route path="/goods_in_transit_list" element={<GitList />} />
                    <Route path="/warranty_claim" element={<WarrantyClaim />} />
                    <Route path="/warranty_claim_list" element={<WarrantyClaimList />} />
                    <Route path="/trial_balance_report" element={<TrialBalanceReport />} />
                    <Route path="/balance_sheet_report" element={<BalanceSheetReport />} />
                    <Route path="/profit_and_loss_report" element={<ProfitAndLossReport />} />
                    <Route path="/sales_analysis_report" element={<SalesAnalysisReport />} />
                    <Route
                      path="/invoice_profit_analysis_report"
                      element={<InvoiceProfitAnalysisReport />}
                    />
                    {/* jinu */}
                    <Route
                      path="/customer_control/gl_voucher_settings"
                      element={<GLVoucherSettings />}
                    />
                    <Route
                      path="/customer_control/g_and_l_management"
                      element={<GroupAndLedgerManagement />}
                    />
                    <Route element={<AdminRoute />}>
                      <Route path="/customer_control/roles" element={<Roles />} />
                      <Route path="/customer_control/users" element={<Users />} />
                      <Route path="/customer_control/user_rights" element={<UserRights />} />
                      <Route
                        path="/customer_control/gl_voucher_settings"
                        element={<GLVoucherSettings />}
                      />
                      <Route
                        path="/customer_control/g_and_l_management"
                        element={<GroupAndLedgerManagement />}
                      />
                      <Route path="/customer_control/business_partner" element={<BusinessPartner />} />
                      <Route
                        path="/customer_control/business_partner_register"
                        element={<BusinessPartnerRegister />}
                      />
                      <Route path="/customer_control/device_details" element={<DeviceDetails />} />
                    </Route>
                    <Route
                      path="/settings/application_utilities"
                      element={<ApplicationUtilities />}
                    />
                    <Route path="/stock_upload" element={<StockUpload />} />
                    {/* faizan */}
                    <Route path="job_dashboard" element={<JobDashboard />} />
                    <Route path="statements" element={<Statements />} />
                    <Route path="reciept" element={<Reciept />} />
                    <Route path="recieptView" element={<RecieptView />} />
                    <Route path="recieptPreview" element={<RecieptPreview />} />
                    <Route path="payment" element={<Payment />} />
                    <Route path="templates" element={<Templates />} />
                    <Route path="newJobForm" element={<NewJobForm />} />
                    <Route path="contract_quot/:leadId" element={<ContractQuotationScreen />} />
                    <Route path="contract_dashboard" element={<ContractDashboard />} />
                    <Route path="cheque_register" element={<ChequeRegister />} />
                    <Route path="statementDocument" element={<StatementPreview />} />
                    <Route path="outstandingDocument" element={<OutstandingPreview />} />
                    <Route path="paymentPreview" element={<PaymentPreview />} />
                    <Route path="paymentView" element={<PaymentView />} />
                    <Route path="voucher" element={<Voucher />} />
                    <Route path="voucherView" element={<VoucherView />} />
                    <Route path="voucherPrint" element={<VoucherPrint />} />
                    <Route path="customerCreation" element={<CustomerCreation />} />
                    <Route path="supplierCreation" element={<SupplierCreation />} />
                    <Route path="customerView" element={<CustomerView />} />
                    <Route path="businessPartners" element={<BusinessPartnersDashboard />} />
                    <Route path="pdc" element={<PDCDashboard />} />
                    <Route path="pdcReportPrint" element={<PDCReportPrint />} />
                    <Route path="voucherAnalysis" element={<VoucherAnalysis />} />
                    <Route path="pettyCash" element={<PettyCash />} />
                    <Route path="pettyCashView" element={<PettyCashView />} />
                    <Route path="pettyCashPrint" element={<PettyCashPrint />} />
                    <Route path="itemCreation" element={<ItemCreation />} />
                    <Route path="itemCreationAutoParts" element={<ItemCreationAutoParts />} />
                    <Route path="salespersonCreation" element={<SalespersonCreation />} />
                    <Route path="coordinatorCreation" element={<CoordinatorCreation />} />
                    <Route path="financeApprovalDashboard" element={<FinanceDashboard />} />
                    {/* jinu latest path dec 13 */}
                    <Route path="purchase_analysis_report" element={<PurchaseAnalysisReport />} />
                    <Route path="stockLedger" element={<StockLedgerMovement />} />
                    <Route path="deliveryOrderReports" element={<DeliveryOrderReports />} />
                    <Route path="salesOrderReports" element={<SalesOrderReports />} />
                    <Route path="crm_stage_report" element={<CRMStageReport />} />
                    <Route
                      path="salesman_performance_report"
                      element={<SalesmanPerformanceReport />}
                    />
                    <Route path="bankReconciliation" element={<BankReconciliation />} />
                    <Route path="financialAnalysisReport" element={<FinancialAnalysisReport />} />
                    <Route
                      path="logisticsManagementDashboard"
                      element={<LogisticManagementDashboard />}
                    />
                    <Route path="salesDashboard" element={<SalesDashboard />} />
                    <Route path="/einvoicing" element={<EInvoicingDashboard />} />
                    <Route path="financeMainDashboard" element={<HomeNew />} />
                    <Route path="billAllocation" element={<BillAllocation />} />
                    <Route path="billAllocationMultiple" element={<BillAllocationMultiple />} />
                    <Route path="vat_report" element={<VATReport />} />
                    <Route path="stock_report" element={<StockReport />} />
                    <Route path="location_transfer" element={<LocationTransfer />} />
                    <Route path="location_transfer_list" element={<LocationTransferList />} />
                    <Route path="physical_stock_entry" element={<PhysicalStockEntry />} />
                    <Route path="physical_stock_view" element={<PhysicalStockView />} />
                    <Route path="budget_allocation" element={<BudgetAllocation />} />
                    <Route path="budget_analysis" element={<BudgetAnalysis />} />
                    <Route path="asset_register_list" element={<AssetRegisterList />} />
                    <Route path="register_asset" element={<RegisterAsset />} />
                    <Route path="projectsDashboard" element={<ProjectsDashboard />} />
                    <Route path="contract_quot" element={<ContractingQuotation />} />
                    <Route path="price_updater" element={<PriceUpdater />} />
                    <Route path="price_manager" element={<PriceManager />} />
                    <Route path="unit_master" element={<UnitMaster />} />
                    <Route path="area_code_master" element={<AreaCodeMaster />} />
                    <Route path="category_master" element={<CategoryMaster />} />
                    <Route path="subcategory_master" element={<SubcategoryMaster />} />
                    <Route path="currency_master" element={<CurrencyMaster />} />
                    <Route path="group_master" element={<GroupMaster />} />
                    <Route path="subgroup_master" element={<SubgroupMaster />} />
                    <Route path="salesman_master" element={<SalesmanMaster />} />
                    <Route path="location_master" element={<LocationMaster />} />
                    <Route path="common_master_creation" element={<CommonMasterCreation />} />
                    <Route path="quotation_report" element={<QuotationReport />} />

                    {/* Real Estate Module Start*/}
                    <Route path="buildingRegister" element={<BuildingRegister />} />
                    <Route path="tenancyContractRegister" element={<TenancyContractRegister />} />
                    <Route path="tenancyContractList" element={<TenancyContractList />} />
                    <Route path="rentalUnitDashboard" element={<RentalUnitDashboardWrapper />} />
                    <Route path="tenantRegister" element={<TenantRegister />} />
                    <Route path="tenantCreation" element={<TenantCreation />} />
                    <Route path="contractAnalysis" element={<ContractAnalysis />} />
                    <Route path="rsInspection" element={<RSInspection />} />
                    <Route path="rsDashboard" element={<RSDashboard />} />
                    <Route path="rsrv" element={<RSRV />} />
                    <Route path="receiptRealEstate" element={<ReceiptRealEstate />} />
                    <Route path="newReceipt" element={<NewReceipt />} />
                    <Route path="recieptPreviewRE" element={<RecieptPreviewRE />} />
                    <Route path="settlementReciept" element={<SettlementReciept />} />
                    <Route path="settlementPayment" element={<SettlementPayment />} />
                    <Route path="vacancyLossAnalysis" element={<VacancyLossAnalysis />} />
                    <Route path="maintenanceRegister" element={<MaintenanceRegister />} />
                    <Route path="maintenanceRequestForm" element={<MaintenanceRequestFormPage />} />
                    <Route path="preventiveMaintenance" element={<PreventiveMaintenance />} />
                    <Route path="aiAssistant" element={<AIAssistant />} />
                    <Route path="staffAssignments" element={<StaffAssignments />} />
                    <Route path="itemRequest" element={<ItemRequestPage />} />
                    <Route path="storeDashboard" element={<StoreDashboard />} />
                    <Route path="teamManagementDashboard" element={<TeamManagementDashboard />} />
                    {/* Real Estate Module End*/}

                    {/* AutoParts Start */}
                    <Route path="apDashboard" element={<APDashboard />} />
                    <Route path="contactView" element={<ContactView />} />
                    <Route path="contactRegistration" element={<ContactRegistration />} />
                    <Route path="apEnquiryScreen" element={<APEnquiryScreen />} />
                    <Route path="apWIP" element={<APWIP />} />
                    <Route path="apItemCheck" element={<APItemCheck />} />
                    <Route path="apItemCreation" element={<APItemCreation />} />
                    {/* AutoParts End*/}

                    <Route path="/estimationDashboard" element={<Outlet />} />
                    <Route path="/all-company-report-list" element={<ReportListScreen />} />
                    <Route path="/report-viewer-screen" element={<ReportViewerScreen />} />
                    <Route path="/report-editor-screen" element={<ReportDesignerScreen />} />
                  </Route>

                  <Route path="crm_model_two" element={<CrmModelTwoParent />} />
                </Route>

                {/* Client Screen (public - no login / machine guard) */}
                <Route path="/view-status" element={<Outlet />} />

                <Route path="machine_registration" element={<MachineRegistration />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BreadcrumbsProvider>
      <Router>
        <PreviousRouteProvider>
          <AppContent />
        </PreviousRouteProvider>
      </Router>
    </BreadcrumbsProvider>
  );
}

export default App;
import React, { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useNavigate,
  useLocation,
} from "react-router-dom";
import Leads from "./components/lead_and_quotation/Leads";
import QualifiedLeads from "./components/lead_and_quotation/QualifiedLeads";
import Contacts from "./components/lead_and_quotation/Contacts";
import Emails from "./components/lead_and_quotation/Emails";
import Settings from "./components/lead_and_quotation/Settings";
import LeadForm from "./components/lead_and_quotation/LeadForm";
import AllEntriesForm from "./components/lead_and_quotation/allEntriesForm";
import Home from "./components/lead_and_quotation/Home";
import Deals from "./components/lead_and_quotation/Deals";
import QuotationComponent from "./modals/QuoteLead";
import QuotationComponentAdmin from "./modals/QuoteLeadAdmin";
import { BreadcrumbsProvider } from "./modals/BreadcrumbsContext";
import Quotations from "./components/lead_and_quotation/Quotations";
import QuotationPage from "./components/lead_and_quotation/QuotationPage";
import StockList from "./components/lead_and_quotation/StockList";
import LoginPage from "./components/lead_and_quotation/LoginPage";
import QuotationsListViewFull from "./modals/QuotationsListViewFull";
import ConvertToSalesOrderScreen from "./modals/ConverToSalesOrderScreen";
import SalesOrderListViewFull from "./modals/SalesOrderListViewFull";
import SalesOrderDetailsUser from "./modals/SalesOrderDetailsUser";
import SalesOrderDetailsAdmin from "./modals/SalesOrderDetailsAdmin";
import SampleApprovalListViewFull from "./modals/SampleApprovalListViewFull";
import WorkOrderApprovalListViewFull from "./modals/WorkOrderApprovalListViewFull";
import ProtectedRouteMachine from "./components/lead_and_quotation/ProtectedRouteMachine.js";
import ProtectedRouteLogin from "./components/lead_and_quotation/ProtectedRouteLogin.js";
import { Navigate, Outlet } from "react-router-dom";

import MachineRegistration from "./components/lead_and_quotation/MachineRegistration.js";
import "./css/App.css";
import NotFound from "./components/lead_and_quotation/NotFound.js";

import InvoiceList from "./components/invoiceList/InvoiceList.js";
// import LandingPage from "./components/landingPage/LandingPage.js";

import UnifiedSalesInvoice from "./components/salesInvoice/UnifiedSalesInvoice.js";
import DoList from "./components/invoiceList/DoList.js";
import SalesOrder from "./components/salesInvoice/SalesOrder.js";
import SalesOrderList from "./components/invoiceList/SalesOrderList.js";
import UnifiedDeliveryOrder from "./components/salesInvoice/UnifiedDeliveryOrder.js";
import UnifiedQuotation from "./components/salesInvoice/UnifiedQuotation.js";
import QuotationList from "./components/invoiceList/QuotationList.js";
import SalesReturn from "./components/salesReturn/SalesReturn.js";
import SalesReturnList from "./components/salesReturn/SalesReturnList.js";
import PurchaseInvoice from "./components/purchaseInvoice/PurchaseInvoice.js";
import PurchaseInvoiceList from "./components/purchaseInvoice/PurchaseInvoiceList.js";
import ProductListing from "./components/salesInvoice/ProductsModal.js";

import Roles from "./customer_control/Roles";
import Users from "./customer_control/Users";
import UserRights from "./customer_control/UserRights";
// import HtmlEditor from "./customer_control/HtmlEditor";
import GLVoucherSettings from "./customer_control/GLVoucherSettings";
import GroupAndLedgerManagement from "./customer_control/GroupAndLedgerManagement";
import BusinessPartner from "./customer_control/BusinessPartner";
import BusinessPartnerRegister from "./customer_control/BusinessPartnerRegister";

import Jobs from "./taskManagement/Jobs.js";
import Templates from "./taskManagement/Templates.js";
import JobsDashboard from "./taskManagement/JobsDashboard.js";
import NewJobForm from "./taskManagement/NewJobForm.js";
import Animated404page from "./taskManagement/Animated/Animated404page.js";
import Statements from "./StatementsFolder/statements.js";
import { StatementDocument } from "./StatementsFolder/StatementPDF.js";
import StatementPreview from "./StatementsFolder/StatementPreview.js";
import Reciept from "./RecieptFolder/Reciept.js";
import Payment from "./PaymentFolder/Payment.js";
import Voucher from "./VoucherFolder/Voucher.js";
import VoucherView from "./VoucherFolder/VoucherView.js";
import PaymentPreview from "./PaymentFolder/PaymentPreview.js";
import PaymentView from "./PaymentFolder/PaymentView.js";
import RecieptView from "./RecieptFolder/RecieptView.js";
import RecieptDocument from "./RecieptFolder/RecieptDocument.js";
import RecieptPreview from "./RecieptFolder/RecieptPreview.js";

import VoucherPrint from "./VoucherFolder/VoucherPrint.js";
import CustomerCreation from "./CustomerCreation/CustomerCreation.js";
import CustomerView from "./CustomerCreation/CustomerView.js";
import BusinessPartnersDashboard from "./components/BusinessPartners/BusinessPartnersDashboard.js";
import SupplierCreation from "./components/SupplierCreation/SupplierCreation.js";
import PDCDashboard from "./components/PDCDirectory/PDCDashboard.js";
import VoucherAnalysis from "./components/VoucherAnalysisDirectory/VoucherAnalysis.js";
import PDCReportPrint from "./components/PDCDirectory/PDCReportPrint.js";
import PettyCash from "./components/PettyCashDirectory/PettyCash.js";
import PettyCashView from "./components/PettyCashDirectory/PettyCashView.js";
import PettyCashPrint from "./components/PettyCashDirectory/PettyCashPrint.js";
import ItemCreation from "./components/ItemCreationDirectory/ItemCreation.js";
import { PreviousRouteProvider } from "./utils/RouteTracker.jsx";
import TrialBalanceReport from "./financial_reports/TrialBalanceReport.js";
import BalanceSheetReport from "./financial_reports/BalanceSheetReport.js";
import ProfitAndLossReport from "./financial_reports/ProfitAndLossReport.js";
import SalesAnalysisReport from "./reports/sales_analysis_report/SalesAnalysisReport.js";
import InvoiceProfitAnalysisReport from "./reports/InvoiceProfitAnalysis/InvoiceProfitAnalysisReport.js";
import PurchaseOrder from "./components/purchaseOrder/PurchaseOrder.js";
import PurchaseOrderList from "./components/purchaseOrder/PurchaseOrderList.js";
import WorkOrder from "./components/workOrder/WorkOrder.js";
import DistributionDashboard from "./components/distributionDashboard/DistributionDashboard.js";
import ProductionDashboard from "./components/productionDashboard/ProductionDashboard.js";
import SampleIssue from "./components/sampleIssue/SampleIssue.js";
import SalespersonCreation from "./components/SalespersonCreationDirectory/SalespersonCreation.js";
import CoordinatorCreation from "./components/CoordinatorCreationDirectory/CoordinatorCreation.js";
import FinanceDashboard from "./components/FinanceDashboardDirectory/FinanceDashboard.js";

import SampleIssueList from "./components/sampleIssue/SampleIssueList.js";
import SampleReturnList from "./components/sampleReturn.js/SampleReturnList.js";
import SampleReturn from "./components/sampleReturn.js/SampleReturn.js";
import PurchaseAnalysisReport from "./reports/purchase_analysis_report/PurchaseAnalysisReport.js";
import StockLedgerMovement from "./components/StockLedgerMovementDirectory/StockLedgerMovement.js";
import DeliveryOrderReports from "./components/DeliveryOrderReportsDirectory/DeliveryOrderReports.js";
import VATReport from "./reports/vat_report/VATReport.js";
import StockReport from "./reports/stock_report/StockReport.js";
import SalesOrderReports from "./components/SalesOrderReportsDirectory/SalesOrderReport.js";
import Production from "./components/productionDashboard/Production.js";
import LocationTransfer from "./components/locationTransfer/LocationTransfer.js";
import LocationTransferList from "./components/locationTransfer/LocationTransferList.js";
import BankReconciliation from "./components/BankReconciliationDirectory/BankReconciliation.js";
import StockTransfer from "./components/stockTransfer/StockTransferIn.js";
import { DOCUMENT_TYPES } from "./components/config/DocumentConfig.js";
import FinancialAnalysisReport from "./components/FinancialAnalysisReportDirectory/FinancialAnalysisReport.js";
import BillAllocation from "./components/BillAllocationDirectory/BillAllocation.js";
import PhysicalStockEntry from "./components/physicalStock/PhysicalStockEntry.js";
import PhysicalStockView from "./components/physicalStock/PhysicalStockView.js";
import PurchaseReturn from "./components/purchase return/PurchaseReturn.js";
import BudgetAllocation from "./components/budget/BudgetAllocation.js";
import BudgetAnalysis from "./components/budget/BudgetAnalysis.js";
import WorkOrderList from "./components/workOrder/WorkOrderList.js";
import DoLogisticList from "./components/invoiceList/DoLogisticList.js";
import LogisticManagementDashboard from "./components/LogisticManagement/LogisticManagementDashboard.js";
import SalesDashboard from "./components/SalesDirectory/SalesDashboard.js";
import FinanceMainDashboard from "./components/FinanceMainDashboardDirectory/FinanceMainDashboard.js";
import HomeNew from "./components/FinanceMainDashboardDirectory/NewFinanceDashboardDirectory/HomeNew.jsx";

import AssetRegisterList from "./components/asset/AssetRegisterList.js";
import RegisterAsset from "./components/asset/RegisterAsset.js";
import StockUpload from "./components/stock/StockUpload.js";
import StockManagement from "./components/stock/StockManagement.js";
import VisitManager from "./components/customerVisitEntry/VisitManager.js";
import AssembleDisamble from "./components/productionDashboard/AssembleDisamble.js";
import CRMStageReport from "./components/SalesOrderReportsDirectory/CRMStageReport.js";
import SalesmanPerformanceReport from "./components/SalesOrderReportsDirectory/SalesmanPerformanceReport.js";
import ContractQuotationScreen from "./contractQuotation/ContractQuotation.js";
import ChequeRegister from "./components/chequePrint/ChequeRegister.js";
import ContractDashboard from "./contractQuotation/ContractDashboard.js";
import ProjectsDashboard from "./components/ProjectsDashboardDirectory/ProjectsDashboard.js";
// import AiTutor from "./components/aiTutor/AiTutor.js";
import StockTransferOutList from "./components/stockTransfer/StockTransferOutList.js";
import StockTransferInList from "./components/stockTransfer/StockTransferInList.js";
import GitHome from "./components/goodsInTransit/GitHome.js";
import WarrantyClaim from "./components/warrentyClaim/WarrentyClaim.js";
import WarrantyClaimList from "./components/warrentyClaim/WarrentyClaimList.js";
import GitList from "./components/goodsInTransit/GitList.js";
import ApplicationUtilities from "./components/applicationUtilities/ApplicationUtilities.js";
import JobForm from "./components/workOrder/JobForm.js";
import PriceUpdater from "./components/priceUpdater/PriceUpdater";
import OutstandingPreview from "./StatementsFolder/OutstandingPreview.js";
import CompanyTabAdmin from "./customer_control/CompanyTabAdmin.jsx";
import DeviceDetails from "./customer_control/DeviceDetails.jsx";
import BranchTransferList from "./components/stockTransfer/BranchTransferList.js";
import BranchTransferInList from "./components/stockTransfer/BranchTransferInList.js";
import PriceManager from "./priceManager/PriceManager.js";
import UnitMaster from "./components/mastercreation/UnitMaster.js";
import AreaCodeMaster from "./components/mastercreation/AreaCodeMaster.js";
import CurrencyMaster from "./components/mastercreation/CurrencyMaster.js";
import SalesmanMaster from "./components/mastercreation/SalesmanMaster.js";
import SubgroupMaster from "./components/mastercreation/SubgroupMaster.js";
import GroupMaster from "./components/mastercreation/GroupMaster.js";
import CategoryMaster from "./components/mastercreation/CategoryMaster.js";
import SubcategoryMaster from "./components/mastercreation/SubCategoryMaster.js";
import LocationMaster from "./components/mastercreation/LocationMaster.js";
import CommonMasterCreation from "./components/mastercreation/CommonMasterCreation.js";
import QuotationReport from "./reports/quotation_report/QuotationReport.js";
import ItemCreationAutoParts from "./components/ItemCreationDirectory/ItemCreationAutoParts.js";
import PurchaseEnquiry from "./components/purchaseEnquiry/PurchaseEnquiry.js";
import PurchaseEnquiryList from "./components/purchaseEnquiry/PurchaseEnquiryList.js";
import BillAllocationMultiple from "./components/BillAllocationDirectory_Multiple/BillAllocationMultiple.js";
import PurchaseReturnList from "./components/purchase return/PurchaseReturnList.js";
// import ItemCreationAutoParts from "./components/ItemCreationDirectory/tabs/ItemCreationAutoParts.js";
//-------- RealEstate Start--------
import BuildingRegister from "./RealEstateDirectory/Pages/BuildingRegister.jsx";
import RentalUnitDashboard from "./RealEstateDirectory/Pages/RentalUnitsDashboard.jsx";
import TenantRegister from "./RealEstateDirectory/Pages/TenantRegister.jsx";
import TenantCreation from "./RealEstateDirectory/Pages/TenantCreation.jsx";
import RSRV from "./RealEstateDirectory/Pages/RSRV.jsx";
import TenancyContractRegister from "./RealEstateDirectory/Pages/TenancyContractRegister.jsx";
import TenancyContractList from "./RealEstateDirectory/Pages/TenancyContractList.jsx";

import ContractAnalysis from "./RealEstateDirectory/Pages/ContractAnalysis.jsx";
import RSInspection from "./RealEstateDirectory/Pages/RSInspection.jsx";
import RSDashboard from "./RealEstateDirectory/Pages/RSDashboard.jsx";
import ReceiptRealEstate from "./RealEstateDirectory/Pages/ReceiptRealEstate.jsx";
import EInvoicingDashboard from "./components/e_invoicing/EInvoicingDashboard.jsx";
import NewReceipt from "./RealEstateDirectory/Pages/NewReceipt.jsx";
import RentalUnitDashboardWrapper from "./RealEstateDirectory/Pages/RentalUnitsDashboard.jsx";
import RecieptPreviewRE from "./RealEstateDirectory/Pages/ReceiptPreviewRE.jsx";
import ContractingQuotation from "./contractQuotation/ContractQuotation.js";
import WarehouseDashboard from "./components/wms/WmsDashboard.jsx";
import ServiceDashboard from "./components/wms/ServiceDashboard.jsx";
import SalesPersonRequirement from "./components/wms/SalesPersonRequirement.jsx";
import SettlementReciept from "./RealEstateDirectory/Pages/SettlementRecieptFolder/Reciept.js";
import SettlementPayment from "./RealEstateDirectory/Pages/SettlementPaymentFolder/Payment.js";
import VacancyLossAnalysis from "./RealEstateDirectory/Pages/VacancyLossAnalysis.jsx";
import MaintenanceRegister from "./RealEstateDirectory/Pages/MaintenanceRegister.jsx";
import MaintenanceRequestFormPage from "./RealEstateDirectory/Pages/MaintenanceRequestFormPage.jsx";
import PreventiveMaintenance from "./RealEstateDirectory/Pages/PreventiveMaintenance/index.jsx";
import AIAssistant from "./RealEstateDirectory/AIAssistantDirectory/AIAssistant.jsx";
import StaffAssignments from "./RealEstateDirectory/Pages/StaffAssignments.jsx";
import ItemRequestPage from "./RealEstateDirectory/Pages/ItemRequestPage.jsx";
import StoreDashboard from "./RealEstateDirectory/Pages/StoreDashboard.jsx";
import TeamManagementDashboard from "./RealEstateDirectory/TeamManagementDirectory/TeamManagementDashboard.js";
import ServiceScheduler from "./components/wms/ServiceScheduler.js";
import JobDashboard from "./JobDashboard/JobDashboard.jsx";

import ReportViewerScreen from "./components/stimulsoftreport/ReportViewerScreen.jsx";
import ReportDesignerScreen from "./components/stimulsoftreport/ReportDesigner";
import ReportListScreen from "./components/stimulsoftreport/ReportListScreen";
import DailyBriefingPage from "./components/wms/DailyBrief.js";

// --------RealEstate End--------

// --------AutoParts Start--------
import ContactView from "./AutoPartsDirectory/ContactView.jsx";
import ContactRegistration from "./AutoPartsDirectory/ContactRegistration.jsx";
import APEnquiryScreen from "./AutoPartsDirectory/APEnquiryScreen.jsx";
import APDashboard from "./AutoPartsDirectory/APDashboard.jsx";
import APWIP from "./AutoPartsDirectory/APWIP.jsx";
import APItemCheck from "./AutoPartsDirectory/APItemChek.jsx";
import APItemCreation from "./AutoPartsDirectory/APItemCreation.jsx";
//-------- AutoParts End --------


//--------GaragePro--Start---------
// Enquiry
import Enquiry from "./GarageProModule/src/components/Pages/Enquiry.js";
import EnquiryDashboard from "./GarageProModule/src/components/Pages/EnquiryDashboard.js";
import OpenEnquiryList from "./GarageProModule/src/components/Pages/EnquiryItems/OpenEnquiryList";


// Estimation
// Old Estimation  import Estimation from "./GarageProModule/src/components/Pages/Estimation.js";
import EstimationDashboard from "./GarageProModule/src/components/Pages/EstimationDashboard.js";
import EstimationPreview from "./GarageProModule/src/components/Pages/EstimationItems/EstimationDownloadItems/EstimationPreview.js";
import EditEstimation from "./GarageProModule/src/components/Pages/EstimationItems/EditEstimation.js";
// JobsDashboard 
// Old JobsForm  import JobCardsForm from "./GarageProModule/src/components/Features/JobCards/JobCardsForm.js";
import Dashboard from "./GarageProModule/src/components/Pages/Dashboard.js";
import SetJobCardForm from "./GarageProModule/src/components/Pages/SetJobCardForm.js";
import EditJob from "./GarageProModule/src/components/Features/JobCards/Open/EditJob.js";
import OpenJobCardDetail from "./GarageProModule/src/components/Features/JobCards/Open/OpenJobCardDetail.js";
import TechnicianWorklog from "./GarageProModule/src/components/Features/JobCards/Open/TechnicianWorklog.js";
import JobCardPreview from "./GarageProModule/src/components/Pages/JobCardDownloadItems/JobCardPreview.js";
import RegisterPayment from "./GarageProModule/src/components/Pages/RegisterPayment.js";
import { AdvancePayment } from "./GarageProModule/src/components/Features/JobCards/Open/AdvancePayment.js";
import WorkInProgressDetails from "./GarageProModule/src/components/Features/JobCards/WIP/WorkInProgressDetails.js";
import VehicleReadyDetails from "./GarageProModule/src/components/Features/JobCards/VehicleReady/VehicleReadyDetails.js";
import VehicleOrderDetails from "./GarageProModule/src/components/Pages/ViewJobStatusItems/VehicleOrderDetails";
// Parts Issue 
import PartsIssueDashboard from "./GarageProModule/src/components/Pages/PartsIssueItems/PartsIssueDashboard.js";
import PartsOpenJobCardDetail from "./GarageProModule/src/components/Pages/PartsIssueItems/PartsOpenjobCardDetail.js";
import PartsIssue from "./GarageProModule/src/components/Pages/PartsIssue.js";
// import { LocalizationProvider } from "@mui/x-date-pickers";
// import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
// import GarageSettings from "./GarageProModule/src/components/Pages/GarageSettings.js";
// import MechanicAssignment from "./GarageProModule/src/components/Pages/MechanicAssignment.js";
// import GarageUsers from "./GarageProModule/src/components/Pages/GarageSettingsItems/GarageUsers.js";
// import AddGarageUser from "./GarageProModule/src/components/Pages/GarageSettingsItems/AddGarageUser.js";

// import Reports from "./GarageProModule/src/components/Pages/Reports.js";
import Invoice from "./GarageProModule/src/components/Pages/Invoice.js";
import EditInvoice from "./GarageProModule/src/components/Pages/EditInvoice.js";
import InvoicePreview from "./GarageProModule/src/components/Pages/InvoiceItems/InvoicePreview.js";
import EditExternalInspectionDashboard from "./GarageProModule/src/components/Features/Inspections/ExternalInspectionItems/EditExternalInspectionDashboard.js";
import ExternalInspectionDashboard from "./GarageProModule/src/components/Features/Inspections/ExternalInspectionItems/ExternalInspectionDashboard.js";
import Camera from "./GarageProModule/src/components/Features/Inspections/Camera/Camera.js";
import SetEstimation from "./GarageProModule/src/components/Pages/SetEstimation.js";
// import ChooseInspection from "./GarageProModule/src/components/Features/ChooseInspection.js";
// // new garage components
import GatePassIn from "./GarageProModule/src/components/Pages/gatePassDirectory/gatePassDashboard.js";
import OcrVehicleIntake from "./GarageProModule/src/components/Pages/OCRVehicleIntakeDirectory/OCRVehicleIntake.js";
import InstantCustomerHistory from "./GarageProModule/src/components/Pages/InstantCustomerHistoryDirectory/InstantCustomerHistory.js";
import BarcodeLinking from "./GarageProModule/src/components/Pages/BarcodeLinkingDirectory/BarcodeLinking.js";
import TeamAssignment from "./GarageProModule/src/components/Pages/TeamAssignmentDirectory/TeamAssignment.js";
import CapacityPlanning from "./GarageProModule/src/components/Pages/CapacityPlanningDirectory/CapacityPlanning.js";
import TeamManagement from "./GarageProModule/src/components/Pages/TeamManagement.js";
// import SupplierBarcodeManagement from "./components/ItemCreationDirectory/tabs/SupplierBarcodeManagement.js";
// garage reports 
import SalespersonCommissionReport from "./GarageProModule/src/components/Pages/SalespersonCommisionReportDirectory/SalespersonCommisionReport.js";
import TechnicianDamageReport from "./GarageProModule/src/components/Pages/TechnicianDamageReportDirectory/TechnicianDamageReport.js";
// new Dashboards 
import WorkshopProductivityDashboard from "./GarageProModule/src/components/Pages/WorkshopProductivityDashboardDirectory/WorkshopProductivityDashboard.js";
import TechnicianDashboard from "./GarageProModule/src/components/Pages/TechnicianDashboardDirectory/TechnicianDashboard.js";
import SupervisorDashboard from "./GarageProModule/src/components/Pages/SupervisorDashboardDirectory/SupervisorDashboard.js";
import AccountantDashboard from "./GarageProModule/src/components/Pages/AccountantsDashboardDirectory/AccountantsDashboard.js";
import StoreManagerDashboard from "./GarageProModule/src/components/Pages/StoreManagerDashboardDirectory/StoreManagerDashboard.js";
import TestDriveDashboard from "./GarageProModule/src/components/Pages/TestDriveDirectory/TestDriveDashbaord.js";
import TestDriveTracking from "./GarageProModule/src/components/Pages/TestDriveDirectory/TestDriveTracking.js";
import DeliveryManagement from "./GarageProModule/src/components/Pages/TestDriveDirectory/DeliveryManagement.js";
import JobCardSection from "./GarageProModule/src/components/Pages/ViewJobStatusItems/JobCardSection";
import Inspection from "./GarageProModule/src/components/Pages/ViewJobStatusItems/Inspection";
import EstimationSection from "./GarageProModule/src/components/Pages/ViewJobStatusItems/EstimationSection";
import InvoiceStatus from "./GarageProModule/src/components/Pages/ViewJobStatusItems/Invoice";
import ViewJobStatus from "./GarageProModule/src/components/Pages/ViewJobStatus.js";
import MulkiyaTest from "./GarageProModule/src/components/Pages/OCRVehicleIntakeDirectory/Mulkyatest.js";
//--------GaragePro--End---------


// Admin-only route guard
const AdminRoute = () => {
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "[]");
  const isAdmin = currentUser[0]?.accessgrp?.trim()?.toUpperCase() === "ADMIN";
  return isAdmin ? <Outlet /> : <Navigate to="/home" replace />;
};

function AppContent() {
  const [rowsPerPage, setRowsPerPage] = useState("5");
  const location = useLocation(); // 2. Track the active page URL context

  useEffect(() => {
    // console.log("🔥 ROUTE EFFECT FIRED:", location.pathname);

    const CURRENT_RUNNING_VERSION = process.env.REACT_APP_VERSION;

    // console.log("CURRENT RUNNING VERSION:", CURRENT_RUNNING_VERSION);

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
          serverData.version === CURRENT_RUNNING_VERSION
        );

        if (
          serverData?.version &&
          serverData.version !== CURRENT_RUNNING_VERSION
        ) {
          // console.log("🔥🔥 UPDATE AVAILABLE");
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

      // banner.innerHTML = `
      //     <span style="font-size: 14px; font-weight: 500;">A new SALESDOOD update is available.</span>
      //     <button id="update-btn" style="background: #2563eb; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">
      //         Update Now
      //     </button>
      // `;
      banner.innerHTML = ``;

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

    // 3. Trigger the check execution immediately
    checkForUpdates();
  }, [location.pathname]);
  return (
    <div className="flex lg:h-screen max-h-[100vh] overflow-y-auto scrollbar-thin">
      <div className="flex-1 flex flex-col lg:h-screen ">
        <main className="flex-1  " style={{ backgroundColor: "#f8f8f8 " }}>
          <Routes>
            <Route path="/">
              <Route element={<ProtectedRouteMachine />}>
                {/* if machine registered can come inside else go to machine registration */}
                <Route path="" element={<LoginPage />} />

                <Route element={<ProtectedRouteLogin />}>
                  {/* All other routes that you want to protect will go inside here */}
                  <Route path="/leads" element={<Leads />} />
                  <Route
                    path="qualifiedLeadsTable"
                    element={<QualifiedLeads />}
                  />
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
                  <Route
                    path="deals"
                    element={<Deals rowsPerPage={rowsPerPage} />}
                  />
                  <Route path="quotations" element={<Quotations />} />
                  <Route
                    path="quotationsListViewFull"
                    element={<QuotationsListViewFull />}
                  />
                  <Route
                    path="wms_dashboard"
                    element={<WarehouseDashboard />}
                  />
                  <Route
                    path="service_dashboard"
                    element={<ServiceDashboard />}
                  /><Route
                    path="dailybrief_dashboard"
                    element={<DailyBriefingPage />}
                  />
                  <Route
                    path="service_scheduler"
                    element={<ServiceScheduler />}
                  />
                  <Route
                    path="salesperson_requirement"
                    element={<SalesPersonRequirement />}
                  />
                  <Route
                    path="salesOrderListViewFull"
                    element={<SalesOrderListViewFull />}
                  />
                  <Route
                    path="sampleRequestListViewFull"
                    element={<SampleApprovalListViewFull />}
                  />
                  <Route
                    path="workOrderListViewFull"
                    element={<WorkOrderApprovalListViewFull />}
                  />
                  <Route path="quotationPage" element={<QuotationPage />} />
                  <Route path="stockList" element={<StockList />} />
                  <Route path="quoteLead" element={<QuotationComponent />} />
                  <Route
                    path="quoteLead"
                    element={<QuotationComponentAdmin />}
                  />
                  <Route
                    path="convert_to_sales_order"
                    element={<ConvertToSalesOrderScreen />}
                  />
                  {/* ------------ Athul ------------- */}
                  <Route
                    path="sales_order_details_user"
                    element={<SalesOrderDetailsUser />}
                  />
                  <Route
                    path="sales_order_details_admin"
                    element={<SalesOrderDetailsAdmin />}
                  />
                  <Route
                    path="/sales_invoice"
                    element={<UnifiedSalesInvoice />}
                  />{" "}
                  <Route
                    path="/delivery_order"
                    element={<UnifiedDeliveryOrder />}
                  />
                  <Route
                    path="/quotation_entry"
                    element={<UnifiedQuotation />}
                  />
                  <Route path="/sales_return" element={<SalesReturn />} />
                  <Route path="/sales_order" element={<SalesOrder />} />{" "}
                  <Route
                    path="/purchase_invoice"
                    element={<PurchaseInvoice />}
                  />
                  <Route path="/purchase_order" element={<PurchaseOrder />} />{" "}
                  <Route path="/purchase_return" element={<PurchaseReturn />} />
                  <Route
                    path="/purchase_return_list"
                    element={<PurchaseReturnList />}
                  />
                  <Route
                    path="/purchase_enquiry"
                    element={<PurchaseEnquiry />}
                  />{" "}
                  <Route
                    path="/purchase_enquiry_list"
                    element={<PurchaseEnquiryList />}
                  />{" "}
                  <Route path="/work_order" element={<WorkOrder />} />{" "}
                  <Route path="/work_order_list" element={<WorkOrderList />} />
                  <Route path="/job_form" element={<JobForm />} />
                  <Route path="/invoice_list" element={<InvoiceList />} />
                  <Route path="/document_list" element={<DoList />} />
                  <Route
                    path="/document_list_logistic"
                    element={<DoLogisticList />}
                  />
                  <Route
                    path="/sales_order_list"
                    element={<SalesOrderList />}
                  />
                  <Route path="/quotationList" element={<QuotationList />} />
                  <Route
                    path="/salesreturnList"
                    element={<SalesReturnList />}
                  />
                  <Route
                    path="/purchaseInvoiceList"
                    element={<PurchaseInvoiceList />}
                  />
                  <Route path="/stock-list" element={<StockManagement />} />
                  <Route
                    path="/purchase_order_list"
                    element={<PurchaseOrderList />}
                  />
                  <Route
                    path="/sample_issue_list"
                    element={<SampleIssueList />}
                  />
                  <Route
                    path="/sample_return_list"
                    element={<SampleReturnList />}
                  />{" "}
                  <Route path="/sample_return" element={<SampleReturn />} />
                  <Route
                    path="/distribution_dashboard"
                    element={<DistributionDashboard />}
                  />
                  <Route
                    path="/production_dashboard"
                    element={<ProductionDashboard />}
                  />
                  <Route path="/production" element={<Production />} />
                  <Route
                    path="/assemble_disamble"
                    element={<AssembleDisamble />}
                  />
                  <Route path="/sample_issue" element={<SampleIssue />} />
                  <Route
                    path="/customer_visit_entry"
                    element={<VisitManager />}
                  />
                  <Route
                    path="/stock_transfer_in"
                    element={
                      <StockTransfer
                        documentType={DOCUMENT_TYPES.STOCKTRANSFERIN}
                      />
                    }
                  />
                  <Route
                    path="/stock_transfer_out"
                    element={
                      <StockTransfer
                        documentType={DOCUMENT_TYPES.STOCKTRANSFEROUT}
                      />
                    }
                  />
                  <Route
                    path="/branch_transfer"
                    element={
                      <StockTransfer
                        documentType={DOCUMENT_TYPES.BRANCH_TRANSFER}
                      />
                    }
                  />
                  <Route
                    path="/material_issue"
                    element={
                      <StockTransfer
                        documentType={DOCUMENT_TYPES.MATERIAL_ISSUE}
                      />
                    }
                  />
                  <Route
                    path="/branch_transfer_in"
                    element={
                      <StockTransfer
                        documentType={DOCUMENT_TYPES.BRANCH_TRANSFER_IN}
                      />
                    }
                  />
                  <Route
                    path="/branch_transfer_list"
                    element={<BranchTransferList />}
                  />
                  <Route
                    path="/branch_transfer_in_list"
                    element={<BranchTransferInList />}
                  />
                  <Route
                    path="/stock_transfer_out_list"
                    element={<StockTransferOutList />}
                  />
                  <Route
                    path="/stock_transfer_in_list"
                    element={<StockTransferInList />}
                  />
                  <Route path="/goods_in_transit" element={<GitHome />} />
                  <Route path="/goods_in_transit_list" element={<GitList />} />
                  <Route path="/warranty_claim" element={<WarrantyClaim />} />
                  <Route
                    path="/warranty_claim_list"
                    element={<WarrantyClaimList />}
                  />
                  <Route
                    path="/trial_balance_report"
                    element={<TrialBalanceReport />}
                  />
                  <Route
                    path="/balance_sheet_report"
                    element={<BalanceSheetReport />}
                  />
                  <Route
                    path="/profit_and_loss_report"
                    element={<ProfitAndLossReport />}
                  />
                  <Route
                    path="/sales_analysis_report"
                    element={<SalesAnalysisReport />}
                  />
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
                    <Route
                      path="/customer_control/user_rights"
                      element={<UserRights />}
                    />
                    {/* <Route
                      path="/customer_control/report_editor"
                      element={<HtmlEditor />}
                    /> */}
                    <Route
                      path="/customer_control/gl_voucher_settings"
                      element={<GLVoucherSettings />}
                    />
                    <Route
                      path="/customer_control/g_and_l_management"
                      element={<GroupAndLedgerManagement />}
                    />
                    <Route
                      path="/customer_control/business_partner"
                      element={<BusinessPartner />}
                    />
                    <Route
                      path="/customer_control/business_partner_register"
                      element={<BusinessPartnerRegister />}
                    />
                    <Route
                      path="/customer_control/device_details"
                      element={<DeviceDetails />}
                    />
                  </Route>
                  <Route
                    path="/settings/application_utilities"
                    element={<ApplicationUtilities />}
                  />
                  <Route path="/stock_upload" element={<StockUpload />} />
                  {/* faizan */}
                  {/* <Route path="jobs" element={<Jobs />} /> */}
                  <Route path="job_dashboard" element={<JobDashboard />} />
                  <Route path="statements" element={<Statements />} />
                  <Route path="reciept" element={<Reciept />} />
                  <Route path="recieptView" element={<RecieptView />} />
                  <Route path="recieptPreview" element={<RecieptPreview />} />
                  <Route path="payment" element={<Payment />} />
                  <Route path="templates" element={<Templates />} />
                  <Route path="newJobForm" element={<NewJobForm />} />
                  <Route
                    path="contract_quot/:leadId"
                    element={<ContractQuotationScreen />}
                  />
                  <Route
                    path="contract_dashboard"
                    element={<ContractDashboard />}
                  />
                  <Route path="cheque_register" element={<ChequeRegister />} />
                  <Route
                    path="statementDocument"
                    element={<StatementPreview />}
                  />
                  <Route
                    path="outstandingDocument"
                    element={<OutstandingPreview />}
                  />
                  {/* <Route path="paymentDocument" element={<PaymentPreview />} /> */}
                  <Route path="paymentPreview" element={<PaymentPreview />} />
                  <Route path="paymentView" element={<PaymentView />} />
                  <Route path="voucher" element={<Voucher />} />
                  <Route path="voucherView" element={<VoucherView />} />
                  <Route path="voucherPrint" element={<VoucherPrint />} />
                  <Route
                    path="customerCreation"
                    element={<CustomerCreation />}
                  />
                  <Route
                    path="supplierCreation"
                    element={<SupplierCreation />}
                  />
                  <Route path="customerView" element={<CustomerView />} />
                  <Route
                    path="businessPartners"
                    element={<BusinessPartnersDashboard />}
                  />
                  <Route path="pdc" element={<PDCDashboard />} />
                  <Route path="pdcReportPrint" element={<PDCReportPrint />} />
                  <Route path="voucherAnalysis" element={<VoucherAnalysis />} />
                  <Route path="pettyCash" element={<PettyCash />} />
                  <Route path="pettyCashView" element={<PettyCashView />} />
                  <Route path="pettyCashPrint" element={<PettyCashPrint />} />
                  <Route path="itemCreation" element={<ItemCreation />} />
                  <Route
                    path="itemCreationAutoParts"
                    element={<ItemCreationAutoParts />}
                  />
                  <Route
                    path="salespersonCreation"
                    element={<SalespersonCreation />}
                  />
                  <Route
                    path="coordinatorCreation"
                    element={<CoordinatorCreation />}
                  />
                  <Route
                    path="financeApprovalDashboard"
                    element={<FinanceDashboard />}
                  />
                  {/* <Route path="ai_tutor" element={<AiTutor />} /> */}
                  {/* jinu latest path dec 13 */}
                  <Route
                    path="purchase_analysis_report"
                    element={<PurchaseAnalysisReport />}
                  />
                  <Route path="stockLedger" element={<StockLedgerMovement />} />
                  <Route
                    path="deliveryOrderReports"
                    element={<DeliveryOrderReports />}
                  />
                  <Route
                    path="salesOrderReports"
                    element={<SalesOrderReports />}
                  />
                  <Route path="crm_stage_report" element={<CRMStageReport />} />
                  <Route
                    path="salesman_performance_report"
                    element={<SalesmanPerformanceReport />}
                  />
                  <Route
                    path="bankReconciliation"
                    element={<BankReconciliation />}
                  />
                  <Route
                    path="financialAnalysisReport"
                    element={<FinancialAnalysisReport />}
                  />
                  <Route
                    path="logisticsManagementDashboard"
                    element={<LogisticManagementDashboard />}
                  />
                  <Route path="salesDashboard" element={<SalesDashboard />} />
                  <Route path="/einvoicing" element={<EInvoicingDashboard />} />
                  {/* <Route
                    path="financeMainDashboard"
                    element={<FinanceMainDashboard />}
                  /> */}
                  <Route path="financeMainDashboard" element={<HomeNew />} />
                  <Route path="billAllocation" element={<BillAllocation />} />
                  <Route
                    path="billAllocationMultiple"
                    element={<BillAllocationMultiple />}
                  />
                  <Route path="vat_report" element={<VATReport />} />
                  <Route path="stock_report" element={<StockReport />} />
                  <Route
                    path="location_transfer"
                    element={<LocationTransfer />}
                  />
                  <Route
                    path="location_transfer_list"
                    element={<LocationTransferList />}
                  />
                  <Route
                    path="location_transfer"
                    element={<LocationTransfer />}
                  />
                  <Route
                    path="location_transfer_list"
                    element={<LocationTransferList />}
                  />
                  <Route
                    path="physical_stock_entry"
                    element={<PhysicalStockEntry />}
                  />
                  <Route
                    path="physical_stock_view"
                    element={<PhysicalStockView />}
                  />
                  <Route
                    path="budget_allocation"
                    element={<BudgetAllocation />}
                  />
                  <Route path="budget_analysis" element={<BudgetAnalysis />} />
                  <Route
                    path="asset_register_list"
                    element={<AssetRegisterList />}
                  />
                  <Route path="register_asset" element={<RegisterAsset />} />
                  <Route
                    path="projectsDashboard"
                    element={<ProjectsDashboard />}
                  />
                  <Route
                    path="contract_quot"
                    element={<ContractingQuotation />}
                  />
                  <Route path="price_updater" element={<PriceUpdater />} />
                  <Route path="price_manager" element={<PriceManager />} />
                  <Route path="unit_master" element={<UnitMaster />} />
                  <Route path="area_code_master" element={<AreaCodeMaster />} />
                  <Route path="category_master" element={<CategoryMaster />} />
                  <Route
                    path="subcategory_master"
                    element={<SubcategoryMaster />}
                  />
                  <Route path="currency_master" element={<CurrencyMaster />} />
                  <Route path="group_master" element={<GroupMaster />} />
                  <Route path="subgroup_master" element={<SubgroupMaster />} />
                  <Route path="salesman_master" element={<SalesmanMaster />} />
                  <Route path="location_master" element={<LocationMaster />} />
                  <Route
                    path="common_master_creation"
                    element={<CommonMasterCreation />}
                  />
                  <Route
                    path="quotation_report"
                    element={<QuotationReport />}
                  />
                  {/* Real Estate Module Start*/}
                  <Route
                    path="buildingRegister"
                    element={<BuildingRegister />}
                  />
                  <Route
                    path="tenancyContractRegister"
                    element={<TenancyContractRegister />}
                  />
                  <Route
                    path="tenancyContractList"
                    element={<TenancyContractList />}
                  />
                  {/* <Route path="rentalUnitDashboard" element={<RentalUnitDashboard />} /> */}
                  <Route
                    path="rentalUnitDashboard"
                    element={<RentalUnitDashboardWrapper />}
                  />
                  <Route path="tenantRegister" element={<TenantRegister />} />
                  <Route path="tenantCreation" element={<TenantCreation />} />
                  <Route
                    path="contractAnalysis"
                    element={<ContractAnalysis />}
                  />
                  <Route path="rsInspection" element={<RSInspection />} />
                  <Route path="rsDashboard" element={<RSDashboard />} />
                  <Route path="rsrv" element={<RSRV />} />
                  <Route
                    path="receiptRealEstate"
                    element={<ReceiptRealEstate />}
                  />
                  <Route path="newReceipt" element={<NewReceipt />} />
                  <Route
                    path="recieptPreviewRE"
                    element={<RecieptPreviewRE />}
                  />
                  <Route
                    path="settlementReciept"
                    element={<SettlementReciept />}
                  />
                  <Route
                    path="settlementPayment"
                    element={<SettlementPayment />}
                  />
                  <Route
                    path="vacancyLossAnalysis"
                    element={<VacancyLossAnalysis />}
                  />
                  <Route
                    path="maintenanceRegister"
                    element={<MaintenanceRegister />}
                  />
                  <Route
                    path="maintenanceRequestForm"
                    element={<MaintenanceRequestFormPage />}
                  />
                  <Route
                    path="preventiveMaintenance"
                    element={<PreventiveMaintenance />}
                  />
                  <Route
                    path="aiAssistant"
                    element={<AIAssistant />}
                  />

                  <Route
                    path="staffAssignments"
                    element={<StaffAssignments />}
                  />
                  <Route path="itemRequest" element={<ItemRequestPage />} />
                  <Route path="storeDashboard" element={<StoreDashboard />} />
                  <Route
                    path="teamManagementDashboard"
                    element={<TeamManagementDashboard />}
                  />
                  {/* Real Estate Module End*/}
                  {/* AutoParts Start */}
                  <Route
                    path="apDashboard"
                    element={<APDashboard />}
                  />
                  <Route
                    path="contactView"
                    element={<ContactView />}
                  />
                  <Route
                    path="contactRegistration"
                    element={<ContactRegistration />}
                  />
                  <Route
                    path="apEnquiryScreen"
                    element={<APEnquiryScreen />}
                  />
                  <Route
                    path="apWIP"
                    element={<APWIP />}
                  />
                  <Route
                    path="apItemCheck"
                    element={<APItemCheck />}
                  />
                  <Route
                    path="apItemCreation"
                    element={<APItemCreation />}
                  />

                  {/* AutoParts End*/}

{/* ----Garage--Pro--Routes----  */}
                  <Route path="gatePassIn" element={<GatePassIn />} />
                  <Route
                    path="ocrVehicleIntake"
                    element={<OcrVehicleIntake />}
                  />
                  <Route
                    path="instantCustomerHistory"
                    element={<InstantCustomerHistory />}
                  />
                  {/* ---enquiryDashboard--- */}
                  <Route path="/enquiryDashboard" element={<Outlet />}>
                    <Route
                      path="/enquiryDashboard"
                      element={<EnquiryDashboard />}
                    />
                    {/* <Route
                      path=":jno/choose-inspection/external-inspection"
                      element={<ExternalInspectionDashboard />}
                    /> */}
                  </Route>
                  {/* ---enquiryDashboard--- */}

                  {/* View-Inspection  */}
                  <Route
                    path="/open-enquiry-detail"
                    element={
                      <Outlet />
                    }
                  >
                    <Route path=":jno" element={<OpenEnquiryList />} />
                    {/* <Route path=":jno/worklog" element={<TechnicianWorklog />} />
                                <Route
                  path=":jno/download-jobcard"
                  element={<JobCardPreview />}
                />
                <Route path=":jno/reciept" element={<RegisterPayment />} />

                <Route path=":jno" element={<Outlet />}>
                  <Route
                    path="choose-inspection"
                    element={<ChooseInspection />}
                  />
                  <Route
                    path="choose-inspection/external-inspection"
                    // element={<ExternalInspection />}
                    element={<ExternalInspectionDashboard />}
                  />
                  <Route
                    path="choose-inspection/edit-external-inspection"
                    element={<EditExternalInspectionDashboard />}
                  />
                </Route>
                <Route
                  path=":jno/advance-payment"
                  element={<AdvancePayment />}
                />
                {/* <Route path=":jno/edit-jobcard-detail" element={<EditJobCardDetail />} /> */}

                    <Route path=":jno/edit-jobcard-detail" element={<EditJob />} />
                  </Route>
                  {/* View-Inspection  */}
                  {/* ---Camera--- */}

                  <Route
                    path="/camera"
                    element={
                      <Outlet />
                    }
                  >
                    <Route path=":jno" element={<Camera />} />
                  </Route>
                  {/* ---Camera--- */}


                  {/* ---Estimation--- */}

                  {/* old Estimation Form 
                  <Route 
                    path="/estimation"
                    element={
                      <Estimation />
                    }
                    /> */}

                  <Route
                    path="/estimationDashboard"
                    element={
                      <Outlet />
                    }
                  >
                    <Route
                      path="/estimationDashboard"
                      element={<EstimationDashboard />}
                    />
                    <Route
                      path=":jno/download-estimation"
                      element={<EstimationPreview />}
                    />
                    <Route
                      path=":jno/edit-estimation"
                      element={<EditEstimation />}
                    />
                    {/*  Choose inspection screen not required
                    <Route
                      path=":jno/choose-inspection"
                      element={<ChooseInspection />}
                    /> */}

                    <Route
                      path=":jno/choose-inspection/external-inspection"
                      element={<ExternalInspectionDashboard />}
                    />
                  </Route>

                  <Route
                    // path="/set-estimation/:jno"
                    path="/setEstimation/:jno"
                    element={
                      <SetEstimation />
                    }
                  />
                  {/* ---Estimation--- */}

                  {/* ---Job--- */}
                  <Route
                    path="/dashboard"
                    element={
                      <Dashboard />
                    }
                  />

                  <Route
                    path="/setJobcard/:jno"
                    element={
                      <SetJobCardForm />
                    }
                  />


                  {/* Open job card detail --------------- */}
                  <Route
                    path="/open-jobcard-detail"
                    element={
                      <Outlet />
                    }
                  >
                    <Route path=":jno" element={<OpenJobCardDetail />} />
                    <Route
                      path=":jno/download-estimation/:estno"
                      element={<EstimationPreview />}
                    />
                    <Route path=":jno/worklog" element={<TechnicianWorklog />} />
                    <Route
                      path=":jno/download-jobcard/:jno"
                      element={<JobCardPreview />}
                    />
                    <Route path=":jno/reciept" element={<RegisterPayment />} />

                    <Route path=":jno" element={<Outlet />}>
                      {/* Choose Inspection not needed! 
                      <Route
                        path="choose-inspection"
                        element={<ChooseInspection />}
                      /> */}
                      {/* <Route
                        path="choose-inspection/external-inspection"
                        // element={<ExternalInspection />}
                        element={<ExternalInspectionDashboard />}
                      /> */}
                      {/* <Route
                        path="choose-inspection/edit-external-inspection"
                        element={<EditExternalInspectionDashboard />}
                      /> */}
                    </Route>
                    <Route
                      path=":jno/advance-payment"
                      element={<AdvancePayment />}
                    />
                    {/* <Route path=":jno/edit-jobcard-detail" element={<EditJobCardDetail />} /> */}
                    <Route path=":jno/edit-jobcard-detail" element={<EditJob />} />
                  </Route>
                  {/* Open job card detail --------------- */}
                  {/* wip job card detail --------------- */}
                  <Route
                    path="/wip-jobcard-detail"
                    element={
                      <Outlet />
                    }
                  >
                    <Route path=":jno" element={<WorkInProgressDetails />} />
                    <Route
                      path=":jno/download-estimation/:estno"
                      element={<EstimationPreview />}
                    />
                    <Route path=":jno/worklog" element={<TechnicianWorklog />} />
                    <Route
                      path=":jno/download-jobcard"
                      element={<JobCardPreview />}
                    />
                    <Route path=":jno/reciept" element={<RegisterPayment />} />
                    <Route path=":jno" element={<Outlet />}>
                      {/* <Route
                        path="choose-inspection"
                        element={<ChooseInspection />}
                      /> */}
                      <Route
                        path="choose-inspection/external-inspection"
                        // element={<ExternalInspection />}
                        element={<ExternalInspectionDashboard />}
                      />
                      <Route
                        path="choose-inspection/edit-external-inspection"
                        element={<EditExternalInspectionDashboard />}
                      />
                    </Route>
                    <Route
                      path=":jno/advance-payment"
                      element={<AdvancePayment />}
                    />

                    {/* <Route path=":jno/edit-jobcard-detail" element={<EditJobCardDetail />} /> */}
                    <Route path=":jno/edit-jobcard-detail" element={<EditJob />} />
                  </Route>
                  {/* wip job card detail --------------- */}
                  {/* vehicle ready job card detail --------------- */}
                  <Route
                    path="/vehicle-ready-detail"
                    element={
                      <Outlet />
                    }
                  >
                    <Route path=":jno" element={<VehicleReadyDetails />} />
                    <Route
                      path=":jno/download-estimation/:estno"
                      element={<EstimationPreview />}
                    />
                    <Route path=":jno/worklog" element={<TechnicianWorklog />} />
                    <Route path=":jno/reciept" element={<RegisterPayment />} />
                    <Route
                      path=":jno/download-jobcard"
                      element={<JobCardPreview />}
                    />
                    <Route
                      path=":jno/download-invoice/:invoiceNumber"
                      element={<InvoicePreview />}
                    />
                    <Route path=":jno" element={<Outlet />}>
                      {/* <Route
                    path="choose-inspection"
                    element={<ChooseInspection />}
                  /> */}
                      <Route
                        path="choose-inspection/external-inspection"
                        // element={<ExternalInspection />}
                        element={<ExternalInspectionDashboard />}
                      />
                      <Route
                        path="choose-inspection/edit-external-inspection"
                        element={<EditExternalInspectionDashboard />}
                      />
                    </Route>
                    <Route
                      path=":jno/advance-payment"
                      element={<AdvancePayment />}
                    />
                    {/* <Route path=":jno/edit-jobcard-detail" element={<EditJobCardDetail />} /> */}
                    <Route path=":jno/edit-jobcard-detail" element={<EditJob />} />
                    <Route path=":jno/invoice" element={<Invoice />} />
                    <Route
                      path=":jno/edit-invoice/:invoiceNumber"
                      element={<EditInvoice />}
                    />
                    {/* <Route path=":jno/preview-invoice" element={<InvoicePreview />} /> */}
                  </Route>
                  {/* vehicle ready job card detail --------------- */}

                  {/* ---Job--- */}
                  {/* ---Parts Issue--- */}
                  <Route path="partsIssueDashboard" element={<PartsIssueDashboard />} />
                  <Route
                    path="/parts-open-jobcard-detail"
                    element={
                      <Outlet />
                    }
                  >

                    <Route path=":jno" element={<PartsOpenJobCardDetail />} />
                    <Route
                      path=":jno/download-jobcard"
                      element={<JobCardPreview />}
                    />
                    <Route path=":jno/parts-issue" element={<PartsIssue />} />
                  </Route>
                  {/* ---Parts Issue--- */}

                  {/* Other New Screens  */}

                  <Route
                    path="/workshopProductivityDashboard"
                    element={
                      <WorkshopProductivityDashboard />
                    }
                  />
                  <Route
                    path="teamManagement"
                    element={
                      <TeamManagement />
                    }
                  />
                  <Route path="teamAssignment" element={<TeamAssignment />} />
                  <Route
                    path="capacityPlanning"
                    element={<CapacityPlanning />}
                  />
                  <Route
                    path="technicianDamageReport"
                    element={<TechnicianDamageReport />}
                  />
                  <Route
                    path="salespersonCommissionReport"
                    element={<SalespersonCommissionReport />}
                  />
                  <Route
                    path="supervisorDashboard"
                    element={<SupervisorDashboard />}
                  />
                  <Route
                    path="accountantDashboard"
                    element={<AccountantDashboard />}
                  />
                  <Route
                    path="technicianDashboard"
                    element={<TechnicianDashboard />}
                  />
                  <Route
                    path="storeManagerDashboard"
                    element={<StoreManagerDashboard />}
                  />
                  <Route
                    path="testDriveDashboard"
                    element={<TestDriveDashboard />}
                  />
                  <Route
                    path="testDriveTracking"
                    element={<TestDriveTracking />}
                  />
                  <Route
                    path="deliveryManagement"
                    element={<DeliveryManagement />}
                  />
                  <Route
                    path="barCodeLinking"
                    element={<BarcodeLinking />}
                  />
                  <Route
                    path="mulkyatest"
                    element={<MulkiyaTest />}
                  />
     {/* --------Garage--Pro--Routes End--------  */}



                  {/* Stimulsoft section  start*/}
                  <Route
                    path="/all-company-report-list"
                    element={<ReportListScreen />}
                  />
                 
                  <Route
                    path="/report-viewer-screen"
                    element={<ReportViewerScreen />}
                  />
                  <Route
                    path="/report-editor-screen"
                    element={<ReportDesignerScreen />}
                  />
                  {/* Stimulsoft section  end*/}

                </Route>
              </Route>

              {/* Client Screen (public - no login / machine guard) */}
              <Route path="/view-status" element={<Outlet />}>
                <Route path=":StatusId" element={<ViewJobStatus />} />
                <Route
                  path=":StatusId/vehicle-order-details"
                  element={<VehicleOrderDetails />}
                />
                <Route
                  path=":StatusId/estimation"
                  element={<EstimationSection />}
                />
                <Route path=":StatusId/onInspection" element={<Inspection />} />
                <Route path=":StatusId/onInvoice" element={<InvoiceStatus />} />
              </Route>

              <Route
                path="machine_registration"
                element={<MachineRegistration />}
              />
              {/* <Route path="landing_page" element={<LandingPage />} /> */}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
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

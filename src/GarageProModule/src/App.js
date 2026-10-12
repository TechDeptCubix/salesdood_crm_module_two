import React from "react";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { ThemeProvider, CssBaseline } from "@mui/material";
import theme from "./theme";
import Layout from "./components/Layout/Layout";
import Dashboard from "./components/Pages/Dashboard";
import ChooseInspection from "./components/Features/ChooseInspection";
import ComprehensiveInspection from "./components/Features/Inspections/ComprehensiveInspection";
import StandardInspection from "./components/Features/Inspections/StandardInspection";
import OpenJobCardDetail from "./components/Features/JobCards/Open/OpenJobCardDetail";
import GarageSettings from "./components/Pages/GarageSettings";
import Reports from "./components/Pages/Reports";
import Inventory from "./components/Pages/Inventory";
import PurchaseOrder from "./components/Pages/InventoryItems/PurchaseOrder";
import CreatePurchaseOrder from "./components/Pages/InventoryItems/CreatePurchaseOrder";
import Accounts from "./components/Pages/Accounts";
import IncomeReport from "./components/Pages/ReportsItems/IncomeReport";
import ErrorPage from "./components/Pages/ErrorPage";
import TechnicianWorklog from "./components/Features/JobCards/Open/TechnicianWorklog";
import MechanicAssignment from "./components/Pages/MechanicAssignment";
import GarageUsers from "./components/Pages/GarageSettingsItems/GarageUsers";
import AddGarageUser from "./components/Pages/GarageSettingsItems/AddGarageUser";
import { AdvancePayment } from "./components/Features/JobCards/Open/AdvancePayment";
import JobCardsForm from "./components/Features/JobCards/JobCardsForm";
import LoginPage from "./components/Pages/Login";
import EditJob from "./components/Features/JobCards/Open/EditJob";
import ViewJobStatus from "./components/Pages/ViewJobStatus";
import PrivateRoutes from "./utils/PrivateRoutes";
import { AuthProvider } from "./utils/AuthProvider";
import VehicleOrderDetails from "./components/Pages/ViewJobStatusItems/VehicleOrderDetails";
import JobCardSection from "./components/Pages/ViewJobStatusItems/JobCardSection";
import Inspection from "./components/Pages/ViewJobStatusItems/Inspection";
import EstimationSection from "./components/Pages/ViewJobStatusItems/EstimationSection";
import InvoiceStatus from "./components/Pages/ViewJobStatusItems/Invoice";
import WorkInProgressDetails from "./components/Features/JobCards/WIP/WorkInProgressDetails";
import Camera from "./components/Features/Inspections/Camera/Camera";
import VehicleReadyDetails from "./components/Features/JobCards/VehicleReady/VehicleReadyDetails";
import RegisterPayment from "./components/Pages/RegisterPayment";
import ExternalInspectionDashboard from "./components/Features/Inspections/ExternalInspectionItems/ExternalInspectionDashboard";
import EditExternalInspectionDashboard from "./components/Features/Inspections/ExternalInspectionItems/EditExternalInspectionDashboard";
import Invoice from "./components/Pages/Invoice";
import EditInvoice from "./components/Pages/EditInvoice";
import InvoicePreview from "./components/Pages/InvoiceItems/InvoicePreview";
import TimeLoggingMechanic from "./components/Pages/MechanicAssignmentItems/TimeLoggingMechanic";
import WorkInProgress from "./components/Features/JobCards/WIP/WorkInProgress";
import VehicleReady from "./components/Features/JobCards/VehicleReady/VehicleReady";
import ExternalInspection from "./components/Features/Inspections/ExternalInspectionItems/ExternalInspection";
import Accessories from "./components/Features/Inspections/ExternalInspectionItems/Accessories/Accessories";
import EditExternalInspection from "./components/Features/Inspections/ExternalInspectionItems/EditExternalInspection";
import JobCardPreview from "./components/Pages/JobCardDownloadItems/JobCardPreview";
import Estimation from "./components/Pages/Estimation";
import Enquiry from "./components/Pages/Enquiry";

import EnquiryDashboard from "./components/Pages/EnquiryDashboard";
import EstimationDashboard from "./components/Pages/EstimationDashboard";
import OpenEnquiryList from "./components/Pages/EnquiryItems/OpenEnquiryList";
import SetEstimation from "./components/Pages/SetEstimation";
import SetJobCardsForm from "./components/Pages/SetJobCardForm";
import EstimationPreview from "./components/Pages/EstimationItems/EstimationDownloadItems/EstimationPreview";
import EditEstimation from "./components/Pages/EstimationItems/EditEstimation";
import BalanceSheet from "./components/Pages/ReportsItems/BalanceSheet2";
import ProfitAndLoss from "./components/Pages/ReportsItems/ProfitAndLoss";
import Statements from "./components/StatementsFolder/statements";
import BalanceSheetReport from "./components/BalanceSheet/BalanceSheetReport";
import ProfitAndLossReport from "./components/ProfitAndLoss/ProfitAndLossReport";
import PettyCash from "./components/PettyCashDirectory/PettyCash";
import PettyCashView from "./components/PettyCashDirectory/PettyCashView";
import Reciept from "./components/RecieptFolder/Reciept";
import RecieptView from "./components/RecieptFolder/RecieptView";
import Payment from "./components/PaymentFolder/Payment";
import PaymentView from "./components/PaymentFolder/PaymentView";
import TrialBalanceReport from "./components/TrialBalanceReport";
import InvoiceProfitAnalysisReport from "./components/InvoiceProfitAnalysis/InvoiceProfitAnalysisReport";
import StockReport from "./components/stock_report/StockReport";
import StockLedgerMovement from "./components/StockLedgerMovementDirectory/StockLedgerMovement";
import FinancialAnalysisReport from "./components/FinancialAnalysisReportDirectory/FinancialAnalysisReport";
// import { companyCode } from "./components/databaseName";
// import EditJobCardDetail from "./components/Features/JobCards/Open/EditJobCardDetail";
import VoucherAnalysis from "./components/VoucherAnalysisDirectory/VoucherAnalysis";
// new components

import PartsIssueDashboard from "./components/Pages/PartsIssueItems/PartsIssueDashboard.js";
import PartsOpenJobCardDetail from "./components/Pages/PartsIssueItems/PartsOpenjobCardDetail.js";
import PartsIssue from "./components/Pages/PartsIssue.js";


import WorkshopProductivityDashboard from "./components/Pages/WorkshopProductivityDashboardDirectory/WorkshopProductivityDashboard.js";
import TeamManagement from "./components/Pages/TeamManagement.js";
import TestDriveDashboard from "./components/Pages/TestDriveDirectory/TestDriveDashbaord.js";
import TestDriveTracking from "./components/Pages/TestDriveDirectory/TestDriveTracking.js";
import DeliveryManagement from "./components/Pages/TestDriveDirectory/DeliveryManagement.js";
import GatePassIn from "./components/Pages/gatePassDirectory/gatePassDashboard.js";
import OcrVehicleIntake from "./components/Pages/OCRVehicleIntakeDirectory/OCRVehicleIntake.js";
import InstantCustomerHistory from "./components/Pages/InstantCustomerHistoryDirectory/InstantCustomerHistory.js";
import TeamAssignment from "./components/Pages/TeamAssignmentDirectory/TeamAssignment.js";
import CapacityPlanning from "./components/Pages/CapacityPlanningDirectory/CapacityPlanning.js";
import TechnicianDamageReport from "./components/Pages/TechnicianDamageReportDirectory/TechnicianDamageReport.js";
import SalespersonCommissionReport from "./components/Pages/SalespersonCommisionReportDirectory/SalespersonCommisionReport.js";
import TechnicianDashboard from "./components/Pages/TechnicianDashboardDirectory/TechnicianDashboard.js";
import SupervisorDashboard from "./components/Pages/SupervisorDashboardDirectory/SupervisorDashboard.js";
import AccountantDashboard from "./components/Pages/AccountantsDashboardDirectory/AccountantsDashboard.js";
import StoreManagerDashboard from "./components/Pages/StoreManagerDashboardDirectory/StoreManagerDashboard.js";

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {/* <BrowserRouter basename="/orgin8_test"> 
      <BrowserRouter basename="/orgin8">*/}
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<LoginPage />} />
            {/* Client Screen  */}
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
            <Route element={<PrivateRoutes />}>
              {/* your private routes */}
              <Route
                path="*"
                element={
                  <Layout>
                    <ErrorPage />
                  </Layout>
                }
              />
              <Route
                path="/job-card"
                element={
                  <Layout>
                    <JobCardsForm />
                  </Layout>
                }
              />
              <Route
                path="/balanceSheet"
                element={
                  <Layout>
                    <BalanceSheet />
                  </Layout>
                }
              />
              <Route
                path="/balanceSheetReport"
                element={
                  <Layout>
                    <BalanceSheetReport />
                  </Layout>
                }
              />
              <Route
                path="/profitLoss"
                element={
                  <Layout>
                    <ProfitAndLoss />
                  </Layout>
                }
              />
              <Route
                path="/profitLossReport"
                element={
                  <Layout>
                    <ProfitAndLossReport />
                  </Layout>
                }
              />
              <Route
                path="/trialBalanceReport"
                element={
                  <Layout>
                    <TrialBalanceReport />
                  </Layout>
                }
              />
              <Route
                path="/invoiceProfitAnalysisReport"
                element={
                  <Layout>
                    <InvoiceProfitAnalysisReport />
                  </Layout>
                }
              />
              <Route
                path="/stockReport"
                element={
                  <Layout>
                    <StockReport />
                  </Layout>
                }
              />
              <Route
                path="/stockLedger"
                element={
                  <Layout>
                    <StockLedgerMovement />
                  </Layout>
                }
              />
              <Route
                path="/financialAnalysisReport"
                element={
                  <Layout>
                    <FinancialAnalysisReport />
                  </Layout>
                }
              />
              <Route
                path="/voucherAnalysis"
                element={
                  <Layout>
                    <VoucherAnalysis />
                  </Layout>
                }
              />
              <Route
                path="/workshopProductivityDashboard"
                element={
                  <Layout>
                    <WorkshopProductivityDashboard />
                  </Layout>
                }
              />
              <Route
                path="/pettyCash"
                element={
                  <Layout>
                    <PettyCash />
                  </Layout>
                }
              />
              <Route
                path="/pettyCashView"
                element={
                  <Layout>
                    <PettyCashView />
                  </Layout>
                }
              />
              <Route
                path="/receipt"
                element={
                  <Layout>
                    <Reciept />
                  </Layout>
                }
              />
              <Route
                path="/recieptView"
                element={
                  <Layout>
                    <RecieptView />
                  </Layout>
                }
              />
              <Route
                path="/payment"
                element={
                  <Layout>
                    <Payment />
                  </Layout>
                }
              />
              <Route
                path="/paymentView"
                element={
                  <Layout>
                    <PaymentView />
                  </Layout>
                }
              />
              <Route
                path="/voucher"
                element={
                  <Layout>
                    <PettyCashView />
                  </Layout>
                }
              />
              <Route
                path="/estimation"
                element={
                  <Layout>
                    <Estimation />
                  </Layout>
                }
              />
              <Route
                path="/statements"
                element={
                  <Layout>
                    <Statements />
                  </Layout>
                }
              />
              <Route
                // path="/set-estimation/:jno"
                path="/setEstimation/:jno"
                element={
                  <Layout>
                    <SetEstimation />
                  </Layout>
                }
              />
              <Route
                // path="/set-jobcard/:jno"
                path="/setJobcard/:jno"
                element={
                  <Layout>
                    <SetJobCardsForm />
                  </Layout>
                }
              />

              <Route
                path="teamManagement"
                element={
                  <Layout>
                    <TeamManagement />
                  </Layout>
                }
              />

              <Route
                path="gatePassIn"
                element={
                  <Layout>
                    <GatePassIn />
                  </Layout>
                }
              />
              <Route
                element={
                  <Layout>
                    <Outlet />
                  </Layout>
                }
              >
                <Route path="ocrVehicleIntake" element={<OcrVehicleIntake />} />
                <Route path="instantCustomerHistory" element={<InstantCustomerHistory />} />
                <Route path="teamAssignment" element={<TeamAssignment />} />
                <Route path="supervisorDashboard" element={<SupervisorDashboard />} />
                <Route path="accountantDashboard" element={<AccountantDashboard />} />
                <Route path="technicianDashboard" element={<TechnicianDashboard />} />
                <Route path="storeManagerDashboard" element={<StoreManagerDashboard />} />
                <Route path="capacityPlanning" element={<CapacityPlanning />} />
                <Route path="salespersonCommissionReport" element={<SalespersonCommissionReport />} />
                <Route path="technicianDamageReport" element={<TechnicianDamageReport />} />
                <Route
                  path="testDriveDashboard"
                  element={
                    <TestDriveDashboard />
                  }
                />
                <Route path="testDriveTracking" element={<TestDriveTracking />} />
                <Route
                  path="deliveryManagement"
                  element={<DeliveryManagement />}
                />
              </Route>
              <Route
                path="/partsIssueDashboard"
                element={
                  <Layout>
                    {/* <PartsIssue  /> */}
                    <PartsIssueDashboard />
                  </Layout>
                }
              />

              <Route
                path="/parts-open-jobcard-detail"
                element={
                  <Layout>
                    <Outlet />
                  </Layout>
                }
              >
                <Route path=":jno" element={<PartsOpenJobCardDetail />} />
                <Route
                  path=":jno/download-jobcard"
                  element={<JobCardPreview />}
                />
                <Route path=":jno/parts-issue" element={<PartsIssue />} />
              </Route>

              <Route
                path="/enquiry"
                element={
                  <Layout>
                    <Enquiry />
                  </Layout>
                }
              />

              <Route
                path="/camera"
                element={
                  <Layout>
                    <Outlet />
                  </Layout>
                }
              >
                <Route path=":jno" element={<Camera />} />
              </Route>

              <Route
                path="/dashboard"
                element={
                  <Layout>
                    <Dashboard />
                  </Layout>
                }
              />

              {/* <Route
                path="/enquiryDashboard"
                element={
                  <Layout>
                    <EnquiryDashboard />
                  </Layout>
                }
              /> */}
              <Route
                path="/enquiryDashboard"
                element={
                  <Layout>
                    <Outlet />
                  </Layout>
                }
              >
                <Route path="/enquiryDashboard" element={<EnquiryDashboard />} />
                <Route
                  path=":jno/choose-inspection/external-inspection"
                  element={<ExternalInspectionDashboard />}
                />
              </Route>

              <Route
                path="/estimationDashboard"
                element={
                  <Layout>
                    <Outlet />
                  </Layout>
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
                <Route
                  path=":jno/choose-inspection"
                  element={<ChooseInspection />}
                />

                <Route
                  path=":jno/choose-inspection/external-inspection"
                  element={<ExternalInspectionDashboard />}
                />
              </Route>

              <Route
                path="/comprehensive-inspection"
                element={
                  <Layout>
                    <ComprehensiveInspection />
                  </Layout>
                }
              />
              <Route
                path="/standard-inspection"
                element={
                  <Layout>
                    <StandardInspection />
                  </Layout>
                }
              />

              <Route
                path="/open-enquiry-detail"
                element={
                  <Layout>
                    <Outlet />
                  </Layout>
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

              <Route
                path="/open-jobcard-detail"
                element={
                  <Layout>
                    <Outlet />
                  </Layout>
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
              {/* <Route
  path=":estno/download-estimation"
  element={<EstimationPreview />}
/> */}
              <Route
                path="/wip-jobcard-detail"
                element={
                  <Layout>
                    <Outlet />
                  </Layout>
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
              <Route
                path="/vehicle-ready-detail"
                element={
                  <Layout>
                    <Outlet />
                  </Layout>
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
                <Route path=":jno/invoice" element={<Invoice />} />
                <Route
                  path=":jno/edit-invoice/:invoiceNumber"
                  element={<EditInvoice />}
                />
                {/* <Route path=":jno/preview-invoice" element={<InvoicePreview />} /> */}
              </Route>
              <Route
                path="/garage-settings"
                element={
                  <Layout>
                    <Outlet />
                  </Layout>
                }
              >
                <Route index element={<GarageSettings />} />
                <Route path="garage-users" element={<GarageUsers />} />
                <Route path="add-garage-users" element={<AddGarageUser />} />
              </Route>
              <Route
                path="/reports"
                element={
                  <Layout>
                    <Outlet />
                  </Layout>
                }
              >
                <Route index element={<Reports />} />
                <Route path="income" element={<IncomeReport />} />
              </Route>
              <Route
                path="/inventory"
                element={
                  <Layout>
                    <Inventory />
                  </Layout>
                }
              />
              <Route
                path="/purchase-order"
                element={
                  <Layout>
                    <Outlet />
                  </Layout>
                }
              >
                <Route index element={<PurchaseOrder />} />
                <Route path="create" element={<CreatePurchaseOrder />} />
              </Route>

              <Route
                path="/accounts"
                element={
                  <Layout>
                    <Accounts />
                  </Layout>
                }
              />
              <Route
                path="/mechanic-assignment"
                element={
                  <Layout>
                    <Outlet />
                  </Layout>
                }
              >
                <Route index element={<MechanicAssignment />} />
                {/* <Route
                  path="timelog-mechanic"
                  element={<TimeLoggingMechanic />}
                /> */}
              </Route>
              <Route
                path="*"
                element={
                  <Layout>
                    <ErrorPage />
                  </Layout>
                }
              />
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;

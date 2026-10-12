import React, { useEffect, useState } from "react";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import axios from "axios";
import { BASE_URL, companyCode } from "../databaseName";
import { useNavigate, useParams } from "react-router-dom";

const PartsIssueTable = () => {
  const [jobItems, setJobItems] = useState([]);
  const [partsItems, setPartsItems] = useState(null);
  const [issueQtys, setIssueQtys] = useState({});
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [noPartsMessage, setNoPartsMessage] = useState("Loading");
  const [submitting, setSubmitting] = useState(false);

  const { jno } = useParams();
  const jobNumber = jno;
  const navigate = useNavigate();

  useEffect(() => {
    fetchWorklogData();
    setTimeout(() => {
      setNoPartsMessage("There are no parts available in this job.");
    }, 800);
  }, []);

  const fetchWorklogData = async () => {
    try {
      const response = await axios(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOB_ITEMS&deptno=HO&JobNo=${jobNumber}&searchKey=NA`,
      );
      if (response.status === 200) {
        const data = response.data;
        setJobItems(data);
        const prtItems = data.filter((item) => item.Categ == "PARTS");
        setPartsItems(prtItems);
        const initialQtys = {};
        prtItems.forEach((p) => {
          initialQtys[p.MatCode] = p.REQ_QTY || 0;
        });
        setIssueQtys(initialQtys);
      }
    } catch (error) {
      console.error("Error fetching worklog data:", error);
    }
  };

  const handleQtyChange = (matCode, value) => {
    const num = Math.max(0, parseFloat(value) || 0);
    setIssueQtys((prev) => ({ ...prev, [matCode]: num }));
  };

  const handleSubmitRequest = async () => {
    const itemsToIssue = partsItems.filter(
      (p) => (issueQtys[p.MatCode] || 0) > 0
    );
    if (itemsToIssue.length === 0) {
      setSnackbarMessage("Enter issue quantity for at least one part.");
      setSnackbarSeverity("warning");
      setSnackbarOpen(true);
      return;
    }

    setSubmitting(true);
    const justtoday = new Date().toISOString().split("T")[0];

    const payload = {
      modeOp: "SAVE",
      invNo: 0, custAcc: "", invTotal: 0, invCost: 0,
      jvNum: "", comments: "", discAmt: 0, saleMan: "",
      lpoNo: "", doNo: 0, dueDate: justtoday, areaCode: "",
      type: "P", doData: "", qNo: 0, invType: "",
      userId: "", fdiscAmt: 0, costc: "", jobCode: jobNumber,
      invFcTota: 0, fc: "AED", awb: "", blno: "", pkg: "",
      rate2: 0, rate: 1, invCurr: "", suplCode: "", status: "",
      trRefno: "", payment: "", manuf: "", origin: "",
      shipment: "", delivery: "", packing: "", netwt: "",
      grosswt: "", insurance: "", custom: "", validity: "",
      foot1: "", frdet: "", fruPrice: 0, framt: 0,
      fob: "", repeat: "", comm: 0, datePaid: justtoday,
      commDue: 0, commPaid: 0, commP: 0, typeNo: "",
      paidAmt: 0, clientPd: "", tel: "", custref: "",
      terms: "", deptno: "HO", month: "", cashcred: "",
      invDate: justtoday, soNo: 0, sysDate: justtoday,
      commPdDt: justtoday, pump: "", slno: "", governor: "",
      feedpump: "", injector: "", starter: "", enginetype: "",
      dateProm: justtoday, dateDelvd: justtoday, invQty: 0,
      rcvdAmt: 0, time: "", labCharge: 0, othCharge: 0,
      s: "", m: 0, d: 0, e: 0, w: 0, wa: 0,
      pgroup: "", upd: "", doDate: justtoday, lpoDate: justtoday,
      vehicleno: "", drivername: "", delivSite: "",
      head1: "", cap: "",
      pissItems: itemsToIssue.map((p) => ({
        slno: "", code: p.MatCode || "", description: p.Remarks || "",
        locn: "", unit: "", qty: issueQtys[p.MatCode] || 0,
        billedAmt: 0, unitCost: 0, amount: 0,
        x: "", cntrl: "", fraction: 1, confirm: "",
        avlQty: p.Qty || 0, reqDep: "", reqNO: "",
      })),
      salesAccDesc: "", salesacc: "",
    };

    try {
      const res = await axios.post(
        `${BASE_URL}/api/PissueSingle?cmpCode=${companyCode}`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      if (res.status === 200) {
        localStorage.setItem("partsRequested_" + jobNumber, "true");
        setSnackbarMessage(`Material Request ${res.data.identity} submitted successfully!`);
        setSnackbarSeverity("success");
        setSnackbarOpen(true);
      }
    } catch (err) {
      console.error(err);
      setSnackbarMessage("Failed to submit Material Request.");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="max-w-[92vw] mx-auto px-4 py-6">
        <h2 className="px-4 text-base font-medium text-blue-800 mb-2">
          Parts Issue
        </h2>

        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-6">
          {partsItems?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 border-b">Code</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 border-b">Description</th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-700 border-b">Available Qty</th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-700 border-b bg-blue-50">Issue Qty</th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-700 border-b">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {partsItems.map((part, index) => {
                    const issueQty = issueQtys[part.MatCode] || 0;
                    const balance = Math.max(0, (part.Qty || 0) - issueQty);
                    return (
                      <tr key={part.MatCode || index} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 border-b">{part.MatCode}</td>
                        <td className="px-4 py-3 border-b">{part.Remarks}</td>
                        <td className="px-4 py-3 border-b text-center">{part.Qty || 0}</td>
                        <td className="px-4 py-3 border-b text-center bg-blue-50/50">
                          <input
                            type="number"
                            min="0"
                            max={part.Qty || 0}
                            value={issueQty}
                            onChange={(e) => handleQtyChange(part.MatCode, e.target.value)}
                            className="w-20 h-9 text-center border border-blue-300 bg-white rounded-md text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                          />
                        </td>
                        <td className="px-4 py-3 border-b text-center font-medium">{balance}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-gray-500">{noPartsMessage}</div>
          )}
        </div>

        {partsItems?.length > 0 && (
          <div className="flex justify-center items-center mb-6">
            <button
              onClick={handleSubmitRequest}
              disabled={submitting}
              className="bg-green-500 hover:bg-green-700 disabled:bg-green-300 text-white px-6 py-2.5 rounded-md text-sm font-medium transition-colors"
            >
              {submitting ? "Submitting..." : "Submit Parts Issue"}
            </button>
          </div>
        )}
      </div>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert severity={snackbarSeverity} variant="filled" sx={{ width: "100%" }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default PartsIssueTable;

import React, { useEffect, useState } from "react";
import HandymanIcon from "@mui/icons-material/Handyman";
import { ArrowBack, CheckCircle } from "@mui/icons-material";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import axios from "axios";
import { BASE_URL, companyCode } from "../databaseName";
import { useNavigate, useParams } from "react-router-dom";
import { useMediaQuery, useTheme } from "@mui/material";

const PartsIssueBackup2 = () => {
  const [jobItems, setJobItems] = useState([]);
  const [reqQty, setReqQty] = useState(0);
  const [serviceItems, setServiceItems] = useState(null);
  const [partsItems, setPartsItems] = useState(null);
  const [hasRequestedQty, setHasRequestedQty] = useState(false);

  const [selectedServiceCode, setSelectedServiceCode] = useState(null);
  const [technicianPopup, setTechnicianPopup] = useState(false);
  const [requestedParts, setRequestedParts] = useState([]);
  const { jno } = useParams();
  const jobNumber = jno;

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [noPartsMessage, setNoPartsMessage] = useState(null);

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  useEffect(() => {
    fetchWorklogData();
    setNoPartsMessage('Loading')
    setTimeout(() => {

      setNoPartsMessage('🚫 There are no parts available in this job.')
    }, 800)
  }, []);




  //   const getTechnicianJob = async (technician) => {
  //   try {
  //     setLoading(true);
  //     setError(null);
  //     const response = await axios.get(
  //       `${BASE_URL}/api/JobCard/${companyCode}?mode=ASSN_SERVLIST&deptno=HO&JobNo=NA&searchKey=${technician}`
  //     );
  //     if (response.status === 200) {
  //       setTechnicianJobData(response.data);
  //     } else {
  //       setError("Failed to fetch technician jobs");
  //     }
  //   } catch (error) {
  //     setError("Error fetching technician jobs");
  //     console.error("Error fetching technician jobs:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const fetchWorklogData = async () => {
    try {
      const response = await axios(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOB_ITEMS&deptno=HO&JobNo=${jobNumber}&searchKey=NA`
      );
      if (response.status === 200) {
        const data = response.data;
        console.log("Worklog Data:", data);
        setJobItems(data);
        setReqQty(data[0].REQ_QTY)
        const anyRequested = data.some((item) => item.REQ_QTY > 0);
        console.log("anyRequested:", anyRequested);
        // setReqQty(anyRequested)
        setHasRequestedQty(anyRequested);
      } else {
        console.error("Error fetching worklog data:", response.statusText);
      }
    } catch (error) {
      console.error("Error fetching worklog data:", error);
    }
  };


  useEffect(() => {
    if (jobItems?.length === 0) return;
    const servItems = jobItems.filter((item) => item.Categ == "SERVICE");
    setServiceItems(servItems);
    // setTechnicians(servItems);
    console.log("Service Items:", serviceItems);

    const prtItems = jobItems.filter((item) => item.Categ == "PARTS");
    setPartsItems(prtItems);
    console.log("Parts Items:", prtItems);
  }, [jobItems]);

  const onAssignTechnician = (serviceCode) => {
    setSelectedServiceCode(serviceCode);
    setTechnicianPopup(true);
  };

  const handleRequestPart = (part) => {
    console.log("Requesting part:");
    console.log("Requesting part:", part);
    // if (!part.REQ_QTY || part.REQ_QTY <= 0) return;

    // Prevent duplicates
    const alreadyRequested = requestedParts.find(
      (p) => p.MatCode === part.MatCode
    );
    if (alreadyRequested) return;

    setRequestedParts((prev) => [
      ...prev,
      {
        MatCode: part.MatCode,
        Remarks: part.Remarks,
        REQ_QTY: part.REQ_QTY,
      },
    ]);
  };

  const [userQuantity, setUserQuantity] = useState(null);
  const theme = useTheme();

  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const handleRequestedQuantityChange = (e, matCode) => {
    const newQty = parseFloat(e.target.value) || 0;

    console.log("partsItems:", partsItems);
    console.log("matCode:", matCode);

    const part = partsItems.find((p) => p.MatCode === matCode);
    console.log("part:", part);
    setUserQuantity(Number(part?.Qty));
    const maxQty = Number(part?.Qty) - Number(part?.REQ_QTY);
    console.log("maxQty:", maxQty);



    // if (newQty > part?.Qty) {
    // alert(`Request quantity cannot exceed available quantity (${part?.Qty})`);
    // setExceedModal(true)
    // return;
    // }

    // Update the quantity in requestedParts
    const updatedRequested = requestedParts.map((p) =>
      p.MatCode === matCode ? { ...p, REQ_QTY: newQty } : p
    );
    setRequestedParts(updatedRequested);

    // Reflect the change in main parts array
    const updatedParts = partsItems.map((p) =>
      p.MatCode === matCode ? { ...p, REQ_QTY: newQty } : p
    );
    setPartsItems(updatedParts);



  };

  ///////////////////////////////////////////
  //   function removeNBSP(value) {
  //   if (typeof value === 'string') {
  //     return value.replace(/\u00A0/g, ' ').trim(); // Remove NBSP and trim spaces
  //   }
  //   return value;
  // }

  // function sanitizePayload(obj) {
  //   if (Array.isArray(obj)) {
  //     return obj.map(sanitizePayload);
  //   } else if (typeof obj === 'object' && obj !== null) {
  //     const cleaned = {};
  //     for (const key in obj) {
  //       cleaned[key] = sanitizePayload(obj[key]);
  //     }
  //     return cleaned;
  //   }
  //   return removeNBSP(obj);
  // }

  const handleSubmitRequest = async () => {
    console.log("requestedParts", requestedParts);

    const justtoday = new Date().toISOString().split("T")[0];

    const payload = {
      modeOp: "SAVE",
      invNo: 0,
      custAcc: "",
      invTotal: 0,
      invCost: 0,
      jvNum: "",
      comments: "",
      discAmt: 0,
      saleMan: "",
      lpoNo: "",
      doNo: 0,
      dueDate: justtoday,
      areaCode: "",
      type: "P",
      doData: "",
      qNo: 0,
      invType: "",
      userId: "",
      fdiscAmt: 0,
      costc: "",
      jobCode: jobNumber, /////////////////
      invFcTota: 0,
      fc: "AED",
      awb: "",
      blno: "",
      pkg: "",
      rate2: 0,
      rate: 1,
      invCurr: "",
      suplCode: "",
      status: "",
      trRefno: "",
      payment: "",
      manuf: "",
      origin: "",
      shipment: "",
      delivery: "",
      packing: "",
      netwt: "",
      grosswt: "",
      insurance: "",
      custom: "",
      validity: "",
      foot1: "",
      frdet: "",
      fruPrice: 0,
      framt: 0,
      fob: "",
      repeat: "",
      comm: 0,
      datePaid: justtoday,
      commDue: 0,
      commPaid: 0,
      commP: 0,
      typeNo: "",
      paidAmt: 0,
      clientPd: "",
      tel: "",
      custref: "",
      terms: "",
      deptno: "HO",
      month: "",
      cashcred: "",
      invDate: justtoday,
      soNo: 0,
      sysDate: justtoday,
      commPdDt: justtoday,
      pump: "",
      slno: "",
      governor: "",
      feedpump: "",
      injector: "",
      starter: "",
      enginetype: "",
      dateProm: justtoday,
      dateDelvd: justtoday,
      invQty: 0,
      rcvdAmt: 0,
      time: "",
      labCharge: 0,
      othCharge: 0,
      s: "",
      m: 0,
      d: 0,
      e: 0,
      w: 0,
      wa: 0,
      pgroup: "",
      upd: "",
      doDate: justtoday,
      lpoDate: justtoday,
      vehicleno: "",
      drivername: "",
      delivSite: "",
      head1: "",
      cap: "",
      pissItems: requestedParts.map((p) => ({
        slno: "",
        code: p.MatCode || "",
        description: p.Remarks || "",
        locn: "",
        unit: "",
        qty: p.REQ_QTY || 0,
        billedAmt: 0,
        unitCost: 0,
        amount: 0,
        x: "",
        cntrl: "",
        fraction: 1,
        confirm: "",
        avlQty: userQuantity || 0,
        reqDep: "",
        reqNO: "",
      })),
      salesAccDesc: "",
      salesacc: "",
    };
    // const cleanPayload = sanitizePayload(payload);

    try {
      const res = await axios.post(
        `${BASE_URL}/api/PissueSingle?cmpCode=${companyCode}`,
        payload,
        // cleanPayload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (res.status === 200) {
        // const anyRequested = updatedParts?.some(item => item.REQ_QTY > 0);
        // setHasRequestedQty(anyRequested);
        setHasRequestedQty(true);

        console.log("Material Request submitted successfully!", res.data); //snackbar
        setSnackbarMessage(
          `Material Request ${res.data.identity} submitted successfully!`
        );
        setSnackbarSeverity("success");
        setSnackbarOpen(true);
        setRequestedParts([]);
      } else {
        console.log("Failed to submit Material Request!"); //snackbar
      }
    } catch (err) {
      console.error(err);
      setSnackbarMessage("Failed to submit Material Request.");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    }
  };
  const navigate = useNavigate()
  // const onBackClick = () => navigate("/partsIssueDashboard");
  const onBackClick = () => navigate("/partsIssueDashboard");

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-2xl flex items-center justify-center">
              <HandymanIcon className="text-orange-600 text-3xl" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Parts Issue Management</h1>
              <p className="text-gray-500">Job No: <span className="font-semibold text-gray-700">#{jno}</span></p>
            </div>
          </div>

          <button
            onClick={onBackClick}
            className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 transition-all active:scale-95 shadow-sm"
          >
            <ArrowBack />
            <span className="font-medium">Back</span>
          </button>
        </div>

        {/* Available Parts Section */}
        <div className="bg-white rounded-3xl shadow-lg overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-orange-500 to-amber-600 px-6 py-4 text-white">
            <h2 className="font-semibold text-lg">Available Parts</h2>
          </div>

          {partsItems?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100 border-b">
                    <th className="text-left py-4 px-6 font-semibold">Part Code</th>
                    <th className="text-left py-4 px-6 font-semibold">Description</th>
                    <th className="text-center py-4 px-6 font-semibold">Stock</th>
                    <th className="text-center py-4 px-6 font-semibold">Issued</th>
                    <th className="text-center py-4 px-6 font-semibold">Balance</th>
                    <th className="text-center py-4 px-6 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {partsItems.map((part, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-6 font-mono text-sm">{part.MatCode}</td>
                      <td className="py-4 px-6 text-gray-700">{part.Remarks}</td>
                      <td className="py-4 px-6 text-center font-medium">{part.Qty}</td>
                      <td className="py-4 px-6 text-center text-orange-600 font-medium">{part.REQ_QTY || 0}</td>
                      <td className="py-4 px-6 text-center font-medium text-emerald-600">
                        {part.Qty - (part.REQ_QTY || 0)}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <button
                          onClick={() => handleRequestPart(part)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-xl text-sm font-medium transition-all active:scale-95"
                        >
                          Request
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-gray-500">
              {noPartsMessage}
            </div>
          )}
        </div>

        {/* Requested Parts Section */}
        {requestedParts?.length > 0 && (
          <div className="bg-white rounded-3xl shadow-lg overflow-hidden mb-8">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 text-white flex items-center justify-between">
              <h2 className="font-semibold text-lg">Requested Parts</h2>
              <CheckCircle className="text-xl" />
            </div>

            <div className="overflow-x-auto p-6">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left pb-3 font-semibold">Part Code</th>
                    <th className="text-left pb-3 font-semibold">Description</th>
                    <th className="text-center pb-3 font-semibold">Request Qty</th>
                  </tr>
                </thead>
                <tbody>
                  {requestedParts.map((req, i) => (
                    <tr key={i} className="border-b">
                      <td className="py-4 font-mono">{req.MatCode}</td>
                      <td className="py-4 text-gray-700">{req.Remarks}</td>
                      <td className="py-4">
                        <input
                          type="number"
                          value={req.REQ_QTY}
                          onChange={(e) => handleRequestedQuantityChange(e, req.MatCode)}
                          className="w-24 text-center border border-gray-300 rounded-lg py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-6 border-t flex justify-center">
              <button
                onClick={handleSubmitRequest}
                className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-3.5 rounded-2xl font-semibold text-lg transition-all active:scale-95 shadow-lg"
              >
                Submit Material Request
              </button>
            </div>
          </div>
        )}

        {/* Already Issued Parts */}
        {hasRequestedQty && (
          <div className="bg-white rounded-3xl shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b bg-gray-50">
              <h2 className="font-semibold text-lg">Issued Parts</h2>
            </div>
            <div className="overflow-x-auto p-6">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left pb-3 font-semibold">Part Code</th>
                    <th className="text-left pb-3 font-semibold">Description</th>
                    <th className="text-center pb-3 font-semibold">Requested Qty</th>
                  </tr>
                </thead>
                <tbody>
                  {partsItems?.filter((p) => p.REQ_QTY > 0)
                    .map((part, i) => (
                      <tr key={i} className="border-b">
                        <td className="py-4 font-mono">{part.MatCode}</td>
                        <td className="py-4 text-gray-700">{part.Remarks}</td>
                        <td className="py-4 text-center font-semibold text-orange-600">
                          {part.REQ_QTY}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Snackbar */}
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

export default PartsIssueBackup2;
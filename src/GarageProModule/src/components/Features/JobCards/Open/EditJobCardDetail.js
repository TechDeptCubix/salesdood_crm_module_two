import React, { useEffect, useState, useRef } from "react";
import { TextField, MenuItem, Button, IconButton } from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { useParams } from "react-router-dom";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import axios from "axios";
import { BASE_URL, companyCode } from "../../../databaseName";
import useJobList from "../../../Hooks/useJobList";


// const EditJobCardDetail = ({ jobCardData }) => {
const EditJobCardDetail = () => {
  // const [formData, setFormData] = useState(null);
  const plateNumberRef = useRef(null);
  const [value, setValue] = useState(dayjs());
  const { jno } = useParams();
  const { jobList, error, loading } = useJobList();

  const jobCardData = jobList?.find((job) => job.Jno === jno) || {
    Customer: "",
    Mobile: "",
    Job_Total: "",
    Regno: "",
    vinNumber: "",
    chassisNumber: "",
    vehicleBrand: "",
    Model: "",
    vehicleModelYear: "",
    numberOfCylinders: "",
    engineCapacity: "",
    vehicleColor: "",
    insuranceProvider: "",
    purchaseDate: null,
    insuranceExpiryDate: null,
    odometerReading: "",
    fuelLevel: "",
  };

  const [formData, setFormData] = useState(jobCardData);
  const [jobCardDetails, setJobCardDetails] = useState(null);
  const [accountToPass, setAccountToPass] = useState("00000000");

  useEffect(() => {
    fetchJobCardData();
    setFormData(jobCardData);
  }, [jobCardData]);

  const fetchJobCardData = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=EDIT_CALL&deptno=HO&JobNo=${jno}&searchKey=NA`,
        // `${BASE_URL}/api/JobCard/${companyCode}?mode=EDIT_CALL_ENQ&deptno=HO&JobNo=${jno}&searchKey=NA`,
      );

      const data = response.data;
      console.log("Raw API response:", data);

      // Extract and transform the data
      const transformedData = transformJobCardData(data);
      setJobCardDetails(transformedData);
      console.log("Transformed job card data", transformedData);
      setFormData(transformedData);
    } catch (error) {
      console.error("Error fetching job card in edit data:", error);
    }
  };

  // Helper function to transform the API response
  const transformJobCardData = (apiData) => {
    try {
      if (!apiData || apiData.length === 0) return {};

      const jsonKey = "JSON_F52E2B61-18A1-11d1-B105-00805F49916B";
      const parsedData = JSON.parse(apiData[0][jsonKey]);
      // Parse the JSON string from the response
      // const parsedData = JSON.parse(apiData[0].JSON_F52E2B61-18A1-11d1-B105-00805F49916B);

      if (!parsedData.jobs || parsedData.jobs.length === 0) return {};

      const job = parsedData.jobs[0];
      setAccountToPass(job.account?.trim());

      // Map to your form data structure
      return {
        jobNumber: job.jno?.trim() || "",
        account: job.account?.trim() || "",
        accountDescription: job.accdesc?.trim() || "",
        telephone: job.tel?.trim() || "",
        mobile: job.mobile?.trim() || "",
        jobDate: job.jdate || "",
        department: job.deptno?.trim() || "",
        jobSerial: job.jserial || 0,
        dueDate: job.due_date || "",
        invoiceTotal: job.inv_total || 0,
        advanceAmount: job.adv_amount || 0,
        status: job.status?.trim() || "",
        vehicleMake: job.MAKE?.trim() || "",
        vehicleModel: job.MODEL?.trim() || "",
        vehicleYear: job.YEAR?.trim() || "",
        mileage: job.MILEAGE?.trim() || "",
        plateNumber: job.REGNO?.trim() || "",
        chasisNumber: job.CHASSIS?.trim() || "",
        serviceAdvisor: job.SERVICEADV?.trim() || "",
        labourTRN: job.trn?.trim() || "",
        comments: job.comments?.trim() || "",
        policyNumber: job.POLICYNO?.trim() || "",
        claimNumber: job.CLAIMNO?.trim() || "",
        vinNumber: job.BIN?.trim() || "",
        serviceCode: job.SCODE?.trim() || "",
        serviceName: job.SNAME?.trim() || "",
        // Add other fields as needed
      };
    } catch (error) {
      console.error("Error transforming job card data:", error);
      return {};
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (date, field) => {
    setFormData((prev) => ({ ...prev, [field]: date }));
  };
  ////////////////////////////////////////////////

  const mapLocalToApiFormat = (data) => {
    console.log("Mapping data to API format", data);
    const justtoday = new Date().toISOString();

    return {
      mode: "EDIT",
      account: accountToPass || "00000000",
      address1: "",
      address2: "",
      address3: "",
      phone: data.Mobile || "",
      fax: "",
      address4: "",
      msg: "",
      ref: "",
      sub: "",
      // trDate: "",
      trDate: "2025-04-15T06:59:44.964Z",
      // date: "",
      date: "2025-04-15T06:59:44.964Z",
      remark: "",
      email: data.customerEmail || "",
      country: "",
      salesman: "",
      deptCode: "HO",
      areaCode: "",
      street: "",
      additionalStreet: "",
      buildingNo: "",
      additionalNo: "",
      city: "",
      state: "",
      countryCode: "",
      district: "",
      occupation: "",
      organisation: "",
      message1: "",
      customerGrp: "",
      customerTag: "",
      additionalInfo: "",
      b2B: "",
      custConsent: "",
      accDesc: data.Customer || "",
      accType: "",
      currency: "",
      openBal: 0,
      trn: "",
      terms: "",
      crLimit: 0,
      dueDays: 0,
      crMethod: "",
      grade: "",
      active: "",
      plateNo: data.licensePlate || "",
      vinNo: data.vinNumber || "",
      chassisNo: data.chassisNumber || "",
      model: data.vehicleModel || "",
      make: data.vehicleBrand || "",
      year: data.vehicleModelYear || "",
      noCylinder: data.numberOfCylinders || "",
      engCapacity: data.engineCapacity || "",
      color: data.vehicleColor || "",
      engineNumber: "",
      insuranceProvider: data.insuranceProvider || "",
      taxNo: "",
      insuranceAddr: "",
      // purchaseDate: "2025-04-15T06:59:44.964Z",
      // purchaseDate: "",
      purchaseDate: data.purchaseDate || justtoday,
      registrationCertificate: "",
      // policyNumber: 0,
      // policyNumber: "",
      policyNumber: data.policyNumber || "",
      // insuranceExpiryDate: "",
      insuranceExpiryDate: data.insuranceExpiryDate || justtoday,
      insuranceDocument: "",
      // registrationCertificate: data.registrationCertificate || "",

      jno: data.Jno || "",
      invTotal: data.Job_Total || 0,
      advAmount: 0,
      disc_amt:  0,
      Odometer: "",
      fuelLevel: data.fuelLevel || "",
      jobDetails: [
        {
          slno: "",
          matCode: "",
          matName: "",
          categ: "",
          qty: 0,
          price: 0,
          amt: 0,
          remarks: "",
        },
      ],
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleUpdate();
  };

  const handleUpdate = async () => {
    if (!formData) return alert("No form data to update!");

    const formDataPayload = mapLocalToApiFormat(formData);

    try {
      const response = await axios.post(
        `${BASE_URL}/api/JobCard?CmpCode=${companyCode}`,
        formDataPayload,
        { headers: { "Content-Type": "application/json" } }
      );
      const data = response.data;
      console.log("Updated job ", data);
      alert("Job card updated successfully!");
    } catch (error) {
      console.error("Error while updating job card!", error);
      alert("Something went wrong while updating the job card.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 bg-white p-6 rounded shadow-md min-h-screen "
    >
      <h2 className="text-xl font-semibold mb-4">Edit Job Card</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <TextField
          label="Advance Amount"
          name="advanceAmount"
          variant="standard"
          // value={formData?.Regno || ""}
          value={jobCardDetails?.advanceAmount || ""}
          onChange={handleChange}
        />

        <TextField
          label="License Plate No"
          name="licensePlate"
          variant="standard"
          // value={formData?.Regno || ""}
          value={jobCardDetails?.plateNumber || ""}
          onChange={handleChange}
          inputRef={plateNumberRef}
          // required
        />

        <TextField
          label="VIN Number"
          name="vinNumber"
          variant="standard"
          // value={formData?.vinNumber || ""}
          value={jobCardDetails?.vinNumber || ""}
          onChange={handleChange}
        />

        <TextField
          label="Chassis Number"
          name="chassisNumber"
          variant="standard"
          // value={formData?.chassisNumber || ""}
          value={jobCardDetails?.chasisNumber || ""}
          onChange={handleChange}
        />

        <TextField
          label="Claim Number"
          name="claimNumber"
          variant="standard"
          // value={formData?.chassisNumber || ""}
          value={jobCardDetails?.claimNumber || ""}
          onChange={handleChange}
        />

        <TextField
          label="Comments"
          name="comments"
          variant="standard"
          // value={formData?.chassisNumber || ""}
          value={jobCardDetails?.comments || ""}
          onChange={handleChange}
        />

        <TextField
          label="Department"
          name="department"
          variant="standard"
          // value={formData?.chassisNumber || ""}
          value={jobCardDetails?.department || ""}
          onChange={handleChange}
        />

        <TextField
          label="Due Date"
          name="dueDate"
          variant="standard"
          // value={formData?.chassisNumber || ""}
          value={jobCardDetails?.dueDate || ""}
          onChange={handleChange}
        />

        <TextField
          label="Invoice Total"
          name="invoiceTotal"
          variant="standard"
          // value={formData?.chassisNumber || ""}
          value={jobCardDetails?.invoiceTotal || ""}
          onChange={handleChange}
        />

        <TextField
          label="Job Date"
          name="jobDate"
          variant="standard"
          // value={formData?.chassisNumber || ""}
          value={jobCardDetails?.jobDate || ""}
          onChange={handleChange}
        />

        <TextField
          label="job Number"
          name="jobNumber"
          variant="standard"
          // value={formData?.chassisNumber || ""}
          value={jobCardDetails?.jobNumber || ""}
          onChange={handleChange}
        />

        <TextField
          label="job Serial"
          name="jobSerial"
          variant="standard"
          // value={formData?.chassisNumber || ""}
          value={jobCardDetails?.jobSerial || ""}
          onChange={handleChange}
        />

        <TextField
          label="Mileage"
          name="mileage"
          variant="standard"
          // value={formData?.chassisNumber || ""}
          value={jobCardDetails?.mileage || ""}
          onChange={handleChange}
        />

        <TextField
          label="Vehicle Brand"
          name="vehicleBrand"
          variant="standard"
          // value={formData?.vehicleBrand || ""}
          value={jobCardDetails?.vehicleMake || ""}
          onChange={handleChange}
          // required
        />

        <TextField
          label="Vehicle Model"
          name="vehicleModel"
          variant="standard"
          // value={formData?.Model || ""}
          value={jobCardDetails?.vehicleModel || ""}
          onChange={handleChange}
          // required
        />

        <TextField
          label="Vehicle Model Year"
          name="vehicleModelYear"
          variant="standard"
          // value={formData?.vehicleModelYear || ""}
          value={jobCardDetails?.vehicleYear || ""}
          onChange={handleChange}
        />

        <TextField
          label="Number of Cylinders"
          name="numberOfCylinders"
          variant="standard"
          // value={formData?.numberOfCylinders || ""}
          value={jobCardDetails?.vehicleYear || ""}
          onChange={handleChange}
        />

        <TextField
          label="Engine Capacity (cc)"
          name="engineCapacity"
          variant="standard"
          // value={formData?.engineCapacity || ""}
          value={jobCardDetails?.vehicleYear || ""}
          onChange={handleChange}
        />

        <TextField
          label="Vehicle Color"
          name="vehicleColor"
          variant="standard"
          value={formData?.vehicleColor || ""}
          onChange={handleChange}
        />
        <TextField
          label="Engine Number"
          name="engineNumber"
          variant="standard"
          value={jobCardDetails?.engineNumber || ""}
          onChange={handleChange}
        />

        <TextField
          label="Insurance Provider"
          name="insuranceProvider"
          variant="standard"
          value={formData?.insuranceProvider || ""}
          onChange={handleChange}
        />

        <TextField
          label="Insurer Tax No."
          name="insurerTaxNo"
          variant="standard"
          value={jobCardDetails?.insurerTaxNo || ""}
          onChange={handleChange}
        />

        <TextField
          label="Insurer Address"
          name="insurerAddress"
          variant="standard"
          value={jobCardDetails?.insurerAddress || ""}
          onChange={handleChange}
        />

        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker
            label="Purchase Date"
            value={formData?.purchaseDate || null}
            onChange={(newDate) => handleDateChange(newDate, "purchaseDate")}
            renderInput={(params) => <TextField {...params} />}
          />
        </LocalizationProvider>

        <TextField
          label="Policy Number"
          name="policyNumber"
          variant="standard"
          value={jobCardDetails?.policyNumber || ""}
          onChange={handleChange}
        />

        <TextField
          label="Service Advisor"
          name="serviceAdvisor"
          variant="standard"
          value={jobCardDetails?.serviceAdvisor || ""}
          onChange={handleChange}
        />

        <TextField
          label="Service Code"
          name="serviceCode"
          variant="standard"
          value={jobCardDetails?.serviceCode || ""}
          onChange={handleChange}
        />

        <TextField
          label="Service Name"
          name="serviceName"
          variant="standard"
          value={jobCardDetails?.serviceName || ""}
          onChange={handleChange}
        />

        <TextField
          label="Status"
          name="status"
          variant="standard"
          value={jobCardDetails?.status || ""}
          onChange={handleChange}
        />

        <TextField
          label="Odometer Reading (KM)"
          name="odometerReading"
          variant="standard"
          value={formData?.odometerReading || ""}
          onChange={handleChange}
        />

        <TextField
          label="Fuel Level"
          name="fuelLevel"
          variant="standard"
          value={formData?.fuelLevel || ""}
          onChange={handleChange}
        />

        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker
            label="Insurance Expiry Date"
            value={formData?.insuranceExpiryDate || null}
            onChange={(newDate) =>
              handleDateChange(newDate, "insuranceExpiryDate")
            }
            renderInput={(params) => <TextField {...params} />}
          />
        </LocalizationProvider>

        {/* <TextField
          label="Total Amount"
          name="totalAmount"
          variant="standard"
          // value={formData?.Job_Total || ""}
          value={jobCardDetails?.invoiceTotal || ""}
          onChange={handleChange}
          /> */}

        <TextField
          label="Customer Name"
          variant="standard"
          name="customerName"
          // value={formData?.Customer || ""}
          value={jobCardDetails?.accountDescription || ""}
          onChange={handleChange}
        />

        <TextField
          label="Customer Mobile"
          name="customerMobile"
          variant="standard"
          // value={formData?.Mobile || ""}
          value={jobCardDetails?.mobile || ""}
          onChange={handleChange}
        />

        <TextField
          label="Additional Number"
          name="additionalNumber"
          variant="standard"
          value={jobCardDetails?.additionalNumber || ""}
          onChange={handleChange}
        />

        <TextField
          label="Email"
          name="email"
          variant="standard"
          value={jobCardDetails?.email || ""}
          onChange={handleChange}
        />

        <TextField
          label="Address"
          name="address"
          variant="standard"
          value={jobCardDetails?.address || ""}
          onChange={handleChange}
        />

        <TextField
          label="Street"
          name="street"
          variant="standard"
          value={jobCardDetails?.street || ""}
          onChange={handleChange}
        />

        <TextField
          label="Additional Street"
          name="additionalStreet"
          variant="standard"
          value={jobCardDetails?.additionalStreet || ""}
          onChange={handleChange}
        />

        <TextField
          label="Building Number"
          name="buildingNumber"
          variant="standard"
          value={jobCardDetails?.buildingNumber || ""}
          onChange={handleChange}
        />

        <TextField
          label="City"
          name="city"
          variant="standard"
          value={jobCardDetails?.city || ""}
          onChange={handleChange}
        />

        <TextField
          label="Postal Code"
          name="postalCode"
          variant="standard"
          value={jobCardDetails?.postalCode || ""}
          onChange={handleChange}
        />

        <TextField
          label="Province/State"
          name="provinceState"
          variant="standard"
          value={jobCardDetails?.provinceState || ""}
          onChange={handleChange}
        />

        <TextField
          label="Country Code"
          name="countryCode"
          variant="standard"
          value={jobCardDetails?.countryCode || ""}
          onChange={handleChange}
        />

        <TextField
          label="District/Neighbourhood"
          name="districtNeighbourhood"
          variant="standard"
          value={jobCardDetails?.districtNeighbourhood || ""}
          onChange={handleChange}
        />

        <TextField
          label="Labour TRN"
          name="labourTRN"
          variant="standard"
          value={jobCardDetails?.labourTRN || ""}
          onChange={handleChange}
        />

        <TextField
          label="Occupation"
          name="occupation"
          variant="standard"
          value={jobCardDetails?.occupation || ""}
          onChange={handleChange}
        />

        <TextField
          label="Organisation"
          name="organisation"
          variant="standard"
          value={jobCardDetails?.organisation || ""}
          onChange={handleChange}
        />

        <TextField
          label="Reference"
          name="reference"
          variant="standard"
          value={jobCardDetails?.reference || ""}
          onChange={handleChange}
        />

        <TextField
          label="Customer Tag"
          name="customerTag"
          variant="standard"
          value={jobCardDetails?.customerTag || ""}
          onChange={handleChange}
        />

        <TextField
          label="Customer Group"
          name="customerGroup"
          variant="standard"
          value={jobCardDetails?.customerGroup || ""}
          onChange={handleChange}
        />
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <Button variant="contained" color="primary" type="submit">
          Save Changes
        </Button>
        <Button variant="outlined" onClick={() => setFormData(jobCardData)}>
          Reset
        </Button>
      </div>
    </form>
  );
};

export default EditJobCardDetail;

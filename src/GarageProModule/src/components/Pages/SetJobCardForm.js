import React, { useState, useRef, useEffect } from "react";
import ServiceLogo from "../../assets/car-service-logo.webp";
import dayjs from "dayjs";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import DriveEtaIcon from "@mui/icons-material/DriveEta";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import NumbersIcon from "@mui/icons-material/Numbers";
import BuildIcon from "@mui/icons-material/Build";
import GroupIcon from "@mui/icons-material/Group";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import LabelIcon from "@mui/icons-material/Label";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import PrecisionManufacturingIcon from "@mui/icons-material/PrecisionManufacturing";
import SettingsIcon from "@mui/icons-material/Settings";
import SpeedIcon from "@mui/icons-material/Speed";
import ColorLensIcon from "@mui/icons-material/ColorLens";
import BusinessIcon from "@mui/icons-material/Business";
import ReceiptIcon from "@mui/icons-material/Receipt";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import DescriptionIcon from "@mui/icons-material/Description";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import HomeIcon from "@mui/icons-material/Home";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import MarkunreadMailboxIcon from "@mui/icons-material/MarkunreadMailbox";
import MapIcon from "@mui/icons-material/Map";
import PublicIcon from "@mui/icons-material/Public";
import WorkIcon from "@mui/icons-material/Work";
import InfoIcon from "@mui/icons-material/Info";
import axios from "axios";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";

import {
  customerGroups,
  customerTags,
  modelYears,
  vehicleBrands,
  vehicleModels,
} from "../Data/DummyData";

import PartsGrid from "../Features/JobCards/PartsGrid";
import { BASE_URL, companyCode } from "../databaseName";

const SetJobCardsForm = () => {
  const [value, setValue] = useState(dayjs());
  const [searchBrand, setSearchBrand] = useState();
  const { jno } = useParams();
  const [accountToPass, setAccountToPass] = useState("");
  const [externalInspectionCode, setExternalInspectionCode] = useState("");

  const [openSuccess, setOpenSuccess] = useState(false);
  const [openError, setOpenError] = useState(false);

  const [formData, setFormData] = useState({
    jno: "",
    REGNO: "",
    MAKE: "",
    MODEL: "",
    YEAR: "",
    CHASSIS: "",
    Engine_Number: "",
    Eng_Capacity: "",
    No_Cylinder: "",
    VehicleColor: "",
    InsuranceProvider: "",
    InsurerAddress: "",
    InsurerTaxNo: "",
    Purchase_Date: null,
    due_date: null,
    mobile: "",
    accdesc: "",
    trn: "",
    account: "",
    reference: "",
    CustomerGrp: "",
    CustomerTag: "",
  });

  const [parts, setParts] = useState([]);

  useEffect(() => {
    fetchJobCardData();
  }, []);

  useEffect(() => {
    setb2bChecked(formData.B2B === "Yes");
  }, [formData.B2B]);

  useEffect(() => {
    setCustomerConsentChecked(formData.CustomerConsent === "Yes");
  }, [formData.CustomerConsent]);

  const fetchJobCardData = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}/EDIT_CALL_EST?deptno=HO&JobNo=${jno}`,
      );

      const data = response.data;
      console.log("Raw API response:", data.jobs[0]);
      setExternalInspectionCode(data.jobs[0]?.externalinsp);

      if (data.jobs && data.jobs[0]) {
        setFormData(data.jobs[0]);
      }
    } catch (error) {
      console.error("Error fetching job card in edit data:", error);
    }
  };

  console.log("FormData from API:", formData);
  console.log("FormData CustomerTag from API:", formData.CustomerTag);

  useEffect(() => {
    if (formData?.transactions) {
      const initialParts = formData.transactions.map((transaction) => ({
        item: transaction.matcode,
        description: transaction.remarks || "",
        category: transaction.categ || "",
        quantity: transaction.qty,
        price: transaction.price,
      }));
      setParts(initialParts);
    }

    if (formData && formData.account) {
      setAccountToPass(formData.account);
    }
  }, [formData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const justtoday = new Date().toISOString().split("T")[0];

  const mapLocalToApiFormat = (data) => {
    console.log("Mapping data to API format", data);

    return {
      mode: "NEW",
      account: accountToPass || "",
      msg: data.msg || "",
      address1: "",
      address2: data.Address || "",
      address3: data.Street || "",
      phone: data.mobile || "",
      hasWhatsapp: data.hasWhatsapp + "",
      hasAdditionalWhatsapp: data.hasAdditionalWhatsapp + "",
      fax: data.LPO_NO || "",
      address4: "",
      ref: data.referralSource || "",
      sub: data.LPO_NO || "",
      date: justtoday,
      trDate: jobCardDate,
      remark: "",
      email: data.Email || "",
      country: "",
      salesman: "",
      deptCode: "HO",
      street: "",
      areaCode: data.PostalCode || "",
      additionalStreet: data.AdditionalStreet || "",
      buildingNo: data.BuildingNo || "",
      additionalNo: data.AdditionalNo || "",
      city: data.City || "",
      state: data.Province_State || "",
      countryCode: data.CountryCode || "",
      district: data.District_Neighbourhood || "",
      occupation: data.Occupation || "",
      organisation: data.Organisation || "",
      message1: "",
      customerGrp: selectedCustomerGroup || "",
      customerTag: "",
      additionalInfo: data.additionalInformation || "",
      b2B: data.b2bCustomer || "",
      custConsent: data.customerConsent || "",
      accDesc: data.accdesc || "",
      accType: "",
      currency: "",
      openBal: 0,
      trn: data.trn || "",
      terms: "",
      crLimit: 0,
      dueDays: 0,
      crMethod: "",
      grade: "",
      active: "",
      plateNo: data.REGNO || "",
      vinNo: data.Vin_NO || "",
      chassisNo: data.CHASSIS || "",
      model: data.MODEL || "",
      make: data.MAKE || "",
      year: String(data.YEAR ?? ""),
      noCylinder: String(data.No_Cylinder ?? ""),
      engCapacity: data.Eng_Capacity || "",
      color: data.VehicleColor || "",
      engineNumber: String(data.Engine_Number ?? ""),
      insuranceProvider: data.InsuranceProvider || "",
      taxNo: data.InsurerTaxNo || "",
      insuranceAddr: data.InsurerAddress || "",
      purchaseDate: data.Purchase_Date || "",
      registrationCertificate: "",
      policyNumber: data.PolicyNumber || "",
      insuranceExpiryDate: data.InsuranceExpiryDate || "",
      insuranceDocument: "",
      jno: "",
      invTotal: data.inv_total || 0,
      Odometer: String(data.MILEAGE ?? ""),
      disc_amt: 0,
      advAmount: data.adv_amount || 0,
      fuelLevel: String(data.FuelLevel ?? ""),
      jobDetails: (parts || []).map((item, index) => ({
        slno: "",
        isHide: (item.isHidden && "1") || "0",
        matCode: item.item || "",
        matName: item.item || "",
        categ: item.category || "",
        qty: item.quantity || 0,
        price: item.price || 0,
        amt: item.amt || 0,
        remarks: item.description,
      })),
      referStatus: data.referStatus || "",
      referredByName: data.referredByName || "",
      referredByNumber: data.referredByNumber || "0",
      referredByRemarks: data.referredByRemarks || "",
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleUpdate();
  };

  const [jobCardNumber, setJobCardNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUpdate = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    console.log("Updating job card with data:", formData);
    if (!formData) return alert("No form data to update!");

    const formDataPayload = mapLocalToApiFormat(formData);
    console.log("formDataPayload to update Job:", formDataPayload);

    try {
      const response = await axios.post(
        `${BASE_URL}/api/JobCard?CmpCode=${companyCode}`,
        formDataPayload,
        { headers: { "Content-Type": "application/json" } },
      );
      const data = response.data;
      console.log("Updated job ", data);
      setJobCardNumber(data.message);
      setOpenSuccess(true);
      setTimeout(() => {
        onBackClick();
      }, 1000);
    } catch (error) {
      console.error("Error while updating job card!", error);
      setOpenError(true);
    }
  };

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomerTag, setSelectedCustomerTag] = useState("");
  const [selectedVehicleBrand, setSelectedVehicleBrand] = useState("");
  const [b2bChecked, setb2bChecked] = useState(false);
  const [selectedVehicleModel, setSelectedVehicleModel] = useState("");
  const [selectedVehicleModelYear, setSelectedVehicleModelYear] = useState("");
  const [selectedCustomerGroup, setSelectedCustomerGroup] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [partsTotal, setPartsTotal] = useState(0);
  const [customerConsentChecked, setCustomerConsentChecked] = useState(false);
  const [referredByChecked, setReferredByChecked] = useState(false);
  const [referredByResults, setReferredByResults] = useState([]);

  const filteredBrands = vehicleBrands?.filter((brand) =>
    brand.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const [insuranceExpiryDate, setInsuranceExpiryDate] = useState(
    dayjs().format("YYYY-MM-DD"),
  );
  const [purchaseDate, setPurchaseDate] = useState(
    dayjs().format("YYYY-MM-DD"),
  );

  const [jobCardDate, setJobCardDate] = useState(dayjs());

  const handleVehicleBrandChange = (event) => {
    setSelectedVehicleBrand(event.target.value);
  };

  const handleCustomerGroupChange = (event) => {
    setSelectedCustomerGroup(event.target.value);
  };

  const handleCustomerTagChange = (event) => {
    const selectedLabel = event.target.value;
    const selectedTagObj = customerTags.find(
      (tag) => tag.label === selectedLabel,
    );
    setSelectedCustomerTag(selectedTagObj);
  };

  const handleB2BChange = (e) => {
    const isChecked = e.target.checked;
    setb2bChecked(isChecked);
    setFormData((prev) => ({
      ...prev,
      B2B: isChecked ? "Yes" : "No",
    }));
  };

  const handleCustomerConsentChange = (event) => {
    const isChecked = event.target.checked;
    setCustomerConsentChecked(isChecked);

    setFormData((prev) => ({
      ...prev,
      customerConsent: isChecked ? "Yes" : "No",
    }));
  };

  const handleReferredByChange = (event) => {
    const isChecked = event.target.checked;
    setReferredByChecked(isChecked);

    setFormData((prev) => ({
      ...prev,
      referStatus: isChecked ? "Yes" : "No",
    }));
  };

  const [showReferredByPopup, setShowReferredByPopup] = useState(false);

  const handleAddNewReferredByData = (newData) => {
    console.log("New Referred By Data:", newData);
    formData.referredByName = newData;
    setShowReferredByPopup(true);
  };

  const onPurchaseDateChange = (e) => {
    const selectedDate = e.target.value;
    setPurchaseDate(selectedDate);

    setFormData((prev) => ({
      ...prev,
      Purchase_Date: new Date(selectedDate).toISOString(),
    }));
  };

  const onInsurExpirDatChange = (e) => {
    const selectedDate = e.target.value;
    setInsuranceExpiryDate(selectedDate);

    setFormData((prev) => ({
      ...prev,
      InsuranceExpiryDate: new Date(selectedDate).toISOString(),
    }));
  };

  const jobStatus = formData?.STATUS;
  const navigate = useNavigate();
  const onBackClick = () => {
    navigate(`/estimationDashboard`);
  };
  const [inputValue, setInputValue] = useState("");

  const handleInputChange = (event, newInputValue) => {
    setInputValue(newInputValue);
  };

  const handleAddReferredBy = () => {
    setShowReferredByPopup(false);

    console.log("Referred By Data Added");
  };

  useEffect(() => {
    handleSelectReferredBy();
  }, []);

  const [referredBySearchResults, setReferredBySearchResults] = useState([]);

  const handleSelectReferredBy = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_REFERENCE&deptno=NA&SEARCH=NA`,
      );
      const data = response.data;
      setReferredByResults(data);
      console.log("Referred By : ", data);
    } catch (error) {
      console.error("Error While fetching referred By!", error);
      setReferredBySearchResults([]);
    }
  };

  const expiry = formData.InsuranceExpiryDate;
  const isValidDate =
    typeof expiry === "string" &&
    expiry.length >= 10 &&
    expiry.slice(0, 4) !== "1900";

  const purchasedDate = formData.Purchase_Date;
  const isValidPurchaseDate =
    typeof purchaseDate === "string" &&
    purchaseDate.length >= 10 &&
    purchaseDate.slice(0, 4) !== "1900";

  const [insuranceDateTouched, setInsuranceDateTouched] = useState(false);
  const [jobDateTouched, setJobDateTouched] = useState(false);

  const InputField = ({ icon: Icon, label, name, value, onChange, type = "text", placeholder, required, min, additional }) => (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
        <Icon className="h-4 w-4" />
      </span>
      {type === "select" ? (
        <select
          name={name}
          value={value || ""}
          onChange={onChange || handleChange}
          className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none"
        >
          <option value="">{placeholder || `Select ${label}`}</option>
          {additional}
        </select>
      ) : type === "textarea" ? (
        <textarea
          name={name}
          value={value || ""}
          onChange={onChange || handleChange}
          placeholder={placeholder}
          className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
          rows={2}
        />
      ) : (
        <input
          type={type}
          name={name}
          value={value || ""}
          onChange={onChange || handleChange}
          placeholder={placeholder}
          required={required}
          min={min}
          className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
        />
      )}
    </div>
  );

  const ToggleSwitch = ({ checked, onChange, label }) => (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <div className="relative">
        <input type="checkbox" className="sr-only peer" checked={checked} onChange={onChange} />
        <div className="w-10 h-5 bg-slate-200 rounded-full peer peer-checked:bg-green-400 transition-colors"></div>
        <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow peer-checked:translate-x-5 transition-transform"></div>
      </div>
      <span className="text-xs font-semibold text-slate-600">{label}</span>
    </label>
  );

  return (
    <div className="mx-auto max-w-7xl overflow-hidden font-sans text-slate-800">

      {openSuccess && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-emerald-50 border border-emerald-200 text-emerald-800 px-6 py-3 rounded-xl shadow-lg text-sm font-semibold">
          Job no {jobCardNumber} saved Successfully!
        </div>
      )}

      {openError && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-50 border border-red-200 text-red-800 px-6 py-3 rounded-xl shadow-lg text-sm font-semibold">
          Error While Saving Job Card!
        </div>
      )}

      {/* Header */}
      <div className="px-6 py-6 text-slate-800 flex items-center justify-between gap-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Job Card Form #{jno}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Add data to your job card
          </p>
        </div>
        <div className="flex items-center gap-4">
          <img src={ServiceLogo} alt="headerLogo" className="w-24 h-28 object-contain" />
          <button
            onClick={onBackClick}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-500 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">

        {/* License & Chassis Row */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 relative overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">License Plate No.</label>
              <InputField icon={NumbersIcon} name="REGNO" value={formData.REGNO} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Chassis Number</label>
              <InputField icon={PrecisionManufacturingIcon} name="CHASSIS" value={formData.CHASSIS} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Reference</label>
              <InputField icon={DescriptionIcon} name="reference" value={formData.reference} />
            </div>
          </div>
        </div>

        {/* Vehicle Details */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 relative overflow-hidden">
          <h2 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
            <DriveEtaIcon className="h-4 w-4 text-indigo-600" />
            Vehicle Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Vehicle Brand</label>
              <InputField icon={DriveEtaIcon} name="MAKE" value={formData.MAKE} type="select" additional={vehicleBrands.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Vehicle Model</label>
              <InputField icon={BuildIcon} name="MODEL" value={formData.MODEL} type="select" additional={vehicleModels.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Vehicle Model Year</label>
              <InputField icon={CalendarTodayIcon} name="YEAR" value={formData.YEAR} type="select" additional={modelYears.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Number of Cylinders</label>
              <InputField icon={SettingsIcon} name="No_Cylinder" value={formData.No_Cylinder} type="number" />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Engine Capacity (cc)</label>
              <InputField icon={SpeedIcon} name="Eng_Capacity" value={formData.Eng_Capacity} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Vehicle Color</label>
              <InputField icon={ColorLensIcon} name="VehicleColor" value={formData.VehicleColor} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Engine Number</label>
              <InputField icon={ConfirmationNumberIcon} name="Engine_Number" value={formData.Engine_Number} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Insurance Provider</label>
              <InputField icon={BusinessIcon} name="InsuranceProvider" value={formData.InsuranceProvider} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Job Date</label>
              <input
                type="date"
                name="jobCardDate"
                value={jobDateTouched ? dayjs(jobCardDate).format("YYYY-MM-DD") : ""}
                onChange={(e) => {
                  setJobDateTouched(true);
                  const val = e.target.value;
                  if (val) {
                    setJobCardDate(dayjs(val));
                  } else {
                    setJobCardDate("");
                  }
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Insurer Address</label>
              <InputField icon={LocationOnIcon} name="InsurerAddress" value={formData.InsurerAddress} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Policy Number</label>
              <InputField icon={DescriptionIcon} name="PolicyNumber" value={formData.PolicyNumber} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Enquiry Date</label>
              <input
                type="date"
                name="purchaseDate"
                value={isValidPurchaseDate ? purchasedDate?.slice(0, 10) : ""}
                onChange={(e) => {
                  const newValue = e.target.value;
                  setPurchaseDate(newValue);
                  setFormData((prev) => ({
                    ...prev,
                    Purchase_Date: newValue ? new Date(newValue).toISOString() : "",
                  }));
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Odometer Reading (KM)</label>
              <InputField icon={SpeedIcon} name="MILEAGE" value={formData.MILEAGE} type="number" />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Fuel Level</label>
              <InputField icon={DescriptionIcon} name="FuelLevel" value={formData.FuelLevel} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Insurer Tax No.</label>
              <InputField icon={ReceiptIcon} name="InsurerTaxNo" value={formData.InsurerTaxNo} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Insurance Expiry Date</label>
              <input
                type="date"
                name="InsuranceExpiryDate"
                value={
                  formData.InsuranceExpiryDate && !formData.InsuranceExpiryDate?.startsWith("1900")
                    ? formData.InsuranceExpiryDate.slice(0, 10)
                    : ""
                }
                onChange={(e) => {
                  setInsuranceDateTouched(true);
                  const val = e.target.value;
                  setFormData((prev) => ({
                    ...prev,
                    InsuranceExpiryDate: val ? dayjs(val).toISOString() : "",
                  }));
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Insurance Document</label>
              <div className="flex items-center gap-2">
                <input
                  accept="image/*,.pdf"
                  className="hidden"
                  id="insurance-upload"
                  name="insuranceDocument"
                  type="file"
                  onChange={handleChange}
                />
                <label htmlFor="insurance-upload" className="flex items-center gap-2 px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-500 cursor-pointer hover:bg-slate-100 transition-colors w-full">
                  <CloudUploadIcon className="h-4 w-4" />
                  Upload File
                </label>
              </div>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Registration Certificate</label>
              <div className="flex items-center gap-2">
                <input
                  accept="image/*,.pdf"
                  className="hidden"
                  id="registration-certificate-upload"
                  name="registrationCertificate"
                  type="file"
                  onChange={handleChange}
                />
                <label htmlFor="registration-certificate-upload" className="flex items-center gap-2 px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-500 cursor-pointer hover:bg-slate-100 transition-colors w-full">
                  <CloudUploadIcon className="h-4 w-4" />
                  Upload File
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Personal Details */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 relative overflow-hidden">
          <h2 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
            <PersonIcon className="h-4 w-4 text-indigo-600" />
            Personal Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Customer Name</label>
              <InputField icon={PersonIcon} name="accdesc" value={formData.accdesc} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Customer Contact Number</label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <PhoneIcon className="h-4 w-4" />
                  </span>
                  <input
                    name="CustomerContactNumber"
                    value={formData.CustomerContactNumber || ""}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
                <label className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={formData.hasWhatsapp === true || formData.hasWhatsapp === "true"}
                    onChange={(e) => setFormData({ ...formData, hasWhatsapp: e.target.checked })}
                  />
                  <span className="w-4 h-4 border border-slate-300 rounded peer-checked:bg-green-500 peer-checked:border-green-500 flex items-center justify-center transition-colors">
                    {formData.hasWhatsapp === true || formData.hasWhatsapp === "true" ? (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                    ) : null}
                  </span>
                  <WhatsAppIcon className="h-5 w-5 text-green-500" />
                </label>
              </div>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Additional Number</label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <PhoneIcon className="h-4 w-4" />
                  </span>
                  <input
                    name="AdditionalNo"
                    value={formData.AdditionalNo || ""}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
                <label className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={formData.hasAdditionalWhatsapp === true || formData.hasAdditionalWhatsapp === "true"}
                    onChange={(e) => setFormData({ ...formData, hasAdditionalWhatsapp: e.target.checked })}
                  />
                  <span className="w-4 h-4 border border-slate-300 rounded peer-checked:bg-green-500 peer-checked:border-green-500 flex items-center justify-center transition-colors">
                    {formData.hasAdditionalWhatsapp === true || formData.hasAdditionalWhatsapp === "true" ? (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                    ) : null}
                  </span>
                  <WhatsAppIcon className="h-5 w-5 text-green-500" />
                </label>
              </div>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Email</label>
              <InputField icon={EmailIcon} name="Email" value={formData.Email} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Address</label>
              <InputField icon={HomeIcon} name="Address" value={formData.Address} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Street</label>
              <InputField icon={HomeIcon} name="Street" value={formData.Street} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Additional Street</label>
              <InputField icon={HomeIcon} name="AdditionalStreet" value={formData.AdditionalStreet} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Building Number</label>
              <InputField icon={HomeIcon} name="BuildingNo" value={formData.BuildingNo} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">City</label>
              <InputField icon={LocationCityIcon} name="City" value={formData.City} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Postal Code</label>
              <InputField icon={MarkunreadMailboxIcon} name="PostalCode" value={formData.PostalCode} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Province/State</label>
              <InputField icon={MapIcon} name="Province_State" value={formData.Province_State} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Country Code</label>
              <InputField icon={PublicIcon} name="CountryCode" value={formData.CountryCode} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">District/Neighbourhood</label>
              <InputField icon={LocationOnIcon} name="District_Neighbourhood" value={formData.District_Neighbourhood} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">TRN</label>
              <InputField icon={ReceiptIcon} name="trn" value={formData.trn} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Occupation</label>
              <InputField icon={WorkIcon} name="Occupation" value={formData.Occupation} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Organisation</label>
              <InputField icon={BusinessIcon} name="Organisation" value={formData.Organisation} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">How did you come to know about us?</label>
              <InputField icon={InfoIcon} name="reference" value={formData.reference || ""} type="select" additional={[
                <option key="searchEngine" value="searchEngine">Search Engine</option>,
                <option key="socialMedia" value="socialMedia">Social Media</option>,
                <option key="friend" value="friend/Family">Friend/Family</option>,
                <option key="advertisement" value="advertisement">Advertisement</option>,
                <option key="other" value="other">Other</option>,
              ]} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Customer Group</label>
              <InputField icon={GroupIcon} name="CustomerGrp" value={formData.CustomerGrp || ""} type="select" additional={customerGroups.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))} />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Customer Tag</label>
              <InputField icon={LabelIcon} name="CustomerTag" value={formData.CustomerTag || ""} type="select" additional={customerTags.map((tag) => (
                <option key={tag.label} value={tag.label}>{tag.label}</option>
              ))} />
            </div>
          </div>
        </div>

        {/* Parts Grid Section */}
        <div className="rounded-xl border border-slate-200 bg-white p-0 relative overflow-hidden shadow-sm">
          <PartsGrid
            parts={parts}
            setParts={setParts}
            setPartsTotal={setPartsTotal}
          />
        </div>

        {/* Toggles Section */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-6">
            <ToggleSwitch checked={b2bChecked} onChange={handleB2BChange} label="B2B Customer" />
            <ToggleSwitch checked={customerConsentChecked} onChange={handleCustomerConsentChange} label="Customer Consent" />
            <ToggleSwitch checked={referredByChecked} onChange={handleReferredByChange} label="Reference" />

            {referredByChecked && (
              <div className="relative flex-1 min-w-[200px]">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <PersonIcon className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  list="referred-by-list"
                  name="referredByName"
                  value={formData.referredByName || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormData((prev) => ({ ...prev, referredByName: val }));
                    const selected = referredByResults.find((r) =>
                      `${r.referredByName}-${r.referredByNumber}-${r.referredByRemarks}` === val
                    );
                    if (selected) {
                      setFormData((prev) => ({
                        ...prev,
                        referredByName: selected.referredByName,
                        referredByNumber: selected.referredByNumber,
                        referredByRemarks: selected.referredByRemarks,
                      }));
                    }
                  }}
                  placeholder="Search referred by..."
                  className="w-full pl-10 pr-9 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <datalist id="referred-by-list">
                  {referredByResults.map((item, i) => (
                    <option key={i} value={`${item.referredByName}-${item.referredByNumber}-${item.referredByRemarks}`} />
                  ))}
                </datalist>
                <button
                  type="button"
                  onClick={() => handleAddNewReferredByData(formData.referredByName)}
                  className="absolute right-1 top-1/2 -translate-y-1/2 px-2 py-1 text-[10px] font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors"
                >
                  + New
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onBackClick}
            className="px-5 py-2 text-xs font-semibold text-slate-500 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={
              formData.plateNumber?.length <= 1 ||
              formData.vehicleBrand?.length <= 1 ||
              formData.vehicleModel?.length <= 1 ||
              formData.customerName?.length <= 1 ||
              formData.customerContact?.length <= 1 ||
              isSubmitting
            }
            className={`px-5 py-2 text-xs font-semibold rounded-lg shadow-md hover:shadow-indigo-500/20 transition-all ${
              formData.plateNumber?.length <= 1 ||
              formData.vehicleBrand?.length <= 1 ||
              formData.vehicleModel?.length <= 1 ||
              formData.customerName?.length <= 1 ||
              formData.customerContact?.length <= 1 ||
              isSubmitting
                ? "bg-slate-300 text-white cursor-not-allowed"
                : "text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800"
            }`}
          >
            Save Job Card
          </button>
        </div>

      </div>

      {/* Referred By Popup */}
      {showReferredByPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl p-6">
            <h2 className="text-base font-semibold text-slate-800 mb-4">Referred By</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Name</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <PersonIcon className="h-4 w-4" />
                  </span>
                  <input
                    value={formData.referredByName}
                    onChange={(e) => setFormData({ ...formData, referredByName: e.target.value })}
                    placeholder="Enter Referred By Name"
                    className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Phone Number</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <PhoneIcon className="h-4 w-4" />
                  </span>
                  <input
                    type="number"
                    value={formData.referredByNumber}
                    onChange={(e) => setFormData({ ...formData, referredByNumber: e.target.value })}
                    placeholder="Enter Phone Number"
                    className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
            <div className="mb-4">
              <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Remarks</label>
              <textarea
                value={formData.referredByRemarks}
                onChange={(e) => setFormData({ ...formData, referredByRemarks: e.target.value })}
                placeholder="Enter Remarks"
                rows={3}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowReferredByPopup(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-500 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddReferredBy}
                className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-md hover:shadow-indigo-500/20 transition-all"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SetJobCardsForm;

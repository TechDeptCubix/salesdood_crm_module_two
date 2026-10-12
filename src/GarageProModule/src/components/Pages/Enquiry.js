import React, { useState, useRef, useEffect } from "react";
import ServiceLogo from "../../assets/enquiry.png";
import dayjs from "dayjs";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { createFilterOptions } from "@mui/material/Autocomplete";
import TagIcon from "@mui/icons-material/Tag";
import DriveEtaIcon from "@mui/icons-material/DriveEta";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import BuildIcon from "@mui/icons-material/Build";
import GroupIcon from "@mui/icons-material/Group";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import LabelIcon from "@mui/icons-material/Label";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import BusinessIcon from "@mui/icons-material/Business";
import ReceiptIcon from "@mui/icons-material/Receipt";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import HomeIcon from "@mui/icons-material/Home";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import MarkunreadMailboxIcon from "@mui/icons-material/MarkunreadMailbox";
import MapIcon from "@mui/icons-material/Map";
import PublicIcon from "@mui/icons-material/Public";
import WorkIcon from "@mui/icons-material/Work";
import InfoIcon from "@mui/icons-material/Info";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import { FaSpinner, FaCamera } from "react-icons/fa";
import axios from "axios";

// import PartsGrid from "./PartsGrid";

import {
  customerGroups,
  customerTags,
  modelYears,
  vehicleBrands,
  // vehicleModels,
} from "../Data/DummyData";
import { BASE_URL, companyCode } from "../databaseName";
import { useNavigate } from "react-router-dom";
import PartsGrid from "../Features/JobCards/PartsGrid";

const Enquiry = () => {
  const [b2bChecked, setb2bChecked] = useState(false);
  const [customerConsentChecked, setCustomerConsentChecked] = useState(false);
  const [referredByChecked, setReferredByChecked] = useState(false);
  const [selectedCustomerGroup, setSelectedCustomerGroup] = useState("");
  const [selectedCustomerTag, setSelectedCustomerTag] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVehicleBrand, setSelectedVehicleBrand] = useState("");
  const [selectedVehicleModel, setSelectedVehicleModel] = useState("");
  const [selectedVehicleModelYear, setSelectedVehicleModelYear] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [referredBySearchResults, setReferredBySearchResults] = useState([]);
  const [brandResults, setBrandResults] = useState([]);
  const [referredByResults, setReferredByResults] = useState([]);
  const [vehicleModels, setVehicleModels] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedCustomerVehicle, setSelectedCustomerVehicle] = useState(null);
  const [selectedCustomerPlate, setSelectedCustomerPlate] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMessageDropdown, setShowMessageDropdown] = useState(true);
  const [useSelectInput, setUseSelectInput] = useState(false);
  const [plateNumbers, setPlateNumbers] = useState([]);
  const [autoCompleteOpen, setAutoCompleteOpen] = React.useState(false);
  const [createNewCustomerName, setCreateNewCustomerName] = useState(null);

  // snackbar
  const [openSuccess, setOpenSuccess] = useState(false);
  const [openSuccessMessage, setOpenSuccessMessage] = useState("");
  const [openError, setOpenError] = useState(false);

  const handleCloseSuccess = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setOpenSuccess(false);
  };

  const handleCloseError = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }

    setOpenError(false);
  };

  // snackbar

  const plateNumberRef = useRef(null);
  const mulkiyaInputRef = useRef(null);
  const [mulkiyaScanning, setMulkiyaScanning] = useState(false);

  const handleMulkiyaScan = async (file) => {
    if (!file) return;
    setMulkiyaScanning(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const { data } = await axios.post(
        "http://cubixweberp.com:221/api/Mulkiya/upload",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      const plateStr = data.plateNumber || "";
      const parts = plateStr.split("/");
      const plateCode = parts.length > 1 ? parts[0] : "";
      const plateNumber = parts.length > 1 ? parts.slice(1).join("/") : plateStr;

      let parsedExpiry = null;
      if (data.expiryDate) {
        const expParts = data.expiryDate.split("-");
        if (expParts.length === 3) {
          parsedExpiry = `${expParts[2]}-${expParts[1]}-${expParts[0]}`;
        }
      }

      let parsedRegDate = null;
      if (data.registrationDate) {
        const regParts = data.registrationDate.split("-");
        if (regParts.length === 3) {
          parsedRegDate = `${regParts[2]}-${regParts[1]}-${regParts[0]}`;
        }
      }

      setJobCardFormFields((prev) => ({
        ...prev,
        plateNumber,
        plateCode,
        vehicleBrand: data.make || prev.vehicleBrand,
        vehicleModel: data.vehicleClass || prev.vehicleModel,
        vehicleModelYear: data.model || prev.vehicleModelYear,
        vehicleColor: data.color || prev.vehicleColor,
        chasisNumber: data.chassisNumber || prev.chasisNumber,
        engineNumber: data.engineNumber || prev.engineNumber,
        insuranceProvider: data.insuranceCompany || prev.insuranceProvider,
        insuranceExpiryDate: parsedExpiry || prev.insuranceExpiryDate,
        registrationCertificate: parsedRegDate || prev.registrationCertificate,
        customerName: data.ownerName || prev.customerName,
        taxNumber: data.trafficCode || prev.taxNumber,
      }));

      if (parsedExpiry) setInsuranceExpiryDate(dayjs(parsedExpiry));
      if (parsedRegDate) setPurchaseDate(dayjs(parsedRegDate));

      if (data.make) {
        try {
          const res = await axios.get(
            `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_MODEL&deptno=NA&SEARCH=${data.make}`
          );
          const modelData = res.data.map((item) => item.Model);
          setVehicleModels(modelData);
        } catch {
          setVehicleModels([]);
        }
      }
    } catch (err) {
      console.error("Mulkiya scan failed", err);
    } finally {
      setMulkiyaScanning(false);
    }
  };

  const handleB2BChange = (event) => {
    const isb2bChecked = event.target.checked;
    setb2bChecked(isb2bChecked);

    setJobCardFormFields((prev) => ({
      ...prev,
      b2bCustomer: isb2bChecked ? "Yes" : "No",
    }));
  };

  const handleCustomerConsentChange = (event) => {
    const isChecked = event.target.checked;
    setCustomerConsentChecked(isChecked);

    setJobCardFormFields((prev) => ({
      ...prev,
      customerConsent: isChecked ? "Yes" : "No",
    }));
  };

  const handleReferredByChange = (event) => {
    const isChecked = event.target.checked;
    setReferredByChecked(isChecked);

    setJobCardFormFields((prev) => ({
      ...prev,
      referStatus: isChecked ? "Yes" : "No",
    }));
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

  const handleVehicleBrandChange = (event) => {
    setSelectedVehicleBrand(event.target.value);
  };

  const handleVehicleModelChange = (event) => {
    setSelectedVehicleModel(event.target.value);
  };

  const handleVehicleModelYearChange = (event) => {
    setSelectedVehicleModelYear(event.target.value);
  };

  const filteredBrands = vehicleBrands?.filter((brand) =>
    brand.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const [insuranceExpiryDate, setInsuranceExpiryDate] = useState(dayjs());
  const [purchaseDate, setPurchaseDate] = useState(dayjs());

  ///////////////////////////////////////

  const initialJobCardFormFields = {
    id: "", //
    accountNumber: "00000000", //
    msgValue: "0",
    customerName: "", //
    customerContact: "", //
    hasWhatsapp: "",
    additionalNumber: "", //
    hasAdditionalWhatsapp: "",
    additionalStreet: "", //
    address: "", //
    buildingNumber: "", //
    chasisNumber: "", //
    city: "", //
    countryCode: "", //
    districtNeighbourhood: "", //
    occupation: "", //
    organisation: "", //
    postalCode: "", //
    provinceState: "", //
    referralSource: "", //
    customerGroup: "",
    customerTag: "",
    street: "", //
    // insurerTaxNumber: "", //
    taxNumber: "", //
    labourTRN: "", //
    vinNumber: "", //
    customerEmail: "", //
    additionalInformation: "",
    fuelLevel: "",
    odometerReading: "",
    vehicleBrand: "",
    vehicleColor: "",
    vehicleModel: "",
    vehicleModelYear: "",
    numberOfCylinders: "",
    b2bCustomer: "No",
    // b2bCustomer: "",
    // customerConsent: "",
    customerConsent: "No",
    engineCapacity: "",
    engineNumber: "",
    insuranceProvider: "",
    insurerAddress: "",
    purchaseDate: "",
    registrationCertificate: "",
    policyNumber: "",
    insuranceExpiryDate: "",
    insuranceDocument: "",
    emirate: "",
    plateCode: "",
    plateNumber: "",
    referStatus: "No",
    referredByData: "",
    referredByName: "",
    referredByNumber: "",
    referredByRemarks: "",
  };

  const [jobCardFormFields, setJobCardFormFields] = useState(
    initialJobCardFormFields,
  );

  const handleFormChange = async (e) => {
    const { name, value } = e.target;
    setJobCardFormFields((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "vehicleBrand" ? { vehicleModel: "" } : {}), // reset model when brand changes
    }));
    if (name === "vehicleBrand") {
      try {
        const response = await axios.get(
          `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_MODEL&deptno=NA&SEARCH=${value}`,
        );
        const modelNames = response.data;
        console.log("Model Names:", modelNames);
        const modelData = response.data.map((item) => item.Model); // adjust if key is different
        setVehicleModels(modelData);
        console.log("Vehicle Models:", modelData);
      } catch (error) {
        console.error("Error fetching models!", error);
        setVehicleModels([]);
      }
    }
  };

  console.log("vehicleModels:", vehicleModels);
  // const [parts, setParts] = useState([{ item: "", quantity: 1, price: "" }]);
  const [parts, setParts] = useState([]);

  console.log("parts:", parts);

  const partsToSend = parts || [];
  console.log("partsToSend:", partsToSend);

  const isInvalidParts =
    partsToSend.length === 0 ||
    partsToSend.every((part) => part.item.trim() === "") ||
    partsToSend.every((part) => part.category.trim() === "") ||
    partsToSend.every((part) => part.price.trim() === "");

  console.log("isInvalidParts:", isInvalidParts);

  const [partsTotal, setPartsTotal] = useState(0);

  const navigate = useNavigate();

  const resetJobCardForm = () => {
    setJobCardFormFields(initialJobCardFormFields);
    setSearchQuery("");
    setSelectedCustomerGroup("");
    setSelectedCustomerTag("");
    setb2bChecked(false);
    setCustomerConsentChecked(false);
    setReferredByChecked(false);
  };

  const onCancelJobForm = () => {
    navigate("/dashboard");
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSaveJobCardForm = () => {
    if (isSubmitting) return; // Prevent double click
    setIsSubmitting(true);

    const existingData = JSON.parse(localStorage.getItem("jobCards")) || [];
    console.log("existingData", existingData);
    const newJobCard = {
      ...jobCardFormFields,
      id: Date.now(),
      parts: parts,
      totalAmount: partsTotal,
    };
    const updatedData = [...existingData, newJobCard];
    console.log("updatedData", updatedData);
    localStorage.setItem("jobCards", JSON.stringify(updatedData));
    setStoredJobCards(updatedData);
    setJobCardFormFields(initialJobCardFormFields);
    // setParts([{ item: "", quantity: 1, price: "" }]);
    setParts([
      { item: "", description: "", category: "", quantity: 1, price: "" },
    ]);
    // navigate('/choose-inspection')

    handleSubmit();
  };

  const [storedJobCards, setStoredJobCards] = useState([]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("jobCards")) || [];
    setStoredJobCards(data);
  }, []);

  useEffect(() => {
    const prefill = localStorage.getItem("gatePassPrefill");
    if (prefill) {
      try {
        const { plateNo, vehicle } = JSON.parse(prefill);

        const parts = vehicle.split(" ");
        const make = parts[0] || "";
        const model = parts.slice(1).join(" ") || "";

        const plateParts = plateNo.split("-");
        const emirate = plateParts[0] || "";
        const plateCode = plateParts.length > 2 ? plateParts[1] : "";
        const plateNumber = plateParts.length > 2 ? plateParts.slice(2).join("-") : plateParts[1] || "";

        setJobCardFormFields((prev) => ({
          ...prev,
          vehicleBrand: make,
          vehicleModel: model,
          emirate,
          plateCode,
          plateNumber,
        }));

        if (make) {
          axios
            .get(`${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_MODEL&deptno=NA&SEARCH=${make}`)
            .then((res) => {
              const modelData = res.data.map((item) => item.Model);
              setVehicleModels(modelData);
            })
            .catch(() => setVehicleModels([]));
        }
      } catch (e) {
        console.error("Failed to parse gate pass prefill", e);
      }
      localStorage.removeItem("gatePassPrefill");
    }
  }, []);



  const handleSearchRegisteredCustomer = async (searchTerm) => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=SEARCH_CUSTOMERS&deptno=NA&SEARCH=${searchTerm}`,
      );
      const data = response.data;
      setSearchResults(data || []);
      console.log("Registered Customers : ", data);
      setShowDropdown(true);
    } catch (error) {
      console.error("Error While searching registered customer!", error);
      setSearchResults([]);
    }
  };

  const handleSelectRegisteredCustomer = async (accountNo) => {
    console.log("inside handleSelectRegisteredCustomer", accountNo);
    if (!accountNo.trim()) {
      setSearchResults([]);
      return;
    }
    console.log("selected customer :", accountNo);
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_CUSTOMER&deptno=NA&SEARCH=${accountNo}`,
      );
      const data = response.data;
      // setSearchResults(data || []);
      setSelectedCustomer(data);
      console.log("Selected Registered Customer : ", data);
      console.log("Selected Registered Customer Name : ", data[0]?.Customer);
      setSearchQuery(data[0]?.Customer);
      if (data && data[0]) {
        setJobCardFormFields((prev) => ({
          ...prev,
          accountNumber: data[0].Account || "00000000",
          msgValue: data[0].Account ? "1" : "0",
          customerName: data[0].Customer || "",
          customerContact: data[0].Phone || "",
          customerEmail: data[0].Email || "",
          // address: data[0].Address || "",
          address: data[0].address2 || "",
          street: data[0].Street || "",
          additionalStreet: data[0].AdditionalStreet || "",
          buildingNumber: data[0].BuildingNumber || "",
          city: data[0].City || "",
          postalCode: data[0].PostalCode || "",
          // provinceState: data[0].ProvinceState || "",
          provinceState: data[0].State || "",
          countryCode: data[0].CountryCode || "",
          districtNeighbourhood: data[0].District || "",
          labourTRN: data[0].trn || "",
          occupation: data[0].Occupation || "",
          organisation: data[0].Organisation || "",
          referralSource: data[0].ReferralSource || "",
          customerGroup: data[0].CustomerGroup || "",
          customerTag: data[0].CustomerTag || "",
          additionalNumber: data[0].AdditionalNumber || "",
        }));
      }

      // setShowDropdown(true);
      handleSelectRegisteredVehicle(accountNo);
    } catch (error) {
      console.error("Error While fetching registered customer!", error);
      setSearchResults([]);
    }
  };

  const handleSelectRegisteredVehicle = async (accountNo) => {
    if (!accountNo.trim()) {
      setSearchResults([]);
      return;
    }
    // console.log("selected customer :", accountNo);
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_FLEET&deptno=NA&SEARCH=${accountNo}`,
      );
      const data = response.data;
      setSelectedCustomerPlate(data[0]?.plate_no);
      // console.log("Selected Registered Customer Plate : ", data[0]?.plate_no);
      console.log("Selected Registered Customer Plate : ", data[0]?.plate_no);
      setSelectedCustomerVehicle(data);
      console.log("Selected Registered Customer Vehicle : ", data);
      const registeredVehicles = data;
      const customerPlateNumbers = registeredVehicles.map(
        (vehicle) => vehicle.plate_no,
      );
      setPlateNumbers(customerPlateNumbers);

      if (data && data[0]) {
        const vehicle = data[0];
        setJobCardFormFields((prev) => ({
          ...prev,
          // plateNumber: vehicle.plate_no || "",
          //   vinNumber: vehicle.vin_no || "",
          //   chasisNumber: vehicle.Chassis_no || "",
          //   vehicleBrand: vehicle.Make || "",
          //   vehicleModel: vehicle.Model || "",
          //   vehicleModelYear: vehicle.Year || "",
          //   numberOfCylinders: vehicle.No_Cylinder || "",
          //   engineCapacity: vehicle.Eng_Capacity || "",
          //   vehicleColor: vehicle.Color || "",
          //   engineNumber: vehicle.Engine_Number || "",
          //   insuranceProvider: vehicle.InsuranceProvider || "",
          //   taxNumber: vehicle.Tax_No || "",
          //   insurerAddress: vehicle.Insurance_Addr || "",
          //   purchaseDate: "", // if needed
          //   registrationCertificate: "", // if needed
          //   policyNumber: vehicle.PolicyNumber || "",
          //   odometerReading: vehicle.OdometerReading || "",
          //   fuelLevel: vehicle.FuelLevel || "",
          //   insuranceExpiryDate: "", // if needed
          //   insuranceDocument: "", // if needed
        }));
      }
    } catch (error) {
      console.error("Error While fetching registered customer vehicle!", error);
      setSearchResults([]);
    }
  };

  useEffect(() => {
    handleSelectVehicleBrand();
    handleSelectReferredBy();
  }, []);

  const handleSelectVehicleBrand = async () => {
    // console.log("selected customer :", accountNo);
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_MAKE&deptno=NA&SEARCH=NA`,
      );
      const data = response.data;
      setBrandResults(data);
      console.log("Vehicle Brands : ", data);
    } catch (error) {
      console.error("Error While fetching vehicle brands!", error);
      setSearchResults([]);
    }
  };

  const handleSelectReferredBy = async () => {
    // console.log("selected customer :", accountNo);
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_REFERENCE&deptno=NA&SEARCH=NA`,
      );
      const data = response.data;
      setReferredByResults(data);
      console.log("Referred By : ", data);
    } catch (error) {
      console.error("Error While fetching referred by!", error);
      setReferredBySearchResults([]);
    }
  };

  // console.log("brandResults:", brandResults);

  const availablePlateNumbers = selectedCustomerVehicle
    ? selectedCustomerVehicle.map((vehicle) => vehicle.plate_no)
    : [selectedCustomerPlate, "ABC123", "XYZ789"];

  ////////////////////////////
  //////////////////////////////////////
  const justtoday = new Date().toISOString().split("T")[0];
  // console.log("justtoday:", justtoday);

  const today = new Date();
  const formattedToday = `${String(today.getMonth() + 1).padStart(
    2,
    "0",
  )}-${String(today.getDate()).padStart(2, "0")}-${today.getFullYear()}`;
  // console.log("today:", formattedToday);

  const initialFormData = {
    mode: "NEW_ENQ",
    account: "00000000",
    // account: "",
    address1: "",
    address2: "",
    address3: "",
    phone: "",
    hasWhatsapp: "",
    hasAdditionalWhatsapp: "",
    fax: "",
    address4: "",
    msg: "",
    ref: "",
    sub: "",
    // trDate: formattedToday,
    // date: formattedToday,
    // trDate: today,
    // date: today,
    trDate: "",
    date: "",
    // trDate: "2025-04-15T06:59:44.964Z",
    // date: "2025-04-15T06:59:44.964Z",
    remark: "",
    email: "",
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
    accDesc: "",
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
    plateNo: "",
    vinNo: "",
    chassisNo: "",
    model: "",
    make: "",
    year: "",
    noCylinder: "",
    engCapacity: "",
    color: "",
    engineNumber: "",
    insuranceProvider: "",
    taxNo: "",
    insuranceAddr: "",
    // purchaseDate: "2025-04-15T06:59:44.964Z",
    purchaseDate: "",
    registrationCertificate: "",
    // policyNumber: 0,
    policyNumber: "",
    // insuranceExpiryDate: "2025-04-15T06:59:44.964Z",
    insuranceExpiryDate: "",
    insuranceDocument: "",
    jno: Math.floor(Date.now() / 1000) + "", //unique number must be passed inside for testing
    invTotal: 0,
    advAmount: 0,
    disc_amt: 0,
    Odometer: "",
    fuelLevel: "",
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

  const [formData, setFormData] = useState(initialFormData);
  const [dataFromLocal, setDataFromLocal] = useState(null);

  const mapLocalToApiFormat = (localData, selectedCustomer) => {
    console.log("www localData", localData);
    setDataFromLocal(localData);
    console.log("localData.accountNumber:", localData.accountNumber);
    const msgValue = localData.accountNumber?.trim() === "00000000" ? "0" : "1";
    return {
      ...initialFormData,

      mode: "NEW_ENQ",
      account: localData.accountNumber || "00000000",
      // msg:  localData.accountNumber?.trim() ? "1" : "0",
      msg: msgValue,

      address1: "",
      address2: localData.address || "",
      address3: localData.street || "",
      phone: localData.customerContact || "",
      hasWhatsapp: localData.hasWhatsapp + "",
      hasAdditionalWhatsapp: localData.hasAdditionalWhatsapp + "",
      fax: "",
      address4: "",
      ref: localData.referralSource || "",
      sub: "",
      date: justtoday,
      trDate: justtoday,
      remark: "",
      email: localData.customerEmail || "",
      country: localData.country || "",
      salesman: "",
      deptCode: "HO",
      areaCode: localData.postalCode || "",
      additionalStreet: localData.additionalStreet || "",
      buildingNo: localData.buildingNumber || "",
      additionalNo: localData.additionalNumber || "",
      city: localData.city || "",
      state: localData.provinceState || "",
      countryCode: localData.countryCode || "",
      district: localData.districtNeighbourhood || "",
      occupation: localData.occupation || "",
      organisation: localData.organisation || "",
      message1: "",
      customerGrp: selectedCustomerGroup || "",
      customerTag: selectedCustomerTag.label || "",
      additionalInfo: localData.additionalInformation || "",
      b2B: localData.b2bCustomer || "",
      custConsent: localData.customerConsent || "",
      accDesc: localData.customerName || "",
      accType: "",
      currency: "",
      openBal: 0,
      trn: localData.labourTRN || "",
      terms: "",
      crLimit: 0,
      dueDays: 0,
      crMethod: "",
      grade: "",
      active: "",
      // plateNo: localData.plateNumber || "",
      plateNo: `${jobCardFormFields.emirate || ""}-${jobCardFormFields.plateCode || ""
        }-${jobCardFormFields.plateNumber || ""}`.trim(),
      vinNo: localData.vinNumber || "",
      chassisNo: localData.chasisNumber || "",
      model: localData.vehicleModel || "",
      make: localData.vehicleBrand || "",
      year: localData.vehicleModelYear || "",
      noCylinder: localData.numberOfCylinders || "",
      engCapacity: localData.engineCapacity || "",
      color: localData.vehicleColor || "",
      engineNumber: localData.engineNumber || "",
      insuranceProvider: localData.insuranceProvider || "",
      taxNo: localData.taxNumber || "",
      insuranceAddr: localData.insurerAddress || "",
      purchaseDate: purchaseDate,
      registrationCertificate: localData.registrationCertificate + "" || "",
      policyNumber: localData.policyNumber || "",
      insuranceExpiryDate: insuranceExpiryDate,
      // insuranceExpiryDate: "",
      insuranceDocument: localData.insuranceDocument || "",
      jno: Math.floor(Date.now() / 1000) + "", //unique number must be passed inside for testin ,
      invTotal: localData.totalAmount,
      disc_amt: 0,
      Odometer: localData.odometerReading,
      advAmount: 0,
      fuelLevel: localData.fuelLevel + "" || "",
      jobDetails: (localData.parts || []).map((part, idx) => ({
        slno: "",
        matCode: part.item,
        matName: part.item,
        categ: part.category,
        qty: part.quantity,
        price: part.price,
        amt: part.quantity * part.price,
        remarks: part.description,
      })),

      referStatus: localData.referStatus || "",
      referredByName: localData.referredByName || "",
      referredByNumber: localData.referredByNumber || "0",
      referredByRemarks: localData.referredByRemarks || "",
    };
  };

  const onBackClick = () => {
    // resetJobCardForm();
    navigate("/enquiryDashboard");
  };

  const handleSubmit = async () => {
    const localJobCards = JSON.parse(localStorage.getItem("jobCards")) || [];

    if (localJobCards?.length === 0) {
      alert("No saved enquiry data found!");
      return;
    }

    const latestJobCard = localJobCards[localJobCards?.length - 1];

    // const formDataPayload = mapLocalToApiFormat(latestJobCard);
    console.log("before log");
    const formDataPayload = mapLocalToApiFormat({
      ...jobCardFormFields,
      parts,
      totalAmount: partsTotal,
    });

    try {
      const response = await axios.post(
        `${BASE_URL}/api/JobCard?CmpCode=${companyCode}`,
        formDataPayload,
        { headers: { "Content-Type": "application/json" } },
      );
      const data = response.data;
      console.log("Form Submitted Succesfully!", data);
      // alert("Job card submitted to API!");
      setOpenSuccessMessage(
        `Enquiry no ${data.message} submitted successfully!`,
      );
      setOpenSuccess(true);
      setSelectedCustomerGroup("");
      setSelectedCustomerTag("");
      setb2bChecked(false);
      setCustomerConsentChecked(false);
      setReferredByChecked(false);
      setSearchQuery("");
      setTimeout(() => {
        onBackClick();
      }, 1000);
    } catch (error) {
      console.error("Error While Submitting the Form!", error);
      setOpenError(true);
      // alert("Something went wrong while submitting the form.");
    }
  };

  React.useEffect(() => {
    const hasValue = jobCardFormFields.plateNumber || selectedCustomerPlate;
    setAutoCompleteOpen(!!hasValue);
  }, [jobCardFormFields.plateNumber, selectedCustomerPlate]);

  const [plateSelectOpen, setPlateSelectOpen] = useState(false);

  useEffect(() => {
    if (selectedCustomerVehicle?.length) {
      setPlateSelectOpen(true); // open the dropdown
    }
  }, [selectedCustomerVehicle]);

  const plateInputRef = useRef(null);
  const customerNameInputRef = useRef(null);

  const onVehicleBrandSearch = (event) => {
    const searchTermData = event.target.value.toLowerCase();
    console.log("searchTermData:", searchTermData);
    setSearchTerm(searchTermData);
    const filteredBrands = vehicleBrands.filter((brand) =>
      brand.toLowerCase().includes(searchTermData),
    );
    setBrandResults(filteredBrands);
  };
  console.log("searchTerm:", searchTerm);

  /////////////////////////////////////////////////////////////

  // const [brandOptions, setBrandOptions] = useState([
  //   "Toyota",
  //   "Honda",
  //   "Ford",
  //   "BMW",
  // ]);

  const [inputValue, setInputValue] = useState("");
  const [vehicleBrandInputValue, setVehicleBrandInputValue] = useState("");
  const [referredByInputValue, setReferredByInputValue] = useState("");

  const handleInputChange = (event, newInputValue) => {
    setInputValue(newInputValue);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setJobCardFormFields((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const referredByData = [
    {
      label: "Akshay (Friend)",
      value: "friend",
      name: "Akshay RV",
      phone: "",
      remarks: "Regular customer, referred multiple times",
    },
    {
      label: "Akhil (Family)",
      value: "Family",
      name: "Akhil RV",
      phone: "0557654321",
      remarks: "Cousin, owns a car rental business",
    },
    {
      label: "Instagram Campaign",
      value: "Social Media",
      name: "N/A",
      phone: "N/A",
      remarks: "Instagram ad campaign April 2025",
    },
    {
      label: "Google Search",
      value: "Search Engine",
      name: "N/A",
      phone: "N/A",
      remarks: "Came through SEO page",
    },
    {
      label: "Billboard Ad near Mall",
      value: "Advertisement",
      name: "N/A",
      phone: "N/A",
      remarks: "Outdoor ad campaign",
    },
  ];

  const filter = createFilterOptions();

  const [modelInputValue, setModelInputValue] = useState("");
  // const [vehicleModels2, setVehicleModels2] = useState([
  //   "Corolla",
  //   "Camry",
  //   "RAV4",
  //   "Land Cruiser",
  //   "Hilux",
  //   "Highlander",
  //   "Tacoma",
  // ]);

  const isFormInvalid =
    jobCardFormFields.plateNumber?.length <= 1 ||
    // jobCardFormFields.vehicleBrand?.length <= 1 ||
    // jobCardFormFields.vehicleModel?.length <= 1 ||
    jobCardFormFields.customerName?.length <= 1 ||
    // jobCardFormFields.chasisNumber?.length <= 1 ||
    jobCardFormFields.customerContact?.length <= 1 ||
    isInvalidParts;
  // jobCardFormFields.jobDetails?.length === 0 ||
  // dataFromLocal?.parts?.length === 0 ||
  // jobCardFormFields.jobDetails?.[0]?.matCode === ""; ||

  const [showReferredByPopup, setShowReferredByPopup] = useState(false);
  const [showAddReferredBy, setShowAddReferredBy] = useState(false);

  const handleAddNewReferredByData = (newData) => {
    console.log("New Referred By Data:", newData);
    jobCardFormFields.referredByName = newData;
    setShowReferredByPopup(true);
  };

  const handleAddReferredBy = () => {
    setShowReferredByPopup(false);
    setShowAddReferredBy(true);

    console.log("Referred By Data Added");
  };

  // const [plateCode, setPlateCode] = useState("");
  const [enquiryDateTouched, setEnquiryDateTouched] = useState(false);

  console.log("createNewCustomerName:", createNewCustomerName);

  return (
    <div className="mx-auto max-w-7xl overflow-hidden font-sans text-slate-800">

      {/* Top Banner */}
      <div className="px-6 py-6 text-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-4">
            Enquiry Form
          </h1>
          <h1 className="text-md font-bold flex items-center gap-2">
            <SearchIcon className="text-indigo-600 h-4 w-4" />
            Customer & Vehicle Intake Desk
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Search existing customers or fill the form below to create a new enquiry.
          </p>
        </div>
      </div>

      {/* Customer Search */}
      <div className="px-6 mb-6">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 relative overflow-hidden">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <SearchIcon className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Search Customer Name ..."
              className="w-full pl-9 pr-8 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                handleSearchRegisteredCustomer(e.target.value);
              }}
              onFocus={() => setShowDropdown(true)}
              onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
            />
            {searchQuery && (
              <button
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                onClick={() => setSearchQuery("")}
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            )}

            {showDropdown && searchResults?.length > 0 ? (
              <ul className="absolute z-10 w-full bg-white border border-slate-200 rounded-xl mt-1 shadow-lg max-h-60 overflow-y-auto">
                {searchResults.map((customer, idx) => (
                  <li
                    key={idx}
                    className="px-4 py-2.5 hover:bg-indigo-50 cursor-pointer border-b border-slate-100 last:border-b-0"
                    onClick={() => {
                      console.log("Selected:", customer);
                      setSearchQuery(customer.CustomerName);
                      setShowDropdown(false);
                      handleSelectRegisteredCustomer(customer.Account);
                      setUseSelectInput(true);
                    }}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-semibold text-xs text-slate-900">
                          Name: {customer.Customer}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Phone: {customer.Contact}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Account: {customer.Account}
                        </div>
                      </div>
                      {customer.C_Type && customer.C_Type !== "" ? (
                        <div className="flex flex-col justify-center items-end">
                          <span className="bg-emerald-100 text-emerald-700 font-bold text-[10px] px-2 py-0.5 rounded-full">
                            REGISTERED
                          </span>
                          <span className="text-[10px] text-slate-400 mt-1">
                            {customer.Reg_AC}
                          </span>
                        </div>
                      ) : (
                        <span className="bg-red-100 text-red-600 font-bold text-[10px] px-2 py-0.5 rounded-full">
                          UNREGISTERED
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              showDropdown &&
              searchQuery?.length > 0 &&
              searchResults?.length === 0 && (
                <ul className="absolute z-10 w-full bg-white border border-slate-200 rounded-xl mt-1 shadow-lg max-h-60 overflow-y-auto">
                  <li
                    className="px-4 py-2.5 hover:bg-indigo-50 cursor-pointer"
                    onClick={(e) => {
                      e.preventDefault();
                      setSearchQuery("");
                      setShowDropdown(false);
                      setTimeout(() => {
                        plateNumberRef.current?.focus();
                      }, 0);
                    }}
                  >
                    <div className="flex justify-start items-center gap-2">
                      <span className="text-xs text-slate-500">
                        Customer Not Found!
                      </span>
                      <button
                        onClick={() => {
                          console.log("Create New Customer Button Clicked");
                          setCreateNewCustomerName(searchQuery);

                          setTimeout(() => {
                            if (customerNameInputRef.current) {
                              const input =
                                customerNameInputRef.current.querySelector(
                                  "input",
                                );
                              if (input) input.focus();
                            }
                          }, 100);
                        }}
                        className="px-3 py-1 text-[11px] font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                      >
                        Create New?
                      </button>
                    </div>
                  </li>
                </ul>
              )
            )}
          </div>
        </div>
      </div>

      <div className="px-6 mb-6">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 relative overflow-hidden">
          <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-4">
            <ConfirmationNumberIcon className="h-4 w-4 text-indigo-600" />
            License & Registration
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-500">Emirate</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                  <LocationOnIcon className="h-4 w-4" />
                </span>
                <select
                  value={jobCardFormFields.emirate || ""}
                  onChange={(e) =>
                    setJobCardFormFields({ ...jobCardFormFields, emirate: e.target.value })
                  }
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                  <option value="">None</option>
                  <option value="Dubai">Dubai</option>
                  <option value="Abu Dhabi">Abu Dhabi</option>
                  <option value="Sharjah">Sharjah</option>
                  <option value="Ajman">Ajman</option>
                  <option value="Fujairah">Fujairah</option>
                  <option value="RAK">RAK</option>
                  <option value="UAQ">UAQ</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-500">Code</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                  <TagIcon className="h-4 w-4" />
                </span>
                <input
                  name="plateCode"
                  value={jobCardFormFields.plateCode || ""}
                  onChange={(e) =>
                    setJobCardFormFields({ ...jobCardFormFields, plateCode: e.target.value })
                  }
                  placeholder="Code"
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-1 relative">
              <label className="text-[11px] font-semibold text-slate-500">License Plate No. *</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                  <ConfirmationNumberIcon className="h-4 w-4" />
                </span>
                <input
                  ref={plateInputRef}
                  type="text"
                  maxLength={12}
                  required
                  value={jobCardFormFields.plateNumber || ""}
                  onChange={(e) => {
                    handleFormChange({
                      target: { name: "plateNumber", value: e.target.value },
                    });
                  }}
                  onFocus={() => setPlateSelectOpen(true)}
                  onBlur={() => setTimeout(() => setPlateSelectOpen(false), 200)}
                  placeholder="e.g. 24567"
                  className={`w-full pl-9 pr-3 py-2 border rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${!jobCardFormFields.plateNumber ? "border-red-300" : "border-slate-300"
                    }`}
                />
              </div>
              {plateSelectOpen && selectedCustomerVehicle?.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-40 overflow-y-auto">
                  {selectedCustomerVehicle
                    .map((v) => v.plate_no)
                    .filter(Boolean)
                    .map((plate) => (
                      <div
                        key={plate}
                        onMouseDown={() => {
                          const selectedVehicle = selectedCustomerVehicle.find(
                            (v) => v.plate_no === plate
                          );
                          handleFormChange({
                            target: { name: "plateNumber", value: plate },
                          });
                          if (selectedVehicle) {
                            setJobCardFormFields((prev) => ({
                              ...prev,
                              vinNumber: selectedVehicle.vin_no || "",
                              chasisNumber: selectedVehicle.Chassis_no || "",
                              vehicleBrand: selectedVehicle.Make || "",
                              vehicleModel: selectedVehicle.Model || "",
                              vehicleModelYear: selectedVehicle.Year || "",
                              numberOfCylinders: selectedVehicle.No_Cylinder || "",
                              engineCapacity: selectedVehicle.Eng_Capacity || "",
                              vehicleColor: selectedVehicle.Color || "",
                              engineNumber: selectedVehicle.Engine_Number || "",
                              insuranceProvider: selectedVehicle.InsuranceProvider || "",
                              taxNumber: selectedVehicle.Tax_No || "",
                              insurerAddress: selectedVehicle.Insurance_Addr || "",
                              policyNumber: selectedVehicle.PolicyNumber || "",
                              odometerReading: selectedVehicle.OdometerReading || "",
                              fuelLevel: selectedVehicle.FuelLevel || "",
                            }));
                          }
                          setPlateSelectOpen(false);
                        }}
                        className="px-4 py-2 text-xs hover:bg-indigo-50 cursor-pointer border-b border-slate-100 last:border-b-0"
                      >
                        {plate}
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* <TextField
          label="VIN Number"
          name="vinNumber"
          variant="standard"
          value={jobCardFormFields.vinNumber}
          // value={
          //   selectedCustomerVehicle
          //     ? selectedCustomerVehicle[0]?.vin_no
          //     : jobCardFormFields.vinNumber
          // }
          onChange={handleFormChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <NumbersIcon />
              </InputAdornment>
            ),
          }}
        /> */}

            <input
              name="chasisNumber"
              value={jobCardFormFields.chasisNumber}
              onChange={handleFormChange}
              placeholder="Chasis Number"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="mt-4 flex items-center gap-3">
            <input
              ref={mulkiyaInputRef}
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleMulkiyaScan(file);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => mulkiyaInputRef.current?.click()}
              disabled={mulkiyaScanning}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {mulkiyaScanning ? (
                <>
                  <FaSpinner className="animate-spin" size={12} />
                  Scanning...
                </>
              ) : (
                <>
                  <FaCamera size={12} />
                  Scan Mulkiya Card
                </>
              )}
            </button>
            {jobCardFormFields.chasisNumber && (
              <span className="text-[11px] text-emerald-600 font-medium">
                Chassis auto-filled from scan
              </span>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 relative overflow-hidden mb-6 mx-6">
            <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-4">
              <DriveEtaIcon className="h-4 w-4 text-indigo-600" />
              Vehicle Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Vehicle Brand *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <DriveEtaIcon className="h-4 w-4" />
                  </span>
                  <input
                    list="brandOptions"
                    value={jobCardFormFields.vehicleBrand}
                    onChange={(e) => {
                      const val = e.target.value;
                      handleFormChange({ target: { name: "vehicleBrand", value: val } });
                      setVehicleBrandInputValue(val);
                    }}
                    placeholder="e.g. Toyota"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                  <datalist id="brandOptions">
                    {brandResults.map((b) => (
                      <option key={b.Make} value={b.Make} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Vehicle Model</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <BuildIcon className="h-4 w-4" />
                  </span>
                  <input
                    list="modelOptions"
                    value={jobCardFormFields.vehicleModel}
                    onChange={(e) => {
                      const val = e.target.value;
                      handleFormChange({ target: { name: "vehicleModel", value: val } });
                      setModelInputValue(val);
                    }}
                    disabled={!jobCardFormFields.vehicleBrand}
                    placeholder="e.g. Land Cruiser"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 disabled:bg-slate-50 disabled:text-slate-400"
                  />
                  <datalist id="modelOptions">
                    {vehicleModels.map((m) => (
                      <option key={m} value={m} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Vehicle Model Year</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <CalendarTodayIcon className="h-4 w-4" />
                  </span>
                  <select
                    name="vehicleModelYear"
                    value={jobCardFormFields.vehicleModelYear}
                    onChange={handleFormChange}
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    <option value="">Vehicle Model Year</option>
                    {modelYears.map((year) => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Enquiry Date</label>
                <input
                  type="date"
                  value={dayjs(purchaseDate).format("YYYY-MM-DD")}
                  onChange={(e) => {
                    setEnquiryDateTouched(true);
                    setPurchaseDate(e.target.value);
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 relative overflow-hidden mb-6 mx-6">
            <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-4">
              <PersonIcon className="h-4 w-4 text-indigo-600" />
              Personal Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Customer Name *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <PersonIcon className="h-4 w-4" />
                  </span>
                  <input
                    ref={customerNameInputRef}
                    name="customerName"
                    required
                    value={createNewCustomerName || jobCardFormFields.customerName}
                    onChange={(e) => handleFormChange(e)}
                    placeholder="Customer Name"
                    className={`w-full pl-9 pr-3 py-2 border rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${!jobCardFormFields.customerName ? "border-red-300" : "border-slate-300"
                      }`}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Customer Contact Number *</label>
                <div className="flex gap-2 items-start">
                  <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                      <PhoneIcon className="h-4 w-4" />
                    </span>
                    <input
                      name="customerContact"
                      required
                      value={jobCardFormFields.customerContact}
                      onChange={handleFormChange}
                      placeholder="Contact Number"
                      className={`w-full pl-9 pr-3 py-2 border rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${!jobCardFormFields.customerContact ? "border-red-300" : "border-slate-300"
                        }`}
                    />
                  </div>
                  <label className="flex items-center gap-1 cursor-pointer mt-1.5">
                    <input
                      type="checkbox"
                      checked={jobCardFormFields.hasWhatsapp}
                      onChange={(e) =>
                        setJobCardFormFields({ ...jobCardFormFields, hasWhatsapp: e.target.checked })
                      }
                      className="sr-only"
                    />
                    <span className={`flex h-5 w-5 items-center justify-center rounded border text-xs ${jobCardFormFields.hasWhatsapp ? "bg-green-500 border-green-500 text-white" : "border-slate-300 bg-white"
                      }`}>
                      {jobCardFormFields.hasWhatsapp && "✓"}
                    </span>
                    <WhatsAppIcon className="h-4 w-4 text-green-500" />
                  </label>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Additional Number</label>
                <div className="flex gap-2 items-start">
                  <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                      <PhoneIcon className="h-4 w-4" />
                    </span>
                    <input
                      name="additionalNumber"
                      value={jobCardFormFields.additionalNumber}
                      onChange={handleFormChange}
                      placeholder="Additional Number"
                      className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                    />
                  </div>
                  <label className="flex items-center gap-1 cursor-pointer mt-1.5">
                    <input
                      type="checkbox"
                      checked={jobCardFormFields.hasAdditionalWhatsapp}
                      onChange={(e) =>
                        setJobCardFormFields({ ...jobCardFormFields, hasAdditionalWhatsapp: e.target.checked })
                      }
                      className="sr-only"
                    />
                    <span className={`flex h-5 w-5 items-center justify-center rounded border text-xs ${jobCardFormFields.hasAdditionalWhatsapp ? "bg-green-500 border-green-500 text-white" : "border-slate-300 bg-white"
                      }`}>
                      {jobCardFormFields.hasAdditionalWhatsapp && "✓"}
                    </span>
                    <WhatsAppIcon className="h-4 w-4 text-green-500" />
                  </label>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Email</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <EmailIcon className="h-4 w-4" />
                  </span>
                  <input
                    name="customerEmail"
                    value={jobCardFormFields.customerEmail}
                    onChange={handleFormChange}
                    placeholder="Email"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <HomeIcon className="h-4 w-4" />
                  </span>
                  <input
                    name="address"
                    value={jobCardFormFields.address}
                    onChange={handleFormChange}
                    placeholder="Address"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Street</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <HomeIcon className="h-4 w-4" />
                  </span>
                  <input
                    name="street"
                    value={jobCardFormFields.street}
                    onChange={handleFormChange}
                    placeholder="Street"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Additional Street</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <HomeIcon className="h-4 w-4" />
                  </span>
                  <input
                    name="additionalStreet"
                    value={jobCardFormFields.additionalStreet}
                    onChange={handleFormChange}
                    placeholder="Additional Street"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Building Number</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <HomeIcon className="h-4 w-4" />
                  </span>
                  <input
                    name="buildingNumber"
                    value={jobCardFormFields.buildingNumber}
                    onChange={handleFormChange}
                    placeholder="Building Number"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">City</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <LocationCityIcon className="h-4 w-4" />
                  </span>
                  <input
                    name="city"
                    value={jobCardFormFields.city}
                    onChange={handleFormChange}
                    placeholder="City"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Postal Code</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <MarkunreadMailboxIcon className="h-4 w-4" />
                  </span>
                  <input
                    name="postalCode"
                    value={jobCardFormFields.postalCode}
                    onChange={handleFormChange}
                    placeholder="Postal Code"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Province/State</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <MapIcon className="h-4 w-4" />
                  </span>
                  <input
                    name="provinceState"
                    value={jobCardFormFields.provinceState}
                    onChange={handleFormChange}
                    placeholder="Province/State"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Country Code</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <PublicIcon className="h-4 w-4" />
                  </span>
                  <input
                    name="countryCode"
                    value={jobCardFormFields.countryCode}
                    onChange={handleFormChange}
                    placeholder="Country Code"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">District/Neighbourhood</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <LocationOnIcon className="h-4 w-4" />
                  </span>
                  <input
                    name="districtNeighbourhood"
                    value={jobCardFormFields.districtNeighbourhood}
                    onChange={handleFormChange}
                    placeholder="District/Neighbourhood"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">TRN</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <ReceiptIcon className="h-4 w-4" />
                  </span>
                  <input
                    name="labourTRN"
                    value={jobCardFormFields.labourTRN}
                    onChange={handleFormChange}
                    placeholder="TRN"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Occupation</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <WorkIcon className="h-4 w-4" />
                  </span>
                  <input
                    name="occupation"
                    value={jobCardFormFields.occupation}
                    onChange={handleFormChange}
                    placeholder="Occupation"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Organisation</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <BusinessIcon className="h-4 w-4" />
                  </span>
                  <input
                    name="organisation"
                    value={jobCardFormFields.organisation}
                    onChange={handleFormChange}
                    placeholder="Organisation"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">How did you come to know about us?</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <InfoIcon className="h-4 w-4" />
                  </span>
                  <select
                    name="referralSource"
                    value={jobCardFormFields.referralSource}
                    onChange={handleFormChange}
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    <option value="">Select...</option>
                    <option value="searchEngine">Search Engine</option>
                    <option value="socialMedia">Social Media</option>
                    <option value="friend/Family">Friend/Family</option>
                    <option value="advertisement">Advertisement</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Customer Group</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <GroupIcon className="h-4 w-4" />
                  </span>
                  <select
                    name="customerGroup"
                    value={selectedCustomerGroup}
                    onChange={handleCustomerGroupChange}
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    <option value="">Customer Group</option>
                    {customerGroups.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Customer Tag</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <LabelIcon className="h-4 w-4" />
                  </span>
                  <select
                    name="customerTag"
                    value={selectedCustomerTag ? selectedCustomerTag.label : ""}
                    onChange={handleCustomerTagChange}
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    <option value="">Customer Tag</option>
                    {customerTags.map((tag) => (
                      <option key={tag.label} value={tag.label}>{tag.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 relative overflow-hidden mb-6 mx-6">
            <PartsGrid
              parts={parts}
              setParts={setParts}
              setPartsTotal={setPartsTotal}
              isAssembly={true}
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 relative overflow-hidden mb-6 mx-6">
            <div className="flex flex-wrap gap-6 items-center">
              <label className="flex items-center gap-3 cursor-pointer">
                <span className="text-[11px] font-semibold text-slate-500">B2B Customer</span>
                <input
                  type="checkbox"
                  checked={b2bChecked}
                  onChange={handleB2BChange}
                  className="sr-only"
                />
                <span className={`relative inline-block w-10 h-5 rounded-full transition-colors ${b2bChecked ? "bg-indigo-600" : "bg-slate-300"
                  }`}>
                  <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${b2bChecked ? "translate-x-5" : "translate-x-0"
                    }`} />
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <span className="text-[11px] font-semibold text-slate-500">Customer Consent</span>
                <input
                  type="checkbox"
                  checked={customerConsentChecked}
                  onChange={handleCustomerConsentChange}
                  className="sr-only"
                />
                <span className={`relative inline-block w-10 h-5 rounded-full transition-colors ${customerConsentChecked ? "bg-indigo-600" : "bg-slate-300"
                  }`}>
                  <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${customerConsentChecked ? "translate-x-5" : "translate-x-0"
                    }`} />
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <span className="text-[11px] font-semibold text-slate-500">Reference</span>
                <input
                  type="checkbox"
                  checked={referredByChecked}
                  onChange={handleReferredByChange}
                  className="sr-only"
                />
                <span className={`relative inline-block w-10 h-5 rounded-full transition-colors ${referredByChecked ? "bg-indigo-600" : "bg-slate-300"
                  }`}>
                  <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${referredByChecked ? "translate-x-5" : "translate-x-0"
                    }`} />
                </span>
              </label>

              {referredByChecked && (
                <div className="min-w-[200px] flex-1 max-w-xs space-y-1">
                  <label className="text-[11px] font-semibold text-slate-500">Referred By *</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                      <PersonIcon className="h-4 w-4" />
                    </span>
                    <input
                      list="referredByOptions"
                      value={jobCardFormFields.referredByName}
                      onChange={(e) => {
                        const val = e.target.value;
                        handleFormChange({ target: { name: "referredByName", value: val } });
                        setReferredByInputValue(val);
                      }}
                      placeholder="Referred By"
                      className={`w-full pl-9 pr-3 py-2 border rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 ${!jobCardFormFields.referredByName ? "border-red-300" : "border-slate-300"
                        }`}
                    />
                    <datalist id="referredByOptions">
                      {referredByResults.map((item, i) => (
                        <option key={i} value={item.referredByName || ""} />
                      ))}
                    </datalist>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="px-6 mb-6">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 relative overflow-hidden flex items-center justify-end gap-3">
              <button
                onClick={onCancelJobForm}
                className="px-4 py-2 text-xs font-semibold text-slate-500 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              {(() => {
                const missingFields = [];
                if (jobCardFormFields.plateNumber?.length <= 0)
                  missingFields.push("Plate number");
                if (jobCardFormFields.customerName?.length <= 1)
                  missingFields.push("Customer Name");
                if (jobCardFormFields.customerContact?.length <= 1)
                  missingFields.push("Customer Contact");
                if (isInvalidParts)
                  missingFields.push("Valid Parts Information");
                const isDisabled = missingFields.length > 0 || isSubmitting;
                return (
                  <div className="relative group">
                    <button
                      className={`px-5 py-2 text-xs font-semibold rounded-lg shadow-md hover:shadow-indigo-500/20 transition-all flex items-center gap-1.5 ${isDisabled
                        ? "bg-gray-400 cursor-not-allowed text-white"
                        : "text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800"
                        }`}
                      onClick={isDisabled ? undefined : onSaveJobCardForm}
                      disabled={isDisabled}
                    >
                      {isSubmitting ? "Submitting..." : "Submit"}
                    </button>
                    {missingFields.length > 0 && (
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800 text-white text-[10px] rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                        Please fill {missingFields.join(", ")}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-800" />
                      </div>
                    )}
                  </div>
                );
              })()}
              {selectedCustomer && (
                <button
                  onClick={resetJobCardForm}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Clear selected customer
                </button>
              )}
            </div>
          </div>

          {/* Success Toast */}
          {openSuccess && (
            <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-green-600 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 text-sm">
              <span>{openSuccessMessage}</span>
              <button onClick={handleCloseSuccess} className="ml-2 text-white/80 hover:text-white">&times;</button>
            </div>
          )}

          {/* Error Toast */}
          {openError && (
            <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-600 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 text-sm">
              <span>Error While Submitting Enquiry!</span>
              <button onClick={handleCloseError} className="ml-2 text-white/80 hover:text-white">&times;</button>
            </div>
          )}

          {/* Referred By Popup */}
          {showReferredByPopup && (
            <div className="fixed z-50 inset-0 bg-black/50 flex items-center justify-center px-4">
              <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-lg">
                <h2 className="text-sm font-semibold text-slate-800 mb-4">Referred By</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-500">Name</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                        <PersonIcon className="h-4 w-4" />
                      </span>
                      <input
                        value={jobCardFormFields.referredByName}
                        onChange={(e) =>
                          setJobCardFormFields({ ...jobCardFormFields, referredByName: e.target.value })
                        }
                        placeholder="Enter Referred By Name"
                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-500">Phone Number</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                        <PhoneIcon className="h-4 w-4" />
                      </span>
                      <input
                        value={jobCardFormFields.referredByNumber}
                        onChange={(e) =>
                          setJobCardFormFields({ ...jobCardFormFields, referredByNumber: e.target.value })
                        }
                        placeholder="Enter Phone Number"
                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-1 mb-4">
                  <label className="text-[11px] font-semibold text-slate-500">Remarks</label>
                  <textarea
                    value={jobCardFormFields.referredByRemarks}
                    onChange={(e) =>
                      setJobCardFormFields({ ...jobCardFormFields, referredByRemarks: e.target.value })
                    }
                    rows={3}
                    placeholder="Enter Remarks"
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
                    className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-md hover:shadow-indigo-500/20 transition-all flex items-center gap-1.5"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Referred By Success Toast */}
          {showAddReferredBy && (
            <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-blue-600 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 text-sm">
              <span>Referred By Added Successfully!</span>
              <button onClick={() => setShowAddReferredBy(false)} className="ml-2 text-white/80 hover:text-white">&times;</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Enquiry;

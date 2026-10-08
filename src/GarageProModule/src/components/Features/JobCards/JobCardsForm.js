import React, { useState, useRef, useEffect } from "react";
import ServiceLogo from "../../../assets/car-service-logo.webp";
import Box from "@mui/material/Box";
import dayjs from "dayjs";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import Autocomplete from "@mui/material/Autocomplete";
import { createFilterOptions } from "@mui/material/Autocomplete";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import Tooltip from "@mui/material/Tooltip";
import Slider from "@mui/material/Slider";
import LocalGasStationIcon from "@mui/icons-material/LocalGasStation";
import {
  TextField,
  MenuItem,
  Select,
  // TextareaAutosize,
  Checkbox,
  InputLabel,
  Input,
  FormControl,
  InputAdornment,
  FormHelperText,
} from "@mui/material";

import DriveEtaIcon from "@mui/icons-material/DriveEta";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import NumbersIcon from "@mui/icons-material/Numbers";
import BuildIcon from "@mui/icons-material/Build";
import { styled } from "@mui/material/styles";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import ListItemText from "@mui/material/ListItemText";
import Radio from "@mui/material/Radio";
import Chip from "@mui/material/Chip";
import GroupIcon from "@mui/icons-material/Group";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import LabelIcon from "@mui/icons-material/Label";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import TagIcon from "@mui/icons-material/Tag";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PrecisionManufacturingIcon from "@mui/icons-material/PrecisionManufacturing";
import SettingsIcon from "@mui/icons-material/Settings";
import SpeedIcon from "@mui/icons-material/Speed";
import ColorLensIcon from "@mui/icons-material/ColorLens";
import BusinessIcon from "@mui/icons-material/Business";
import ReceiptIcon from "@mui/icons-material/Receipt";
// import LocationOnIcon from "@mui/icons-material/LocationOn";
import DescriptionIcon from "@mui/icons-material/Description";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import HomeIcon from "@mui/icons-material/Home";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import MarkunreadMailboxIcon from "@mui/icons-material/MarkunreadMailbox";
import MapIcon from "@mui/icons-material/Map";
import PublicIcon from "@mui/icons-material/Public";
import WorkIcon from "@mui/icons-material/Work";
import InfoIcon from "@mui/icons-material/Info";
import SearchIcon from "@mui/icons-material/Search";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import CloseIcon from "@mui/icons-material/Close";
import axios from "axios";
import PartsGrid from "./PartsGrid";

import {
  customerGroups,
  customerTags,
  modelYears,
  vehicleBrands,
  // vehicleModels,
} from "../../Data/DummyData";
import { BASE_URL, companyCode } from "../../databaseName";
import { useNavigate } from "react-router-dom";

const JobCardsForm = () => {
  const [b2bChecked, setb2bChecked] = useState(false);
  const [customerConsentChecked, setCustomerConsentChecked] = useState(false);
  const [referredByChecked, setReferredByChecked] = useState(false);
  const [selectedCustomerGroup, setSelectedCustomerGroup] = useState("");
  const [selectedCustomerTag, setSelectedCustomerTag] = useState("");
  const [selectedVehicleBrand, setSelectedVehicleBrand] = useState("");
  const [selectedVehicleModel, setSelectedVehicleModel] = useState("");
  const [selectedVehicleModelYear, setSelectedVehicleModelYear] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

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
      (tag) => tag.label === selectedLabel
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

  const selectRef = useRef(null);

  const filteredBrands = vehicleBrands?.filter((brand) =>
    brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const IosSwitch = styled((props) => (
    <Switch
      focusVisibleClassName=".Mui-focusVisible"
      disableRipple
      {...props}
    />
  ))(({ theme }) => ({
    width: 42,
    height: 26,
    padding: 0,
    marginRight: 6,
    "& .MuiSwitch-switchBase": {
      padding: 0,
      margin: 2,
      transitionDuration: "300ms",
      "&.Mui-checked": {
        transform: "translateX(16px)",
        color: "#fff",
        "& + .MuiSwitch-track": {
          backgroundColor: "#65C466",
          opacity: 1,
          border: 0,
        },
        "&.Mui-disabled + .MuiSwitch-track": {
          opacity: 0.5,
        },
      },
      "&.Mui-focusVisible .MuiSwitch-thumb": {
        color: "#33cf4d",
        border: "6px solid #fff",
      },
      "&.Mui-disabled .MuiSwitch-thumb": {
        color: theme.palette.grey[100],
      },
      "&.Mui-disabled + .MuiSwitch-track": {
        opacity: 0.7,
      },
    },
    "& .MuiSwitch-thumb": {
      boxSizing: "border-box",
      width: 22,
      height: 22,
    },
    "& .MuiSwitch-track": {
      borderRadius: 13,
      backgroundColor: "#E9E9EA",
      opacity: 1,
      transition: theme.transitions.create(["background-color"], {
        duration: 500,
      }),
    },
  }));

  const ITEM_HEIGHT = 48;
  const ITEM_PADDING_TOP = 8;
  const MenuProps = {
    PaperProps: {
      style: {
        maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
        width: 250,
      },
    },
  };

  const [insuranceExpiryDate, setInsuranceExpiryDate] = useState(
    dayjs().format("YYYY-MM-DD")
  );
  const [purchaseDate, setPurchaseDate] = useState(
    dayjs().format("YYYY-MM-DD")
  );

  ///////////////////////////////////////

  const initialJobCardFormFields = {
    id: "", //
    accountNumber: "00000000", //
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
    referredByName: "", //
    referredByNumber: "0",
    referredByRemarks: "",
  };

  const [jobCardFormFields, setJobCardFormFields] = useState(
    initialJobCardFormFields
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
          `${BASE_URL}/api/Search_Customer/${companyCode}?Mode=PICK_MODEL&deptno=NA&SEARCH=${value}`
        );
        // `${BASE_URL}/api/Search_Customer/${companyCode}?Mode=JIMG&deptno=NA&SEARCH=${jno}`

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
    partsToSend.every((part) => part.item.trim() === "");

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

  const onSaveJobCardForm = () => {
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
    // \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\
    // setJobCardFormFields(initialJobCardFormFields);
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

  /////////////////////////////////////////

  const handleSearchRegisteredCustomer = async (searchTerm) => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_Customer/${companyCode}?Mode=SEARCH_CUSTOMERS&deptno=NA&SEARCH=${searchTerm}`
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
    if (!accountNo.trim()) {
      setSearchResults([]);
      return;
    }
    console.log("selected customer :", accountNo);
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_Customer/${companyCode}?Mode=PICK_CUSTOMER&deptno=NA&SEARCH=${accountNo}`
      );
      const data = response.data;
      // setSearchResults(data || []);
      setSelectedCustomer(data);
      console.log("Selected Registered Customer : ", data);
      if (data && data[0]) {
        setJobCardFormFields((prev) => ({
          ...prev,
          accountNumber: data[0].Account || "00000000",
          customerName: data[0].Customer || "",
          customerContact: data[0].Phone || "",
          customerEmail: data[0].Email || "",
          address: data[0].Address || "",
          street: data[0].Street || "",
          additionalStreet: data[0].AdditionalStreet || "",
          buildingNumber: data[0].BuildingNumber || "",
          city: data[0].City || "",
          postalCode: data[0].PostalCode || "",
          provinceState: data[0].ProvinceState || "",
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
        `${BASE_URL}/api/Search_Customer/${companyCode}?Mode=PICK_FLEET&deptno=NA&SEARCH=${accountNo}`
      );
      const data = response.data;
      setSelectedCustomerPlate(data[0]?.plate_no);
      // console.log("Selected Registered Customer Plate : ", data[0]?.plate_no);
      console.log("Selected Registered Customer Plate : ", data[0]?.plate_no);
      setSelectedCustomerVehicle(data);
      console.log("Selected Registered Customer Vehicle : ", data);
      const registeredVehicles = data;
      const customerPlateNumbers = registeredVehicles.map(
        (vehicle) => vehicle.plate_no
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
        `${BASE_URL}/api/Search_Customer/${companyCode}?Mode=PICK_MAKE&deptno=NA&SEARCH=NA`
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
        `${BASE_URL}/api/Search_Customer/${companyCode}?Mode=PICK_REFERENCE&deptno=NA&SEARCH=NA`
      );
      const data = response.data;
      setReferredByResults(data);
      console.log("Referred By : ", data);
    } catch (error) {
      console.error("Error While fetching vehicle brands!", error);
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
    "0"
  )}-${String(today.getDate()).padStart(2, "0")}-${today.getFullYear()}`;
  // console.log("today:", formattedToday);

  const initialFormData = {
    mode: "NEW",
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
    // b2B: "",
    // custConsent: "",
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
    b2B: "",
    custConsent: "",
    referStatus: "No",
    referredByName: "",
    referredByNumber: "0",
    referredByRemarks: "",
  };

  const [formData, setFormData] = useState(initialFormData);
  const [dataFromLocal, setDataFromLocal] = useState(null);

  const mapLocalToApiFormat = (localData, selectedCustomer) => {
    setDataFromLocal(localData);
    console.log("localData:", localData);
    // const account =
    //   selectedCustomer && selectedCustomer?.length > 0
    //     ? selectedCustomer[0].Account
    //     : "00000000";

    // const emailToSend =
    //   selectedCustomer && selectedCustomer?.length > 0
    //     ? selectedCustomer[0].Email
    //     : "dummyEmail";
    return {
      ...initialFormData,

      mode: "NEW",
      account: localData.accountNumber || "00000000",
      address1: "",
      address2: localData.address || "",
      address3: localData.street || "",
      phone: localData.customerContact || "",
      hasWhatsapp: localData.hasWhatsapp + "",
      hasAdditionalWhatsapp: localData.hasAdditionalWhatsapp + "",
      fax: "",
      address4: "",
      msg: "",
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
      // plateNo: `${jobCardFormFields.emirate || ""}-${jobCardFormFields.plateCode || ""}-${jobCardFormFields.plateNumber || ""}`.replace(/-+/g, "-").replace(/^-|-$/g, "")|| "",
      plateNo: `${jobCardFormFields.emirate || ""}-${jobCardFormFields.plateCode || ""
        }-${jobCardFormFields.plateNumber || ""}`.trim(),
      // plateNo: `${jobCardFormFields.emirate || ""}-${
      //   jobCardFormFields.plateNumber || ""
      // }`.trim(),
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
      registrationCertificate: localData.registrationCertificate || "",
      policyNumber: localData.policyNumber || "",
      insuranceExpiryDate: insuranceExpiryDate,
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

  const handleSubmit = async () => {
    const localJobCards = JSON.parse(localStorage.getItem("jobCards")) || [];

    if (localJobCards?.length === 0) {
      alert("No saved job card data found!");
      return;
    }

    const latestJobCard = localJobCards[localJobCards?.length - 1];

    // const formDataPayload = mapLocalToApiFormat(latestJobCard);

    const formDataPayload = mapLocalToApiFormat({
      ...jobCardFormFields,
      parts,
      totalAmount: partsTotal,
    });

    try {
      const response = await axios.post(
        `${BASE_URL}/api/JobCard?CmpCode=${companyCode}`,
        formDataPayload,
        { headers: { "Content-Type": "application/json" } }
      );
      const data = response.data;
      console.log("Form Submitted Succesfully!", data);
      // alert("Job card submitted to API!");
      setOpenSuccessMessage(data.message);
      setOpenSuccess(true);
      setSelectedCustomerGroup("");
      setSelectedCustomerTag("");
      setb2bChecked(false);
      setCustomerConsentChecked(false);
      setReferredByChecked(false);
      setSearchQuery("");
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

  useEffect(() => {
    if (plateInputRef.current) {
      plateInputRef.current.focus();
    }
  }, []);

  const onVehicleBrandSearch = (event) => {
    const searchTermData = event.target.value.toLowerCase();
    console.log("searchTermData:", searchTermData);
    setSearchTerm(searchTermData);
    const filteredBrands = vehicleBrands.filter((brand) =>
      brand.toLowerCase().includes(searchTermData)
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

  const isFormInvalid =
    jobCardFormFields.plateNumber?.length <= 1 ||
    jobCardFormFields.vehicleBrand?.length <= 1 ||
    jobCardFormFields.vehicleModel?.length <= 1 ||
    jobCardFormFields.customerName?.length <= 1 ||
    jobCardFormFields.chasisNumber?.length <= 1 ||
    jobCardFormFields.customerContact?.length <= 1 ||
    isInvalidParts;
  // jobCardFormFields.jobDetails?.length === 0 ||
  // dataFromLocal?.parts?.length === 0 ||
  // jobCardFormFields.jobDetails?.[0]?.matCode === ""; ||

  const [showReferredByPopup, setShowReferredByPopup] = useState(false);

  const handleAddNewReferredByData = (newData) => {
    console.log("New Referred By Data:", newData);
    jobCardFormFields.referredByName = newData;
    setShowReferredByPopup(true);
  };

  const handleAddReferredBy = () => {
    setShowReferredByPopup(false);

    console.log("Referred By Data Added");
  };

  // const [plateCode, setPlateCode] = useState("");

  return (
    <Box
      className="bg-gray-100 text-gray-700 rounded-lg shadow-lg h-screen overflow-y-scroll scrollbar-none"
      sx={{ width: "100%", maxWidth: "100%" }}
    >
      <div className="flex justify-between items-center p-2">
        <div>
          <h2 className="text-2xl pl-4">Job Card</h2>
          <h4 className="text-sm pl-4 font-normal text-grey-600">
            Add details to your job card
          </h4>
        </div>
        <img src={ServiceLogo} alt="headerLogo" className="w-44 h-30" />
      </div>

      <div className="mx-2 my-4 relative">
        <div className="relative w-full">
          <Box className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 ">
            <SearchIcon className="h-5 w-5" />
          </Box>
          <input
            type="text"
            placeholder="Search Customer Name / Mobile Number / Plate Number..."
            className="w-full pl-10 pr-8 py-2 rounded-lg shadow focus:outline-none focus:ring-2 focus:ring-blue-400 border border-gray-300 hover:border-gray-400 transition-colors"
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
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
              onClick={() => setSearchQuery("")}
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          )}

          {showDropdown && searchResults?.length > 0 ? (
            <ul className="absolute z-10 w-full bg-white border rounded-lg mt-1 shadow max-h-60 overflow-y-auto">
              {searchResults.map((customer, idx) => (
                <li
                  key={idx}
                  className="px-4 py-2 hover:bg-blue-100 cursor-pointer"
                  onClick={() => {
                    console.log("Selected:", customer);
                    setSearchQuery(customer.CustomerName);
                    setShowDropdown(false);
                    handleSelectRegisteredCustomer(customer.Account);
                    setUseSelectInput(true);
                  }}
                >
                  <div className="font-medium">Name: {customer.Customer}</div>
                  <div className="text-sm text-gray-600">
                    Phone: {customer.Contact}
                  </div>
                  <div className="text-sm text-gray-600">
                    Account: {customer.Account}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            showDropdown &&
            searchQuery?.length > 0 &&
            searchResults?.length === 0 && (
              <ul className="absolute z-10 w-full bg-white border rounded-lg mt-1 shadow max-h-60 overflow-y-auto">
                <li
                  className="px-4 py-2 hover:bg-blue-100 cursor-pointer"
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
                    <div className="text-sm text-gray-600 mr-2">
                      Customer Not Found!
                    </div>
                    <button
                      onClick={() => {
                        console.log("Create New Customer Button Clicked");
                        setTimeout(() => {
                          if (plateInputRef.current) {
                            const input =
                              plateInputRef.current.querySelector("input");
                            if (input) input.focus();
                          }
                        }, 100);
                      }}
                      className="bg-blue-500 px-2 py-1 text-white rounded-lg"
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

      <div className="bg-white p-4 rounded-lg m-2 mb-4 grid grid-cols-1 md:grid-cols-4 gap-4 shadow">
        <FormControl variant="standard" sx={{ minWidth: 100, width: "100%" }}>
          <InputLabel id="emirate-label" error={!jobCardFormFields.emirate}>
            Emirate
          </InputLabel>
          <Select
            // Add this line to show error
            labelId="emirate-label"
            value={jobCardFormFields.emirate || ""}
            onChange={(e) => {
              const value = e.target.value;

              setJobCardFormFields((prev) => ({
                ...prev,
                emirate: value,
                plateCode:
                  value === "Unregistered" ? "Unregistered" : prev.plateCode,
                plateNumber:
                  value === "Unregistered" ? "Unregistered" : prev.plateNumber,
              }));
            }}
            label="Emirate"
            input={
              <Input
                startAdornment={
                  <InputAdornment position="start">
                    <LocationOnIcon
                      style={{
                        color: !jobCardFormFields.emirate ? "red" : "inherit",
                      }}
                    />
                  </InputAdornment>
                }
              />
            }
          >
            <MenuItem value="">
              <em>None</em>
            </MenuItem>
            <MenuItem value="Unregistered">Unregistered</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
            <MenuItem value="Abu Dhabi">Abu Dhabi (AD)</MenuItem>
            <MenuItem value="Dubai">Dubai (DXB)</MenuItem>
            <MenuItem value="Sharjah">Sharjah (SHJ)</MenuItem>
            <MenuItem value="Ajman">Ajman (AJM)</MenuItem>
            <MenuItem value="Fujairah">Fujairah (FUJ)</MenuItem>
            <MenuItem value="Ras Al Khaimah">Ras Al Khaimah (RAK)</MenuItem>
            <MenuItem value="Umm Al Quwain">Umm Al Quwain (UAQ)</MenuItem>
          </Select>
        </FormControl>

        {/* Plate Code Selector */}
        <FormControl variant="standard" sx={{ minWidth: 100, width: "100%" }}>
          <TextField
            name="plateCode" // Add this line
            label="Code"
            variant="standard"
            value={jobCardFormFields.plateCode || ""}
            error={!jobCardFormFields.plateCode}
            // onChange={handleFormChange} // Use centralized handler
            onChange={(e) =>
              setJobCardFormFields({
                ...jobCardFormFields,
                plateCode: e.target.value,
              })
            }
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start" sx={{ mr: 1 }}>
                  <TagIcon
                    style={{
                      color: !jobCardFormFields.plateCode ? "red" : "inherit",
                    }}
                  />
                </InputAdornment>
              ),
            }}
          />
        </FormControl>

        <Autocomplete
          // ref={plateInputRef}
          freeSolo
          open={plateSelectOpen}
          onOpen={() => setPlateSelectOpen(true)}
          onClose={() => setPlateSelectOpen(false)}
          options={
            selectedCustomerVehicle?.map((v) => v.plate_no).filter(Boolean) ||
            []
          }
          value={jobCardFormFields.plateNumber || ""}
          onChange={(event, newValue) => {
            handleFormChange({
              target: {
                name: "plateNumber",
                value: newValue,
              },
            });

            const selectedVehicle = selectedCustomerVehicle?.find(
              (v) => v.plate_no === newValue
            );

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
          }}
          onInputChange={(event, newInputValue) => {
            handleFormChange({
              target: {
                name: "plateNumber",
                value: newInputValue,
              },
            });
          }}
          renderInput={(params) => (
            <div className="flex justify-center items-center gap-2">
              <TextField
                {...params}
                fullWidth
                ref={plateInputRef}
                variant="standard"
                required
                label="License Plate No."
                error={!jobCardFormFields.plateNumber}
                inputProps={{
                  ...params.inputProps,
                  maxLength: 12,
                }}
                InputProps={{
                  ...params.InputProps,
                  startAdornment: (
                    <InputAdornment position="start" sx={{ mr: 1 }}>
                      <ConfirmationNumberIcon
                        style={{
                          color: !jobCardFormFields.plateNumber
                            ? "red"
                            : "inherit",
                        }}
                      />
                    </InputAdornment>
                  ),
                }}
              />
            </div>
          )}
        />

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

        <TextField
          label="Chasis Number"
          name="chasisNumber"
          variant="standard"
          value={jobCardFormFields.chasisNumber}
          required
          error={!jobCardFormFields.chasisNumber}
          // value={
          //   selectedCustomerVehicle
          //     ? selectedCustomerVehicle[0]?.Chassis_no
          //     : jobCardFormFields.chasisNumber
          // }
          onChange={handleFormChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <PrecisionManufacturingIcon
                  style={{
                    color: !jobCardFormFields.chasisNumber ? "red" : "inherit",
                  }}
                />
              </InputAdornment>
            ),
          }}
        />
      </div>

      <div className=" bg-white p-4 m-2 rounded-lg shadow">
        <h2 className="font-bold text-gray-500 mb-4">Vehicle Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormControl fullWidth error={!jobCardFormFields.vehicleBrand}>
            <Autocomplete
              freeSolo
              value={jobCardFormFields.vehicleBrand}
              inputValue={inputValue}
              // options={brandOptions}
              options={brandResults.map((brand) => brand.Make)}
              onInputChange={(event, newInputValue) =>
                setInputValue(newInputValue)
              }
              onChange={(event, newValue) => {
                let finalValue = "";

                if (typeof newValue === "string") {
                  finalValue = newValue;
                } else if (newValue?.inputValue) {
                  finalValue = newValue.inputValue;
                } else if (newValue) {
                  finalValue = newValue;
                }

                // Update form field
                handleFormChange({
                  target: { name: "vehicleBrand", value: finalValue },
                });

                // Add to brand options if not already present
                // if (finalValue && !brandOptions.includes(finalValue)) {
                //   setBrandOptions((prev) => [...prev, finalValue]);
                // }
                if (finalValue && !brandResults.includes(finalValue)) {
                  setBrandResults((prev) => [...prev, finalValue]);
                }
              }}
              filterOptions={(options, params) => {
                const filtered = filter(options, params);
                const { inputValue } = params;

                if (inputValue !== "" && !options.includes(inputValue)) {
                  filtered.push({
                    inputValue,
                    // label: `Add "${inputValue}" as a new brand`,
                    label: (
                      <button
                        // onClick={(e) => {
                        //   e.stopPropagation();
                        //   // handleAddNewBrand(inputValue); // implement this function
                        // }}
                        className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                      >
                        Add "{inputValue}" as a new brand
                      </button>
                    ),
                  });
                }

                return filtered;
              }}
              getOptionLabel={(option) => {
                if (typeof option === "string") return option;
                if (option?.inputValue) return option?.inputValue;
                return option?.label || option;
              }}
              renderOption={(props, option) => (
                <li {...props}>
                  {typeof option === "string" ? option : option?.label}
                </li>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  required
                  label="Vehicle Brand"
                  variant="standard"
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <InputAdornment position="start">
                        <DriveEtaIcon
                          style={{
                            color: !jobCardFormFields.vehicleBrand
                              ? "red"
                              : "inherit",
                          }}
                        />
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />
          </FormControl>

          {/* Model  */}
          <Autocomplete
            freeSolo
            disabled={!jobCardFormFields.vehicleBrand}
            value={jobCardFormFields.vehicleModel}
            inputValue={modelInputValue}
            // options={vehicleModels2}
            options={vehicleModels}
            onInputChange={(event, newInputValue) =>
              setModelInputValue(newInputValue)
            }
            onChange={(event, newValue) => {
              let finalValue = "";

              if (typeof newValue === "string") {
                finalValue = newValue;
              } else if (newValue?.inputValue) {
                finalValue = newValue.inputValue;
              } else if (newValue) {
                finalValue = newValue;
              }

              // Update form state
              handleFormChange({
                target: { name: "vehicleModel", value: finalValue },
              });

              // Add new model if it's not in the list
              // if (finalValue && !vehicleModels2.includes(finalValue)) {
              //   setVehicleModels2((prev) => [...prev, finalValue]);
              // }
              if (finalValue && !vehicleModels.includes(finalValue)) {
                setVehicleModels((prev) => [...prev, finalValue]);
              }
            }}
            filterOptions={(options, params) => {
              const filtered = filter(options, params);
              const { inputValue } = params;

              if (inputValue !== "" && !options.includes(inputValue)) {
                filtered.push({
                  inputValue,
                  label: `Add "${inputValue}" as a new model`,
                });
              }

              return filtered;
            }}
            getOptionLabel={(option) => {
              if (typeof option === "string") return option;
              if (option.inputValue) return option.inputValue;
              return option.label || option;
            }}
            renderOption={(props, option) => (
              <li {...props}>
                {typeof option === "string" ? (
                  option
                ) : option.inputValue ? (
                  <div className="w-full text-white text-center bg-green-500 px-3 py-1 rounded cursor-pointer">
                    {option.label}
                  </div>
                ) : (
                  option.label
                )}
              </li>
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                required
                label="Vehicle Model"
                variant="standard"
                error={!jobCardFormFields.vehicleModel}
                InputProps={{
                  ...params.InputProps,
                  startAdornment: (
                    <InputAdornment position="start">
                      <BuildIcon
                        style={{
                          color: !jobCardFormFields.vehicleModel
                            ? "red"
                            : "inherit",
                        }}
                      />
                    </InputAdornment>
                  ),
                }}
              />
            )}
          />

          {/* Model Year  */}

          <FormControl className="w-[100%]">
            <InputLabel id="radio-select-label">Vehicle Model Year</InputLabel>
            <Select
              labelId="radio-select-label"
              id="radio-select"
              name="vehicleModelYear"
              // value={selectedVehicleModelYear}
              // name="year"
              // value={formData.year}
              // onChange={handleVehicleModelYearChange}
              onChange={handleFormChange}
              value={jobCardFormFields.vehicleModelYear}
              // value={
              //   selectedCustomerVehicle
              //     ? selectedCustomerVehicle[0]?.Year
              //     : jobCardFormFields.vehicleModelYear
              // }
              renderValue={(selected) => selected || "Vehicle Model Year"}
              MenuProps={MenuProps}
              variant="standard"
              input={
                <Input
                  startAdornment={
                    <InputAdornment position="start">
                      <CalendarTodayIcon />
                    </InputAdornment>
                  }
                />
              }
            >
              {modelYears.map((name) => (
                <MenuItem key={name} value={name} className="scrollbar-none">
                  {/* <Radio
                    checked={selectedVehicleModelYear === name}
                    value={name}
                  /> */}
                  <ListItemText primary={name} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* new fields  */}

          <FormControl className="w-[100%]">
            <TextField
              name="numberOfCylinders"
              // name="noCylinder"
              label="Number of Cylinders"
              // type="number"
              // value={formData.noCylinder}
              onChange={handleFormChange}
              value={jobCardFormFields.numberOfCylinders}
              // value={
              //   selectedCustomerVehicle
              //     ? selectedCustomerVehicle[0]?.No_Cylinder
              //     : jobCardFormFields.numberOfCylinders
              // }
              variant="standard"
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SettingsIcon />
                  </InputAdornment>
                ),
              }}
            />
          </FormControl>

          <FormControl className="w-[100%]">
            <TextField
              name="engineCapacity"
              label="Engine Capacity (cc)"
              // type="number"
              variant="standard"
              onChange={handleFormChange}
              value={jobCardFormFields.engineCapacity}
              // value={
              //   selectedCustomerVehicle
              //     ? selectedCustomerVehicle[0]?.Eng_Capacity
              //     : jobCardFormFields.engineCapacity
              // }
              // value={formData.engCapacity}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SpeedIcon />
                  </InputAdornment>
                ),
              }}
            />
          </FormControl>

          <FormControl className="w-[100%]">
            <TextField
              label="Vehicle Color"
              name="vehicleColor"
              variant="standard"
              value={jobCardFormFields.vehicleColor}
              // value={
              //   selectedCustomerVehicle
              //     ? selectedCustomerVehicle[0]?.Color
              //     : jobCardFormFields.vehicleColor
              // }
              onChange={handleFormChange}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <ColorLensIcon />
                  </InputAdornment>
                ),
              }}
            />
          </FormControl>

          <FormControl className="w-[100%]">
            <TextField
              name="engineNumber"
              label="Engine Number"
              variant="standard"
              value={jobCardFormFields.engineNumber}
              // value={
              //   selectedCustomerVehicle
              //     ? selectedCustomerVehicle[0]?.Engine_Number
              //     : jobCardFormFields.engineNumber
              // }
              onChange={handleFormChange}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <ConfirmationNumberIcon />
                  </InputAdornment>
                ),
              }}
            />
          </FormControl>

          <FormControl className="w-[100%]">
            <TextField
              name="insuranceProvider"
              label="Insurance Provider"
              variant="standard"
              value={jobCardFormFields.insuranceProvider}
              // value={
              //   selectedCustomerVehicle
              //     ? selectedCustomerVehicle[0]?.InsuranceProvider
              //     : jobCardFormFields.insuranceProvider
              // }
              onChange={handleFormChange}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <BusinessIcon />
                  </InputAdornment>
                ),
              }}
            />
          </FormControl>

          <FormControl className="w-[100%]">
            <TextField
              name="taxNumber"
              label="Insurer Tax No."
              variant="standard"
              value={jobCardFormFields.taxNumber}
              // value={
              //   selectedCustomerVehicle
              //     ? selectedCustomerVehicle[0]?.Tax_No
              //     : jobCardFormFields.taxNumber
              // }
              onChange={handleFormChange}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <ReceiptIcon />
                  </InputAdornment>
                ),
              }}
            />
          </FormControl>

          <FormControl className="w-[100%]">
            <TextField
              name="insurerAddress"
              label="Insurer Address"
              variant="standard"
              fullWidth
              // multiline
              // rows={2}
              value={jobCardFormFields.insurerAddress}
              // value={
              //   selectedCustomerVehicle
              //     ? selectedCustomerVehicle[0]?.Insurance_Addr
              //     : jobCardFormFields.insurerAddress
              // }
              onChange={handleFormChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LocationOnIcon />
                  </InputAdornment>
                ),
              }}
            />
          </FormControl>

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DemoContainer components={["DatePicker"]}>
              <DatePicker
                name="purchaseDate"
                value={purchaseDate ? dayjs(purchaseDate) : null}
                onChange={(newValue) => {
                  if (newValue) {
                    const formattedDate = dayjs(newValue).format("YYYY-MM-DD");
                    console.log("Formatted Purchase Date:", formattedDate);
                    setPurchaseDate(formattedDate);
                  } else {
                    setPurchaseDate("");
                  }
                }}
                label="Purchase Date"
                variant="standard"
                sx={{
                  minWidth: 350,
                  "& .MuiInput-underline:before": {
                    borderBottomColor: "rgba(0, 0, 0, 0.42)",
                  },
                  "& .MuiInput-underline:hover:not(.Mui-disabled):before": {
                    borderBottomColor: "rgba(0, 0, 0, 0.87)",
                  },
                  "& .MuiInput-underline:after": {
                    borderBottomColor: "primary.main",
                  },
                }}
              />
            </DemoContainer>
          </LocalizationProvider>

          <FormControl className="w-[100%]">
            <Typography variant="subtitle2" gutterBottom>
              Registration Certificate
            </Typography>
            <input
              name="registrationCertificate"
              accept="image/*,.pdf"
              style={{ display: "none" }}
              id="registration-certificate-upload"
              type="file"
              value={jobCardFormFields.registrationCertificate}
              onChange={handleFormChange}
            />

            <label htmlFor="registration-certificate-upload">
              <Button
                variant="standard"
                component="span"
                startIcon={<CloudUploadIcon />}
                fullWidth
              >
                Upload File
              </Button>
            </label>
          </FormControl>

          <FormControl className="w-[100%]">
            <TextField
              name="policyNumber"
              label="Policy Number"
              variant="standard"
              value={jobCardFormFields.policyNumber}
              // value={
              //   selectedCustomerVehicle
              //     ? selectedCustomerVehicle[0]?.PolicyNumber
              //     : jobCardFormFields.policyNumber
              // }
              onChange={handleFormChange}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <DescriptionIcon />
                  </InputAdornment>
                ),
              }}
            />
          </FormControl>

          <FormControl className="w-[100%]">
            <TextField
              name="odometerReading"
              label="Odometer Reading (KM)"
              variant="standard"
              value={jobCardFormFields.odometerReading}
              // value={
              //   selectedCustomerVehicle
              //     ? selectedCustomerVehicle[0]?.OdometerReading
              //     : jobCardFormFields.odometerReading
              // }
              onChange={handleFormChange}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    {/* <DescriptionIcon /> */}
                    <SpeedIcon />
                  </InputAdornment>
                ),
              }}
            />
          </FormControl>

          <FormControl className="w-full">
            <InputLabel shrink>Fuel Level</InputLabel>
            <div className="flex items-center gap-4 mt-2">
              <LocalGasStationIcon className="text-gray-500" />
              <Slider
                name="fuelLevel"
                // value={Number(jobCardFormFields.fuelLevel)}
                value={jobCardFormFields.fuelLevel}
                onChange={(e, newValue) =>
                  handleFormChange({
                    target: { name: "fuelLevel", value: newValue + "" },
                  })
                }
                aria-labelledby="fuel-level-slider"
                valueLabelDisplay="on"
                min={0}
                max={100}
                step={1}
                sx={{ width: "100%" }}
              />
            </div>
          </FormControl>

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DemoContainer components={["DatePicker"]}>
              <DatePicker
                name="insuranceExpiryDate"
                label="Insurance Expiry Date"
                variant="standard"
                value={insuranceExpiryDate ? dayjs(insuranceExpiryDate) : null}
                onChange={(newValue) => {
                  if (newValue) {
                    const formattedDate = dayjs(newValue).format("YYYY-MM-DD");
                    console.log(
                      "Formatted Insurance Expiry Date:",
                      formattedDate
                    );
                    setInsuranceExpiryDate(formattedDate);
                  } else {
                    setInsuranceExpiryDate("");
                  }
                }}
                sx={{ minWidth: 250, border: "none" }}
              />
            </DemoContainer>
          </LocalizationProvider>

          <FormControl className="w-[100%]">
            <Typography variant="subtitle2" gutterBottom>
              Insurance Document
            </Typography>
            <input
              accept="image/*,.pdf"
              style={{ display: "none" }}
              id="insurance-upload"
              name="insuranceDocument"
              type="file"
              value={jobCardFormFields.insuranceDocument}
              onChange={handleFormChange}
            />
            <label htmlFor="insurance-upload">
              <Button
                variant="standard"
                component="span"
                startIcon={<CloudUploadIcon />}
                fullWidth
              >
                Upload File
              </Button>
            </label>
          </FormControl>
        </div>
      </div>

      <div className="bg-white p-4 mx-2 my-4 mb-4 rounded-lg shadow">
        <h2 className="font-bold text-gray-500 mb-4">Personal Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 ">
          <TextField
            label="Customer Name"
            name="customerName"
            required
            // error={
            //   !selectedCustomer?selectedCustomer[0].Customer : !jobCardFormFields.customerName
            // }
            variant="standard"
            // value={
            //   selectedCustomer?.Customer ?? jobCardFormFields.customerName
            // }
            value={jobCardFormFields.customerName}
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].Customer || ""
            //     : jobCardFormFields.customerName
            // }
            onChange={(e) => {
              // Clear selectedCustomer if user starts typing (i.e., wants to enter new)
              // if (selectedCustomer) setSelectedCustomer(null);
              handleFormChange(e); // update jobCardFormFields
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PersonIcon
                    style={{
                      color: !jobCardFormFields.customerName
                        ? "red"
                        : "inherit",
                    }}
                  />
                </InputAdornment>
              ),
            }}
          />

          <Box className="flex justify-center items-center">
            <TextField
              label="Customer Contact Number"
              name="customerContact"
              variant="standard"
              // error={!jobCardFormFields.customerContact}
              // error={
              //   !selectedCustomer?selectedCustomer[0].Phone : !jobCardFormFields.customerContact
              // }
              required
              value={jobCardFormFields.customerContact}
              // value={
              //   selectedCustomer
              //     ? selectedCustomer[0].Phone
              //     : jobCardFormFields.customerContact
              // }
              onChange={handleFormChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneIcon
                      style={{
                        color: !jobCardFormFields.customerContact
                          ? "red"
                          : "inherit",
                      }}
                    />
                  </InputAdornment>
                ),
              }}
              fullWidth
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={jobCardFormFields.hasWhatsapp}
                  onChange={(e) =>
                    setJobCardFormFields({
                      ...jobCardFormFields,
                      hasWhatsapp: e.target.checked,
                    })
                  }
                  color="success"
                />
              }
              label={
                <Box className="flex items-center gap-1">
                  <WhatsAppIcon fontSize="medium" color="success" />
                </Box>
              }
              sx={{ mt: 1 }}
            />
          </Box>

          <Box className="flex justify-center items-center gap-2">
            <TextField
              label="Additional Number"
              name="additionalNumber"
              variant="standard"
              value={jobCardFormFields.additionalNumber}
              // value={
              //   selectedCustomer
              //     ? selectedCustomer[0].AdditionalNumber
              //     : jobCardFormFields.additionalNumber
              // }
              onChange={handleFormChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneIcon />
                  </InputAdornment>
                ),
              }}
              fullWidth
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={jobCardFormFields.hasAdditionalWhatsapp}
                  onChange={(e) =>
                    setJobCardFormFields({
                      ...jobCardFormFields,
                      hasAdditionalWhatsapp: e.target.checked,
                    })
                  }
                  color="success"
                />
              }
              label={
                <Box className="flex items-center gap-1">
                  <WhatsAppIcon fontSize="medium" color="success" />
                </Box>
              }
              sx={{ mt: 1 }}
            />
          </Box>

          <TextField
            label="Email"
            name="customerEmail"
            // name="email"
            // value={formData.email}
            variant="standard"
            value={jobCardFormFields.customerEmail}
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].Email
            //     : jobCardFormFields.customerEmail
            // }
            onChange={handleFormChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <EmailIcon />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Address"
            name="address"
            variant="standard"
            value={jobCardFormFields.address}
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].Address || ""
            //     : jobCardFormFields.address
            // }
            onChange={handleFormChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <HomeIcon />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Street"
            name="street"
            variant="standard"
            value={jobCardFormFields.street}
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].Street || ""
            //     : jobCardFormFields.street
            // }
            onChange={handleFormChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <HomeIcon />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Additional Street"
            name="additionalStreet"
            variant="standard"
            value={jobCardFormFields.additionalStreet}
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].AdditionalStreet || ""
            //     : jobCardFormFields.additionalStreet
            // }
            onChange={handleFormChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <HomeIcon />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Building Number"
            name="buildingNumber"
            variant="standard"
            value={jobCardFormFields.buildingNumber}
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].BuildingNumber || ""
            //     : jobCardFormFields.buildingNumber
            // }
            onChange={handleFormChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <HomeIcon />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="City"
            name="city"
            variant="standard"
            value={jobCardFormFields.city}
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].City || ""
            //     : jobCardFormFields.city
            // }
            onChange={handleFormChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LocationCityIcon />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Postal Code"
            name="postalCode"
            variant="standard"
            value={jobCardFormFields.postalCode}
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].PostalCode || ""
            //     : jobCardFormFields.postalCode
            // }
            onChange={handleFormChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <MarkunreadMailboxIcon />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Province/State"
            name="provinceState"
            variant="standard"
            value={jobCardFormFields.provinceState}
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].ProvinceState || ""
            //     : jobCardFormFields.provinceState
            // }
            onChange={handleFormChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <MapIcon />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Country Code"
            name="countryCode"
            variant="standard"
            value={jobCardFormFields.countryCode}
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].CountryCode || ""
            //     : jobCardFormFields.countryCode
            // }
            onChange={handleFormChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PublicIcon />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="District/Neighbourhood"
            name="districtNeighbourhood"
            variant="standard"
            value={jobCardFormFields.districtNeighbourhood}
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].District || ""
            //     : jobCardFormFields.districtNeighbourhood
            // }
            onChange={handleFormChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LocationOnIcon />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="TRN"
            name="labourTRN"
            variant="standard"
            value={jobCardFormFields.labourTRN}
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].trn || ""
            //     : jobCardFormFields.labourTRN
            // }
            onChange={handleFormChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <ReceiptIcon />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Occupation"
            name="occupation"
            variant="standard"
            value={jobCardFormFields.occupation}
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].Occupation || ""
            //     : jobCardFormFields.occupation
            // }
            onChange={handleFormChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <WorkIcon />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Organisation"
            name="organisation"
            variant="standard"
            value={jobCardFormFields.organisation}
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].Organisation || ""
            //     : jobCardFormFields.organisation
            // }
            onChange={handleFormChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <BusinessIcon />
                </InputAdornment>
              ),
            }}
          />

          <FormControl className="w-[100%]">
            <InputLabel>How did you come to know about us?</InputLabel>
            <Select
              name="referralSource"
              variant="standard"
              value={jobCardFormFields.referralSource}
              // value={
              //   selectedCustomer
              //     ? selectedCustomer[0].ReferralSource || ""
              //     : jobCardFormFields.referralSource
              // }
              onChange={handleFormChange}
              input={
                <Input
                  startAdornment={
                    <InputAdornment position="start">
                      <InfoIcon />
                    </InputAdornment>
                  }
                />
              }
            >
              <MenuItem value="searchEngine">Search Engine</MenuItem>
              <MenuItem value="socialMedia">Social Media</MenuItem>
              <MenuItem value="friend/Family">Friend/Family</MenuItem>
              <MenuItem value="advertisement">Advertisement</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </Select>
          </FormControl>

          <FormControl className="w-[100%]">
            <InputLabel id="radio-select-label">Customer Group</InputLabel>
            <Select
              name="customerGroup"
              labelId="radio-select-label"
              id="radio-select"
              value={selectedCustomerGroup}
              // value={jobCardFormFields.customerGroup}
              // value={
              //   selectedCustomer
              //     ? selectedCustomer[0].CustomerGroup || ""
              //     : jobCardFormFields.customerGroup
              // }
              onChange={handleCustomerGroupChange}
              renderValue={(selected) => selected || "Customer Group"}
              MenuProps={MenuProps}
              variant="standard"
              input={
                <Input
                  startAdornment={
                    <InputAdornment position="start">
                      <GroupIcon />
                    </InputAdornment>
                  }
                />
              }
            >
              {customerGroups.map((name) => (
                <MenuItem key={name} value={name} className="scrollbar-none">
                  {/* <Radio
                    checked={selectedCustomerGroup === name}
                    value={name}
                  /> */}
                  <ListItemText primary={name} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl className="w-[100%]">
            <InputLabel id="radio-select-label">Customer Tag</InputLabel>
            <Select
              name="customerTag"
              labelId="radio-select-label"
              id="radio-select"
              value={selectedCustomerTag}
              // value={selectedCustomerTag?.label || ""}
              // value={formData.customerTag}
              // value={jobCardFormFields.customerTag}
              // value={
              //   selectedCustomer
              //     ? selectedCustomer[0].CustomerTag || ""
              //     : jobCardFormFields.customerTag
              // }
              onChange={handleCustomerTagChange}
              renderValue={() =>
                selectedCustomerTag ? (
                  <Chip
                    label={selectedCustomerTag.label}
                    color={selectedCustomerTag.color}
                    variant="outlined"
                    className="capitalize"
                  />
                ) : (
                  "Customer Tag"
                )
              }
              variant="standard"
              input={
                <Input
                  value={jobCardFormFields?.customerTag || ""}
                  startAdornment={
                    <InputAdornment position="start">
                      <LabelIcon />
                    </InputAdornment>
                  }
                  onChange={(e) => {
                    // Update your form state here
                    setJobCardFormFields({
                      ...jobCardFormFields,
                      customerTag: e.target.value,
                    });
                  }}
                />
              }
            >
              {customerTags.map((tag) => (
                <MenuItem
                  key={tag.label}
                  value={tag.label}
                  className="scrollbar-none bg-red-300"
                >
                  {/* <Radio
                    checked={selectedCustomerTag?.label === tag.label}
                    value={tag.label}
                  /> */}
                  <Chip
                    label={tag.label}
                    color={tag.color}
                    variant="outlined"
                  />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </div>
      </div>
      <div className="bg-white p-0 mx-2 my-4 rounded-lg shadow">
        <PartsGrid
          parts={parts}
          setParts={setParts}
          setPartsTotal={setPartsTotal}
        />
      </div>
      <div className="bg-white p-4 mx-2 my-4 rounded-lg shadow w-50 bg-red-300 flex justify-around items-center">
        <FormControlLabel
          className="font-bold text-gray-500"
          name="b2bCustomer"
          control={
            <IosSwitch
              checked={b2bChecked}
              onChange={handleB2BChange}
              name="iosSwitch"
            />
          }
          label="B2B Customer"
        />
        <FormControlLabel
          className="font-bold text-gray-500"
          name="customerConsent"
          control={
            <IosSwitch
              checked={customerConsentChecked}
              onChange={handleCustomerConsentChange}
              name="iosSwitch"
            />
          }
          label="Customer Consent"
        />
        <FormControlLabel
          className="font-bold text-gray-500"
          name="referStatus"
          control={
            <IosSwitch
              checked={referredByChecked}
              onChange={handleReferredByChange}
              name="iosSwitch"
            />
          }
          label="Referrence"
        />

        {/* {referredByChecked && (
          <FormControl className="w-[30%]">
            <InputLabel>Referred By</InputLabel>
            <Select
              name="referralSource"
              variant="standard"
              value={jobCardFormFields.referralSource}
              onChange={handleFormChange}
              input={
                <Input
                  startAdornment={
                    <InputAdornment position="start">
                      <PersonIcon />
                    </InputAdornment>
                  }
                />
              }
            > */}
        {/* {referredByData.map((item, index) => (

// <MenuItem key={index} value={item.value}>
                //   <div>
                //     <div className="font-medium">{item.label}</div>
                //     {item.name !== "N/A" && (
                //       <div className="text-sm text-gray-500">
                //         {item.name} – {item.phone}
                //       </div>
                //     )}
                //     <div className="text-xs text-gray-400 italic">
                //       {item.remarks}
                //     </div>
                //   </div>
                // </MenuItem> */}
        {referredByChecked && (
          <FormControl
            className="w-[30%]"
            error={!jobCardFormFields.referredByData}
          >
            <Autocomplete
              freeSolo
              value={jobCardFormFields.referredByData}
              inputValue={inputValue}
              // options={brandOptions}
              options={referredByResults.map((brand) => brand.Make)}
              onInputChange={(event, newInputValue) =>
                setInputValue(newInputValue)
              }
              onChange={(event, newValue) => {
                let finalValue = "";

                if (typeof newValue === "string") {
                  finalValue = newValue;
                } else if (newValue?.inputValue) {
                  finalValue = newValue.inputValue;
                } else if (newValue) {
                  finalValue = newValue;
                }

                // Update form field
                handleFormChange({
                  target: { name: "referredByData", value: finalValue },
                });

                // Add to brand options if not already present
                // if (finalValue && !brandOptions.includes(finalValue)) {
                //   setBrandOptions((prev) => [...prev, finalValue]);
                // }
                if (finalValue && !referredByResults.includes(finalValue)) {
                  setReferredByResults((prev) => [...prev, finalValue]);
                }
              }}
              filterOptions={(options, params) => {
                const filtered = filter(options, params);
                const { inputValue } = params;

                if (inputValue !== "" && !options.includes(inputValue)) {
                  filtered.push({
                    inputValue,
                    // label: `Add "${inputValue}" as a new brand`,
                    label: (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddNewReferredByData(inputValue); // implement this function
                        }}
                        className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                      >
                        Add "{inputValue}" as a new Reference
                      </button>
                    ),
                  });
                }

                return filtered;
              }}
              getOptionLabel={(option) => {
                if (typeof option === "string") return option;
                if (option?.inputValue) return option?.inputValue;
                return option?.label || option;
              }}
              renderOption={(props, option) => (
                <li {...props}>
                  {typeof option === "string" ? option : option?.label}
                </li>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  required
                  label="Referred By"
                  variant="standard"
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon
                          style={{
                            color: !jobCardFormFields.referredByData
                              ? "red"
                              : "inherit",
                          }}
                        />
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />
          </FormControl>
        )}
      </div>

      <div className="flex justify-center gap-2 p-4 bg-transparent m-2">
        <button
          onClick={onCancelJobForm}
          className="px-4 py-2 rounded-lg flex-1 text-black bg-gray-300 hover:text-white hover:bg-gray-500"
        >
          Cancel
        </button>
        {isFormInvalid ? (
          <Tooltip
            arrow
            // title="You don't have permission to do this"
            title={(() => {
              const missingFields = [];
              if (jobCardFormFields.plateNumber?.length <= 0)
                missingFields.push("Plate number");
              if (jobCardFormFields.vehicleBrand?.length <= 1)
                missingFields.push("Vehicle Brand");
              if (jobCardFormFields.vehicleModel?.length <= 1)
                missingFields.push("Vehicle Model");
              if (jobCardFormFields.customerName?.length <= 1)
                missingFields.push("Customer Name");
              if (jobCardFormFields.chasisNumber?.length <= 1)
                missingFields.push("Chasis Number");
              if (jobCardFormFields.customerContact?.length <= 1)
                missingFields.push("Customer Contact");
              if (isInvalidParts) missingFields.push("Valid Parts Information");

              return missingFields.length > 0
                ? `Please fill ${missingFields.join(",")}`
                : `All required fields are filled`;
            })()}
          >
            <button
              className={`px-4 py-2 rounded-lg text-white flex-1 cursor-not-allowed bg-gray-400`}
              onClick={onSaveJobCardForm}
              disabled
            // disabled={isFormInvalid}
            >
              Submit
            </button>
          </Tooltip>
        ) : (
          <button
            className={`px-4 py-2 rounded-lg text-white flex-1 bg-[#2563EB] hover:bg-blue-800`}
            onClick={onSaveJobCardForm}
          >
            Submit
          </button>
        )}
        <Snackbar
          anchorOrigin={{ vertical: "top", horizontal: "center" }}
          open={openSuccess}
          autoHideDuration={6000}
          onClose={handleCloseSuccess}
        >
          <Alert
            onClose={handleCloseSuccess}
            severity="success"
            variant="filled"
            sx={{ width: "100%" }}
          >
            {openSuccessMessage}
          </Alert>
        </Snackbar>

        <Snackbar
          anchorOrigin={{ vertical: "top", horizontal: "center" }}
          open={openError}
          autoHideDuration={6000}
          onClose={handleCloseError}
        >
          <Alert
            onClose={handleCloseError}
            severity="error"
            variant="filled"
            sx={{ width: "100%" }}
          >
            Error While Submitting Job Card!
            {/* Something went wrong while submitting the form */}
          </Alert>
        </Snackbar>

        {selectedCustomer && (
          <button
            className="px-4 py-2 rounded-lg flex-1 text-black bg-gray-300 hover:text-white hover:bg-gray-500"
            // onClick={() => {
            //   setSelectedCustomer(null);
            //   setUseSelectInput(false);
            // }}
            onClick={resetJobCardForm}
          >
            Clear selected customer
          </button>
        )}
      </div>
      {showReferredByPopup && (
        <div className="fixed z-50 inset-0 bg-black bg-opacity-50 flex items-center justify-center px-4">
          <div className="bg-white p-6 rounded shadow-md w-full max-w-2xl">
            <h2 className="text-lg font-semibold mb-4">Referred By</h2>

            {/* Grid for Name and Phone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <TextField
                value={jobCardFormFields.referredByName}
                onChange={(e) =>
                  setJobCardFormFields({
                    ...jobCardFormFields,
                    referredByName: e.target.value,
                  })
                }
                fullWidth
                variant="standard"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon />
                    </InputAdornment>
                  ),
                }}
                placeholder="Enter Referred By Name"
                label="Name"
              />

              <TextField
                value={jobCardFormFields.referredByNumber}
                type="number"
                onChange={(e) =>
                  setJobCardFormFields({
                    ...jobCardFormFields,
                    referredByNumber: e.target.value,
                  })
                }
                fullWidth
                variant="standard"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PhoneIcon />
                    </InputAdornment>
                  ),
                }}
                placeholder="Enter Phone Number"
                label="Phone Number"
              />
            </div>

            {/* Remarks TextArea */}
            <TextField
              value={jobCardFormFields.referredByRemarks}
              multiline
              rows={4}
              onChange={(e) =>
                setJobCardFormFields({
                  ...jobCardFormFields,
                  referredByRemarks: e.target.value,
                })
              }
              fullWidth
              variant="standard"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    {/* <InfoIcon /> */}
                  </InputAdornment>
                ),
              }}
              placeholder="Enter Remarks"
              label="Remarks"
            />

            {/* Action Buttons */}
            <div className="flex justify-end mt-6">
              <button
                onClick={() => setShowReferredByPopup(false)}
                className="px-4 py-2 rounded-lg text-black bg-gray-300 hover:text-white hover:bg-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={handleAddReferredBy}
                className="px-4 py-2 rounded-lg text-white bg-[#2563EB] hover:bg-blue-800 ml-2"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </Box>
    // {/* </div> */}
  );
};

export default JobCardsForm;

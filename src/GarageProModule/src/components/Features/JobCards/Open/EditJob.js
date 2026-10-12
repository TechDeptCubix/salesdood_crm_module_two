import React, { useState, useRef, useEffect } from "react";
import ServiceLogo from "../../../../assets/car-service-logo.webp";
import Box from "@mui/material/Box";
import dayjs from "dayjs";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { styled } from "@mui/material/styles";
import {
  TextField,
  MenuItem,
  Select,
  Checkbox,
  InputLabel,
  Input,
  FormControl,
  InputAdornment,
  useMediaQuery,
} from "@mui/material";

import DriveEtaIcon from "@mui/icons-material/DriveEta";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import NumbersIcon from "@mui/icons-material/Numbers";
import BuildIcon from "@mui/icons-material/Build";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import ListItemText from "@mui/material/ListItemText";
import Chip from "@mui/material/Chip";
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
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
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
} from "../../../Data/DummyData";
import EditPartsGrid from "../EditPartsGrid";

import { BASE_URL, companyCode } from "../../../databaseName";
import { useTheme } from "@emotion/react";
import Autocomplete from "@mui/material/Autocomplete";
import { createFilterOptions } from "@mui/material/Autocomplete";

const EditJob = () => {
  const selectRef = useRef(null);
  const [value, setValue] = useState(dayjs());
  const [searchBrand, setSearchBrand] = useState();
  const { jno } = useParams();
  const [accountToPass, setAccountToPass] = useState("");
  const [externalInspectionCode, setExternalInspectionCode] = useState("");
  const theme = useTheme();
  // const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [openSuccess, setOpenSuccess] = useState(false);
  const [openError, setOpenError] = useState(false);

  const handleCloseSuccess = () => {
    setOpenSuccess(false);
  };
  const handleCloseError = () => {
    setOpenError(false);
  };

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
    phone: "",
    accdesc: "",
    trn: "",
    account: "",
    reference: "",
    CustomerGrp: "",
    CustomerTag: "",
  });

  const [parts, setParts] = useState([]);
  const [vehicleBrandInputValue, setVehicleBrandInputValue] = useState('');
  const [brandResults, setBrandResults] = useState([]);
  const [vehicleModels, setVehicleModels] = useState([]);
  const [modelInputValue, setModelInputValue] = useState("");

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
        `${BASE_URL}/api/JobCard/${companyCode}/EDIT_CALL?deptno=HO&JobNo=${jno}`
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
      mode: "EDIT",
      account: accountToPass || "00000000",
      address1: "",
      address2: data.Address || "",
      address3: data.Street || "",
      phone: data.CustomerContactNumber || "",
      hasWhatsapp: data.hasWhatsapp + "" || "",
      hasAdditionalWhatsapp: data.hasAdditionalWhatsapp + "" || "",
      fax: "",
      address4: "",
      msg: "",
      ref: "",
      sub: "",
      date: justtoday,
      trDate: jobCardDate ? jobCardDate : null,
      insuranceExpiryDate: insuranceExpiryDate ? insuranceExpiryDate : null,
      remark: "",
      email: data.Email || "",
      country: "",
      salesman: "",
      deptCode: "HO",
      areaCode: data.PostalCode || "",
      street: "",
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
      customerGrp: selectedCustomerGroup,
      customerTag: "",
      additionalInfo: "",
      b2B: "",
      custConsent: "",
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
      year: data.YEAR + "" || "",
      noCylinder: data.No_Cylinder + "" || "",
      engCapacity: data.Eng_Capacity || "",
      color: data.VehicleColor || "",
      engineNumber: data.Engine_Number + "" || "",
      insuranceProvider: data.InsuranceProvider || "",
      taxNo: data.InsurerTaxNo || "",
      insuranceAddr: data.InsurerAddress || "",
      purchaseDate: purchaseDate,
      registrationCertificate: "",
      policyNumber: data.PolicyNumber || "",
      insuranceDocument: "",
      jno: data.jno || "",
      invTotal: data.inv_total !== undefined ? Number(data.inv_total) : 0,
      Odometer: data.MILEAGE + "" || "",
      disc_amt: 0,
      advAmount: data.adv_amount !== undefined ? Number(data.adv_amount) : 0,
      fuelLevel: data.FuelLevel + "" || "",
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

  const handleUpdate = async () => {
    console.log("Updating job card with data:", formData);
    if (!formData) return alert("No form data to update!");

    const formDataPayload = mapLocalToApiFormat(formData);
    console.log("formDataPayload to update Job:", formDataPayload);

    try {
      const response = await axios.post(
        `${BASE_URL}/api/JobCard?CmpCode=${companyCode}`,
        formDataPayload,
        { headers: { "Content-Type": "application/json" } }
      );
      const data = response.data;
      console.log("Updated job ", data);
      setOpenSuccess(true);
      setTimeout(() => {
        onBackClick();
      }, 1000);
    } catch (error) {
      console.error("Error while updating job card!", error);
      setOpenError(true);
    }
  };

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
    brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const [purchaseDate, setPurchaseDate] = useState(
    dayjs().format("YYYY-MM-DD")
  );

  const [jobCardDate, setJobCardDate] = useState(null);
  const [insuranceExpiryDate, setInsuranceExpiryDate] = useState(null);

  useEffect(() => {
    if (formData.JOB_DATE && !formData.JOB_DATE.startsWith("1900")) {
      setJobCardDate(formData.JOB_DATE);
    }
  }, [formData.JOB_DATE]);

  useEffect(() => {
    if (formData.InsuranceExpiryDate && !formData.InsuranceExpiryDate.startsWith("1900")) {
      setInsuranceExpiryDate(formData.InsuranceExpiryDate);
    }
  }, [formData.InsuranceExpiryDate]);

  const handleVehicleBrandChange = (event) => {
    setSelectedVehicleBrand(event.target.value);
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
      Purchase_Date: selectedDate ? new Date(selectedDate).toISOString() : null,
    }));
  };

  const onJobDateChange = (e) => {
    const selectedDate = e.target.value;
    setJobCardDate(selectedDate);

    setFormData((prev) => ({
      ...prev,
      JOB_DATE: selectedDate ? new Date(selectedDate).toISOString() : null,
    }));
  };

  const onInsuranceExpiryDateChange = (e) => {
    const selectedDate = e.target.value;
    setInsuranceExpiryDate(selectedDate);

    setFormData((prev) => ({
      ...prev,
      InsuranceExpiryDate: selectedDate ? new Date(selectedDate).toISOString() : null,
    }));
  };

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

  const jobStatus = formData?.STATUS;
  const navigate = useNavigate();
  const onBackClick = () => {
    let path = "";
    switch (jobStatus) {
      case "NEW":
        path = "open-jobcard-detail";
        break;

      case "In Progress":
        path = "wip-jobcard-detail";
        break;

      case "Ready":
        path = "vehicle-ready-detail";
        break;
    }

    navigate(`/${path}/${jno}`);
  };

  const [inputValue, setInputValue] = useState("");

  const handleInputChange = (event, newInputValue) => {
    setInputValue(newInputValue);
  };

  const handleAddReferredBy = () => {
    setShowReferredByPopup(false);

    console.log("Referred By Data Added");
  };

  const filter = createFilterOptions();

  useEffect(() => {
    handleSelectReferredBy();
  }, []);

  const [referredBySearchResults, setReferredBySearchResults] = useState([]);

  const handleSelectReferredBy = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_Customer/${companyCode}?Mode=PICK_REFERENCE&deptno=NA&SEARCH=NA`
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

  const jobDate = formData.JOB_DATE;
  const isValidJobCardDate =
    typeof jobCardDate === "string" &&
    jobCardDate.length >= 10 &&
    jobCardDate.slice(0, 4) !== "1900";

  let purchasedDate = formData.Purchase_Date;
  const isValidPurchaseDate =
    typeof purchaseDate === "string" &&
    purchaseDate.length >= 10 &&
    purchaseDate.slice(0, 4) !== "1900";

  const [insuranceDateTouched, setInsuranceDateTouched] = useState(false);
  const [jobDateTouched, setJobDateTouched] = useState(false);

  useEffect(() => {
    handleSelectVehicleBrand();
    handleSelectReferredBy();
  }, []);

  const handleSelectVehicleBrand = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_Customer/${companyCode}?Mode=PICK_MAKE&deptno=NA&SEARCH=NA`
      );
      const data = response.data;
      setBrandResults(data);
      console.log("Vehicle Brands : ", data);
    } catch (error) {
      console.error("Error While fetching vehicle brands!", error);
    }
  };

  const handleFormChange = async (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "MAKE" ? { vehicleModel: "" } : {}),
    }));
    if (name === "MAKE") {
      try {
        const response = await axios.get(
          `${BASE_URL}/api/Search_Customer/${companyCode}?Mode=PICK_MODEL&deptno=NA&SEARCH=${value}`
        );
        const modelNames = response.data;
        console.log("Model Names:", modelNames);
        const modelData = response.data.map((item) => item.Model);
        setVehicleModels(modelData);
        console.log("Vehicle Models:", modelData);
      } catch (error) {
        console.error("Error fetching models!", error);
        setVehicleModels([]);
      }
    }
  };

  return (
    <Box
      className="text-gray-700 rounded-lg shadow-lg h-screen overflow-y-scroll scrollbar-none"
      sx={{ width: "100%", maxWidth: "100%" }}
    >
      <div className="flex justify-between items-center p-2">
        <div>
          <h2 className="text-2xl pl-4">Edit Job Card Form #{jno}</h2>
          <h4 className="text-sm pl-4 font-normal text-grey-600">
            Update changes to your job card
          </h4>
        </div>
        <div className="flex justify-center items-center gap-2">
          <img src={ServiceLogo} alt="headerLogo" className="w-44 h-30 mr-16" />
          <button
            onClick={onBackClick}
            className={`    
                            fixed top-18 right-4 z-50
                            flex items-center justify-center
                            border border-gray-200 dark:border-gray-600
                            bg-white dark:bg-gray-800
                            text-gray-700 dark:text-gray-200
                            hover:bg-gray-50 dark:hover:bg-gray-700
                            px-2 py-1 rounded-lg
                            transition-all duration-200 ease-in-out
                            shadow-sm hover:shadow-md
                            active:scale-95
                            group text-sm
                            `}
                            // ${isMobile ? "text-sm" : "text-base"}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-1.5 group-hover:-translate-x-0.5 transition-transform duration-200"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            {/* {!isMobile && ( */}
              <span className="font-medium tracking-wide">Back</span>
            {/* )} */}
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg m-2 mb-4 grid grid-cols-1 md:grid-cols-3 gap-4 shadow">
        <TextField
          label="License Plate No."
          name="REGNO"
          variant="standard"
          value={formData.REGNO || ""}
          onChange={handleChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <NumbersIcon />
              </InputAdornment>
            ),
          }}
        />

        <TextField
          label="Chasis Number"
          name="CHASSIS"
          variant="standard"
          value={formData.CHASSIS || ""}
          onChange={handleChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <PrecisionManufacturingIcon />
              </InputAdornment>
            ),
          }}
        />
      </div>

      <div className=" bg-white p-4 m-2 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormControl fullWidth error={!formData.MAKE}>
            <Autocomplete
              freeSolo
              id="radio-select"
              value={formData.MAKE || ''}
              inputValue={vehicleBrandInputValue}
              onInputChange={(event, newInputValue) => {
                setVehicleBrandInputValue(newInputValue);
              }}
              onChange={(event, newValue) => {
                let finalValue = '';

                if (typeof newValue === 'string') {
                  finalValue = newValue;
                } else if (newValue?.inputValue) {
                  finalValue = newValue.inputValue;
                } else if (newValue) {
                  finalValue = newValue;
                }

                handleFormChange({
                  target: { name: 'MAKE', value: finalValue },
                });

                if (finalValue && !brandResults.includes(finalValue)) {
                  setBrandResults((prev) => [...prev, finalValue]);
                }
              }}
              options={brandResults.map((brand) => brand.Make || brand)}
              filterOptions={(options, params) => {
                const filtered = options.filter((option) =>
                  option.toLowerCase().includes(params.inputValue.toLowerCase())
                );
                const { inputValue } = params;

                if (inputValue !== '' && !options.includes(inputValue)) {
                  filtered.push({
                    inputValue,
                    label: (
                      <button className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">
                        Add "{inputValue}" as a new brand
                      </button>
                    ),
                  });
                }

                return filtered;
              }}
              getOptionLabel={(option) => {
                if (typeof option === 'string') return option;
                if (option?.inputValue) return option.inputValue;
                return option.label || option;
              }}
              renderOption={(props, option) => (
                <li {...props}>
                  {typeof option === 'string' ? option : option.label}
                </li>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Vehicle Brand"
                  variant="standard"
                  required
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <InputAdornment position="start">
                        <DriveEtaIcon
                          style={{
                            color: !formData.MAKE ? 'red' : 'inherit',
                          }}
                        />
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />
          </FormControl>

          <FormControl className="w-[100%]" error={!formData.MODEL}>
            <Autocomplete
              freeSolo
              disabled={!formData.MAKE}
              id="radio-select"
              value={formData.MODEL || ''}
              inputValue={modelInputValue}
              options={vehicleModels}
              onInputChange={(event, newInputValue) => {
                setModelInputValue(newInputValue);
              }}
              onChange={(event, newValue) => {
                let finalValue = '';

                if (typeof newValue === 'string') {
                  finalValue = newValue;
                } else if (newValue?.inputValue) {
                  finalValue = newValue.inputValue;
                } else if (newValue) {
                  finalValue = newValue;
                }

                handleChange({
                  target: { name: 'MODEL', value: finalValue },
                });

                if (finalValue && !vehicleModels.includes(finalValue)) {
                  setVehicleModels((prev) => [...prev, finalValue]);
                }
              }}
              filterOptions={(options, params) => {
                const filtered = options.filter((option) =>
                  option.toLowerCase().includes(params.inputValue.toLowerCase())
                );
                const { inputValue } = params;

                if (inputValue !== '' && !options.includes(inputValue)) {
                  filtered.push({
                    inputValue,
                    label: (
                      <button className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">
                        Add "{inputValue}" as a new model
                      </button>
                    ),
                  });
                }

                return filtered;
              }}
              getOptionLabel={(option) => {
                if (typeof option === 'string') return option;
                if (option?.inputValue) return option.inputValue;
                return option.label || option;
              }}
              renderOption={(props, option) => (
                <li {...props}>
                  {typeof option === 'string' ? option : option.label}
                </li>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Vehicle Model"
                  variant="standard"
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <InputAdornment position="start">
                        <BuildIcon
                          style={{
                            color: !formData.MODEL ? 'red' : 'inherit',
                          }}
                        />
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />
          </FormControl>

          <FormControl className="w-[100%]">
            <InputLabel id="radio-select-label">Vehicle Model Year</InputLabel>
            <Select
              labelId="radio-select-label"
              id="radio-select"
              name="YEAR"
              onChange={handleChange}
              value={formData.YEAR}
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
                  <ListItemText primary={name} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl className="w-[100%]">
            <TextField
              name="No_Cylinder"
              label="Number of Cylinders"
              onChange={handleChange}
              value={formData.No_Cylinder}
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
              name="Eng_Capacity"
              label="Engine Capacity (cc)"
              variant="standard"
              onChange={handleChange}
              value={formData.Eng_Capacity}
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
              name="VehicleColor"
              variant="standard"
              value={formData.VehicleColor}
              onChange={handleChange}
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
              name="Engine_Number"
              label="Engine Number"
              variant="standard"
              value={formData.Engine_Number}
              onChange={handleChange}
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
              name="InsuranceProvider"
              label="Insurance Provider"
              variant="standard"
              value={formData.InsuranceProvider}
              onChange={handleChange}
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
              type="date"
              name="jobCardDate"
              label="Job Date"
              variant="standard"
              value={jobCardDate ? jobCardDate.slice(0, 10) : ""}
              onChange={onJobDateChange}
              InputLabelProps={{
                shrink: true,
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CalendarTodayIcon />
                  </InputAdornment>
                ),
              }}
              sx={{
                minWidth: 200,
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
          </FormControl>

          <FormControl className="w-[100%]">
            <TextField
              name="InsurerAddress"
              label="Insurer Address"
              variant="standard"
              fullWidth
              value={formData.InsurerAddress}
              onChange={handleChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LocationOnIcon />
                  </InputAdornment>
                ),
              }}
            />
          </FormControl>

          <FormControl className="w-[100%]">
            <TextField
              name="PolicyNumber"
              label="Policy Number"
              variant="standard"
              value={formData.PolicyNumber}
              onChange={handleChange}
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
              type="date"
              name="purchaseDate"
              label="Enquiry Date"
              variant="standard"
              value={purchaseDate ? purchaseDate.slice(0, 10) : ""}
              onChange={onPurchaseDateChange}
              InputLabelProps={{
                shrink: true,
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CalendarTodayIcon />
                  </InputAdornment>
                ),
              }}
              sx={{
                minWidth: 200,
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
          </FormControl>

          <FormControl className="w-[100%]">
            <TextField
              name="MILEAGE"
              label="Odometer Reading (KM)"
              variant="standard"
              value={formData.MILEAGE}
              onChange={handleChange}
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
              name="FuelLevel"
              label="Fuel Level"
              variant="standard"
              value={formData.FuelLevel}
              onChange={handleChange}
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
              type="date"
              name="InsuranceExpiryDate"
              label="Insurance Expiry Date"
              variant="standard"
              value={insuranceExpiryDate ? insuranceExpiryDate.slice(0, 10) : ""}
              onChange={onInsuranceExpiryDateChange}
              InputLabelProps={{
                shrink: true,
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CalendarTodayIcon />
                  </InputAdornment>
                ),
              }}
              sx={{
                minWidth: 200,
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
          </FormControl>

          <FormControl className="w-[100%]">
            <TextField
              name="InsurerTaxNo"
              label="Insurer Tax No."
              variant="standard"
              value={formData.InsurerTaxNo}
              onChange={handleChange}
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
            <Typography variant="subtitle2" gutterBottom>
              Insurance Document
            </Typography>
            <input
              accept="image/*,.pdf"
              style={{ display: "none" }}
              id="insurance-upload"
              name="insuranceDocument"
              type="file"
              value={formData.insuranceDocument}
              onChange={handleChange}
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
              value={formData.registrationCertificate}
              onChange={handleChange}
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
        </div>
      </div>

      <div className="bg-white p-4 mx-2 my-4 mb-4 rounded-lg shadow">
        <h2 className="font-bold text-gray-500 mb-4">Personal Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 ">
          <TextField
            label="Customer Name"
            name="accdesc"
            required
            variant="standard"
            value={formData.accdesc}
            onChange={(e) => {
              handleChange(e);
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PersonIcon
                    style={{
                      color: !formData.customerName ? "red" : "inherit",
                    }}
                  />
                </InputAdornment>
              ),
            }}
          />

          <Box className="flex justify-center items-center">
            <TextField
              label="Customer Contact Number"
              name="CustomerContactNumber"
              variant="standard"
              required
              value={formData.CustomerContactNumber}
              onChange={handleChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneIcon
                      style={{
                        color: !formData.CustomerContactNumber ? "red" : "inherit",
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
                  checked={formData.hasWhatsApp}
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
              name="AdditionalNo"
              variant="standard"
              value={formData.AdditionalNo}
              onChange={handleChange}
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
                  checked={formData.hasWhatsAppAdditional}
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
            name="Email"
            variant="standard"
            value={formData.Email}
            onChange={handleChange}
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
            name="Address"
            variant="standard"
            value={formData.Address}
            onChange={handleChange}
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
            name="Street"
            variant="standard"
            value={formData.Street}
            onChange={handleChange}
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
            name="AdditionalStreet"
            variant="standard"
            value={formData.AdditionalStreet}
            onChange={handleChange}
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
            name="BuildingNo"
            variant="standard"
            value={formData.BuildingNo}
            onChange={handleChange}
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
            name="City"
            variant="standard"
            value={formData.City}
            onChange={handleChange}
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
            name="PostalCode"
            variant="standard"
            value={formData.PostalCode}
            onChange={handleChange}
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
            name="Province_State"
            variant="standard"
            value={formData.Province_State}
            onChange={handleChange}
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
            name="CountryCode"
            variant="standard"
            value={formData.CountryCode}
            onChange={handleChange}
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
            name="District_Neighbourhood"
            variant="standard"
            value={formData.District_Neighbourhood}
            onChange={handleChange}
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
            name="trn"
            variant="standard"
            value={formData.trn}
            onChange={handleChange}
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
            name="Occupation"
            variant="standard"
            value={formData.Occupation}
            onChange={handleChange}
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
            name="Organisation"
            variant="standard"
            value={formData.Organisation}
            onChange={handleChange}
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
              value={formData.reference}
              onChange={handleChange}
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
              name="customerGrp"
              labelId="radio-select-label"
              id="radio-select"
              value={formData.CustomerGrp}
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
              value={formData.CustomerTag}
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
                  startAdornment={
                    <InputAdornment position="start">
                      <LabelIcon />
                    </InputAdornment>
                  }
                />
              }
            >
              {customerTags.map((tag) => (
                <MenuItem
                  key={tag.label}
                  value={tag.label}
                  className="scrollbar-none bg-red-300"
                >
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
        <EditPartsGrid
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
              name="B2B"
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
              name="customerConsent"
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

        {referredByChecked && (
          <FormControl className="w-[30%]" error={!formData.referredByName}>
            <Autocomplete
              freeSolo
              value={formData.referredByName}
              inputValue={inputValue}
              options={referredByResults.map(
                (item) =>
                  `${item.referredByName}-${item.referredByNumber}-${item.referredByRemarks}`
              )}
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

                const [name, number, remarks] = finalValue.split("-");
                handleChange({
                  target: { name: "referredByName", value: name || "" },
                });

                handleChange({
                  target: { name: "referredByNumber", value: number || "" },
                });

                handleChange({
                  target: { name: "referredByRemarks", value: remarks || "" },
                });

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
                    label: (
                      <button
                        onClick={(e) => {
                          handleAddNewReferredByData(inputValue);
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
                            color: !formData.referredByName ? "red" : "inherit",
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
        <button className="px-4 py-2 rounded-lg flex-1 text-black bg-gray-300 hover:text-white hover:bg-gray-500">
          Cancel
        </button>

        <button
          className={`px-4 py-2 rounded-lg text-white flex-1   hover:text-white
              ${formData.plateNumber?.length <= 1 ||
              formData.vehicleBrand?.length <= 1 ||
              formData.MODEL?.length <= 1 ||
              formData.customerName?.length <= 1 ||
              formData.customerContact?.length <= 1
              ? "cursor-not-allowed bg-gray-400"
              : "bg-[#2563EB] hover:bg-blue-800"
            }
          `}
          onClick={handleSubmit}
          disabled={
            formData.plateNumber?.length <= 1 ||
            formData.vehicleBrand?.length <= 1 ||
            formData.MODELl?.length <= 1 ||
            formData.customerName?.length <= 1 ||
            formData.customerContact?.length <= 1
          }
        >
          Update Job Card
        </button>
      </div>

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
          Job Card Editted Succesfully!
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
          Error While Editting Job Card!
        </Alert>
      </Snackbar>
      {showReferredByPopup && (
        <div className="fixed z-50 inset-0 bg-black bg-opacity-50 flex items-center justify-center px-4">
          <div className="bg-white p-6 rounded shadow-md w-full max-w-2xl">
            <h2 className="text-lg font-semibold mb-4">Referred By</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <TextField
                value={formData.referredByName}
                onChange={(e) =>
                  setFormData({
                    ...formData,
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
                value={formData.referredByNumber}
                type="number"
                onChange={(e) =>
                  setFormData({
                    ...formData,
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

            <TextField
              value={formData.referredByRemarks}
              multiline
              rows={4}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  referredByRemarks: e.target.value,
                })
              }
              fullWidth
              variant="standard"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start" />
                ),
              }}
              placeholder="Enter Remarks"
              label="Remarks"
            />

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
  );
};

export default EditJob;
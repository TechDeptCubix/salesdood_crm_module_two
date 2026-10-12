import React, { useState, useRef, useEffect } from "react";
import Box from "@mui/material/Box";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
// import Autocomplete from "@mui/material/Autocomplete";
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
} from "@mui/material";
// import Radio from "@mui/material/Radio";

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
// import { DemoContainer } from "@mui/x-date-pickers/internals/demo";

import axios from "axios";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
// import CloseIcon from "@mui/icons-material/Close";
// import SearchIcon from "@mui/icons-material/Search";

import {
  customerGroups,
  customerTags,
  modelYears,
  vehicleBrands,
  vehicleModels,
} from "../../Data/DummyData";
// import { Edit } from "lucide-react";
// import PartsGrid from "../PartsGrid";
// import EditPartsGrid from "../EditPartsGrid";

// import { companyCode } from "../../../databaseName";
import Autocomplete from "@mui/material/Autocomplete";
import { createFilterOptions } from "@mui/material/Autocomplete";
import { BASE_URL, companyCode } from "../../databaseName";
import EditEstimationPartsGrid from "./EditEstimationPartsGrid";
import dayjs from "dayjs";

const EditEstimation = () => {
  const selectRef = useRef(null);
  const [searchBrand, setSearchBrand] = useState();
  const { jno } = useParams();
  const [accountToPass, setAccountToPass] = useState("");
  const [externalInspectionCode, setExternalInspectionCode] = useState("");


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
    mobile: "",
    accdesc: "",
    trn: "",
    account: "",
    reference: "",
    CustomerGrp: "",
    CustomerTag: "",
  });

  // const [jobCardDetails, setJobCardDetails] = useState(null);
  // const [parts, setParts] = useState([{ item: "", quantity: 1, price: "" }]);
  const [parts, setParts] = useState([]);

  const [vehicleBrandInputValue, setVehicleBrandInputValue] = useState("");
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

  //   useEffect(() => {
  //   console.log("parts", parts);

  // }, [parts]);

  // console.log("formData after updating parts:", formData);

  const fetchJobCardData = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}/EDIT_CALL_EST?deptno=HO&JobNo=${jno}`,
      );

      const data = response.data;
      console.log("Raw API response:", data.jobs[0]);
      // console.log("externalinsp API response:", data.jobs[0]?.externalinsp);
      setExternalInspectionCode(data.jobs[0]?.externalinsp);
      // setPurchaseDate(data.jobs[0]?.Purchase_Date)
      // setInsuranceExpiryDate(data.jobs[0]?.InsuranceExpiryDate)

      if (data.jobs && data.jobs[0]) {
        setFormData(data.jobs[0]);
      }
    } catch (error) {
      console.error("Error fetching job card in edit data:", error);
    }
  };

  console.log("FormData from API:", formData);
  console.log("FormData CustomerTag from API:", formData.CustomerTag);
  // const [gridData, setGridData] = useState(formData?.transactions || []);
  // setGridData(formData.transactions);

  // When you get your API data
  useEffect(() => {
    // console.log("formData?.transactions", formData?.transactions);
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

  //   useEffect(() => {
  //     console.log('parts:',parts)
  //     setFormData((prev) => ({ ...prev, transactions: parts }));
  // }, [parts]);

  // const handleDateChange = (date, field) => {
  //   setFormData((prev) => ({ ...prev, [field]: date }));
  // };
  ////////////////////////////////////////////////

  const justtoday = new Date().toISOString().split("T")[0];

  const mapLocalToApiFormat = (data) => {
    console.log("Mapping data to API format", data);
    // const justtoday = new Date().toISOString();

    return {
      mode: "EDIT_EST",
      account: accountToPass || "00000000",
      address1: "",
      address2: data.Address || "",
      address3: data.Street || "",
      // phone: data.Mobile || "",
      phone: data.mobile || "",
      hasWhatsapp: data.hasWhatsapp + "" || "",
      hasAdditionalWhatsapp: data.hasAdditionalWhatsapp + "" || "",
      fax: "",
      address4: "",
      msg: "",
      ref: "",
      sub: "",
      // date: "",
      // trDate: "",
      // date: "2025-04-15T06:59:44.964Z",
      // trDate: "2025-04-15T06:59:44.964Z",
      date: justtoday, // need to verify
      trDate: justtoday, // need to verify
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
      customerGrp: "",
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
      // purchaseDate: data.Purchase_Date || "",
      purchaseDate: purchaseDate,
      registrationCertificate: "",
      policyNumber: data.PolicyNumber || "",
      // insuranceExpiryDate: data.InsuranceExpiryDate || "",
      insuranceExpiryDate: insuranceExpiryDate,
      insuranceDocument: "",
      // registrationCertificate: data.registrationCertificate || "",

      jno: data.LPO_NO || "",
      // invTotal: data.inv_total || 0,
      invTotal: data.inv_total !== undefined ? Number(data.inv_total) : 0,

      Odometer: data.MILEAGE + "" || "",
      disc_amt: 0,
      // advAmount: data.adv_amount || 0,
      advAmount: data.adv_amount !== undefined ? Number(data.adv_amount) : 0,

      fuelLevel: data.FuelLevel + "" || "",
      // jobDetails: (data.transactions || []).map((item, index) => ({
      //   slno: "",
      //   matCode: item.matcode || "",
      //   // matName: item.remarks || "",
      //   matName: item.matname || "",
      //   categ: item.categ || "",
      //   qty: item.qty || 0,
      //   price: item.price || 0,
      //   amt: item.amt || 0,
      //   remarks: item.remarks,
      // })),
      jobDetails: (parts || []).map((item, index) => ({
        slno: "",
        isHide: (item.isHidden && "1") || "0",
        matCode: item.item || "",
        // matName: item.remarks || "",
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
    console.log("Updating estimation card with data:", formData);
    if (!formData) return alert("No form data to update!");

    const formDataPayload = mapLocalToApiFormat(formData);
    console.log("formDataPayload to update estimation:", formDataPayload);

    try {
      const response = await axios.post(
        `${BASE_URL}/api/JobCard?CmpCode=${companyCode}`,
        formDataPayload,
        { headers: { "Content-Type": "application/json" } },
      );
      const data = response.data;
      console.log("Updated estimation ", data);
      // alert("Job card updated successfully!");
      setOpenSuccess(true);
      setTimeout(() => {
        onBackClick();
      }, 1000);
    } catch (error) {
      console.error("Error while updating estimation card!", error);
      setOpenError(true);
    }
  };
  /////////////////////////////////////////////////////////////////////////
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
  // const [selectedCustomerGroupTag, setSelectedCustomerGroupTag] = useState("");
  const [partsTotal, setPartsTotal] = useState(0);
  const [customerConsentChecked, setCustomerConsentChecked] = useState(false);
  const [referredByChecked, setReferredByChecked] = useState(false);
  const [referredByResults, setReferredByResults] = useState([]);

  const filteredBrands = vehicleBrands?.filter((brand) =>
    brand.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const [purchaseDate, setPurchaseDate] = useState(null);
  const [insuranceExpiryDate, setInsuranceExpiryDate] = useState(null);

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

  // const handleB2BChange = (event) => {
  //   const isb2bChecked = event.target.checked;
  //   setb2bChecked(isb2bChecked);

  // setJobCardFormFields((prev) => ({
  //   ...prev,
  //   b2bCustomer: isb2bChecked ? "Yes" : "No",
  // }));
  // };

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
    const selectedDate = e.target.value; // format: "YYYY-MM-DD"
    setPurchaseDate(selectedDate);

    setFormData((prev) => ({
      ...prev,
      Purchase_Date: new Date(selectedDate).toISOString(), // back to ISO
    }));
  };

  const onInsurExpirDatChange = (e) => {
    const selectedDate = e.target.value; // format: "YYYY-MM-DD"
    setInsuranceExpiryDate(selectedDate);

    setFormData((prev) => ({
      ...prev,
      InsuranceExpiryDate: new Date(selectedDate).toISOString(), // back to ISO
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

  // console.log("formData", formData);
  const jobStatus = formData?.STATUS;
  // console.log("jobStatus", jobStatus);
  const navigate = useNavigate();
  // const onBackClick = () => {
  //   let path = "";
  //   switch (jobStatus) {
  //     case "NEW":
  //       path = "open-jobcard-detail";
  //       break;

  //     case "In Progress":
  //       path = "wip-jobcard-detail";
  //       break;

  //     case "Ready":
  //       path = "vehicle-ready-detail";
  //       break;
  //   }

  //   navigate(`/${path}/${jno}`);
  // };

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

  const filter = createFilterOptions();

  useEffect(() => {
    // handleSelectVehicleBrand();
    handleSelectReferredBy();
  }, []);

  const [referredBySearchResults, setReferredBySearchResults] = useState([]);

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
      console.error("Error While fetching referred By!", error);
      setReferredBySearchResults([]);
    }
  };

  const handleFormChange = async (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "MAKE" ? { vehicleModel: "" } : {}), // reset model when brand changes
    }));
    if (name === "MAKE") {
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

  return (
    <div className="mx-auto max-w-7xl overflow-hidden font-sans text-slate-800">
      <div className="px-6 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">
            Edit Estimation #{jno}
          </h1>
          <p className="text-xs text-slate-500">
            Update changes to your estimation
          </p>
        </div>
        <button
          onClick={onBackClick}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back
        </button>
      </div>

      <div className="px-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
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

      <div className="rounded-xl border border-slate-200 bg-white p-5 mb-6">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">Vehicle Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* <FormControl className="w-[100%] " error={!formData.MAKE}>
            <InputLabel required id="radio-select-label">
              Vehicle Brand
            </InputLabel>
            <Select
              labelId="radio-select-label"
              id="radio-select"
              name="MAKE"
              ref={selectRef}
              value={formData.MAKE || ""}
              onChange={handleChange}
              renderValue={(selected) => selected || "Vehicle Brand"}
              MenuProps={{
                PaperProps: { style: { maxHeight: 300 } },
                onMouseDown: (e) => e.preventDefault(),
              }}
              variant="standard"
              input={
                <Input
                  startAdornment={
                    <InputAdornment position="start">
                      <DriveEtaIcon
                        style={{
                          color: !formData.vehicleBrand ? "red" : "inherit",
                        }}
                      />
                    </InputAdornment>
                  }
                />
              }
            >
              <MenuItem>
                <TextField
                  fullWidth
                  autoFocus
                  placeholder="Search brand..."
                  variant="standard"
                  value={searchBrand}
                  onChange={(e) => {
                    setSearchBrand(e.target.value);
                    // Keep the menu open
                    selectRef.current?.focus();
                  }}
                  onClick={(e) => e.stopPropagation()} // Prevent menu close
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && filteredBrands?.length > 0) {
                      handleVehicleBrandChange({
                        target: { value: filteredBrands[0] },
                      });
                    }
                  }}
                />
              </MenuItem>

              {filteredBrands?.length > 0 ? (
                filteredBrands?.map((name) => (
                  <MenuItem key={name} value={name}>
                    {/* <Radio checked={selectedVehicleBrand === name} /> 
                    <ListItemText primary={name} />
                  </MenuItem>
                ))
              ) : (
                <MenuItem disabled>
                  <ListItemText primary="No matching brands found" />
                </MenuItem>
              )}
            </Select>
          </FormControl> */}

          <FormControl fullWidth error={!formData.MAKE}>
            <Autocomplete
              freeSolo
              id="radio-select"
              value={formData.MAKE || ""} // Bind to formData.MAKE
              inputValue={vehicleBrandInputValue} // Track input value
              onInputChange={(event, newInputValue) => {
                setVehicleBrandInputValue(newInputValue); // Update input state
              }}
              onChange={(event, newValue) => {
                let finalValue = "";

                if (typeof newValue === "string") {
                  finalValue = newValue;
                } else if (newValue?.inputValue) {
                  finalValue = newValue.inputValue;
                } else if (newValue) {
                  finalValue = newValue;
                }

                // Call existing handleChange with the same event format as Select
                handleFormChange({
                  target: { name: "MAKE", value: finalValue },
                });

                // Add new brand to brandResults if it doesn't exist
                if (finalValue && !brandResults.includes(finalValue)) {
                  setBrandResults((prev) => [...prev, finalValue]);
                }
              }}
              options={brandResults.map((brand) => brand.Make || brand)} // Map brandResults to options
              filterOptions={(options, params) => {
                const filtered = options.filter((option) =>
                  option
                    .toLowerCase()
                    .includes(params.inputValue.toLowerCase()),
                );
                const { inputValue } = params;

                if (inputValue !== "" && !options.includes(inputValue)) {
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
                if (typeof option === "string") return option;
                if (option?.inputValue) return option.inputValue;
                return option.label || option;
              }}
              renderOption={(props, option) => (
                <li {...props}>
                  {typeof option === "string" ? option : option.label}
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
                            color: !formData.MAKE ? "red" : "inherit",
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
          {/* <FormControl className="w-[100%]" error={!formData.vehicleModel}>
            <InputLabel id="radio-select-label" required>
              Vehicle Model
            </InputLabel>
            <Select
              labelId="radio-select-label"
              name="MODEL"
              id="radio-select"
              onChange={handleChange}
              value={formData.MODEL}
              renderValue={(selected) => selected || "Vehicle Model"}
              MenuProps={MenuProps}
              variant="standard"
              input={
                <Input
                  startAdornment={
                    <InputAdornment position="start">
                      <BuildIcon
                        style={{
                          color: !formData.vehicleModel ? "red" : "inherit",
                        }}
                      />
                    </InputAdornment>
                  }
                />
              }
            >
              {vehicleModels.map((name) => (
                <MenuItem key={name} value={name} className="scrollbar-none">
                  {/* <Radio checked={selectedVehicleModel === name} value={name} /> 
                  <ListItemText primary={name} />
                </MenuItem>
              ))}
            </Select>
          </FormControl> */}

          <FormControl className="w-[100%]" error={!formData.MODEL}>
            <Autocomplete
              freeSolo
              disabled={!formData.MAKE} // Disable if no vehicle brand is selected
              id="radio-select"
              value={formData.MODEL || ""} // Bind to formData.MODEL
              inputValue={modelInputValue} // Track input value
              options={vehicleModels} // Use vehicleModels directly (assuming it's a string array)
              onInputChange={(event, newInputValue) => {
                setModelInputValue(newInputValue); // Update input state
              }}
              onChange={(event, newValue) => {
                let finalValue = "";

                if (typeof newValue === "string") {
                  finalValue = newValue;
                } else if (newValue?.inputValue) {
                  finalValue = newValue.inputValue;
                } else if (newValue) {
                  finalValue = newValue;
                }

                // Call existing handleChange with the same event format as Select
                handleChange({
                  target: { name: "MODEL", value: finalValue },
                });

                // Add new model to vehicleModels if it doesn't exist
                if (finalValue && !vehicleModels.includes(finalValue)) {
                  setVehicleModels((prev) => [...prev, finalValue]);
                }
              }}
              filterOptions={(options, params) => {
                const filtered = options.filter((option) =>
                  option
                    .toLowerCase()
                    .includes(params.inputValue.toLowerCase()),
                );
                const { inputValue } = params;

                if (inputValue !== "" && !options.includes(inputValue)) {
                  filtered.push({
                    inputValue,
                    // label: `Add "${inputValue}" as a new model`,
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
                if (typeof option === "string") return option;
                if (option?.inputValue) return option.inputValue;
                return option.label || option;
              }}
              renderOption={(props, option) => (
                <li {...props}>
                  {typeof option === "string" ? option : option.label}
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
                            color: !formData.MODEL ? "red" : "inherit",
                          }}
                        />
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />
          </FormControl>

          {/* Model Year  */}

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
              // value={
              //   selectedCustomerVehicle
              //     ? selectedCustomerVehicle[0]?.Engine_Number
              //     : formData.engineNumber
              // }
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
            <TextField
              name="InsurerAddress"
              label="Insurer Address"
              variant="standard"
              fullWidth
              // multiline
              // rows={2}
              value={formData.InsurerAddress}
              // value={
              //   selectedCustomerVehicle
              //     ? selectedCustomerVehicle[0]?.Insurance_Addr
              //     : formData.insurerAddress
              // }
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

          {/* <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DemoContainer components={["DatePicker"]}>
              <DatePicker
                name="purchaseDate"
                value={formData.Purchase_Date}
                // onChange={handleChange}
                // value={purchaseDate}
                onChange={(newValue) => setPurchaseDate(newValue)}
                label="Purchase Date"
                variant="standard"
                sx={{
                  minWidth: 350,
                  "& .MuiInput-underline:before": {
                    borderBottomColor: "rgba(0, 0, 0, 0.42)", // default underline color
                  },
                  "& .MuiInput-underline:hover:not(.Mui-disabled):before": {
                    borderBottomColor: "rgba(0, 0, 0, 0.87)", // hover state
                  },
                  "& .MuiInput-underline:after": {
                    borderBottomColor: "primary.main", // focused state (uses theme primary color)
                  },
                }}
              />
            </DemoContainer>
          </LocalizationProvider> */}

          <TextField
            name="purchaseDate"
            width="auto"
            type="date"
            // label="Purchase Date"
            label="Enquiry Date"
            variant="standard"
            value={formData.Purchase_Date?.slice(0, 10) || ""}
            onChange={onPurchaseDateChange}
            InputLabelProps={{
              shrink: true,
            }}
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
              name="MILEAGE"
              label="Odometer Reading (KM)"
              variant="standard"
              value={formData.MILEAGE}
              // value={
              //   selectedCustomerVehicle
              //     ? selectedCustomerVehicle[0]?.OdometerReading
              //     : formData.odometerReading
              // }
              onChange={handleChange}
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

          {/* <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DemoContainer components={["DatePicker"]}>
              <DatePicker
                name="InsuranceExpiryDate"
                label="Insurance Expiry Date"
                variant="standard"
                // onChange={handleChange}
                // value={formData.InsuranceExpiryDate}
                value={insuranceExpiryDate}
                onChange={(newValue) => setInsuranceExpiryDate(newValue)}
                sx={{ minWidth: 250, border: "none" }}
              />
            </DemoContainer>
          </LocalizationProvider> */}

          <TextField
            name="InsuranceExpiryDate"
            label="Insurance Expiry Date"
            type="date"
            variant="standard"
            value={formData.InsuranceExpiryDate?.slice(0, 10) || ""} // Extracts "YYYY-MM-DD"
            onChange={onInsurExpirDatChange}
            sx={{ minWidth: 250 }}
            InputLabelProps={{
              shrink: true,
            }}
          />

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
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 mb-6">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">Personal Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <TextField
            label="Customer Name"
            name="accdesc"
            required
            // error={
            //   !selectedCustomer?selectedCustomer[0].Customer : !formData.customerName
            // }
            variant="standard"
            value={formData.accdesc}
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].Customer || ""
            //     : formData.customerName
            // }
            onChange={(e) => {
              // Clear selectedCustomer if user starts typing (i.e., wants to enter new)
              // if (selectedCustomer) setSelectedCustomer(null);
              handleChange(e); // update estimationCardDetails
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
              name="mobile"
              variant="standard"
              // error={!formData.customerContact}
              // error={
              //   !selectedCustomer?selectedCustomer[0].Phone : !formData.customerContact
              // }
              required
              value={formData.mobile}
              // value={
              //   selectedCustomer
              //     ? selectedCustomer[0].Phone
              //     : formData.customerContact
              // }
              onChange={handleChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneIcon
                      style={{
                        color: !formData.customerContact ? "red" : "inherit",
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
                  //   onChange={(e) =>
                  //     setjobCardDetails({
                  //       ...jobCardDetails,
                  //       hasWhatsApp: e.target.checked,
                  //     })
                  //   }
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
              // value={
              //   selectedCustomer
              //     ? selectedCustomer[0].AdditionalNumber
              //     : formData.additionalNumber
              // }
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
                  //   onChange={(e) =>
                  //     setjobCardDetails({
                  //       ...jobCardDetails,
                  //       hasWhatsAppAdditional: e.target.checked,
                  //     })
                  //   }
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
            // name="email"
            // value={formData.email}
            variant="standard"
            value={formData.Email}
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].Email
            //     : formData.customerEmail
            // }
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
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].Address || ""
            //     : formData.address
            // }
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
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].Street || ""
            //     : formData.street
            // }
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
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].AdditionalStreet || ""
            //     : formData.additionalStreet
            // }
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
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].BuildingNumber || ""
            //     : formData.buildingNumber
            // }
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
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].City || ""
            //     : formData.city
            // }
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
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].PostalCode || ""
            //     : formData.postalCode
            // }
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
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].ProvinceState || ""
            //     : formData.provinceState
            // }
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
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].CountryCode || ""
            //     : formData.countryCode
            // }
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
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].District || ""
            //     : formData.districtNeighbourhood
            // }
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
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].Occupation || ""
            //     : formData.occupation
            // }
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
            // value={
            //   selectedCustomer
            //     ? selectedCustomer[0].Organisation || ""
            //     : formData.organisation
            // }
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
              // value={
              //   selectedCustomer
              //     ? selectedCustomer[0].ReferralSource || ""
              //     : formData.referralSource
              // }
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
              name="customerGroup"
              labelId="radio-select-label"
              id="radio-select"
              // value={selectedCustomerGroup}
              value={formData.CustomerGrp}
              // value={
              //   selectedCustomer
              //     ? selectedCustomer[0].CustomerGroup || ""
              //     : formData.customerGroup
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
              // value={selectedCustomerTag?.label || ""}
              // value={formData.customerTag}
              value={formData.CustomerTag}
              // value={
              //   selectedCustomer
              //     ? selectedCustomer[0].CustomerTag || ""
              //     : formData.customerTag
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
      <div className="rounded-xl border border-slate-200 bg-white p-5 mb-6">
        <EditEstimationPartsGrid
          parts={parts}
          setParts={setParts}
          setPartsTotal={setPartsTotal}
        />
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-5 mb-6 flex flex-wrap items-center gap-6">
        <FormControlLabel
          className="text-xs font-semibold text-slate-700"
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
          className="text-xs font-semibold text-slate-700"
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
          className="text-xs font-semibold text-slate-700"
          name="referStatus"
          control={
            <IosSwitch
              checked={referredByChecked}
              onChange={handleReferredByChange}
              name="iosSwitch"
            />
          }
          label="Reference"
        />

        {referredByChecked && (
          <FormControl className="w-[30%]" error={!formData.referredByName}>
            <Autocomplete
              freeSolo
              value={formData.referredByName}
              inputValue={inputValue}
              // options={brandOptions}
              options={referredByResults.map(
                (item) =>
                  `${item.referredByName}-${item.referredByNumber}-${item.referredByRemarks}`,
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
                // Update form field
                handleChange({
                  target: { name: "referredByName", value: name || "" },
                });

                handleChange({
                  target: { name: "referredByNumber", value: number || "" },
                });

                handleChange({
                  target: { name: "referredByRemarks", value: remarks || "" },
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
                          // e.stopPropagation();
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

      <div className="flex justify-end gap-3 mb-6">
        <button className="px-4 py-2 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
          Cancel
        </button>

        <button
          className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-sm hover:shadow-indigo-500/20 transition-all"
          onClick={handleSubmit}
        >
          Update Estimation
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
          {/* {openSuccessMessage} */}
          Estimation Editted Succesfully!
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
          Error While Editting Estimation!
          {/* Something went wrong while submitting the form */}
        </Alert>
      </Snackbar>
      {showReferredByPopup && (
        <div className="fixed z-50 inset-0 bg-black/40 flex items-center justify-center px-4">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-lg w-full max-w-2xl">
            <h2 className="text-sm font-semibold text-slate-700 mb-4">Referred By</h2>

            {/* Grid for Name and Phone */}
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

            {/* Remarks TextArea */}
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
                  <InputAdornment position="start">
                    {/* <InfoIcon /> */}
                  </InputAdornment>
                ),
              }}
              placeholder="Enter Remarks"
              label="Remarks"
            />

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={() => setShowReferredByPopup(false)}
                className="px-4 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddReferredBy}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-sm transition-all"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </div>
  );
};

export default EditEstimation;

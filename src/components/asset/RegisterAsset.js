import { useEffect, useState, useRef, useCallback } from "react";
import {
  PlusCircle,
  Package,
  Calendar,
  Barcode,
  Tag,
  User,
  Truck,
  DollarSign,
  FileText,
  XCircle,
  Save,
} from "lucide-react"; // npm i lucide-react
import AssetValuationTabs from "./AssetValuationTabs";
import { COMPANY_CODE } from "../../utils/constants";
import useApi from "../../hooks/useApiGetPost";
import {
  Autocomplete,
  Chip,
  CircularProgress,
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  Radio,
  RadioGroup,
  TextField,
} from "@mui/material";

export default function RegisterAsset() {
  let API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";
  const DEPARTMENT = localStorage.getItem("currentSelectedDepartment");

  const [selectedSupplier, setSelectedSupplier] = useState(null);

  const [suggestions, setSuggestions] = useState([]);

  const [modalState, setModalState] = useState({
    isOpen: false,
    type: "", // 'add', 'cr-list'
    customer: null,
  });

  const autocompleteRef = useRef();

  const {
    loading: loadingGetSupplierList,
    data: dataGetSupplierList,
    get: getSupplierList,
  } = useApi();

  const {
    loading: loadinggetVoucherNumber,
    data: datagetVoucherNumber,
    get: getVoucherNumber,
  } = useApi();

  const [formData, setFormData] = useState({
    assetNo: "",
    regDate: "",
    barcode: "",
    category: "",
    assetName: "",
    shortName: "",
    custodian: "",
    purchasedOn: "",
    supplier: "",
    purchaseValue: "",
    voucherNo: "",
  });
  const [depreciationList, setDepreciationList] = useState(null);
  const [supplierList, setSupplierList] = useState(null);
  const [supplierData, setSupplierData] = useState(null);
  const [inputValue, setInputValue] = useState("");

  const [loading, setLoading] = useState(false);

  const handleSupplierChange = (event, newValue) => {
    console.log("Supplier data new Value", newValue);
    setSelectedSupplier(newValue);
    setSupplierData(newValue);

    console.log("Selected Supplier", newValue);
  };

  const fetchCreditSuppliers = async (query = "-") => {
    const safeQuery = encodeURIComponent(query);
    const url = `${BASE_URL}/api/CRMAccountList/${COMPANY_CODE}/ACCOUNTLIST/${DEPARTMENT}/all/-/${safeQuery}`;
    try {
      getSupplierList(url);
    } catch (err) {
      console.error("Failed to fetch credit suppliers", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name == "supplier") {
      fetchCreditSuppliers(value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // ... logic remains same
    setTimeout(() => setLoading(false), 1500); // Mock delay
  };

  const generateDepreciationSchedule = async (objectForDepreciation) => {
    console.log("objectForDepreciation", objectForDepreciation);

    try {
      const res = await fetch(
        `${BASE_URL}/api/CRMGenerateDepreciation/${COMPANY_CODE}/${objectForDepreciation.opening_book_value}/${objectForDepreciation.depreciation_months}/${objectForDepreciation.start_date}`
      );
      const data = await res.json();
      setDepreciationList(data);
    } catch (error) {
      console.error("API Error", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getVoucherNumber(
      `${BASE_URL}/api/CRMVoucherSettings/${COMPANY_CODE}/VOUCHERNUMBERS/${DEPARTMENT}/GET/PE/-`
    );
  }, []);

  useEffect(() => {
    if (datagetVoucherNumber) {
      setFormData((prev) => ({
        ...prev,
        assetNo: datagetVoucherNumber[0]?.NEXT_NO,
      }));
    }
  }, [datagetVoucherNumber]);

  useEffect(() => {
    if (dataGetSupplierList) {
      setSupplierList(dataGetSupplierList);
    }
  }, [dataGetSupplierList]);

  const fetchSuggestions = useCallback(
    async (query) => {
      if (!query || query.trim().length === 0) {
        setSuggestions([]);
        return;
      }

      const freetext = query.trim();

      const result = await fetchCreditSuppliers(freetext);
      setSuggestions(result || []);
    },
    [BASE_URL, COMPANY_CODE, DEPARTMENT]
  );

  useEffect(() => {
    const debounceTimeout = setTimeout(() => {
      fetchSuggestions(inputValue);
    }, 300);

    return () => clearTimeout(debounceTimeout);
  }, [inputValue, fetchSuggestions]);

  const getOptionLabel = (option) => {
    if (!option) return "";
    return option.DESCRIPTION || option.name || "";
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Register New Asset
            </h1>
            <p className="text-slate-500 mt-1">
              Fill in the details to add a new item to the inventory system.
            </p>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-8 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 rounded-xl shadow-lg shadow-indigo-200 transition-all disabled:opacity-70 disabled:pointer-events-none"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {loading ? "Processing..." : "Register Asset"}
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Section 1: Basic Information */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
                General Information
              </h2>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
              <Input
                icon={<Package size={16} />}
                label="Asset No"
                name="assetNo"
                value={formData.assetNo}
                onChange={handleChange}
                placeholder="AST-001"
                required
              />

              <Input
                icon={<Barcode size={16} />}
                label="Barcode"
                name="barcode"
                value={formData.barcode}
                onChange={handleChange}
                placeholder="Scan or enter code"
              />

              <Input
                icon={<Tag size={16} />}
                label="Asset Name"
                name="assetName"
                value={formData.assetName}
                onChange={handleChange}
                placeholder=""
                required
              />
              <Input
                icon={<Tag size={16} />}
                label="Short Name"
                name="shortName"
                value={formData.shortName}
                onChange={handleChange}
                placeholder=""
              />

              <div>
                <Input
                  icon={<User size={16} />}
                  label="Custodian"
                  name="custodian"
                  value={formData.custodian}
                  onChange={handleChange}
                  placeholder="Employee Name"
                />
                <span style={{ fontSize: "12px" }}>ID :123</span>
              </div>

              <Input
                label="Category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="Select Category"
              />
              <Input
                label="Condition"
                name="condition"
                value={formData.condition}
                onChange={handleChange}
                placeholder="Condtion"
              />
              {/* <div >


                <Input
                  icon={<Truck size={16} />}
                  label="Supplier"
                  name="supplier"
                  value={formData.supplier}
                  onChange={handleChange}
                />
                <div style={{height:"100px", top:"100px",overflowY:"scroll"}} className="space-y-2 rounded-md border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 shadow-sm">
                  {supplierList?.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center "
                    >
                      <span className="font-medium text-gray-900">
                        {item.DESCRIPTION}
                      </span>
                      <span className="text-gray-500">{item.ACCOUNT}</span>
                    </div>
                  ))}
                </div>


              </div> */}

              <div className="lg:col-span-4 col-span-1 flex flex-col gap-4">
                <Autocomplete
                  ref={autocompleteRef}
                  value={selectedSupplier}
                  onChange={handleSupplierChange}
                  inputValue={inputValue}
                  onInputChange={(event, newInputValue) => {
                    setInputValue(newInputValue);
                  }}
                  options={suggestions}
                  getOptionLabel={getOptionLabel}
                  loading={loading}
                  filterOptions={(x) => x} // Disable built-in filtering
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Supplier"
                      variant="outlined"
                      size="small"
                      placeholder="Search supplier..."
                      onKeyDown={(e) => {
                        if (e.key === "F2") {
                          e.preventDefault();

                          // CLOSE AUTOCOMPLETE SUGGESTIONS
                          if (autocompleteRef.current) {
                            autocompleteRef.current.blur();
                          }
                          setModalState({
                            isOpen: true,
                            type: "cr-list",
                            customer: null,
                          });
                        }
                      }}
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {loading && (
                              <CircularProgress color="inherit" size={20} />
                            )}
                            {params.InputProps.endAdornment}
                          </>
                        ),
                      }}
                    />
                  )}
                  renderOption={(props, option) => (
                    <li {...props}>
                      <div className="flex items-center justify-between w-full">
                        <span>{option.DESCRIPTION || option.name}</span>
                        {option.ACCOUNT && (
                          <Chip
                            label={option.ACCOUNT}
                            size="small"
                            color={"primary"}
                            sx={{ height: 20, fontSize: 10 }}
                          />
                        )}
                      </div>
                    </li>
                  )}
                  noOptionsText={
                    inputValue.length === 0
                      ? "Start typing to search..."
                      : "No suppliers found"
                  }
                />
                <div className="p-3 bg-gray-100 flex justify-between rounded-lg">
                  <div>
                    <span className="text-sm text-gray-600">Credit A/C:</span>{" "}
                    <span className="font-bold text-orange-600">
                      {supplierData?.ACCOUNT || "######"}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Balance: </span>
                    <span
                      className={`font-bold ${
                        supplierData?.BALANCE > 0
                          ? "text-green-600"
                          : supplierData?.BALANCE < 0
                          ? "text-red-500"
                          : "text-gray-600"
                      }`}
                    >
                      {supplierData?.BALANCE ?? "0"}
                    </span>
                  </div>
                </div>
              </div>

              <Input
                icon={<FileText size={16} />}
                label="Voucher No"
                name="voucherNo"
                value={formData.voucherNo}
                onChange={handleChange}
              />
              <Input
                label="Notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
              />
            </div>
          </section>

          <AssetValuationTabs
            generateDepreciationSchedule={generateDepreciationSchedule}
            depreciationList={depreciationList}
          />
        </form>
      </div>
    </div>
  );
}

function Input({
  label,
  type = "text",
  name,
  value,
  onChange,
  required,
  icon,
  placeholder,
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-slate-500 uppercase ml-1">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <div className="relative group">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
            {icon}
          </div>
        )}
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          className={`
            w-full bg-white border border-slate-200 text-slate-900 text-sm rounded-xl block p-2.5 transition-all outline-none
            ${icon ? "pl-10" : "pl-4"}
            focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 hover:border-slate-300
          `}
        />
      </div>
    </div>
  );
}

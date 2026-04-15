import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { AiOutlineClose, AiOutlineSearch } from "react-icons/ai";
import emptyList from "../../utils/emptyList.png";
// import noImage from "../utils/noImage.jpg";
import notAllowedSymbol from "../../utils/notAllowedSymbol.svg";
import ImageIcon from "../../utils/imageIcon.png";
import Tooltip from "@mui/material/Tooltip";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";
import ProductCreation from "./ProductCreation";
import { Modal } from "@mui/material";
import { CiEdit } from "react-icons/ci";
import ProductCreationEdit from "./ProductCreationEdit";
import CircularProgress from "@mui/material/CircularProgress";
import useApi from "../../hooks/useApi";
import { API_PATHS } from "../../utils/constants";
import Pagination from "./PaginationWithPages";
import { CirclePlus, CircleX } from "lucide-react";
import { PiSpinner } from "react-icons/pi";
import AddNewProductModal from "../../modals/AddNewProductModal";

const StockList = () => {
   const COMPANY_CODE = localStorage.getItem("companyCode");
  console.log("API_PATHS imgpostpath", API_PATHS[0].IMG_POST_PATH);

  let timerObject = useRef();

  const [loadingitems, setLoadingitems] = useState(false);

  const [currentItemToEdit, setCurrentItemToEdit] = useState(null);
  const [showHideEditProductPopup, setShowHideEditProductPopup] =
    useState(false);
  const [itemCodeAlreadyPresentInDb, setItemCodeAlreadyPresentInDb] =
    useState(false);

  const [unitList, setUnitList] = useState(null);
  const [groupList, setGroupList] = useState(null);
  const [subGroupList, setSubGroupList] = useState(null);
  const [categoryList, setCategoryList] = useState(null);
  const [subCategoryList, setSubCategoryList] = useState(null);
  const {
    request: requestGetUnit,
    loading: loadingGetUnit,
    error: errorGetUnit,
  } = useApi();
  const getUnit = async () => {
    let apiUrl = `${API_PATHS[0].API_CONFIG}/api/mastercount/${COMPANY_CODE}/unit/-/-`;

    try {
      const response = await requestGetUnit({
        url: apiUrl,
        method: "GET",
        timeout: 10000,
      });
      setUnitList(response);
    } catch (err) {
      console.error("Error fetching:", err);
    }
  };
  const {
    request: requestGetGroup,
    loading: loadingGetGroup,
    error: errorGetGroup,
  } = useApi();
  const getGroup = async () => {
    let apiUrl = `${API_PATHS[0].API_CONFIG}/api/mastercount/${COMPANY_CODE}/group/-/-`;

    try {
      const response = await requestGetGroup({
        url: apiUrl,
        method: "GET",
        timeout: 10000,
      });
      setGroupList(response);
    } catch (err) {
      console.error("Error fetching Error:", err);
    }
  };
  const {
    request: requestGetSubGroup,
    loading: loadingGetSubGroup,
    error: errorGetSubGroup,
  } = useApi();
  const getSubGroup = async () => {
    let apiUrl = `${API_PATHS[0].API_CONFIG}/api/mastercount/${COMPANY_CODE}/subgroup/-/-`;

    try {
      const response = await requestGetSubGroup({
        url: apiUrl,
        method: "GET",
        timeout: 10000,
      });
      setSubGroupList(response);
    } catch (err) {
      console.error("Error fetching Error:", err);
    }
  };

  const {
    request: requestGetCategory,
    loading: loadingGetCategory,
    error: errorGetCategory,
  } = useApi();
  const getCategory = async () => {
    let apiUrl = `${API_PATHS[0].API_CONFIG}/api/mastercount/${COMPANY_CODE}/category/-/-`;

    try {
      const response = await requestGetCategory({
        url: apiUrl,
        method: "GET",
        timeout: 10000,
      });
      setCategoryList(response);
    } catch (err) {
      console.error("Error fetching Error:", err);
    }
  };

  const {
    request: requestGetSubCategory,
    loading: loadingGetSubCategory,
    error: errorGetSubCategory,
  } = useApi();
  const getSubCategory = async () => {
    let apiUrl = `${API_PATHS[0].API_CONFIG}/api/mastercount/${COMPANY_CODE}/subcategory/-/-`;

    try {
      const response = await requestGetSubCategory({
        url: apiUrl,
        method: "GET",
        timeout: 10000,
      });
      setSubCategoryList(response);
    } catch (err) {
      console.error("Error fetching Error:", err);
    }
  };

  useEffect(() => {
    getUnit();
    getGroup();
    getSubGroup();
    getCategory();
    getSubCategory();
  }, []);

  const initialObjectToSendAPI = {
    code: "",
    oem: "",
    model_no: "",
    description: "",
    specification: "",
    group: "",
    sub_group: "",
    category: "",
    sub_category: "",
    volume: "",
    weight: "",
    hscode: "",
    origin: "",
    class: "",
    unit: "",
    weblink: "",
    op_qty: "0",
    bal_qty: "",
    cash_price: "0",
    credit_price: "0",
    spl_price: "",
    block_price: "0",
    cost_open: "0",
    cost_unit: "0",
    cost_avg: "0",
    last_pcost: "",
    dcp: "",
    min_qty: "",
    reorder_qty: "0",
    fixed_cost: "",
    message: "",
    message_2: "",
    product_type: "service", // or service
    location: "",
    store_no: "",
  };

  const [objectToSendToState, setObjectToSendToState] = useState(
    initialObjectToSendAPI
  );

  const [showHidePopup, setShowHidePopup] = useState(false);

  const [isCallingSeachApi, setIsCallingSeachApi] = useState(false);

  const [stockListData, setStockListData] = useState(null);
  const [searchItem, setSearchItem] = useState(null);
  const [searchResultData, setSearchResultData] = useState(null);
  const [showDropdown, setShowDropdown] = useState(null);
  const [selectedStockItem, setSelectedStockItem] = useState(null);
  const [tableData, setTableData] = useState(null);
  const [openTooltipIndex, setOpenTooltipIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openItemCodeIndex, setOpenItemCodeIndex] = useState(null);
  const [image, setImage] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalOpenProductCreation, setIsModalOpenProductCreation] =
    useState(false);
  const [isImageExistingModalOpen, setIsImageExistingModalOpen] =
    useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [selctedImageItemCode, setSelctedImageItemCode] = useState(null);
  const [existingItemImage, setExistingItemImage] = useState(null);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(50);
  const itemsPerPageOptions = [25, 50, 100, 150, 200];

  useEffect(() => {
    fetchStockList();
  }, []);

  useEffect(() => {
    if (searchResultData?.length === 0) {
      console.log("searchResult:>>> (searchResultData < 0");
      setTableData([]);
    } else {
      console.log("searchResult:>>> searchResultData?.length !== 0");
      setTableData(searchResultData);
    }
  }, [searchResultData]);

  // console.log("image", image);
  const { request: requestGetStockList, error: errorGetStockList } = useApi();
  const fetchStockList = async () => {
    setLoadingitems(true);
    const apiUrl = `${API_PATHS[0].API_CONFIG}/api/Search_Items/${COMPANY_CODE}/Sitem50/12345`;

    const response = await requestGetStockList({
      url: apiUrl,
      method: "GET",
      timeout: 10000,
    });
    const data = response;

    setLoadingitems(false);

    // console.log("data:", data);
    setStockListData(data);
    setTableData(data);
    return;
  };

  const debounceRef = useRef(null);

  const handleSearchChange = (e) => {
    const searchValue = e.target.value;
    setSearchItem(searchValue);
    setShowDropdown(true);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      searchResult(searchValue);
    }, 500); // 500ms
  };

  const {
    request: requestSearchResult,
    // loading: loadingSearchResult,
    error: errorSearchResult,
  } = useApi();

  const searchResult = async (searchValue) => {
    // console.log('searchValue in search result method',searchValue)
    if (searchValue.length < 1) {
      return;
    } else {
      setIsCallingSeachApi(true);
      const apiurl = `${
        API_PATHS[0].API_CONFIG
      }/api/Search_Items/${COMPANY_CODE}/Sitem/${encodeURIComponent(
        searchValue
      )}`;
      const response = await requestSearchResult({
        url: apiurl,
        method: "GET",
        timeout: 10000,
      });

      setIsCallingSeachApi(false);
      const data = response;
      console.log("searchResult:>>>1", data);
      setSearchResultData(data);
    }
  };

  const selectStockData = (item) => {
    console.log("selected stock item code:", item);
    setSelectedStockItem(item);
  };

  const clearSearchItem = () => {
    setSearchItem("");
    fetchStockList();
  };

  const handleTooltipToggle = (index) => {
    setOpenTooltipIndex(index);
    setTimeout(() => setOpenTooltipIndex(null), 4000);
  };

  const handleItemCodeClick = (index) => {
    setOpenItemCodeIndex(openItemCodeIndex === index ? null : index);
  };

  const handleImageUpload = (event, stockCode) => {
    const file = event.target.files[0];
    console.log("file", file);
    console.log("stockCode", stockCode);
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setImage(imageUrl);
      console.log("imageUrl", imageUrl);
      setStockListData((prevData) =>
        prevData.map((stock) =>
          stock.Code === stockCode ? { ...stock, Imagepath: imageUrl } : stock
        )
      );
    }
  };

  // useEffect(()=>{
  //   let itemImagePath
  //   stockListData?.map((stock,index)=>stock.Imagepath !==''?stock.Imagepath= itemImagePath : '')
  //   console.log('itemImagePath:',itemImagePath)
  // },[stockListData])

  const handleOpenModal = (itemCode) => {
    setIsModalOpen(true);
    console.log("itemCode selected", itemCode);
    setSelctedImageItemCode(itemCode);
  };

  const handleOpenImageExistingModal = (itemCode, imagepath) => {
    setIsImageExistingModalOpen(true);
    console.log("itemCode selected", itemCode);
    setSelctedImageItemCode(itemCode);
    setExistingItemImage(imagepath);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsImageExistingModalOpen(false);
    setSelectedImage(null);
    setPreviewImage(null);
  };

  // Handle image selection
  const handleImageChange = (event) => {
    const file = event.target.files[0];
    console.log("file", file);
    if (file) {
      setSelectedImage(file);
      setPreviewImage(URL.createObjectURL(file)); // Preview image before upload
    }
  };

  const toBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
    });

  const {
    request: requestToSave,
    error: errorSaving,
    loading: loadingSave,
  } = useApi();
  // for manoj sir testing
  const handleSave = async () => {
    if (!selectedImage) {
      alert("Please select an image!");
      return;
    }
    setIsImageExistingModalOpen(false);
    setIsModalOpen(false);

    console.log("selctedImageItemCode", selctedImageItemCode);
    const formData = new FormData();
    formData.append("DOC_CODE", selctedImageItemCode); // Replace with actual user ID
    formData.append("DOC_TYPE", "PRODUCTIMAGE");

    formData.append(
      "IMAGEPATH",
      "D:\\bondtime_web_app\\BONDTIME_PRODUCT_IMG\\"
    ); // here dynamically path will come from cubot api ie dependant on company and type like EMP_IMAGE , DOC_IMAGE etc path can change  // Ensure the key matches backend expectations

    let resultOfBAse64Conversion = await toBase64(selectedImage);

    formData.append("IMGBASE64", resultOfBAse64Conversion); // Add a meaningful description // pass base64 here
    formData.append("cmpcode", COMPANY_CODE);
    formData.append("file", selectedImage);
    // formData.append("ImagePath", "C:\\bondtime_web_app\\BONDTIME_EMP_IMG");

    console.log("formdata>>> ", formData, selectedImage);
    console.log("Sending FormData...");
    for (let pair of formData.entries()) {
      console.log(pair[0] + ": ", pair[1]); // Debugging
    }
    const apiUrl = `${API_PATHS[0].IMG_POST_PATH}/api/Image/upload`;
    try {
      // const config = {
      //   headers: { "Content-Type": "multipart/form-data" },
      // };

      // //earlier  "https://sunrise.dyndns-server.com:90/api/Image/upload",
      // const response = await axios.post(formData, config);
      const response = await requestToSave({
        url: apiUrl,
        method: "POST",
        data: formData,
        config: {
          headers: {
            "Content-Type": "application/json",
          },
        },
        timeout: 10000,
      });
      setOpenSnackbar(true);
      fetchStockList();
      console.log("Upload Success:", response);
      console.log("response.data.imagepath:", response.imagepath);
    } catch (error) {
      console.error(
        "Upload Error:",
        error.response ? error.response : error.message
      );
    }
  };

  const handleSaveImage = (stockCode, imageUrl) => {
    setStockListData((prevData) =>
      prevData.map((stock) =>
        stock.Code === stockCode ? { ...stock, Imagepath: imageUrl } : stock
      )
    );
  };

  console.log("stockListData:", stockListData);

  const fetchItemImage = (itemFilePath) => {
    const extractedFileSplit = itemFilePath?.split("D:\\bondtime_web_app\\")[1];
    // console.log("extractedFileSplit:", extractedFileSplit);
    const extractedFileName = extractedFileSplit?.split(
      "BONDTIME_PRODUCT_IMG\\"
    )[1];
    // console.log("extractedFileName:", extractedFileName);
    return `${API_PATHS[0].IMG_API_PATH}/BONDTIME_PRODUCT_IMG/${extractedFileName}`;
  };

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
  };

  const clickedOnShowHideModalPopup = () => {
    setIsModalOpenProductCreation((prev) => !prev);
  };

  const handleInputChangeProductCreation = (e) => {
    if (e.target.name === "code") {
      if (timerObject.current) {
        clearTimeout(timerObject.current);
      }
      timerObject.current = setTimeout(() => {
        if (e.target.value?.length != 0) {
          checkIfitemCodeExists(e.target.value);
        }
      }, 500);
    }

    setObjectToSendToState({
      ...objectToSendToState,
      [e.target.name]: e.target.value,
    });
  };

  const {
    request: requestProductSaving,
    loading: loadingProductSaving,
    error: errorProductSaving,
  } = useApi();
  const callProductSavingAPI = async (modeFromPopup) => {
    if (itemCodeAlreadyPresentInDb) {
      alert("item code already present, please enter another one");
      return;
    }

    console.log("callProductSavingAPI ", objectToSendToState);

    if (objectToSendToState.code?.trim() === "") {
      alert("item code cannot be empty");
      return;
    }

    if (objectToSendToState.description?.trim() === "") {
      alert("item description cannot be empty");
      return;
    }

    const arrayToSendToApi = [
      {
        cmpcode: COMPANY_CODE,
        mode: modeFromPopup,
        code: objectToSendToState.code,
        unit: objectToSendToState.unit,
        group: objectToSendToState.group,
        sgroup: objectToSendToState.sub_group,
        categ: objectToSendToState.category,
        scateg: objectToSendToState.sub_category,
        class: objectToSendToState.hscode,
        desc: objectToSendToState.description,
        location: objectToSendToState.weblink,
        store_no: objectToSendToState.origin,
        qty_open:
          (objectToSendToState.op_qty + "")?.trim() === ""
            ? "0"
            : objectToSendToState.op_qty + "",
        rcvd_ytd: "0",
        issd_ytd: "0",
        qty_rorder:
          (objectToSendToState.min_qty + "")?.trim() === ""
            ? "0"
            : objectToSendToState.min_qty + "",
        cost_unit:
          (objectToSendToState.cost_unit + "")?.trim() === ""
            ? "0"
            : objectToSendToState.cost_unit + "",
        cost_avg:
          (objectToSendToState.cost_avg + "")?.trim() === ""
            ? "0"
            : objectToSendToState.cost_avg + "",
        price_unit:
          (objectToSendToState.cash_price + "")?.trim() === ""
            ? "0"
            : objectToSendToState.cash_price + "",
        packing:
          (objectToSendToState.fixed_cost + "")?.trim() === ""
            ? "0"
            : objectToSendToState.fixed_cost + "",
        discount: "0",
        reserveqty: "0",
        po_qty: "0",
        batch: objectToSendToState.oem,
        rcvd01: "0",
        issd01: "0",
        rcvd02: "0",
        issd02: "0",
        rcvd03: "0",
        issd03: "0",
        rcvd04: "0",
        issd04: "0",
        rcvd05: "0",
        issd05: "0",
        rcvd06: "0",
        issd06: "0",
        rcvd07: "0",
        issd07: "0",
        rcvd08: "0",
        issd08: "0",
        rcvd09: "0",
        issd09: "0",
        rcvd10: "0",
        issd10: "0",
        rcvd11: "0",
        issd11: "0",
        rcvd12: "0",
        issd12: "0",
        price2:
          (objectToSendToState.credit_price + "")?.trim() === ""
            ? "0"
            : objectToSendToState.credit_price + "",
        min_qty: "0",
        max_qty: "0",
        do_pending: "0",
        cost_open:
          (objectToSendToState.cost_open + "")?.trim() === ""
            ? "0"
            : objectToSendToState.cost_open + "",
        packprice1: "0",
        fraction: "0",
        qty2_open: "0",
        qty2: "0",
        perishable: "",
        cost_fifo:
          (objectToSendToState.dcp + "")?.trim() === ""
            ? "0"
            : objectToSendToState.dcp + "",
        weight: "0",
        surf_cost: "0",
        supplier: objectToSendToState.message_2,
        dac: objectToSendToState.product_type === "inventory" ? "0" : "1",
        deptno: "", // pass user here so they can know ho entered it also on listing time show created date also so can know time
        packcost: "0",
        phy_qty: "0",
        phy_date: "",
        price3:
          (objectToSendToState.block_price + "")?.trim() === ""
            ? "0"
            : objectToSendToState.block_price + "",
        fraction2: "0",
        qtyf_open: "0",
        locaphy: "0",
        locbphy: "0",
        loccphy: "0",
        locdphy: "0",
        locephy: "0",
        locfphy: "0",
        locgphy: "0",
        exp_date: "",
        bonus: "0",
        priced:
          (objectToSendToState.spl_price + "")?.trim() === ""
            ? "0"
            : objectToSendToState.spl_price + "",
        pricee: "0",
        pricef: "0",
        priceg: "0",
        priceh: "0",
        pricei: "0",
        pricej: "0",
        gweight:
          (objectToSendToState.volume + "")?.trim() === ""
            ? "0"
            : objectToSendToState.volume + "",
        nweight:
          (objectToSendToState.weight + "")?.trim() === ""
            ? "0"
            : objectToSendToState.weight + "",
        measment: "",
        upd: "",
        lochphy: "0",
        blkitem: "",
        modelno1: objectToSendToState.model_no
          ? objectToSendToState.model_no
          : "",
        modelno2: "",
        modelno3: objectToSendToState.class,
        LPCOST: "0",
        LSPRICE: "0",
        desc1: objectToSendToState.specification,
        desc2: objectToSendToState.message,
        active: "",
        VOLACTIVE: "",
        SPRICETYPE: "",
        SP: "0",
        priceK: "0",
        priceL: "0",
        priceM: "0",
        priceN: "0",
        priceO: "0",
        priceP: "0",
        priceQ: "0",
        priceR: "0",
        priceS: "0",
        priceT: "0",
        priceU: "0",
        priceV: "0",
        priceW: "0",
        priceX: "0",
        priceY: "0",
      },
    ];

    console.log("arrayToSendToApi>>", arrayToSendToApi);
    let apiUrl = `${API_PATHS[0].API_CONFIG}/api/productreg`;

    // axios
    //   .post(apiUrl, arrayToSendToApi)
    //   .then((res) => {
    try {
      const response = await requestProductSaving({
        url: apiUrl,
        method: "POST",
        data: arrayToSendToApi,
        config: {
          headers: {
            "Content-Type": "application/json",
          },
        },
        timeout: 5000,
      });
      if (response.result === "Saved") {
        if (modeFromPopup === "EDIT") {
          alert("Product edited successfully");
          setSearchItem("");
          fetchStockList();
          setCurrentItemToEdit(null);
          setShowHideEditProductPopup((prev) => !prev);
        } else {
          alert("Product added successfully");
        }

        setIsModalOpenProductCreation(false);
        setObjectToSendToState(initialObjectToSendAPI);
      } else {
        alert("Something went wrong");
      }
    } catch (err) {
      console.error("Error", err);
      alert("something went wrong");
    }
  };
  const {
    request: requestItemCodeExists,
    loading: loadingItemCodeExists,
    error: errorItemCodeExists,
  } = useApi();
  const checkIfitemCodeExists = async (valueFromText) => {
    let url = `${API_PATHS[0].API_CONFIG}/api/Search_Items/${COMPANY_CODE}/viewitem/${valueFromText}`;

    try {
      const response = await requestItemCodeExists({
        url: url,
        method: "GET",
        timeout: 5000,
      });
      if (response.length === 0) {
        setItemCodeAlreadyPresentInDb(false);
      } else {
        setItemCodeAlreadyPresentInDb(true);
      }
    } catch (err) {
      console.error("Error", err);
    }
  };
  const {
    request: requestItemDetailsToEdit,
    loading: loadingItemDetailsToEdit,
    error: errorItemDetailsToEdit,
  } = useApi();
  const getItemDetailsToEdit = async (valueFromText) => {
    let url = `${API_PATHS[0].API_CONFIG}/api/Search_Items/${COMPANY_CODE}/viewitem/${valueFromText}`;

    console.log("getItemDetailsToEdit", url);

    try {
      const response = await requestItemDetailsToEdit({
        url: url,
        method: "GET",
        timeout: 5000,
      });
      if (response.length != 0) {
        let editObject = response[0];

        let editObjectDetails = {
          code: editObject.code,
          oem: editObject.batch,
          model_no: editObject.model_no,
          description: editObject.desc,
          specification: editObject.desc1,
          group: editObject.group,
          sub_group: editObject.sgroup,
          category: editObject.categ,
          sub_category: editObject.scateg,
          volume: editObject.gweight,
          weight: editObject.nweight,
          hscode: editObject.class,
          origin: editObject.store_no,
          class: editObject.modelno3,
          unit: editObject.unit,
          weblink: editObject.location,
          op_qty: editObject.qty_open,
          bal_qty: "",
          cash_price: editObject.price_unit,
          credit_price: editObject.price2,
          spl_price: editObject.priced,
          block_price: editObject.price3,
          cost_open: editObject.cost_open,
          cost_unit: "0",
          cost_avg: "0",
          last_pcost: "",
          dcp: editObject.cost_fifo,
          min_qty: editObject.qty_rorder,
          reorder_qty: "0",
          fixed_cost: editObject.packing,
          message: editObject.desc2,
          message_2: editObject.supplier,
          product_type: editObject.dac === "0" ? "inventory" : "service", // or service
          location: "",
          store_no: "",
        };
        setObjectToSendToState(editObjectDetails);
      }
    } catch (err) {
      console.error("Error", err);
    }
  };

  useEffect(() => {
    console.log("currentItemtoedit ", currentItemToEdit);

    if (currentItemToEdit) {
      getItemDetailsToEdit(currentItemToEdit);
    }
  }, [currentItemToEdit]);

  const totalItems = tableData?.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentPageData = tableData?.slice(startIndex, endIndex);
  console.log("Currentpage data", currentPageData);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };
  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  return (
    <div className="py-4 px-1 rounded-lg mx-2">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xl font-medium ">
          Stock List{" "}
          <span className=" text-blue-600 ">({tableData?.length || "0"})</span>
        </h3>
        <button
          onClick={() => clickedOnShowHideModalPopup()}
          class="flex items-center gap-2 text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-3 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
          type="button"
        >
          <span>
            <CirclePlus />
          </span>
          Add product
        </button>
      </div>
      <div className="flex lg:flex-row flex-col lg:items-center justify-between lg:gap-0 gap-y-4">
        <div className="bg-grey-100">
          <div className="relative">
            <input
              type="text"
              value={searchItem}
              onChange={handleSearchChange}
              placeholder="Search StockList …"
              className="w-full py-2 pl-10 pr-4 rounded-lg bg-white text-black placeholder-gray-400 border border-none shadow"
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <AiOutlineSearch className="text-gray-500" />
            </div>
            {searchItem && (
              <div
                className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer"
                onClick={clearSearchItem} // Clear the search term when clicked
              >
                <AiOutlineClose className="text-gray-500" />
              </div>
            )}
          </div>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage}
          itemsPerPageOptions={itemsPerPageOptions}
          totalItems={totalItems}
          handlePageChange={handlePageChange}
          handleItemsPerPageChange={handleItemsPerPageChange}
          variant="full"
        />
      </div>

      {isCallingSeachApi && (
        <div className=" flex items-center gap-1 mt-2">
          <PiSpinner className=" animate-spin" size={20} />
          <text className=" text-lg">Searching ...</text>
        </div>
      )}

      {loadingitems && (
        <div className="flex justify-center">
          <CircularProgress />
        </div>
      )}

      <div className="mt-6 max-w-[91vw] overflow-x-auto  scrollbar-thin">
        {tableData?.length > 0 ? (
          <div className="flex flex-col items-center gap-2 ">
            <div className="max-h-[65vh] w-full ">
              <table className=" border border-gray-300 bg-white shadow-md  min-w-max">
                <thead className="bg-gray-100 border-b sticky top-0 z-10 p-10">
                  <tr>
                    <th className="w-[120px] px-1 py-0.5 text-sm text-left font-normal bg-gray-100 ">
                      Code
                    </th>
                    <th className="px-1 py-0.5 text-sm text-left font-normal ">
                      Image
                    </th>
                    <th className="px-1 py-0.5 text-sm text-left font-normal ">
                      Description
                    </th>
                    <th className="px-1 py-0.5 text-sm text-left font-normal">
                      Stock
                    </th>
                    <th className="px-1 py-0.5 text-sm text-left font-normal">
                      Price
                    </th>
                    {/* <th className="px-1 py-0.5 text-sm text-left font-normal">
                      Brand
                    </th> */}
                    <th className="px-1 py-0.5 text-sm text-left font-normal">
                      ORD_PEND
                    </th>
                    <th className="px-1 py-0.5 text-sm text-left font-normal">
                      PO_PEND{" "}
                    </th>
                    <th className="px-1 py-0.5 text-sm text-left font-normal">
                      Category
                    </th>
                    <th className="px-1 py-0.5 text-sm text-left font-normal">
                      Sub Category
                    </th>

                    <th className="px-1 py-0.5 text-sm text-left font-normal">
                      Group
                    </th>
                    <th className="px-1 py-0.5 text-sm text-left font-normal">
                      S Group
                    </th>
                    <th className="px-1 py-0.5 text-sm text-left font-normal">
                      Bin
                    </th>

                    {/* <th className="px-1 py-0.5 text-sm text-left font-normal">PO_PEND </th>
                        <th className="px-1 py-0.5 text-sm text-left font-normal">PO_PEND </th>
                        <th className="px-1 py-0.5 text-sm text-left font-normal">PO_PEND </th>
                        <th className="px-1 py-0.5 text-sm text-left font-normal">PO_PEND </th>
                        <th className="px-1 py-0.5 text-sm text-left font-normal">PO_PEND </th> */}
                  </tr>
                </thead>
                <tbody>
                  {currentPageData?.map((stock, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50 ">
                      <div className="">
                        <td className="w-[220px] px-1 py-2 text-base  bg-white  cursor-pointer flex items-center flex-wrap justify-between hover:bg-gray-50">
                          <span
                            className="  break-all"
                            onClick={() => {
                              setShowHideEditProductPopup((prev) => !prev);
                              setCurrentItemToEdit(stock.Code);
                            }}
                          >
                            {stock.Code}{" "}
                            <button title="Edit">
                              <CiEdit />
                            </button>
                          </span>

                          <span className="flex">
                            <button
                              onClick={() =>
                                setOpenItemCodeIndex(
                                  openItemCodeIndex === index ? null : index
                                )
                              }
                              className="ml-2 text-gray-600 hover:text-gray-900"
                            >
                              {openItemCodeIndex === index ? "−" : "+"}
                            </button>
                          </span>
                        </td>
                        {openItemCodeIndex === index && (
                          <td colSpan="120" className="p-2 bg-gray-50">
                            <div className="grid grid-cols-1 gap-2">
                              <div>Stock: {stock.Stick || 0}</div>
                              <div>Price: {stock.SelPrice || 0}</div>
                              <div>ORD_PEND: {stock.Ord_Pend || "N/A"}</div>
                              <div>PO_PEND: {stock.Po_Pend || "N/A"}</div>
                              <div>
                                Subcategory: {stock.SubCatetory || "N/A"}
                              </div>
                              <div>Group: {stock.Group || "N/A"}</div>
                              <div>S Group: {stock.Sgroup || "N/A"}</div>
                              <div>Bin: {stock.BIN || "N/A"}</div>
                            </div>
                          </td>
                        )}
                      </div>

                      {/* <td className="px-1 py-0.5 text-sm width-[100px]">
                        <span className="text-center">
                          {console.log('stock.Imagepath',stock.Imagepath)}
                          {stock.Imagepath !== "" ? (
                            <img
                              src={ImageIcon}
                              alt="Image Icon"
                              className="w-8 h-8"
                            />
                          ) : (
                            <div className="relative cursor-pointer">
                            <input
                              type="file"
                              accept="image/*"
                              className="absolute inset-0 opacity-0 cursor-pointer"
                              onChange={(event) => handleImageUpload(event, stock.CODE)}
                            />
                            {stock.Imagepath ? (
                              <img
                                src={stock.Imagepath}
                                alt="Uploaded Image"
                                className="w-12 h-12 object-cover border rounded-md"
                              />
                            ) : (
                              <img
                                src={notAllowedSymbol} // Default icon if no image is uploaded
                                alt="Not Allowed"
                                className="w-6 h-6 object-cover border rounded-md"
                              />
                            )}
                          </div>

                          )}
                        </span>
                      </td> */}

                      <td>
                        <div className="relative cursor-pointer">
                          {stock.Imagepath ? (
                            <img
                              onClick={() =>
                                handleOpenImageExistingModal(
                                  stock.Code,
                                  stock.Imagepath
                                )
                              }
                              src={fetchItemImage(stock.Imagepath)}
                              alt="Upload"
                              className="w-20 h-20 object-cover border rounded-md"
                            />
                          ) : (
                            // <img
                            //   onClick={() => handleOpenModal(stock.Code)}
                            //   src={
                            //     notAllowedSymbol
                            //   }
                            //   alt="Upload"
                            //   className="w-16 h-16 object-cover border rounded-md"
                            // />
                            <span
                              alt="Upload"
                              onClick={() => handleOpenModal(stock.Code)}
                              style={{
                                backgroundColor: "#f7f7f7",
                                borderWidth: "1px",
                                borderRadius: "4px",
                                width: "80px",
                                height: "60px",
                                display: "block",
                              }}
                            />
                          )}
                        </div>
                      </td>

                      <Tooltip
                        title={stock.Description}
                        arrow
                        open={openTooltipIndex === index}
                        onClose={() => setOpenTooltipIndex(false)}
                      >
                        <td
                          onClick={() => handleTooltipToggle(index)}
                          className="px-1 py-0.5 text-sm max-w-[400px]  overflow-hidden text-ellipsis whitespace-nowrap cursor-pointer"
                        >
                          {stock.Description}
                        </td>
                      </Tooltip>
                      <td className="px-1 py-0.5 text-sm ">
                        {stock.Stick || 0}
                      </td>
                      <td className="px-1 py-0.5 text-sm ">
                        {stock.SelPrice || 0}
                      </td>
                      {/* <td className="px-1 py-0.5 text-sm">
                        {stock.BRAND || "N/A"}
                      </td> */}
                      <td className="px-1 py-0.5 text-sm">
                        {stock.Category || "N/A"}
                      </td>
                      <td className="px-1 py-0.5 text-sm">
                        {stock.SubCatetory || "N/A"}
                      </td>

                      <td className="px-1 py-0.5 text-sm">
                        {stock.Group || "N/A"}
                      </td>
                      <td className="px-1 py-0.5 text-sm">
                        {stock.Sgroup || "N/A"}
                      </td>
                      <td className="px-1 py-0.5 text-sm">
                        {stock.BIN || "N/A"}
                      </td>
                      <td className="px-1 py-0.5 text-sm">
                        {stock.Ord_Pend || "N/A"}
                      </td>
                      <td className="px-1 py-0.5 text-sm">
                        {stock.Po_Pend || "N/A"}
                      </td>
                      {/* <td className="px-1 py-0.5 text-sm">{stock.PO_PEND  || "N/A"}</td>
            <td className="px-1 py-0.5 text-sm">{stock.PO_PEND  || "N/A"}</td>
            <td className="px-1 py-0.5 text-sm">{stock.PO_PEND  || "N/A"}</td>
            <td className="px-1 py-0.5 text-sm">{stock.PO_PEND  || "N/A"}</td>
            <td className="px-1 py-0.5 text-sm">{stock.PO_PEND  || "N/A"}</td> */}
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                itemsPerPage={itemsPerPage}
                itemsPerPageOptions={itemsPerPageOptions}
                totalItems={totalItems}
                handlePageChange={handlePageChange}
                handleItemsPerPageChange={handleItemsPerPageChange}
                variant="compact"
              />
            </div>
          </div>
        ) : (
          <div
            className="h-screen flex justify-center  bg-gray-2000"
            style={{ backgroundColor: "#f8f8f8" }}
          >
            <p className="text-center text-gray-500 my-12">
              {/* <h2 className="bg-red-600 text-white px-6 py-2 width-full rounded-t-md">Lost Leads</h2> */}
              <div className="flex flex-col justify-center items-center text-gray-500 bg-transparent rounded-b-md p-10 ">
                <img src={emptyList} alt="emptylist" className="w-52 h-42" />
                <p className="text-gray-400 pb-2 text-center">
                  Search Item Not Available!
                </p>
              </div>
            </p>
          </div>
        )}
      </div>
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-lg font-semibold mb-4">Upload Image</h2>

            {/* File Input */}
            <input type="file" accept="image/*" onChange={handleImageChange} />

            {/* Image Preview */}
            {previewImage && (
              <div className="mt-4">
                <img
                  src={previewImage}
                  alt="Preview"
                  className="w-32 h-32 object-cover border rounded-md"
                />
              </div>
            )}

            <div className="flex justify-end mt-4">
              <button
                onClick={handleCloseModal}
                className="px-4 py-2 bg-gray-500 text-white rounded-md mr-2"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-500 text-white rounded-md"
              >
                {loadingSave ? "Saving.." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
      {isImageExistingModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            {console.log("existingItemImage:", existingItemImage)}
            {console.log(
              "existingItemImage2:",
              fetchItemImage(existingItemImage)
            )}
            <div className="mt-4">
              <img
                src={fetchItemImage(existingItemImage)}
                alt="Preview"
                className="w-52 h-52 object-cover border rounded-md"
              />
            </div>

            <h2 className="text-lg font-semibold mb-4">Update Image</h2>

            {/* File Input */}
            <input type="file" accept="image/*" onChange={handleImageChange} />

            {/* Image Preview */}
            {previewImage && (
              <div className="mt-4">
                <img
                  src={previewImage}
                  alt="Preview"
                  className="w-32 h-32 object-cover border rounded-md"
                />
                <h2 className="text-lg font-semibold mb-4">New Image</h2>
              </div>
            )}

            <div className="flex justify-end mt-4">
              <button
                onClick={handleCloseModal}
                className="px-4 py-2 bg-gray-500 text-white rounded-md mr-2"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-500 text-white rounded-md"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      <Snackbar
        open={openSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <MuiAlert
          onClose={handleCloseSnackbar}
          severity="success"
          sx={{ width: "100%" }}
        >
          {`Item Image Uploaded Succesfully `}
        </MuiAlert>
      </Snackbar>

      {isModalOpenProductCreation && (
        <AddNewProductModal
          clickedOnShowHideModalPopup={clickedOnShowHideModalPopup}
          handleInputChangeProductCreation={handleInputChangeProductCreation}
          objectToSendToState={objectToSendToState}
          groupList={groupList}
          subCategoryList={subCategoryList}
          categoryList={categoryList}
          unitList={unitList}
          itemCodeAlreadyPresentInDb={itemCodeAlreadyPresentInDb}
        />
      )}

      {showHideEditProductPopup && (
        <div
          style={{
            backgroundColor: "#00000080",
            padding: "20px",
            position: "fixed",
            top: "0px",
            left: "0px",
            width: "100vw",
            height: "100vh",
            zIndex: 100,
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              height: "90%",
              position: "relative",
            }}
          >
            <div
              style={{
                height: "60px",
                display: "flex",
                padding: "10px",
                justifyContent: "space-between",
                alignItems: "center",
                backgroundColor: "#f7f7f7",
              }}
            >
              <div>
                <h2 style={{ fontSize: "20px" }}>Edit product</h2>
              </div>
              <button
                onClick={() => setShowHideEditProductPopup((prev) => !prev)}
                className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800"
              >
                <CircleX />
              </button>
            </div>

            <div
              style={{
                overflowY: "scroll",
                height: "calc(100% - 130px)",
                padding: "10px",
              }}
            >
              <ProductCreationEdit
                handleInputChangeProductCreation={
                  handleInputChangeProductCreation
                }
                objectToSendToState={objectToSendToState}
                groupList={groupList}
                subgroupList={subGroupList}
                categoryList={categoryList}
                subCategoryList={subCategoryList}
                unitList={unitList}
                itemCodeAlreadyPresentInDb={itemCodeAlreadyPresentInDb}
              />
            </div>

            <div
              style={{
                height: "70px",
                position: "absolute",
                width: "100%",
                padding: "10px",
                bottom: "0px",
                display: "flex",
                justifyContent: "end",
                backgroundColor: "#f7f7f7",
              }}
            >
              <button
                className="text-white bg-gray-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2  focus:outline-none dark:focus:ring-blue-800"
                onClick={() => setShowHideEditProductPopup((prev) => !prev)}
              >
                Cancel
              </button>
              <button
                className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800"
                onClick={() => callProductSavingAPI("EDIT")}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockList;

import React, {
  useImperativeHandle,
  useState,
  forwardRef,
  useEffect,
  useRef,
} from "react";
import axios from "axios";
import { FaEdit, FaUpload, FaPlus, FaSave } from "react-icons/fa";
import { Edit3 } from "lucide-react";
import DocumentTabList from "./DocumentTabList";
import { useNavigate } from "react-router-dom";
import DocumentTabNew from "./DocumentTabNew";

const DocumentTab = forwardRef(({ accountNo, accountNoEdit }, ref) => {
  const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
  let API_PATHS = JSON.parse(localStorage.getItem("apiPaths") || "[]");
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";
  const SERVER_PATH = API_PATHS[0]?.SERVER_PATH || "";
  const docNewRef = useRef();
  const docListRef = useRef();

  const initialDocRow = {
    docID: "",
    doctype: "",
    docname: "",
    exp_date: "",
    imagepath: "",
    isEditing: true,
  };

  const [docList, setDocList] = useState([]);
  const [data, setData] = useState([{ ...initialDocRow }]);
  const [docDataList, setDocDataList] = useState(false);

  useEffect(() => {
    if (!accountNoEdit) return;
    fetchDocTableData();
  }, []);

  useEffect(() => {
    if (!accountNoEdit) return;
    fetchDocTableData();
  }, [accountNoEdit]);

  useImperativeHandle(ref, () => ({
    saveDocuments(autoId) {
      if (accountNoEdit) return;
      docNewRef.current?.saveDocDetails(autoId);
    },
  }));

  const fetchDocTableData = async () => {
    const DOC_TYPE = "ACCOUNTDOCUMENT";
    const apiURL = `${BASE_URL}/api/cpayscount/${COMPANY_CODE}/image/${accountNoEdit}/${DOC_TYPE}`;

    try {
      const response = await axios.get(apiURL);
      const data = response.data;
      console.log("🚀 ~ fetchDocTableData ~ data:", data);
      setDocDataList(data || []);
    } catch (err) {
      console.error("Error while fetchDocTableData", err);
    }
  };

  return (
    <div>
      {accountNoEdit ? (
        <DocumentTabList
          ref={docListRef}
          accountNo={accountNo}
          accountNoEdit={accountNoEdit}
        />
      ) : (
        <DocumentTabNew ref={docNewRef} accountNo={accountNo} />
      )}
    </div>
  );
});
export default DocumentTab;

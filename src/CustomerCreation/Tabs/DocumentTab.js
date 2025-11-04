import React, {
  useImperativeHandle,
  useState,
  forwardRef,
  useEffect,
} from "react";
import axios from "axios";
import { FaEdit, FaUpload, FaPlus, FaSave } from "react-icons/fa";
import { Edit3 } from "lucide-react";
import DocumentTabList from "./DocumentTabList";
import { useNavigate } from "react-router-dom";
import DocumentTabNew from "./DocumentTabNew";

// const DocumentTab = forwardRef(({ accountNo, accountNoEdit }, ref) => {
const DocumentTab = forwardRef(({ accountNo }, ref) => {
  console.log("accountNo in doc details:", accountNo);
  const [docList, setDocList] = useState([]);

  const initialDocRow = {
    docID: "",
    doctype: "",
    docname: "",
    exp_date: "",
    imagepath: "",
    isEditing: true,
  };

  const [data, setData] = useState([{ ...initialDocRow }]);
  const [docDataList, setDocDataList] = useState(false);

  // useEffect(() => {
  //   fetchDocTableData();
  // }, [accountNo]);

  useEffect(() => {
    if (!accountNo) return;
    fetchDocTableData();
  }, [accountNo]);

  useImperativeHandle(ref, () => ({
    saveDocDetails: () => {
      console.log("DocumentTab.saveDocDetails called – docs:", docList);
      // TODO: POST to your save endpoint
    },
  }));

  // useEffect(() => {
  //   if (accountNoEdit) {
  //     fetchDocTableDataEdit();
  //   } else {
  //     fetchDocTableData();
  //   }
  // }, []);

  const fetchDocTableData = async () => {
    let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
    let apiURL = `${apiPaths[0]?.API_CONFIG}/api/CpaysCount/DOODDEMO/ACCDOCLIST/${accountNo}/-`;

    try {
      const response = await axios.get(apiURL);
      const data = response.data;
      console.log("🚀 ~ fetchDocTableData ~ data:", data);
      setDocDataList(data || []);
      // docEditList
    } catch (err) {
      console.error("Error while fetchEditDocTableData", err);
    }
  };

  // const fetchDocTableDataEdit = async () => {
  //   let apiPaths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
  //   let apiURL = `${apiPaths[0]?.API_CONFIG}/api/CpaysCount/DOODDEMO/ACCDOCLIST/${accountNoEdit}/-`;

  //   try {
  //     const response = await axios.get(apiURL);
  //     const data = response.data;
  //     console.log("🚀 ~ fetchDocTableDataEdit ~ data:", data);
  //     setDocDataList(data || []);
  //     // docEditList
  //   } catch (err) {
  //     console.error("Error while fetchEditDocTableDataEdit", err);
  //   }
  // };

  return (
    <div className="pt-4 px-4">
      {docDataList?.length > 0 ? (
        // <DocumentTabList accountNo={accountNo} accountNoEdit={accountNoEdit} />
        <DocumentTabList accountNo={accountNo} />
      ) : (
        <DocumentTabNew accountNo={accountNo} />
      )}
    </div>
  );
});
export default DocumentTab;

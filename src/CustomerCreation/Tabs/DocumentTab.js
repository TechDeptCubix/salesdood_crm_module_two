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


// const DocumentTab = forwardRef(({ accountNo, accountNoEdit }, ref) => {
const DocumentTab = forwardRef(({ accountNo, accountNoEdit }, ref) => {
<<<<<<< HEAD
  const COMPANY_CODE = localStorage.getItem("companyCode") || "-";
=======
  const COMPANY_CODE = localStorage.getItem("companyCode");
>>>>>>> 3d76b0e69237a4ff5976a2de0a71be5b6e86e67a
  console.log("accountNo in doc details:", accountNo);
  console.log("accountNoEdit in doc details:", accountNoEdit);
  const docNewRef = useRef();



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

  // useEffect(() => {
  //   fetchDocTableData();
  // }, [accountNo]);

  // useEffect(() => {
  //   if (!accountNo) return;
  //   fetchDocTableData();
  // }, [accountNo]);

  useEffect(() => {
    if (!accountNoEdit) return;
    fetchDocTableData();
  }, []);

  useEffect(() => {
    if (!accountNoEdit) return;
    fetchDocTableData();
  }, [accountNoEdit]);




  // useImperativeHandle(ref, () => ({
  //   saveDocuments: (autoId) => {
  //     if (docNewRef.current) {
  //       docNewRef.current.saveDocDetails(autoId); // ✅ call child method
  //     }
  //   },
  // }));
  useImperativeHandle(ref, () => ({
  saveDocuments(autoId) {
    if (accountNoEdit) return; // 🚫 do nothing
    docNewRef.current?.saveDocDetails(autoId);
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

    let apiURL = `${apiPaths[0]?.API_CONFIG}/api/CpaysCount/${COMPANY_CODE}/ACCDOCLIST/${accountNoEdit}/-`;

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

  return (
    // <div className="">
    //   {docDataList?.length > 0 ? (
    //     // <DocumentTabList accountNo={accountNo} accountNoEdit={accountNoEdit} />
    //     <DocumentTabList accountNo={accountNo} />
    //   ) : (
    //     <DocumentTabNew accountNo={accountNo} />
    //   )}
    // </div>

    <div>
      {accountNoEdit ? (
        <DocumentTabList  accountNo={accountNo} />
      ) : (
        <DocumentTabNew ref={docNewRef} accountNo={accountNo} />
      )}
    </div>
  );
});
export default DocumentTab;

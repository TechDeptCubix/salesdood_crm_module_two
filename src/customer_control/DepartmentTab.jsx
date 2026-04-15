import React, { useEffect, useState } from "react";
import axios from "axios";
import useApi from '../utils/useApi';
import { useNavigate } from "react-router-dom";
import DeleteConfirmationPopup from "./DeleteConfirmationPopup";
import DatePickerComponent from "../customer_control/DatePickerComponent"
import { format  } from "date-fns";



const DepartmentTab = (props) => {

    
  let company_code_from_local_storage = localStorage.getItem("companyCode")

    let navigate = useNavigate();
    const [selectedDate, setSelectedDate] = useState(null);


    const { data: datagetDataDepartmentList, loading: getDataDepartmentListLoading, error: getDataDepartmentListError, get: getDataDepartmentList } = useApi();
    const { data: getData, loading: getLoading, error: getError, get: getDuplicateCheckOnTyping } = useApi();
    const { data: getDataOnSubmit, loading: getLoadingOnSubmit, error: getErrorOnSubmit, get: getDuplicateCheckOnSubmit } = useApi();

    const { data: postData, loading: postLoading, error: postError, post } = useApi();


    const initial_company_data =


    {
        compcode: "",
        mod: "",
        deptno: "",
        deptnodesc: "",
        listorder: 4,
        emirates: "",
        deptloc: "",
        ref: "",
        pinvapr: "",
        blkdt: null,
        reportpath: "",
        enable: ""
    }
        ;

    const [showDeleteDepartmentPopup, setShowDeleteDepartmentPopup] = useState(false)
    const [currentDepartmentToBeEdited, setCurrentDepartmentToBeEdited] = useState(null)
    const [companyData, setCompanyData] = useState(initial_company_data)
    const { setShowComponent } = props

    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [responseMsg, setResponseMsg] = useState("");

    const validate = () => {
        const newErrors = {};

        if (!companyData.deptno?.trim()) newErrors.COMPNAME = "Dept no is required.";
        if (!companyData.deptloc?.trim()) newErrors.COMPID = "Dept Loc is required.";
        // if (!companyData.SUBID?.trim()) newErrors.SUBID = "Sub ID is required.";
        // if (!companyData.SUBNAME?.trim()) newErrors.SUBNAME = "Sub Name is required.";
        // if (!companyData.ADDRESS?.trim()) newErrors.ADDRESS = "Address is required.";
        // if (!companyData.CSTRING?.trim()) newErrors.CSTRING = "Connection String is required.";



        // if (!/^\d+$/.test(companyData.PORTNO)) newErrors.PORTNO = "Port number  is required and must be numeric.";

        // // if (!companyData.address.trim()) newErrors.address = "Address is required.";

        // // if (!companyData.emailId.trim()) newErrors.emailId = "Email is required.";
        // // else if (!/\S+@\S+\.\S+/.test(companyData.emailId)) newErrors.emailId = "Invalid email format.";

        // if (!companyData.API_CONFIG?.trim()) newErrors.API_CONFIG = "API Config is required.";
        // if (!/^https?:\/\/.+/i.test(companyData.IMG_API_PATH)) newErrors.IMG_API_PATH = "API path must be a valid URL.";
        // if (!/^https?:\/\/.+/i.test(companyData.IMG_POST_PATH)) newErrors.IMG_POST_PATH = "IMG POST PATH  must be a valid URL.";
        // if (!/^https?:\/\/.+/i.test(companyData.IMG_SERVERPATH)) newErrors.IMG_SERVERPATH = "IMG SERVER PATH  must be a valid URL.";


        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setCompanyData((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: "" }));

        if (name === "COMPID") {
            let apiUrl = `https://cubixweberp.com:301/api/CpaysCount/CUBOT/CMPCOUNT/${e.target.value}/-`
            console.log("api url", apiUrl)
            getDuplicateCheckOnTyping(apiUrl)
        }


    };


    useEffect(() => {

        if (getData) {

            console.log("response of check duplicate", getData)

            if (getData[0]?.Column1 === 1) {
                alert("Company code already exists")
                return
            }



        }
    }, [getData])

    useEffect(() => {

        console.log("postData", postData)

        if (postData?.result === "Saved") {

            if (showDeleteDepartmentPopup) {
                setShowDeleteDepartmentPopup(false)
                alert("Successfully Deleted")
            } else {
                alert("Success")
            }


            setCompanyData(initial_company_data)
            setSubmitting(false);

        }

    }, [postData])



    const handleSubmit = async () => {

        console.log("handleSubmit")

        let apiUrl = `https://cubixweberp.com:301/api/CpaysCount/CUBOT/CMPCOUNT/${companyData.COMPID}/-`
        console.log("getDuplicateCheckOnSubmit", getDuplicateCheckOnSubmit(apiUrl).then((res) => {
            console.log("getDuplicateCheckOnSubmit then", res)
            if (res?.data[0]?.Column1 === 0) {

                if (!validate()) return;

                setSubmitting(true);
                setResponseMsg("");

                let arrayToPass = [
                    {
                        compcode: company_code_from_local_storage,
                        mod: currentDepartmentToBeEdited ? "M" : "I",
                        deptno: companyData.deptno,
                        deptnodesc: companyData.deptnodesc,
                        listorder: 4,
                        emirates: companyData.emirates,
                        deptloc: companyData.deptloc,
                        ref: companyData.ref,
                        pinvapr: "",
                        blkdt: format(selectedDate, "yyyy-MM-dd") +"T00:00:00",
                        reportpath: "",
                        enable: ""
                    }
                ]



                console.log("arrray to pass+++", arrayToPass)
                let arraytoPassStringified = JSON.stringify(arrayToPass)

                post('https://cubixweberp.com:213/api/CRMDeptReg', arraytoPassStringified, {
                    headers: {
                        "Content-Type": "application/json",
                    },
                });

            }
        }))



    };

    useEffect(() => {

        getDataDepartmentList(`https://cubixweberp.com:213/api/CpaysCount/${company_code_from_local_storage}/DEPTLIST/-/-`)
    }, [])


    const deleteConfirmed = () => {

        console.log("deleteConfirmed")

        let arrayToPass = [
            {
                compcode: company_code_from_local_storage,
                mod: "D",
                deptno: companyData.deptno,
                deptnodesc: companyData.deptnodesc,
                listorder: 4,
                emirates: companyData.emirates,
                deptloc: companyData.deptloc,
                ref: companyData.ref,
                pinvapr: "",
                blkdt: null,
                reportpath: "",
                enable: ""
            }
        ]

        console.log("arrray to pass", arrayToPass)
        let arraytoPassStringified = JSON.stringify(arrayToPass)

        post('https://cubixweberp.com:213/api/CRMDeptReg', arraytoPassStringified, {
            headers: {
                "Content-Type": "application/json",
            },
        });

    }

    const resetForm = () => {
        setCurrentDepartmentToBeEdited(null)
        setCompanyData(initial_company_data)
    }

    return (
        <div className="mx-auto bg-white shadow-md p-6 rounded mt-6">

            {
                currentDepartmentToBeEdited ?
                    <button className="flex items-center text-blue-600 hover:text-blue-800 font-medium text-xl font-semibold mb-4" >
                        Edit Department
                    </button>
                    :
                    <button className="flex items-center text-blue-600 hover:text-blue-800 font-medium text-xl font-semibold mb-4" >
                        Create Department
                    </button>
            }




            {responseMsg && (
                <p className="text-sm mb-4 text-blue-600">{responseMsg}</p>
            )}

            <div className="flex flex-wrap justify-between">
                {/* Reusable Field */}
                {[
                    // { name: "CMPCODE", label: "Company Code", required: true },
                    { name: "deptno", label: "Dept Code", required: true },

                    { name: "deptnodesc", label: "Dept Name", required: true },
                    { name: "emirates", label: "Emirates", required: false },
                    { name: "ref", label: "Reference", required: false },
                    { name: "deptloc", label: "deptloc", required: false },
                    // { name: "reportpath", label: "Report Path", required: false },
                    // { name: "group_company_name", label: "Group Company Name", required: true },
                    // { name: "phoneNumber", label: "Phone Number", required: true },
                    // { name: "TRANSACTION_BLOCK_DATE", label: "Transaction Block Date ", required: false },
                    // { name: "STOCK_LOCATION", label: "Stock Locatiuon", required: false },

                ].map(({ name, label }) => (
                    <div key={name} className="mt-4">

                        {
                            (name === "deptno" && currentDepartmentToBeEdited) ?
                                <>
                                    <div className="">

                                        <label className="block font-medium text-gray-500">{label}</label>

                                        <label>{companyData[name]}</label>
                                    </div>

                                </>
                                :
                                <>
                                    <label className="block font-medium text-gray-500">{label}</label>
                                    <input
                                        type="text"
                                        name={name}
                                        value={companyData[name]}
                                        onChange={handleChange}
                                        className="w-full border border-gray-300 rounded px-3 py-2 "
                                    /></>
                        }

                        {errors[name] && (
                            <p className="text-red-500 text-sm">{errors[name]}</p>
                        )}
                    </div>
                ))}


                <DatePickerComponent setSelectedDate={setSelectedDate} selectedDate={selectedDate} textFromparent={"Select Block Date"}/>

            </div>

            <div className="mt-4">
                {submitting ?

                    <p>Saving...</p>
                    :

                    <div>

                        {
                            currentDepartmentToBeEdited ?
                                <div className="flex justify-center mt-4">
                                    <button
                                        type="button"
                                        style={{ width: "200px" }}
                                        className={`bg-gray-100 text-gray-800 py-2 rounded hover:bg-gray-700 hover:text-white ${submitting ? "opacity-50 cursor-not-allowed" : ""
                                            }`}
                                        onClick={() => { setCurrentDepartmentToBeEdited(null); setCompanyData(initial_company_data) }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        style={{ width: "200px" }}
                                        className={`ms-4  bg-blue-600 text-white py-2 rounded hover:bg-blue-700 ${submitting ? "opacity-50 cursor-not-allowed" : ""
                                            }`}
                                        onClick={() => handleSubmit()}
                                    >
                                        Save
                                    </button>
                                </div>
                                :
                                <button
                                    type="button"
                                    style={{ width: "200px" }}
                                    className={`bg-blue-600 text-white py-2 rounded hover:bg-blue-700 ${submitting ? "opacity-50 cursor-not-allowed" : ""
                                        }`}
                                    onClick={() => handleSubmit()}
                                >
                                    Save
                                </button>
                        }

                    </div>



                }
            </div>


            <h4 className="text-xl mt-6">
                List Of Department
            </h4>

            <div className="mt-4" style={{ height: "200px", overflowY: "scroll" }}>


                <table class="min-w-full divide-y divide-gray-200 border border-gray-300" style={{ "border-collapse": "collapse" }}>
                    <thead >
                        <tr class="bg-gray-100" style={{ position: "sticky", top: "0px", zIndex: 3 }} >

                            {/* <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                    Code
                                                </th> */}
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                Dept Code
                            </th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                Dept Decription
                            </th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                Department Loc
                            </th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                Action
                            </th>

                        </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
                        {
                            datagetDataDepartmentList?.map((item) => {
                                return (

                                    <tr class="hover:bg-gray-50" >

                                        {/* <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.code}</td> */}
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.deptno}</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.deptnodesc}</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.deptloc}</td>
                                        <td>
                                            <div className="flex">
                                                <button onClick={() => { setCompanyData(item); setCurrentDepartmentToBeEdited(item) }} style={{ display: "flex", alignItems: "center", fontSize: "14px", marginLeft: "10px" }} className='  px-1' class="text-blue-600 hover:text-blue-900"><svg style={{ marginRight: "4px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" class="feather feather-edit">
                                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                                </svg>
                                                    Edit
                                                </button>

                                                <button onClick={() => { setShowDeleteDepartmentPopup(prev => !prev); setCompanyData(item); setCurrentDepartmentToBeEdited(item) }} style={{ display: "flex", alignItems: "center", fontSize: "14px", marginLeft: "10px" }} className='  px-1' class="text-red-600 hover:text-red-900">

                                                    <svg style={{ marginRight: "4px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" class="feather feather-trash">
                                                        <polyline points="3 6 5 6 21 6" />
                                                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                                        <path d="M10 11v6" />
                                                        <path d="M14 11v6" />
                                                        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                                    </svg>
                                                    Delete
                                                </button>


                                            </div>
                                        </td>


                                    </tr>
                                )
                            })

                        }

                    </tbody>
                </table>
            </div>

            <div
                className={`fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity duration-300  ${showDeleteDepartmentPopup ? '' : 'hidden'
                    }`}
            >
                <DeleteConfirmationPopup resetForm={resetForm} currentDepartmentToBeEdited={currentDepartmentToBeEdited} setShowDeleteDepartmentPopup={setShowDeleteDepartmentPopup} showDeleteDepartmentPopup={showDeleteDepartmentPopup} deleteConfirmed={deleteConfirmed} />
            </div>

        </div>
    );
};

export default DepartmentTab;

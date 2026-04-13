import React, { useEffect, useState } from "react";
import axios from "axios";
import useApi from '../utils/useApi';
import { useNavigate } from "react-router-dom";

const initialState = {
    companyName: "",
    phoneNumber: "",
    address: "",
    emailId: "",
    apiPath: "",
    databasePath: "",
    imageReadPath: "",
    reportHeader: "",
    reportFooter: ""
};

const CompanyDetailsAdmin = (props) => {

    const { company_details , updateCompanyDetailsAfterSaving} = props

    let navigate = useNavigate();

    const { data: getData, loading: getLoading, error: getError, get: getDuplicateCheckOnTyping } = useApi();
    const { data: getDataOnSubmit, loading: getLoadingOnSubmit, error: getErrorOnSubmit, get: getDuplicateCheckOnSubmit } = useApi();

    const { data: postData, loading: postLoading, error: postError, post } = useApi();


    const initial_company_data = [
        {
            CMPCODE: "",
            COMPID: "",
            COMPNAME: "",
            SUBID: "",
            SUBNAME: "",
            ADDRESS: "",
            PORTNO: "",
            CSTRING: "",
            API_CONFIG: "",
            IMG_API_PATH: "",
            IMG_POST_PATH: "",
            IMG_SERVERPATH: "",
            REP_HEADER: "",
            REP_FOOTER: ""
        }
    ];

    const [companyData, setCompanyData] = useState(company_details)
    const { setShowComponent } = props

    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [responseMsg, setResponseMsg] = useState("");

    const validate = () => {
        const newErrors = {};

        if (!companyData.COMPNAME?.trim()) newErrors.COMPNAME = "Company name is required.";
        if (!companyData.COMPID?.trim()) newErrors.COMPID = "Company Code is required.";
        // if (!companyData.SUBID?.trim()) newErrors.SUBID = "Sub ID is required.";
        // if (!companyData.SUBNAME?.trim()) newErrors.SUBNAME = "Sub Name is required.";
        // if (!companyData.ADDRESS?.trim()) newErrors.ADDRESS = "Address is required.";
        // if (!companyData.CSTRING?.trim()) newErrors.CSTRING = "Connection String is required.";



        if (!/^\d+$/.test(companyData.PORTNO)) newErrors.PORTNO = "Port number  is required and must be numeric.";

        // if (!companyData.address.trim()) newErrors.address = "Address is required.";

        // if (!companyData.emailId.trim()) newErrors.emailId = "Email is required.";
        // else if (!/\S+@\S+\.\S+/.test(companyData.emailId)) newErrors.emailId = "Invalid email format.";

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
            alert("Successfully Updated")
            setCompanyData(companyData)
            updateCompanyDetailsAfterSaving(companyData)
            setSubmitting(false);
        }

    }, [postData])



    const handleSubmit = async () => {

        console.log("handleSubmit")

        let apiUrl = `https://cubixweberp.com:301/api/CpaysCount/CUBOT/CMPCOUNT/${companyData.COMPID}/-`
        getDuplicateCheckOnSubmit(apiUrl).then((res) => {
            console.log("getDuplicateCheckOnSubmit then", res)
            if (res?.data[0]?.Column1 === 1) {

                if (!validate()) return;

                setSubmitting(true);
                setResponseMsg("");

                let arrayToPass = [
                    {
                        CMPCODE: "CUBOT",
                        COMPID: companyData.COMPID,
                        COMPNAME: companyData.COMPNAME,
                        SUBID: companyData.SUBID,
                        SUBNAME: companyData.SUBNAME,
                        ADDRESS: companyData.ADDRESS,
                        PORTNO: companyData.PORTNO,
                        CSTRING: companyData.CSTRING,
                        API_CONFIG: companyData.API_CONFIG,
                        IMG_API_PATH: companyData.IMG_API_PATH,
                        IMG_POST_PATH: companyData.IMG_POST_PATH,
                        IMG_SERVERPATH: companyData.IMG_SERVERPATH,
                        REP_HEADER: companyData.REP_HEADER,
                        REP_FOOTER: companyData.REP_FOOTER,
                        LICENSE_COUNT:companyData.LICENSE_COUNT
                    }
                ]

                console.log("arrray to pass", arrayToPass)
                let arraytoPassStringified = JSON.stringify(arrayToPass)

                post('https://cubixweberp.com:213/api/ClientManagerEdit', arraytoPassStringified, {
                    headers: {
                        "Content-Type": "application/json",
                    },
                });

            }
        })

        // if (result[0].Column1 === 0) {

        // }

    };



    return (
        <div className=" mx-auto bg-white shadow-md p-6 rounded ">





            {responseMsg && (
                <p className="text-sm mb-4 text-blue-600">{responseMsg}</p>
            )}

            <div className="flex flex-wrap justify-between">
                {/* Reusable Field */}
                {[
                    // { name: "CMPCODE", label: "Company Code", required: true },
                    { name: "COMPID", label: "Company ID", required: true },

                    { name: "COMPNAME", label: "Company Name", required: true },
                    { name: "LICENSE_COUNT", label: "LICENSE COUNT", required: false },
                    { name: "SUBID", label: "Group Company ID", required: true },
                    { name: "SUBNAME", label: "Group Company Name", required: true },
                    // { name: "group_company_name", label: "Group Company Name", required: true },
                    // { name: "phoneNumber", label: "Phone Number", required: true },
                    { name: "ADDRESS", label: "Address", required: true },
                    { name: "PORTNO", label: "Port number", required: true },
                    { name: "CSTRING", label: "Connection String", required: true },
                    // { name: "emailId", label: "Email ID", required: true },
                    { name: "API_CONFIG", label: "API Config", required: true },

                    // { name: "databasePath", label: "Database Path", required: false },
                    { name: "IMG_API_PATH", label: "IMG API PATH", required: false },
                    { name: "IMG_POST_PATH", label: "IMG POST PATH", required: false },
                    { name: "IMG_SERVERPATH", label: "IMG SERVER PATH", required: false },
                    { name: "REP_HEADER", label: "Report Header", required: false },
                    { name: "REP_FOOTER", label: "Report Footer", required: false },
                    { name: "BASIC_CURRENCY", label: "Basic Currency", required: false },
                    { name: "FROM", label: "From", required: false },
                    { name: "TO", label: "To", required: false },
                    { name: "INVENTORY_ACCOUNTING_METHOD", label: "Inventory Accounting Method", required: false },

                ].map(({ name, label }) => (
                    <div key={name} className="mt-4">
                        <label className="block font-medium text-gray-500">{label}</label>
                        <input
                            type="text"
                            name={name}
                            value={companyData[name]}
                            onChange={handleChange}
                            className="w-full border border-gray-300 rounded px-3 py-2 mt-1"
                        />
                        {errors[name] && (
                            <p className="text-red-500 text-sm">{errors[name]}</p>
                        )}
                    </div>
                ))}


            </div>

            <div className="mt-8">
                {submitting ?

                    <p>Saving...</p>
                    :
                    <button
                        type="button"
                        style={{ width: "200px" }}
                        className={` bg-blue-600 text-white py-2 rounded hover:bg-blue-700 ${submitting ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                        onClick={() => handleSubmit()}
                    >
                        Save
                    </button>


                }
            </div>
        </div>
    );
};

export default CompanyDetailsAdmin;

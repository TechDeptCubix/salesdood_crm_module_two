import React, { useEffect, useState } from "react";
import FinancialReportBaseComponentHeader from "./CommonComponentOfFinancialReportFolder/FinancialReportBaseComponentHeader.jsx";

import { API_PATHS } from "../utils/constants";

import useApi from "../hooks/useApiGetPost";
import TrialBalanceGroup from "./TrialBalanceModeComponentFolder/TrialBalanceGroup.jsx";
import TrialDetailedGroup from "./TrialBalanceModeComponentFolder/TrialDetailedGroup.jsx";
import TrialBalanceOpeningGroup from "./TrialBalanceModeComponentFolder/TrialBalanceOpeningGroup.jsx";
import TrialBalanceOpening from "./TrialBalanceModeComponentFolder/TrialBalanceOpening.jsx";
import TrialBalanceYTD from "./TrialBalanceModeComponentFolder/TrialBalanceYTD.jsx";
import TrialBalanceAccountMovement from "./TrialBalanceModeComponentFolder/TrialBalanceAccountMovement.jsx";
import TrialBalanceAccountMovementPDF from "./pdf_for_report/TrialBalancePDFFolder/TrialBalanceAccountMovementPDF.js"
import TrialBalanceGroupPDF from "./pdf_for_report/TrialBalancePDFFolder/TrialBalanceGroupPDF.js";
import TrialDetailGroupedPDF from "./pdf_for_report/TrialBalancePDFFolder/TrialDetailGroupedPDF.js";
import TrialBalanceOpeningGroupPDF from "./pdf_for_report/TrialBalancePDFFolder/TrialBalanceOpeningGroupPDF.js";
import TrialBalanceOpeningPDF from "./pdf_for_report/TrialBalancePDFFolder/TrialBalanceOpeningPDF.js";
import TrialBalanceYTDPDF from "./pdf_for_report/TrialBalancePDFFolder/TrialBalanceYTDPDF.js";

function TrialBalanceReport() {
const COMPANY_CODE = localStorage.getItem("companyCode");
    const [cleanedData, setCleanedData] = useState(null)
    // Define which columns are critical
    const requiredColumns = ["DEBIT", "CREDIT", "BALANCE"];


    const modeComponentMap = {
        "TBGROUP": TrialBalanceGroup,
        "TBACC": TrialDetailedGroup,
        "TBGRPOP": TrialBalanceOpeningGroup,
        "TBACCOP": TrialBalanceOpening,
        "TBACC_YTD": TrialBalanceYTD,
        "TBACC_MOVEMENT": TrialBalanceAccountMovement,

        // add more modes and components here
    };

    const pdfComponentMap = {
        "TBGROUP": TrialBalanceGroupPDF,
        "TBACC": TrialDetailGroupedPDF,
        "TBGRPOP": TrialBalanceOpeningGroupPDF,
        "TBACCOP": TrialBalanceOpeningPDF,
        "TBACC_YTD": TrialBalanceYTDPDF,
        "TBACC_MOVEMENT": TrialBalanceAccountMovementPDF,

    }


    const { data: datagetTrialBalanceReport, loading: loadinggetTrialBalanceReport, error: errorgetTrialBalanceReport, get: getTrialBalanceReport } = useApi()


    const today = new Date();
    const formatted = today.toISOString().split("T")[0];


    let mode_list = [
        { mode_name: "Trial Balance (Group)", mode_code: "TBGROUP", is_selected: true },
        { mode_name: "Trial Detailed (Group)", mode_code: "TBACC", is_selected: false },
        { mode_name: "Trial Balance Opening - GRP", mode_code: "TBGRPOP", is_selected: false },
        { mode_name: "Trial Balance Opening ", mode_code: "TBACCOP", is_selected: false },
        { mode_name: "Trial Balance YTD ", mode_code: "TBACC_YTD", is_selected: false },
        { mode_name: "Account Movement ", mode_code: "TBACC_MOVEMENT", is_selected: false },
    ]

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    let local_department_list_array = currentUser.map((item) => ({ ...item, department_name: item.DEPTNO, department_code: item.DEPTNO, is_selected: false }))

    let department_list = [
        { department_name: "ALL", department_code: "ALL", is_selected: true }, ...local_department_list_array
    ]


    let checkbox_list = [
        { checkbox_name: "Include Zero Balance", checkbox_code: "Include_Zero_Balance", is_selected: false },
        { checkbox_name: "Activate From Date For Movement", checkbox_code: "Activate_From_Date_For_Movement", is_selected: false },
    ]

    let toggle_list = [
        { toggle_name: "Include Stock", toggle_code: "Include_Stock", is_selected: false },
        { toggle_name: "Plus Qty Only", toggle_code: "Plus_Qty_Only", is_selected: false },

    ]

    let parentInitialObject = {
        report_name: "Trial Balance",
        from_date: formatted,
        to_date: formatted,
        mode_list_array: mode_list,
        department_list_array: department_list,
        checkbox_list_array: checkbox_list,
        toggle_button_list_array: toggle_list
    }



    const [parentDetails, setParentDetails] = useState(parentInitialObject)
    const [selectedMode, setSelectedMode] = useState(parentInitialObject.mode_list_array?.filter((itemFilly) => itemFilly.is_selected)[0].mode_code);


    // useEffect(() => {

    //     console.log("parentDetails updated", parentDetails)

    //     if (parentDetails.mode_list_array) {
    //         let newMode = parentDetails.mode_list_array.filter((itemFilly) => itemFilly.is_selected)[0].mode_code
    //         setSelectedMode(newMode)
    //     }



    // }, [parentDetails.mode_list_array])

    useEffect(() => {

        console.log("parentDetails updated", parentDetails)

        if (parentDetails) {
            // let newMode = parentDetails.mode_list_array.filter((itemFilly) => itemFilly.is_selected)[0].mode_code
            // setSelectedMode(newMode)

            callAPIToGetTrialBalance()
        }

    }, [parentDetails])




    // const callAPIToGetTrialBalance = (selectedModeForAPI) => {


    //     let from_date_to_pass_in_api = parentDetails.from_date
    //     let to_date_to_pass_in_api = parentDetails.to_date
    //     let zero = parentDetails.checkbox_list_array.filter((item) => item.checkbox_name == "Include Zero Balance")[0]?.is_selected ? "y" : "-"
    //     let include_stock = parentDetails.toggle_button_list_array.filter((item) => item.toggle_name == "Include Stock")[0]?.is_selected ? "y" : "-"
    //     let plus_qty = parentDetails.toggle_button_list_array.filter((item) => item.toggle_name == "Plus Qty Only")[0]?.is_selected ? "y" : "-"
    //     let selected_department = "ALL"
    //     let apiURL = `${API_PATHS[0].API_CONFIG}/api/CRMTrialBalance/${COMPANY_CODE}/${selectedModeForAPI}/${from_date_to_pass_in_api}/${to_date_to_pass_in_api}/${zero}/${selected_department}/${include_stock}/${plus_qty}`

    //     console.log("apiURL-->++ mode_list", apiURL)
    //     getTrialBalanceReport(apiURL)

    // }

    const callAPIToGetTrialBalance = () => {


        let from_date_to_pass_in_api = parentDetails.from_date
        let to_date_to_pass_in_api = parentDetails.to_date
        let zero = parentDetails.checkbox_list_array.filter((item) => item.checkbox_name == "Include Zero Balance")[0]?.is_selected ? "y" : "-"
        let include_stock = parentDetails.toggle_button_list_array.filter((item) => item.toggle_name == "Include Stock")[0]?.is_selected ? "y" : "-"
        let plus_qty = parentDetails.toggle_button_list_array.filter((item) => item.toggle_name == "Plus Qty Only")[0]?.is_selected ? "y" : "-"
        let selected_department = "ALL"
        let selectedMode = parentDetails.mode_list_array.filter((itemFilly) => itemFilly.is_selected)[0].mode_code
        let apiURL = `${API_PATHS[0].API_CONFIG}/api/CRMTrialBalance/${COMPANY_CODE}/${selectedMode}/${from_date_to_pass_in_api}/${to_date_to_pass_in_api}/${zero}/${selected_department}/${include_stock}/${plus_qty}`

        console.log("apiURL-->++ mode_list", apiURL)
        getTrialBalanceReport(apiURL)

    }


    let selected_mode_table_structure = [

        {
            mode_table_name: "Trial Balance (Group)",
            mode_table_code: "TBGROUP",
            mode_table_columns: [
                {
                    column_name: "NODE",
                    column_key_from_api: "NODE"
                },
                {
                    column_name: "GROUP CODE",
                    column_key_from_api: "GROUP CODE"
                },
                {
                    column_name: "GROUP NAME",
                    column_key_from_api: "GROUP NAME"
                },
                {
                    column_name: "DEBIT",
                    column_key_from_api: "DEBIT"
                },
                {
                    column_name: "CREDIT",
                    column_key_from_api: "CREDIT"
                },
                {
                    column_name: "BALANCE",
                    column_key_from_api: "BALANCE"
                },



            ]
        },
        {
            mode_table_name: "Trial Detailed (Group)",
            mode_table_code: "TBACC",
            mode_table_columns: [
                {
                    column_name: "NODE",
                    column_key_from_api: "NODE"
                },
                {
                    column_name: "GROUP CODE",
                    column_key_from_api: "GROUP CODE"
                },
                {
                    column_name: "ACCOUNT",
                    column_key_from_api: "ACCOUNT"
                },
                {
                    column_name: "DESCRIPTION",
                    column_key_from_api: "DESCRIPTION"
                },
                {
                    column_name: "DEBIT",
                    column_key_from_api: "DEBIT"
                },
                {
                    column_name: "CREDIT",
                    column_key_from_api: "CREDIT"
                },
                {
                    column_name: "BALANCE",
                    column_key_from_api: "BALANCE"
                },
            ]
        },
        {
            mode_table_name: "Trial Balance Opening - GRP",
            mode_table_code: "TBGRPOP",
            mode_table_columns: [
                {
                    column_name: "NODE",
                    column_key_from_api: "NODE"
                },
                {
                    column_name: "GROUP CODE",
                    column_key_from_api: "GROUP CODE"
                },
                {
                    column_name: "GROUP NAME",
                    column_key_from_api: "GROUP NAME"
                },
                {
                    column_name: "DEBIT",
                    column_key_from_api: "DEBIT"
                },
                {
                    column_name: "CREDIT",
                    column_key_from_api: "CREDIT"
                },
                {
                    column_name: "BALANCE",
                    column_key_from_api: "BALANCE"
                },
            ]
        },
        {
            mode_table_name: "Trial Balance Opening ",
            mode_table_code: "TBACCOP",
            mode_table_columns: [
                {
                    column_name: "NODE",
                    column_key_from_api: "NODE"
                },
                {
                    column_name: "GROUP CODE",
                    column_key_from_api: "GROUP CODE"
                },
                {
                    column_name: "ACCOUNT",
                    column_key_from_api: "ACCOUNT"
                },
                {
                    column_name: "DESCRIPTION",
                    column_key_from_api: "DESCRIPTION"
                },
                {
                    column_name: "DEBIT",
                    column_key_from_api: "DEBIT"
                },
                {
                    column_name: "CREDIT",
                    column_key_from_api: "CREDIT"
                },
                {
                    column_name: "BALANCE",
                    column_key_from_api: "BALANCE"
                },
            ]
        },
        {
            mode_table_name: "Trial Balance YTD ",
            mode_table_code: "TBACC_YTD",
            mode_table_columns: [
                {
                    column_name: "NODE",
                    column_key_from_api: "NODE"
                },
                {
                    column_name: "GROUP CODE",
                    column_key_from_api: "GROUP CODE"
                },
                {
                    column_name: "ACCOUNT",
                    column_key_from_api: "ACCOUNT"
                },
                {
                    column_name: "DESCRIPTION",
                    column_key_from_api: "DESCRIPTION"
                },
                {
                    column_name: "OPENDr",
                    column_key_from_api: "OPENDr"
                },
                {
                    column_name: "OPENCr",
                    column_key_from_api: "OPENCr"
                },

                {
                    column_name: "DEBIT",
                    column_key_from_api: "DEBIT"
                },
                {
                    column_name: "CREDIT",
                    column_key_from_api: "CREDIT"
                },
                {
                    column_name: "BALANCE",
                    column_key_from_api: "BALANCE"
                },
            ]
        },

        {
            mode_table_name: "Account Movement ",
            mode_table_code: "TBACC_MOVEMENT",
            mode_table_columns: [
                {
                    column_name: "NODE",
                    column_key_from_api: "NODE"
                },
                {
                    column_name: "GROUP CODE",
                    column_key_from_api: "GROUP CODE"
                },
                {
                    column_name: "ACCOUNT",
                    column_key_from_api: "ACCOUNT"
                },
                {
                    column_name: "DESCRIPTION",
                    column_key_from_api: "DESCRIPTION"
                },
                {
                    column_name: "OPENBAL",
                    column_key_from_api: "OPENBAL"
                },

                {
                    column_name: "DEBIT",
                    column_key_from_api: "DEBIT"
                },
                {
                    column_name: "CREDIT",
                    column_key_from_api: "CREDIT"
                },
                {
                    column_name: "BALANCE",
                    column_key_from_api: "BALANCE"
                },
            ]
        },


    ]


    // useEffect(() => {
    //     callAPIToGetTrialBalance(selectedMode);
    // }, [selectedMode]);

    const ModeComponent = modeComponentMap[parentDetails.mode_list_array?.find((item) => item.is_selected)?.mode_code];
    const PDFComponent = pdfComponentMap[parentDetails.mode_list_array?.find((item) => item.is_selected)?.mode_code];


    useEffect(() => {
        if (datagetTrialBalanceReport) {
            // Filter data
            const cleanedData = datagetTrialBalanceReport?.filter(row =>
                requiredColumns.every(col => row[col] !== null && row[col] !== undefined)
            );
            setCleanedData(cleanedData)
        }

    }, [datagetTrialBalanceReport])

    return (

        <div>

            <div className="p-2">
                <FinancialReportBaseComponentHeader selectedMode={selectedMode} parentDetails={parentDetails} setParentDetails={setParentDetails} PDFComponent={PDFComponent || null} datagetTrialBalanceReport={cleanedData} selected_mode_table_structure={selected_mode_table_structure} />


                {cleanedData && ModeComponent && (
                    <ModeComponent
                        key={selectedMode}
                        datagetTrialBalanceReport={cleanedData}
                        parentDetails={parentDetails}
                        selected_mode_table_structure={selected_mode_table_structure}
                    />
                )}

            </div>



        </div >
    )
}

export default TrialBalanceReport
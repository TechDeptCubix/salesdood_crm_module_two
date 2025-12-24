import React, { useEffect, useState } from 'react';
import useApi from "../utils/useApi";

import "../css/User.css"
import "../css/VoucherNumberSettingsTab.css"
import { API_PATHS, COMPANY_CODE } from "../utils/constants";

function AccountRegFormPopup(props) {

    const [showDepartmentDropdown, setShowDepartmentDropdown] = useState(false)
    const [departmentFilterList, setDepartmentFilterList] = useState(null)
    const [departmentSearchText, setDepartmentSearchText] = useState("")

    const [showDepartmentDropdownLink, setShowDepartmentDropdownLink] = useState(false)
    const [departmentFilterListLink, setDepartmentFilterListLink] = useState(null)
    const [departmentSearchTextLink, setDepartmentSearchTextLink] = useState("")


    const [currencyDropdownLink, setCurrencyDropdownLink] = useState(false)
    const [currencyListFiltered, setCurrencyListFiltered] = useState(null)
    const [currencySearchText, setCurrencySearchText] = useState("")

    const { setShowAccountRegForm, selectAccGroupRow, successfullyDone, accToEditAccountForm, setAccToEditAccountForm } = props


    const { data: datagetDetailOfAccountNumber, loading: loadinggetDetailOfAccountNumber, error: errorgetDetailOfAccountNumber, get: getDetailOfAccountNumber } = useApi()
    const { data: datagetgetCurrencyList, loading: loadinggetCurrencyList, error: errorgetCurrencyList, get: getCurrencyList } = useApi()
    const { data: datagetDepartmentList, loading: loadinggetDepartmentList, error: errorgetDepartmentList, get: getDepartmentList } = useApi()
    const { data: datagetDuplicateCheckOnAcc, loading: loadinggetDuplicateCheckOnAcc, error: errorgetDuplicateCheckOnAcc, get: getDuplicateCheckOnAcc } = useApi();

    const { data: datagetDuplicateCheckOnAccSubmit, loading: loadinggetDuplicateCheckOnAccSubmit, error: errorgetDuplicateCheckOnAccSubmit, get: getDuplicateCheckOnAccSubmit } = useApi();

    const [selectedEmployeeObjectFromAutoComplete, setSelectedEmployeeObjectFromAutoComplete] = useState(null)
    const [selectedEmployeeObjectFromAutoCompleteTo, setSelectedEmployeeObjectFromAutoCompleteTo] = useState(null)

    const { data: getData, loading: getLoading, error: getError, get: getUsers } = useApi();
    const { data: dataPostClone, loading: loadingPostClone, error: errorPostClone, post: postClone } = useApi();

    const { data: datagetAcTypeNewNum, loading: loadinggetAcTypeNewNum, error: errorgetAcTypeNewNum, get: getAcTypeNewNum } = useApi();

    const initialAccNumberArray = ['0', '0', '0', '0', '0', '0', '0', '0']

    const [accNumberArray, setAccNumberArray] = useState(initialAccNumberArray)


    const [accGroupDescription, setAccGroupDescription] = useState("")

    const initialObjectDetails = {
        account_description: "",
        open_bal: "0",
        dept_no: "",
        link_dept: "",
        fc_open_bal: "0",
        fc: "",
        enable_delete: ""
    }
    const [objectDetails, setObjectDetails] = useState(initialObjectDetails)


    useEffect(() => {

        if (datagetDepartmentList) {
            setDepartmentFilterList(datagetDepartmentList)
            setDepartmentFilterListLink(datagetDepartmentList)
        }


    }, [datagetDepartmentList])



    useEffect(() => {

        if (datagetgetCurrencyList) {
            setCurrencyListFiltered(datagetgetCurrencyList)
        }


    }, [datagetgetCurrencyList])

    useEffect(() => {

        console.log("setDepartmentFilterList ", departmentSearchText)
        if (departmentSearchText?.length > 0) {
            const filtered = datagetDepartmentList?.filter(user =>
                user.deptno?.trim().toLowerCase().includes(departmentSearchText.toLowerCase()) ||
                user.deptnodesc?.trim()?.toLowerCase().includes(departmentSearchText.toLowerCase()) ||
                user.deptloc?.trim()?.toLowerCase().includes(departmentSearchText.toLowerCase())

            );
            setDepartmentFilterList(filtered);
        } else {
            setDepartmentFilterList(datagetDepartmentList)
        }

    }, [departmentSearchText])

    useEffect(() => {

        console.log("currencySearchText ", currencySearchText)
        if (currencySearchText?.length > 0) {
            const filtered = datagetgetCurrencyList?.filter(user =>
                user.curno?.trim().toLowerCase().includes(currencySearchText.toLowerCase()) ||
                user.cur?.trim()?.toLowerCase().includes(currencySearchText.toLowerCase())

            );
            setCurrencyListFiltered(filtered);
        } else {
            setCurrencyListFiltered(datagetgetCurrencyList)
        }

    }, [currencySearchText])



    useEffect(() => {

        console.log("setDepartmentFilterList ", departmentSearchTextLink)
        if (departmentSearchTextLink?.length > 0) {
            const filtered = datagetDepartmentList?.filter(user =>
                user.deptno?.trim().toLowerCase().includes(departmentSearchTextLink.toLowerCase()) ||
                user.deptnodesc?.trim()?.toLowerCase().includes(departmentSearchTextLink.toLowerCase()) ||
                user.deptloc?.trim()?.toLowerCase().includes(departmentSearchTextLink.toLowerCase())

            );
            setDepartmentFilterListLink(filtered);
        } else {
            setDepartmentFilterListLink(datagetDepartmentList)
        }

    }, [departmentSearchTextLink])

    const checkIfDuplicateAccNumber = (accNumberArrayPassed) => {

        let numberToCheck = accNumberArrayPassed.map((item) => item).join("")
        getDuplicateCheckOnAcc(`https://cubixweberp.com:213/api/CRMGLSettings/${COMPANY_CODE}/ACCOUNTCOUNT/-/-/-/${numberToCheck}`)


    }

    useEffect(() => {

        if (datagetDuplicateCheckOnAcc) {

            console.log("response of check duplicate", datagetDuplicateCheckOnAcc)

            if (datagetDuplicateCheckOnAcc[0]?.Column1 == 1) {
                alert("Account Number already exists")
                return
            }



        }
    }, [datagetDuplicateCheckOnAcc])

    const handleAccNumberChange = (e, indexOfTyped) => {

        console.log("e, indexOfTyped ", e, indexOfTyped)

        let newArray = accNumberArray?.map((item, index) => {
            if (indexOfTyped == index) {

                if (e.target.value > 9 || e.target.value < 0) {
                    return item
                } else {
                    return e.target.value
                }

            } else {
                return item
            }
        })

        setAccNumberArray(newArray)


    }

    useEffect(() => {

        if (accNumberArray) {
            if (!accToEditAccountForm) {
                checkIfDuplicateAccNumber(accNumberArray)
            }

        }
    }, [accNumberArray])

    useEffect(() => {

        if (datagetAcTypeNewNum) {
            if (!accToEditAccountForm) {
                setAccNumberArray(datagetAcTypeNewNum[0].Column1.split(''))
            }

        }

    }, [datagetAcTypeNewNum])

    useEffect(() => {

        if (accToEditAccountForm) {
            console.log("accToEditAccountForm >>>>>>>.", accToEditAccountForm)

            let accountNumberToSearch = accToEditAccountForm?.ACCOUNT?.trim()
            setAccNumberArray(accToEditAccountForm?.ACCOUNT?.trim().split(''))
            getDetailOfAccountNumber(`https://cubixweberp.com:213/api/CRMGLSettings/${COMPANY_CODE}/ACCOUNTINFO/-/-/-/${accountNumberToSearch}`)


        }

    }, [accToEditAccountForm])

    useEffect(() => {

        if (datagetDetailOfAccountNumber) {

            let newObject = {
                ...datagetDetailOfAccountNumber[0],
                account_description: datagetDetailOfAccountNumber[0].accdesc,
                open_bal: datagetDetailOfAccountNumber[0].openbal + "",
                link_dept : datagetDetailOfAccountNumber[0].ipgrp ,
                dept_no : datagetDetailOfAccountNumber[0].deptno ,
            }
            setObjectDetails(newObject)
            setCurrencySearchText(datagetDetailOfAccountNumber[0]?.currency)
            setDepartmentSearchText(datagetDetailOfAccountNumber[0]?.deptno)
            setDepartmentSearchTextLink(datagetDetailOfAccountNumber[0]?.ipgrp)
        }

    }, [datagetDetailOfAccountNumber])


    useEffect(() => {


        console.log("useEffect on []")

        //here pass 1 as dynamic ie Assset 2 liability 2 etc

        let numberToPass = selectAccGroupRow.TYPE
        getAcTypeNewNum(`https://cubixweberp.com:213/api/CRMGLSettings/${COMPANY_CODE}/ACCOUNTNEWNUM/${numberToPass}/-/-/-`)
        getUsers(`https://cubixweberp.com:213/api/CpaysCount/${COMPANY_CODE}/USERLIST/-/-`)

        getDepartmentList(`https://cubixweberp.com:213/api/CpaysCount/${COMPANY_CODE}/DEPTLIST/-/-`)
        getCurrencyList(`https://cubixweberp.com:213/api/CpaysCount/${COMPANY_CODE}/CURRENCY/-/-`)

    }, [])



    const callAPI = (modeTopass) => {

        if (accToEditAccountForm) {
            modeTopass = "M"
        }

        if (objectDetails.account_description?.trim()?.length == 0) {
            alert("Please enter description")
            return
        }

        let numberToCheck = accNumberArray.map((item) => item).join("")

        

        getDuplicateCheckOnAccSubmit(`https://cubixweberp.com:213/api/CRMGLSettings/${COMPANY_CODE}/ACCOUNTCOUNT/-/-/-/${numberToCheck}`).then((res) => {

            console.log("res ==", res.data)

            if (res.data[0]?.Column1 != 1) {

                let arraytoPass = [
                    {
                        CmpCode: COMPANY_CODE,
                        mode: "I",
                        account: accNumberArray.map((item) => item).join(""),
                        accdesc: objectDetails.account_description,
                        acctype: selectAccGroupRow.TYPE,
                        currency: "AED",
                        openbal: objectDetails.open_bal?.trim() == "" ? 0 : objectDetails.open_bal,
                        startbal: 0.0,
                        debit: 0.0,
                        credit: 0.0,
                        dbt01: "",
                        crd01: "",
                        dbt02: "",
                        crd02: "",
                        dbt03: 0.0,
                        crd03: 0.0,
                        dbt04: 0.0,
                        crd04: 0.0,
                        dbt05: 0.0,
                        crd05: 0.0,
                        dbt06: 0,
                        crd06: 0.0,
                        dbt07: 0.0,
                        crd07: 0.0,
                        dbt08: 0.0,
                        crd08: 0.0,
                        dbt09: 0.0,
                        crd09: 0.0,
                        dbt10: 0.0,
                        crd10: 0.0,
                        dbt11: 0.0,
                        crd11: 0.0,
                        dbt12: 0.0,
                        crd12: 0.0,
                        dbt13: 0.0,
                        crd13: 0.0,
                        op00: 0.0,
                        debit00: 0,
                        credit00: 0,
                        dbt: 0.0,
                        crd: 0.0,
                        bal01: 0.0,
                        bal02: 0.0,
                        bal03: 0.0,
                        bal04: 0.0,
                        bal05: 0.0,
                        bal06: 0.0,
                        bal07: 0.0,
                        bal08: 0.0,
                        bal09: 0.0,
                        bal10: 0.0,
                        bal11: 0.0,
                        bal12: 0.0,
                        climit: 0.0,
                        curcrlimit: 0.0,
                        currencyno: "",
                        curopenbal: 0.0,
                        ipgrp: objectDetails.link_dept?.trim(),
                        deptno: objectDetails.dept_no?.trim(),
                        terms: "",
                        depn_p: 0,
                        sale_man: "",
                        area_code: "",
                        country: "",
                        jan: 0.0,
                        feb: 0.0,
                        mar: 0.0,
                        apr: 0.0,
                        may: 0.0,
                        jun: 0.0,
                        jul: 0.0,
                        aug: 0.0,
                        sep: 0.0,
                        oct: 0.0,
                        nov: 0.0,
                        dec: 0.0,
                        duedays: 0,
                        costc: "",
                        commp: 0.0,
                        alias: "",
                        date: "2025-08-26T00:00:00",
                        hide: "",
                        discount: 0.0,
                        locn: "",
                        PRICEGRP: "",
                        ctype: "",
                        CREDITMETHOD: "",
                        vattype: "",
                        TRN: "",
                        lattitude: "",
                        longitude: "",
                        project: "",
                        createdate: "2025-08-26T00:00:00",
                        autoid: 0,
                        GPSCorditate: "",
                        PriWhatsapp: "",
                        OtWhatsapp: "",
                        QtnStat: "",
                        InvStat: "",
                        RetnStat: "",
                        UserTrn: "",
                        UseForDel: "",
                        CustType: "",
                        patron: "",
                        patrontype: "",
                        officenumber: "",
                        regno: "",
                        dumpfield: ""
                    }
                ];


                let serialize = JSON.stringify(arraytoPass)

                console.log("arraytoPass>>. ++++", arraytoPass)

                //confirm this url is correct ie controller
                postClone(`https://cubixweberp.com:213/api/CRMAccountReg`, serialize, {
                    headers: {
                        "Content-Type": "application/json",
                    },
                })


            } else if (res.data[0]?.Column1 == 1 && accToEditAccountForm) {



                let arraytoPass = [
                    {
                        CmpCode: COMPANY_CODE,
                        mode: modeTopass,
                        account: accNumberArray.map((item) => item).join(""),
                        accdesc: objectDetails.account_description,
                        acctype: selectAccGroupRow.TYPE,
                        currency: objectDetails.fc ?objectDetails.fc : "AED",
                        openbal: objectDetails.open_bal?.trim() == "" ? 0 : objectDetails.open_bal,
                        startbal: 0.0,
                        debit: 0.0,
                        credit: 0.0,
                        dbt01: "",
                        crd01: "",
                        dbt02: "",
                        crd02: "",
                        dbt03: 0.0,
                        crd03: 0.0,
                        dbt04: 0.0,
                        crd04: 0.0,
                        dbt05: 0.0,
                        crd05: 0.0,
                        dbt06: 0,
                        crd06: 0.0,
                        dbt07: 0.0,
                        crd07: 0.0,
                        dbt08: 0.0,
                        crd08: 0.0,
                        dbt09: 0.0,
                        crd09: 0.0,
                        dbt10: 0.0,
                        crd10: 0.0,
                        dbt11: 0.0,
                        crd11: 0.0,
                        dbt12: 0.0,
                        crd12: 0.0,
                        dbt13: 0.0,
                        crd13: 0.0,
                        op00: 0.0,
                        debit00: 0,
                        credit00: 0,
                        dbt: 0.0,
                        crd: 0.0,
                        bal01: 0.0,
                        bal02: 0.0,
                        bal03: 0.0,
                        bal04: 0.0,
                        bal05: 0.0,
                        bal06: 0.0,
                        bal07: 0.0,
                        bal08: 0.0,
                        bal09: 0.0,
                        bal10: 0.0,
                        bal11: 0.0,
                        bal12: 0.0,
                        climit: 0.0,
                        curcrlimit: 0.0,
                        currencyno: "",
                        curopenbal: 0.0,
                        ipgrp: objectDetails.link_dept?.trim(),
                        deptno: objectDetails.dept_no?.trim(),
                        terms: "",
                        depn_p: 0,
                        sale_man: "",
                        area_code: "",
                        country: "",
                        jan: 0.0,
                        feb: 0.0,
                        mar: 0.0,
                        apr: 0.0,
                        may: 0.0,
                        jun: 0.0,
                        jul: 0.0,
                        aug: 0.0,
                        sep: 0.0,
                        oct: 0.0,
                        nov: 0.0,
                        dec: 0.0,
                        duedays: 0,
                        costc: "",
                        commp: 0.0,
                        alias: "",
                        date: "2025-08-26T00:00:00",
                        hide: "",
                        discount: 0.0,
                        locn: "",
                        PRICEGRP: "",
                        ctype: "",
                        CREDITMETHOD: "",
                        vattype: "",
                        TRN: "",
                        lattitude: "",
                        longitude: "",
                        project: "",
                        createdate: "2025-08-26T00:00:00",
                        autoid: 0,
                        GPSCorditate: "",
                        PriWhatsapp: "",
                        OtWhatsapp: "",
                        QtnStat: "",
                        InvStat: "",
                        RetnStat: "",
                        UserTrn: "",
                        UseForDel: "",
                        CustType: "",
                        patron: "",
                        patrontype: "",
                        officenumber: "",
                        regno: "",
                        dumpfield: ""
                    }
                ];

                let serialize = JSON.stringify(arraytoPass)

                console.log("arraytoPass>>.edit mode ", arraytoPass)

                postClone(`https://cubixweberp.com:213/api/CRMAccountReg`, serialize, {
                    headers: {
                        "Content-Type": "application/json",
                    },
                })
            }
            else {
                alert("Account Number already exists")
            }
        }).catch((err) => {

        })


    }


    useEffect(() => {


        if (dataPostClone) {

            if (dataPostClone?.result?.trim()?.toUpperCase() == "SAVED") {


                setAccNumberArray(initialAccNumberArray)
                setAccGroupDescription("")
                successfullyDone()
            }


        }

    }, [dataPostClone])

    const cancelledPopup = () => {

        console.log("cancelledPopup ", initialAccNumberArray)
        setShowAccountRegForm(prev => !prev)
        setAccNumberArray(initialAccNumberArray)
        setAccGroupDescription("")
        setAccToEditAccountForm(null)
    }

    const handleInputChange = (e) => {

        let newArray = { ...objectDetails, [e.target.name]: e.target.value }
        setObjectDetails(newArray)
    }

    return (
        <div className='bg-white p-4 rounded' style={{ width: "500px" }}>
            {
                accToEditAccountForm ? <h4 className='flex items-center text-xl text-blue-500'>  Edit Account</h4> :

                    <h4 className='flex items-center text-xl text-blue-500'>  New Account</h4>
            }

            <div className='mt-3'>
                {
                    accToEditAccountForm ?
                        accToEditAccountForm.ACCOUNT && accToEditAccountForm.ACCOUNT?.trim().split("").map((item, index) => {
                            return (
                                <label style={{ width: "50px" }} className={`border border-gray-300 rounded px-3 py-2 no-spinner font-bold ${index === 0 ? 'bg-gray-800 text-white' : ''
                                    }`} >
                                    {item}
                                </label>
                            )
                        })

                        :
                        accNumberArray && accNumberArray.map((item, index) => {
                            return (
                                <input type="number" min="0" max="9" onChange={(e) => handleAccNumberChange(e, index)} style={{ width: "50px" }} className={`border border-gray-300 rounded px-3 py-2 no-spinner font-bold ${index === 0 ? 'bg-gray-800 text-white' : ''
                                    }`} disabled={index == 0} value={accNumberArray[index]} />
                            )
                        })
                }

            </div>


            <div className='mt-4'>
                <div className='flex justify-between mt-2'> <label>Description</label> <input name='account_description' onChange={(e) => handleInputChange(e)} value={objectDetails.account_description} className="border border-gray-300 rounded px-3 py-2" /> </div>
                <div className='flex justify-between mt-2'> <label>Open Bal</label> <input name='open_bal' onChange={(e) => handleInputChange(e)} value={objectDetails.open_bal} className="border border-gray-300 rounded px-3 py-2" /> </div>
                <div className='flex justify-between mt-2'> <label>Dept No</label>
                    <div style={{ position: "relative" }}>
                        <div>
                            <input name='dept_no' value={departmentSearchText} onChange={(e) => setDepartmentSearchText(e.target.value)} className="border border-gray-300 rounded ps-1 py-2 pe-5" />
                            <button onClick={() => setShowDepartmentDropdown(prev => !prev)} style={{ position: "absolute", height: "42px", borderRadius: 6, padding: 8, right: 0, zIndex: 2, backgroundColor: "#d7d7d7" }}>
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    class="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </svg>

                            </button>
                        </div>
                        {
                            showDepartmentDropdown &&
                            <div style={{ height: "150px", width: "200px", overflowY: "scroll", zIndex: 3, position: "absolute", right: 0, backgroundColor: "#f7f7f7" }}>
                                {
                                    departmentFilterList?.map((item) => {
                                        return (
                                            <p style={{ border: "1px solid #4c4c4c", padding: "2px" }} onClick={() => {
                                                setObjectDetails({ ...objectDetails, dept_no: item.deptno?.trim() });
                                                setDepartmentSearchText(item.deptnodesc);
                                                setShowDepartmentDropdown(prev => !prev)
                                            }
                                            }>
                                                {item.deptnodesc}</p>
                                        )
                                    })
                                }
                            </div>
                        }


                    </div>
                </div>
                <div className='flex justify-between mt-2'> <label>Link Dept</label>
                    <div style={{ position: "relative" }}>
                        <div>
                            <input name='link_dept' value={departmentSearchTextLink} onChange={(e) => setDepartmentSearchTextLink(e.target.value)} className="border border-gray-300 rounded ps-1 py-2 pe-5" />
                            <button onClick={() => setShowDepartmentDropdownLink(prev => !prev)} style={{ position: "absolute", height: "42px", borderRadius: 6, padding: 8, right: 0, zIndex: 2, backgroundColor: "#d7d7d7" }}>
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    class="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </svg>

                            </button>
                        </div>
                        {
                            showDepartmentDropdownLink &&
                            <div style={{ height: "150px", width: "200px", overflowY: "scroll", zIndex: 3, position: "absolute", right: 0, backgroundColor: "#f7f7f7" }}>
                                {
                                    departmentFilterListLink?.map((item) => {
                                        return (
                                            <p style={{ border: "1px solid #4c4c4c", padding: "2px" }} onClick={() => {
                                                setObjectDetails({ ...objectDetails, link_dept: item.deptno?.trim() });
                                                setDepartmentSearchTextLink(item.deptnodesc);
                                                setShowDepartmentDropdownLink(prev => !prev)
                                            }
                                            }>
                                                {item.deptnodesc}</p>
                                        )
                                    })
                                }
                            </div>
                        }


                    </div>
                </div>


                <div className='flex justify-between mt-2'> <label>FC</label>
                    <div style={{ position: "relative" }}>
                        <div>
                            <input name='fc' value={currencySearchText} onChange={(e) => setCurrencySearchText(e.target.value)} className="border border-gray-300 rounded ps-1 py-2 pe-5" />
                            <button onClick={() => setCurrencyDropdownLink(prev => !prev)} style={{ position: "absolute", height: "42px", borderRadius: 6, padding: 8, right: 0, zIndex: 2, backgroundColor: "#d7d7d7" }}>
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    class="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </svg>

                            </button>
                        </div>
                        {
                            currencyDropdownLink &&
                            <div style={{ height: "150px", width: "200px", overflowY: "scroll", zIndex: 3, position: "absolute", right: 0, backgroundColor: "#f7f7f7" }}>
                                {
                                    currencyListFiltered?.map((item) => {
                                        return (
                                            <p style={{ border: "1px solid #4c4c4c", padding: "2px" }} onClick={() => {
                                                setObjectDetails({ ...objectDetails, fc: item.curno?.trim() });
                                                setCurrencySearchText(item.cur);
                                                setCurrencyDropdownLink(prev => !prev)
                                            }
                                            }>
                                                {item.cur}</p>
                                        )
                                    })
                                }
                            </div>
                        }


                    </div>
                </div>


                <div className='flex justify-between mt-2'> <label>FC.Open Bal</label> <input name='fc_open_bal' type='number' onChange={(e) => handleInputChange(e)} value={objectDetails.fc_open_bal} className="border border-gray-300 rounded px-3 py-2" /> </div>


            </div>

            <div className='flex justify-end'>
                <button className="mt-4 bg-gray-100 text-gray-800 px-4 py-2 rounded hover:bg-gray-700 hover:text-gray-100 disabled:opacity-50" onClick={(e) => { e.stopPropagation(); cancelledPopup() }}>Cancel</button>
                <button className="ms-4 mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50" onClick={() => callAPI("I")}>Save</button>
            </div>





        </div>
    )
}

export default AccountRegFormPopup
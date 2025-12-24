import React, { useEffect, useState } from 'react';
import useApi from '../utils/useApi';

import Box from '@mui/material/Box';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import "../css/User.css"
import { Autocomplete, TextField } from '@mui/material';
import ic_clone from "../img/ic_clone.png"
import { data } from 'react-router-dom';
import "../css/VoucherNumberSettingsTab.css"
import { API_PATHS, COMPANY_CODE } from "../utils/constants";

function GroupLevelFormPopup(props) {


    const [loadingForSaving, setLoadingForSaving] = useState(false)

    const { setShowGroupLevelForm,selectedGroup, successfullyDone, accToEdit , setAccToEdit} = props

    const { data: datagetDuplicateCheckOnAcc, loading: loadinggetDuplicateCheckOnAcc, error: errorgetDuplicateCheckOnAcc, get: getDuplicateCheckOnAcc } = useApi();

    const { data: datagetDuplicateCheckOnAccSubmit, loading: loadinggetDuplicateCheckOnAccSubmit, error: errorgetDuplicateCheckOnAccSubmit, get: getDuplicateCheckOnAccSubmit } = useApi();

    const [selectedEmployeeObjectFromAutoComplete, setSelectedEmployeeObjectFromAutoComplete] = useState(null)
    const [selectedEmployeeObjectFromAutoCompleteTo, setSelectedEmployeeObjectFromAutoCompleteTo] = useState(null)

    const { data: getData, loading: getLoading, error: getError, get: getUsers } = useApi();
    const { data: dataPostClone, loading: loadingPostClone, error: errorPostClone, post: postClone } = useApi();

    const { data: datagetAcTypeNewNum, loading: loadinggetAcTypeNewNum, error: errorgetAcTypeNewNum, get: getAcTypeNewNum } = useApi();

    const initialAccNumberArray = ['0', '0', '0', '0']

    const [accNumberArray, setAccNumberArray] = useState(initialAccNumberArray)


    const [accGroupDescription, setAccGroupDescription] = useState("")
    const [accCTPercentage, setAccCTPercentage] = useState("0")

    const checkIfDuplicateAccNumber = (accNumberArrayPassed) => {

        let numberToCheck = accNumberArrayPassed.map((item) => item).join("")
        getDuplicateCheckOnAcc(`https://cubixweberp.com:213/api/CRMGLSettings/${COMPANY_CODE}/ACTYPECOUNT/${numberToCheck}/-/-/-`)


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

                if(e.target.value > 9 ||e.target.value < 0 ){
                    return item
                }else{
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
            if(!accToEdit){
                checkIfDuplicateAccNumber(accNumberArray)
            }
            
        }
    }, [accNumberArray])

    useEffect(() => {

        if (datagetAcTypeNewNum) {
            setAccNumberArray(datagetAcTypeNewNum[0].Column1.split(''))
        }

    }, [datagetAcTypeNewNum])

    useEffect(() => {

        if (accToEdit) {
            setAccNumberArray(accToEdit?.TYPE?.trim().split(''))
            setAccGroupDescription(accToEdit.DESCRIPTION)
            setAccCTPercentage(accToEdit?.CT_Perc ? accToEdit?.CT_Perc : "0")
        }

    }, [accToEdit])



    useEffect(() => {


        console.log("useEffect on []")
        getAcTypeNewNum(`https://cubixweberp.com:213/api/CRMGLSettings/${COMPANY_CODE}/ACTYPENEWNUM/${selectedGroup.id}/-/-/-`)
        getUsers(`https://cubixweberp.com:213/api/CpaysCount/${COMPANY_CODE}/USERLIST/-/-`)



    }, [])



    const callAPI = (modeTopass) => {

        let numberToCheck = accNumberArray.map((item) => item).join("")


        if (accToEdit) {
            modeTopass = "M"
            numberToCheck = accToEdit.TYPE
        }

        if (accGroupDescription?.trim()?.length == 0) {
            alert("Please enter description")
            return
        }

        if (accCTPercentage?.trim()?.length == 0) {
            alert("Please enter Corporate Tax allowable deduction percentage")
            return
        }

        setLoadingForSaving(true)

        getDuplicateCheckOnAccSubmit(`https://cubixweberp.com:213/api/CRMGLSettings/${COMPANY_CODE}/ACTYPECOUNT/${numberToCheck}/-/-/-`).then((res) => {

            console.log("res ==", res.data)

            if (res.data[0]?.Column1 != 1) {
                let arraytoPass = [
                    {
                        CmpCode: COMPANY_CODE,
                        mode: modeTopass,
                        ACCTYPE: accNumberArray.map((item) => item).join(""),
                        GROUPDES: accGroupDescription,
                        GROUP: "-",
                        SGROUP: "-",
                        CTPERC: accCTPercentage
                    }
                ];

                let serialize = JSON.stringify(arraytoPass)

                console.log("arraytoPass>>. ", arraytoPass)

                postClone(`https://cubixweberp.com:213/api/CRMGLTypeReg`, serialize, {
                    headers: {
                        "Content-Type": "application/json",
                    },
                })


            }  else if( res.data[0]?.Column1 == 1 && accToEdit){

                let arraytoPass = [
                    {
                        CmpCode: COMPANY_CODE,
                        mode: modeTopass,
                        ACCTYPE: numberToCheck,
                        GROUPDES: accGroupDescription,
                        GROUP: "-",
                        SGROUP: "-",
                        CTPERC: accCTPercentage
                    }
                ];

                let serialize = JSON.stringify(arraytoPass)

                console.log("arraytoPass>>. ", arraytoPass)

                postClone(`https://cubixweberp.com:213/api/CRMGLTypeReg`, serialize, {
                    headers: {
                        "Content-Type": "application/json",
                    },
                })
            }
            else {
                setLoadingForSaving(false)
                alert("Account Number already exists")
            }
        }).catch((err) => {
            setLoadingForSaving(false)
        })


    }


    useEffect(() => {


        if (dataPostClone) {
            setLoadingForSaving(false)

            if (dataPostClone?.result?.trim()?.toUpperCase() == "SAVED") {

                
                setAccNumberArray(initialAccNumberArray)
                setAccGroupDescription("")
                setAccCTPercentage("0")
                successfullyDone()
            }


        }

    }, [dataPostClone])

    const cancelledPopup = ()=>{

        console.log("cancelledPopup ", initialAccNumberArray)
        setShowGroupLevelForm(prev => !prev)
        setAccNumberArray(initialAccNumberArray)
        setAccGroupDescription("")
        setAccCTPercentage("0")
        setAccToEdit(null)
    }

    return (
        <div className='bg-white p-4 rounded'>

            <h4 className='flex items-center text-xl text-blue-500'>  New Group</h4>


            <div style={{ width: "200px" }} className='mt-3'>
                {
                    accToEdit ?
                        accToEdit.TYPE && accToEdit.TYPE?.trim().split("").map((item, index) => {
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

            <h6 className='mt-3' >Enter Group Description</h6>

            <input onChange={(e) => setAccGroupDescription(e.target.value)} value={accGroupDescription} className="border border-gray-300 rounded px-3 py-2 no-spinner font-bold" />


            <h6 className='mt-3'>Enter Corporate Tax allowable deduction percentage</h6>

            <input type="number" onChange={(e) => setAccCTPercentage(e.target.value)} value={accCTPercentage} className="border border-gray-300 rounded px-3 py-2 no-spinner font-bold" />

            <div className='flex justify-end'>
                <button className="mt-4 bg-gray-100 text-gray-800 px-4 py-2 rounded hover:bg-gray-700 hover:text-gray-100 disabled:opacity-50" onClick={(e) =>{e.stopPropagation();cancelledPopup() } }>Cancel</button>
                {
                    loadingForSaving ?  "Saving..." : <button className="ms-4 mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50" onClick={() => callAPI("I")}>Save</button>
                }
                
            </div>





        </div>
    )
}

export default GroupLevelFormPopup
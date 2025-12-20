import React, { useEffect, useState } from 'react';
import useApi from '../utils/useApi';

import Box from '@mui/material/Box';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import "../css/User.css"
import { Autocomplete, TextField } from '@mui/material';
import CloneUser from './CloneUser';
import ic_new_user from "../img/ic_new_user.png"
import ic_list from "../img/ic_list.png"
import ListOfUsers from './ListOfUsers';
import ic_edit_user from "../img/ic_edit_user.png"

import { API_PATHS, COMPANY_CODE } from "../utils/constants";

const Users = () => {

    const [clickedUserFromList, setClickedUserFromList] = useState(null)
    const [selectedEmployeeObjectFromAutoComplete, setSelectedEmployeeObjectFromAutoComplete] = useState(null)

    const [currentUserToBeEdited, setCurrentUserToBeEdited] = useState(null)
    const [selectedUserName, setSelectedUserName] = useState(null)
    const [selectedEmployeeCode, setSelectedEmployeeCode] = useState(null)


    const [showListOfRolesFoRCreation, setShowListOfRolesFoRCreation] = useState(false)
    const [typedUsername, setTypedUsername] = useState("")
    const [typedPassword, setTypedPassword] = useState("")
    const [typedSalesmanCode, setTypedSalesmanCode] = useState("")
    const [typedEmployeeCode, setTypedEmployeeCode] = useState(null)
    const [typedUserRole, setTypedUserRole] = useState("")

    const [showClonePopup, setShowClonePopup] = useState(false)
    const [selectedRoleForUserCreation, setSelectedRoleForUserCreation] = useState("ALL")

    const [arrayORoles, setArrayORoles] = useState(null)
    const [selectedRole, setSelectedRole] = useState("ALL")


    useEffect(() => {

        console.log("selectedEmployeeCode ", selectedEmployeeCode)

    }, [selectedEmployeeCode])

    const { data: getDataUserRights, loading: getLoadingUserRights, error: getErrorUserRights, get: getUsersUserRights } = useApi();

    const { data: getDataforDuplicateCheck, loading: getLoadingforDuplicateCheck, error: getErrorforDuplicateCheck, get: getUsersForDuplicateCheck } = useApi();
    const { data: datagetUsersForDuplicateCheckOnSave, loading: loadinggetUsersForDuplicateCheckOnSave, error: errorgetUsersForDuplicateCheckOnSave, get: getUsersForDuplicateCheckOnSave } = useApi();

    const { data: getDataSalesmanList, loading: getLoadingSalesmanList, error: getErrorSalesmanList, get: getSalesmanList } = useApi();
    const { data: getDataEmployeeList, loading: getLoadingEmployeeList, error: getErrorEmployeeList, get: getEmployeeList } = useApi();
    const { data: getDataRoles, loading: getLoadingRoles, error: getErrorRoles, get: getRoles } = useApi();

    const { data: getDatagetAllUsersUnderARole, loading: getLoadinggetAllUsersUnderARole, error: getErrorgetAllUsersUnderARole, get: getAllUsersUnderARole } = useApi();


    const { data: postData, loading: postLoading, error: postError, post: postUsers } = useApi();

    const [inputValue, setInputValue] = useState('');
    const [loading, setLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState('');



    useEffect(() => {

        if (postData) {
            console.log("post data", postData)
            if (postData.result?.trim()?.toUpperCase() == "SAVED") {
                alert("Success")
                setInputValue("")
                setLoading(false)

            }
        }
    }, [postData])

    const handleSave = async () => {



        if (currentUserToBeEdited) {

            if (typedUserRole?.trim()?.toUpperCase() == "ALL") {
                alert("please select a role")
                return
            }
            console.log("handleSave", typedUsername, typedPassword, typedSalesmanCode, typedEmployeeCode)

            if (typedUserRole?.trim()?.toUpperCase() == "SALESPERSON") {
                if (!typedUsername.trim() || !typedPassword.trim() || !typedSalesmanCode.trim() || !typedEmployeeCode?.trim()) {
                    setStatusMessage('Please enter all fields.');
                    return;
                }
            } else {
                if (!typedUsername.trim() || !typedPassword.trim() || !typedEmployeeCode?.trim()) {
                    setStatusMessage('Please enter all fields.');
                    return;
                }
            }

            setLoading(true);
            setStatusMessage('');

            let arrayToPass =
                [
                    {
                        CmpCode: COMPANY_CODE,
                        mode: "EDIT",
                        loginame: typedUsername,
                        loginpwd: typedPassword,
                        sales_man: typedUserRole == "SALESPERSON" ? typedSalesmanCode : "",
                        accessgrp: typedUserRole,
                        empcode: typedEmployeeCode
                    }
                ]

            let serializedData = JSON.stringify(arrayToPass)

            postUsers(`https://cubixweberp.com:213/api/CRMUserReg`, serializedData,
                {
                    headers: {
                        "Content-Type": "application/json",
                    },
                }

            )

        } else {

            if (selectedRoleForUserCreation?.trim()?.toUpperCase() == "ALL") {
                alert("please select a role")
                return
            }
            console.log("handleSave", typedUsername, typedPassword, typedSalesmanCode, typedEmployeeCode)

            if (selectedRoleForUserCreation?.trim()?.toUpperCase() == "SALESPERSON") {
                if (!typedUsername.trim() || !typedPassword.trim() || !typedSalesmanCode.trim() || !typedEmployeeCode?.trim()) {
                    setStatusMessage('Please enter all fields.');
                    return;
                }
            } else {
                if (!typedUsername.trim() || !typedPassword.trim() || !typedEmployeeCode?.trim()) {
                    setStatusMessage('Please enter all fields.');
                    return;
                }
            }

            getUsersForDuplicateCheckOnSave(`https://cubixweberp.com:213/api/CpaysCount/${COMPANY_CODE}/USERLIST/${typedUsername}/-`).then((res) => {
                console.log("res of user dupe check", res)
                if (res.data?.length > 0) {
                    alert("username already exists, please change username and SAVE")
                    return
                } else {
                    setLoading(true);
                    setStatusMessage('');

                    let arrayToPass =
                        [
                            {
                                CmpCode: COMPANY_CODE,
                                mode: "ENTRY",
                                loginame: typedUsername,
                                loginpwd: typedPassword,
                                sales_man: selectedRoleForUserCreation == "SALESPERSON" ? typedSalesmanCode : "",
                                accessgrp: selectedRoleForUserCreation,
                                empcode: typedEmployeeCode
                            }
                        ]

                    let serializedData = JSON.stringify(arrayToPass)

                    postUsers(`https://cubixweberp.com:213/api/CRMUserReg`, serializedData,
                        {
                            headers: {
                                "Content-Type": "application/json",
                            },
                        }

                    )

                }
            }).catch((err) => {
                console.log("res of user dupe check", err)
            })

        }




    };



    useEffect(() => {

        getRoles(`https://cubixweberp.com:213/api/ClientMenuControl/${COMPANY_CODE}/${COMPANY_CODE}/ROLES/-`)

        getEmployeeList(`https://cubixweberp.com:213/api/PersonalInfoList/${COMPANY_CODE}/ALL/YES/ALL/ALL/ALL/ALL`)


        getSalesmanList(`https://cubixweberp.com:213/api/MasterCount/${COMPANY_CODE}/SALESPERSONLIST/-/MAIN`)

    }, [])



    useEffect(() => {

        if (getDataRoles) {
            setArrayORoles([...getDataRoles, { COMPID: "", ROLE: "ALL" }])
        }

    }, [getDataRoles])

    useEffect(() => {

        console.log("array of roles ", arrayORoles)
        if (arrayORoles) {

        }

    }, [arrayORoles])


    useEffect(() => {

        if (!currentUserToBeEdited) {
            getUsersForDuplicateCheck(`https://cubixweberp.com:213/api/CpaysCount/${COMPANY_CODE}/USERLIST/${typedUsername}/-`)
        }


    }, [typedUsername])

    useEffect(() => {

        if (getDataforDuplicateCheck?.length > 0) {
            alert("username already exists")
        }
    }, [getDataforDuplicateCheck])

    useEffect(() => {

        console.log("currentUserToBeEdited arrayORoles", currentUserToBeEdited, arrayORoles)
        if (currentUserToBeEdited) {
            setTypedUsername(currentUserToBeEdited.loginame)
            setTypedPassword(currentUserToBeEdited.loginpwd)
            setTypedEmployeeCode(currentUserToBeEdited.empcode)
            setTypedUserRole(currentUserToBeEdited.accessgrp?.trim())

            let filteredEmployee = getDataEmployeeList?.filter((itemFil) => itemFil.EmpId == currentUserToBeEdited.empcode)

            console.log("filteredEmployee ", filteredEmployee)
            setSelectedEmployeeObjectFromAutoComplete(filteredEmployee ? filteredEmployee[0] : null)

        }

    }, [currentUserToBeEdited])

    useEffect(() => {

        if (selectedEmployeeObjectFromAutoComplete) {
            setTypedEmployeeCode(selectedEmployeeObjectFromAutoComplete.EmpId)
        }

    }, [selectedEmployeeObjectFromAutoComplete])



    return (
        <div className=" mx-auto p-6 bg-white rounded shadow-md" >
            
                <div
                    className={`fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity duration-300  ${showClonePopup ? '' : 'hidden'
                        }`}
                >
                    <CloneUser setShowClonePopup={setShowClonePopup} clickedUserFromList={clickedUserFromList}/>
                </div>
    

            {
                currentUserToBeEdited ?

                    <div className='flex items-center mt-6'>
                        <h2 className='flex items-center text-xl text-blue-500 ' style={{ color: "#00ACC1" }}><img className='w-10 me-2' src={ic_edit_user} />Edit User</h2>
                        <button onClick={() => setCurrentUserToBeEdited(null)} className='ms-5 bg-gray-100 text-gray-500 p-2 rounded'>Cancel</button>
                    </div>

                    :
                    <h2 className='flex items-center text-xl text-blue-500 mt-6' style={{ color: "#209254" }}><img className='w-10 me-2' src={ic_new_user} /> Create User</h2>
            }


            <div className='flex flex-wrap mt-4'>

                {currentUserToBeEdited
                    ? <div className='flex items-center'><label>{currentUserToBeEdited.loginame}</label>
                    </div>
                    :

                    <div className='flex'>
                        <div style={{ minWidth: "200px" }} className='flex relative flex-col'>
                            <h3 className='text-gray-500 flex' style={{ width: "100px", padding: "   0px" }}>
                                Select Role
                            </h3>

                            <span className='border rounded border-gray-500 text-gray-500 px-2 flex items-center justify-between mt-2' onClick={() => setShowListOfRolesFoRCreation(prev => !prev)}>{selectedRoleForUserCreation}
                                <svg className='ms-1' width="20" height="10" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </span>

                            {
                                showListOfRolesFoRCreation &&

                                <div className='shadow border' style={{ backgroundColor: "#ffffff", width: "200px", height: "200px", position: "absolute", padding: "10px", left: "0px", top: "60px", overflowY: "scroll", zIndex: 3 }}>

                                    <div >

                                        {
                                            arrayORoles?.map((item) => {
                                                return (
                                                    <p className='border-b p-2' onClick={() => { setShowListOfRolesFoRCreation(false); setSelectedRoleForUserCreation(item.ROLE) }}>{item.ROLE}</p>
                                                )
                                            })
                                        }
                                    </div>


                                </div>
                            }


                        </div>
                        <input
                            type="text"
                            placeholder="Enter username"
                            value={typedUsername}
                            onChange={e => setTypedUsername(e.target.value)}
                            className=" border border-gray-300 rounded px-3 py-2 ms-2"
                        />
                    </div>
                }

                <input
                    type="text"
                    placeholder="Enter Password"
                    value={typedPassword}
                    onChange={e => setTypedPassword(e.target.value)}

                    className=" border border-gray-300 rounded px-3 py-2 ms-4"
                />

                {
                    currentUserToBeEdited &&
                    <div className='ms-2'>
                        <Box sx={{ minWidth: 150 }}>
                            <FormControl fullWidth size="small" >
                                <InputLabel id="editt-role-label">Role</InputLabel>
                                <Select
                                    sx={{ height: 55 }}
                                    labelId="editt-role-label"
                                    id="ROLE"
                                    value={typedUserRole ? typedUserRole?.trim() : ""}
                                    label="Salesman"
                                    onChange={(event) => setTypedUserRole(event.target.value?.trim())}
                                >
                                    {arrayORoles?.map((item) => {
                                        return (
                                            <MenuItem value={item.ROLE?.trim()}>{item.ROLE}</MenuItem>
                                        )
                                    })}


                                </Select>
                            </FormControl>
                        </Box>
                    </div>
                }

                {
                    (selectedRoleForUserCreation == "SALESPERSON" || typedUserRole == "SALESPERSON") &&

                    <div className='ms-2'>
                        <Box sx={{ minWidth: 150 }}>
                            <FormControl fullWidth size="small" >
                                <InputLabel id="saleman-label">Sales person</InputLabel>
                                <Select
                                    sx={{ height: 55 }}
                                    labelId="saleman-label"
                                    id="EMP_ID"
                                    value={typedSalesmanCode ? typedSalesmanCode : ""}
                                    label="Salesman"
                                    onChange={(event) => setTypedSalesmanCode(event.target.value)}
                                >
                                    {getDataSalesmanList?.map((item) => {
                                        return (
                                            <MenuItem value={item.EMP_ID}>{item.NAME}</MenuItem>
                                        )
                                    })}


                                </Select>
                            </FormControl>
                        </Box>
                    </div>
                }

                <div className='ms-2'>

                    <Autocomplete
                        sx={{ width: "300px" }}
                        options={getDataEmployeeList}
                        value={selectedEmployeeObjectFromAutoComplete}
                        getOptionLabel={(option) => option.Name ? option.Name : ""}

                        onChange={(event, newValue) => { console.log("selected employee", newValue); setSelectedEmployeeObjectFromAutoComplete(newValue) }}
                        renderInput={(params) => (
                            <TextField {...params} label="Select Employee" variant="outlined" />
                        )}
                        filterOptions={(options, { inputValue }) =>
                            options.filter(
                                (option) =>
                                    option.EmpId.toLowerCase().includes(inputValue.toLowerCase()) ||
                                    option.Name.toLowerCase().includes(inputValue.toLowerCase())
                            )
                        }
                    />
                </div>
                <button
                    onClick={handleSave}
                    disabled={loading}
                    className="ms-3 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? 'Saving...' : 'Save'}
                </button>
            </div>
            {statusMessage && (
                <div className="mt-4 text-bold text-red-700">{statusMessage}</div>
            )}

            <ListOfUsers setCurrentUserToBeEdited={setCurrentUserToBeEdited} setShowClonePopup={setShowClonePopup} setClickedUserFromList={setClickedUserFromList} />

        </div >
    );
};

export default Users;

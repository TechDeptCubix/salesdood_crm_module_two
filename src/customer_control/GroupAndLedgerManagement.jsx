// GroupLedgerManager.jsx
import useApi from '../utils/useApi';
import React, { useEffect, useState } from 'react';
import GroupLevelFormPopup from './GroupLevelFormPopup';
import AccountRegFormPopup from './AccountRegFormPopup';
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import InputLabel from "@mui/material/InputLabel";
import FormControl from "@mui/material/FormControl";

import { API_PATHS, COMPANY_CODE } from "../utils/constants";
import BudgetCreationPopup from './BudgetCreationPopup';

const mockGroups = [
    {
        id: 1,
        name: 'Assets',
        ledgers: [
            { type: 1100, description: 'Cash', sublist: [{ account: "0001", description: "test1" }] },
            { type: 1101, description: 'Bank', sublist: [{ account: "0001", description: "test2" }] },
            { type: 1102, description: 'Inventory', sublist: [{ account: "0001", description: "test3" }] }
        ]
    },
    {
        id: 2,
        name: 'Liabilities',
        ledgers: [
            { type: 2100, description: 'Loans', sublist: [{ account: "0001", description: "test1" }] },
            { type: 2101, description: 'Accounts Payable', sublist: [{ account: "0001", description: "test2" }] },

        ]
    },
    {
        id: 3,
        name: 'Equities',
        ledgers: [
            { type: 3100, description: 'Loans', sublist: [{ account: "0001", description: "test1" }] },
            { type: 2101, description: 'Accounts Payable', sublist: [{ account: "0001", description: "test2" }] },
        ]
    },
    {
        id: 4,
        name: 'Income',
        ledgers: [
            { description: 'Sales', sublist: [{ account: "42342", description: "3534" }] }
        ]
    },
    {
        id: 5,
        name: 'Direct Expenses',
        ledgers: [
            { description: 'Raw materials', sublist: [{ account: "42342", description: "3534" }] }
        ]
    },
    {
        id: 6,
        name: 'Indirect Expenses',
        ledgers: [
            { description: 'Rent', sublist: [{ account: "42342", description: "3534" }] }
        ]
    },


];

const GroupAndLedgerManagement = () => {

    const [accountFromparent, setAccountFromparent] = useState(null)
    const [budgetCreationForm, setBudgetCreationForm] = useState(false)
    const [department_to_pass_to_api, setDepartment_to_pass_to_api] = useState("")

    const [userDepartmentList, setUserDepartment] = useState(null);

    const [selectAccGroupRow, setSelectAccGroupRow] = useState(null)
    const [filteredAccList, setFilteredAccList] = useState(null)

    const [filteredAccListByType, setFilteredAccListByType] = useState(null)
    const [searchTextFilterTable, setSearchTextFilterTable] = useState("")
    const [searchTextFilterTableByType, setSearchTextFilterTableByType] = useState("")
    const [accToEdit, setAccToEdit] = useState(null)
    const [accToEditAccountForm, setAccToEditAccountForm] = useState(null)
    const [showGroupLevelForm, setShowGroupLevelForm] = useState(false)
    const [showAccountRegForm, setShowAccountRegForm] = useState(false)

    const [selectedGroup, setSelectedGroup] = useState(mockGroups[0]);
    const [selectedSubGroup, setSelectedSubGroup] = useState(mockGroups[0].ledgers[0].sublist);
    const { data: datagetAccTypeList, loading: loadinggetAccTypeList, error: errorgetAccTypeList, get: getAccTypeList } = useApi()
    const { data: datagetAccDataByTpe, loading: loadinggetAccDataByTpe, error: errorgetAccDataByTpe, get: getAccDataByTpe } = useApi()


    useEffect(() => {

        if (datagetAccTypeList) {
            setFilteredAccList(datagetAccTypeList)

            setSelectAccGroupRow(datagetAccTypeList[0])

        }
    }, [datagetAccTypeList])


    useEffect(() => {

        if (datagetAccDataByTpe) {
            setFilteredAccListByType(datagetAccDataByTpe)
        }
    }, [datagetAccDataByTpe])


    useEffect(() => {


        if (searchTextFilterTable?.length > 0) {

            const filtered = datagetAccTypeList?.filter(user =>
                user.DESCRIPTION.toLowerCase().includes(searchTextFilterTable.toLowerCase()) ||
                user.TYPE?.trim()?.toLowerCase().includes(searchTextFilterTable.toLowerCase())
            );
            setFilteredAccList(filtered);

        } else {
            setFilteredAccList(datagetAccTypeList)
        }

    }, [searchTextFilterTable])

    useEffect(() => {

        console.log("searchTextFilterTableByType -->", searchTextFilterTableByType)
        if (searchTextFilterTableByType?.length > 0) {

            const filtered = datagetAccDataByTpe?.filter(user =>
                user.DESCRIPTION.toLowerCase().includes(searchTextFilterTableByType.toLowerCase()) ||
                user.ACCOUNT?.trim()?.toLowerCase().includes(searchTextFilterTableByType.toLowerCase()) ||
                user["DEFAULT NARRATION"]?.trim()?.toLowerCase().includes(searchTextFilterTableByType.toLowerCase())

            );
            setFilteredAccListByType(filtered);

        } else {
            setFilteredAccListByType(datagetAccDataByTpe)
        }

    }, [searchTextFilterTableByType])

    const successfullyDone = () => {


        alert("Success")

        setShowGroupLevelForm(prev => !prev)

        setAccToEdit(null)

        console.log("successfullyDone")
        getAccTypeList(`https://cubixweberp.com:213/api/CRMGLSettings/${COMPANY_CODE}/ACTYPELIST/1/-/-/-`)

    }


    useEffect(() => {

        if (selectAccGroupRow) {

            let dynamicDept = department_to_pass_to_api?.trim() == "" ? "-" : department_to_pass_to_api?.trim()

            let accTypeNumber = selectAccGroupRow?.TYPE?.trim()
            let apiUrl = `https://cubixweberp.com:213/api/CRMGLSettings/${COMPANY_CODE}/ACCOUNTSBYTYPE/${accTypeNumber}/-/${dynamicDept}/-`
            console.log("apiurl ->[[[[]]]] ", selectAccGroupRow, apiUrl)
            getAccDataByTpe(apiUrl)

        }



    }, [selectAccGroupRow, department_to_pass_to_api])


    useEffect(() => {

        console.log("selectedGroup", selectedGroup)
        if (selectedGroup) {

            let idTopass = selectedGroup?.id
            getAccTypeList(`https://cubixweberp.com:213/api/CRMGLSettings/${COMPANY_CODE}/ACTYPELIST/${idTopass}/-/-/-`)
        }

    }, [selectedGroup])

    useEffect(() => {
        const currentUser = JSON.parse(localStorage.getItem("currentUser"));
        const currentDepartment = localStorage.getItem("currentSelectedDepartment");
        console.log("currentUser in Header", currentUser);

        if (currentUser) {
            setUserDepartment(currentUser);
        } else {
            console.log("No currentUser found in localStorage");
            setUserDepartment(null);
        }
    }, []);

    const handleDeptChange = (e) => {
        const userSelectedDepartment = e.target.value;
        setDepartment_to_pass_to_api(userSelectedDepartment);

    };


    return (
        <div className="flex h-screen bg-gray-100">
            {/* Left Panel: Group List */}
            <div className="w-1/5 bg-white shadow-lg p-4">
                <h2 className="text-xl font-semibold mb-4">Groups</h2>
                <ul>
                    {mockGroups.map(group => (
                        <li
                            key={group.id}
                            onClick={() => setSelectedGroup(group)}
                            className={`cursor-pointer px-3 py-2 rounded mb-2 
                ${selectedGroup.id === group.id ? 'bg-[#009688] text-white' : 'hover:bg-gray-200'}`}
                        >
                            <div>
                                <p><span className="inline-flex items-center px-2 py-1 rounded text-sm font-medium bg-blue-100 text-blue-800 me-2">{group.id}</span>{group.name}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Right Panel: Ledger List */}
            <div className="w-2/5 p-6 bg-white-900 shadow-lg">


                <div className='flex justify-between'>
                    {/* <div className='flex items-center'><label>Corporate Tax Allowable Deduction %</label> <input className="border border-gray-300 rounded px-3 py-2" /> </div> */}

                    <h2 className="text-xl font-semibold">
                        Group Level
                    </h2>
                    <button onClick={() => setShowGroupLevelForm(prev => !prev)} className="text-blue-100 bg-[#009688] hover:text-[#ffffff] px-4 py-2 rounded">
                        New
                    </button>
                </div>

                <div>
                    <input placeholder='Search' className='border border-gray-300 rounded px-3 py-2 ' onChange={(e) => setSearchTextFilterTable(e.target.value)} />
                </div>

                <div style={{ height: "calc(100vh - 200px)", overflowY: "scroll" }}>
                    <table className="mt-2 min-w-full text-sm text-left text-gray-700 bg-white shadow-md rounded-lg overflow-hidden">
                        <thead className="bg-[#dedede] text-black text-xs uppercase">
                            <tr>
                                <th className='p-2'>TYPE</th>
                                <th>DESCRIPTION</th>
                                <th>NATURE</th>
                                <th>UNDER</th>
                                <th title="Corporate Tax Allowable Deduction %" style={{ overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", maxWidth: "30px" }}>CT_Perc</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>

                            {filteredAccList?.map((item, idx) => (
                                <tr key={idx} style={selectAccGroupRow?.TYPE == item.TYPE ? { backgroundColor: "#009688", color: "#ffffff" } : null} className="mb-1 text-gray-700 hover:bg-gray-200 cursor-pointer" onClick={() => setSelectAccGroupRow(item)}>
                                    <td className='p-2'>{item.TYPE} </td>
                                    <td>{item.DESCRIPTION}</td>
                                    <td>{item.NATURE}</td>
                                    <td>{item.UNDER}</td>
                                    <td>{item.CT_Perc}</td>
                                    <td><div className='px-4'>
                                        <button onClick={() => { setShowGroupLevelForm(prev => !prev); setAccToEdit(item) }} style={{ display: "flex", alignItems: "center", fontSize: "14px", marginLeft: "10px" }} className='  px-1' class="text-blue-600 hover:text-blue-900"><svg style={{ marginRight: "4px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" class="feather feather-edit">
                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                        </svg>
                                            Edit
                                        </button>
                                    </div>
                                    </td>

                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>




            </div>


            {/* Right Sub Panel: Ledger List */}
            <div className="w-2/5 p-6">

                <div className='flex justify-between'>
                    <h2 className="text-xl font-semibold mb-2">
                        Accounts Ledger
                    </h2>
                    <button onClick={() => setShowAccountRegForm(prev => !prev)} className="text-blue-100 bg-[#009688] hover:text-[#ffffff] px-4 py-2 rounded">
                        New
                    </button>
                </div>

                <div>
                    <input placeholder='Search' className='border border-gray-300 rounded px-3 py-2 ' onChange={(e) => setSearchTextFilterTableByType(e.target.value)} />

                    {/* <Select
                        sx={{ width: 250 }}
                        labelId="department-select-label"
                        id="department-select"
                        value={department_to_pass_to_api}
                        label="Department"
                        onChange={handleDeptChange}
                        MenuProps={{
                            PaperProps: {
                                sx: {
                                    boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
                                    borderRadius: "8px",
                                },
                            },
                        }}
                    >
                        <MenuItem value="">
                            <em className="text-gray-400">Select Department</em>
                        </MenuItem>
                        {userDepartmentList?.map((itemDept) => (
                            <MenuItem key={itemDept.DEPTNO} value={itemDept.DEPTNO?.trim()}>
                                {itemDept.DEPTNO?.trim()}
                            </MenuItem>
                        ))}
                    </Select> */}


                    <FormControl sx={{ width: 150, marginLeft: 2 }}>


                        <Select
                            labelId="department-select-label"
                            id="department-select"
                            value={department_to_pass_to_api}
                            label="Department"
                            onChange={handleDeptChange}
                            displayEmpty
                            renderValue={(selected) =>
                                selected ? selected : <span className="text-gray-400">Select Department</span>
                            }
                            sx={{
                                height: 40,
                                '& .MuiSelect-select': {
                                    padding: '8px 14px',
                                },
                            }}
                            MenuProps={{
                                PaperProps: {
                                    sx: {
                                        boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
                                        borderRadius: "8px",
                                    },
                                },
                            }}
                        >
                            <MenuItem value="">
                                <em>Select Department</em>
                            </MenuItem>

                            {userDepartmentList?.map((itemDept) => (
                                <MenuItem
                                    key={itemDept.DEPTNO}
                                    value={itemDept.DEPTNO?.trim()}
                                >
                                    {itemDept.DEPTNO?.trim()}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </div>

                <div style={{ height: "calc(100vh - 200px)", overflowY: "scroll" }}>
                    <table className="mt-2 min-w-full text-sm text-left text-gray-700 bg-white shadow-md rounded-lg overflow-hidden">
                        <thead className="bg-[#dedede] text-black text-xs uppercase">
                            <tr>
                                <th className='p-2'>ACCOUNT</th>
                                <th>DESCRIPTION</th>
                                <th>DEFAULT NARRATION</th>
                                <th>DEPT</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>

                            {filteredAccListByType?.map((item, idx) => (
                                <tr key={idx} className="mb-1 text-gray-700">
                                    <td className='p-2'>{item.ACCOUNT} </td>
                                    <td>{item.DESCRIPTION}</td>
                                    <td>{item["DEFAULT NARRATION"]}</td>
                                    <td>{item["Deptno"]}</td>

                                    <td><div className='px-4'>
                                        <button onClick={() => { setShowAccountRegForm(prev => !prev); setAccToEditAccountForm(item) }} style={{ display: "flex", alignItems: "center", fontSize: "14px", marginLeft: "10px" }} className='  px-1' class="text-blue-600 hover:text-blue-900"><svg style={{ marginRight: "4px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" class="feather feather-edit">
                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                        </svg>
                                            Edit
                                        </button>

                                        <button onClick={() => {setAccountFromparent(item.ACCOUNT);  setBudgetCreationForm(prev => !prev); setAccToEditAccountForm(item) }} style={{ display: "flex", alignItems: "center", fontSize: "14px", marginLeft: "10px" }} className='  px-1' class="text-blue-600 hover:text-blue-900">
                                            <svg style={{ marginRight: "4px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" class="feather feather-edit">
                                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                            </svg>
                                            Budget
                                        </button> 
                                    </div>
                                    </td>

                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>


            </div>


            {
                showGroupLevelForm &&
                <div
                    className={`fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity duration-300`}
                >
                    <GroupLevelFormPopup selectedGroup={selectedGroup} setShowGroupLevelForm={setShowGroupLevelForm} successfullyDone={successfullyDone} accToEdit={accToEdit} setAccToEdit={setAccToEdit} />
                </div>
            }


            {
                showAccountRegForm &&
                <div
                    className={`fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity duration-300`}
                >
                    <AccountRegFormPopup setShowAccountRegForm={setShowAccountRegForm} selectAccGroupRow={selectAccGroupRow} successfullyDone={successfullyDone} accToEditAccountForm={accToEditAccountForm} setAccToEditAccountForm={setAccToEditAccountForm} />
                </div>
            }

            {
                budgetCreationForm &&
                <div
                    className={`fixed inset-0 z-50 bg-black bg-opacity-50 transition-opacity duration-300`}
                    style={{overflowY:"scroll"}}
                >
                    <BudgetCreationPopup setBudgetCreationForm={setBudgetCreationForm} accountFromparent={accountFromparent}/>
                </div>
            }

        </div>
    );
};

export default GroupAndLedgerManagement;

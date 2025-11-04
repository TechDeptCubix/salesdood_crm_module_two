import React, { useEffect, useState } from 'react';
import useApi from '../utils/useApi';

const checklistData = [
    'Attendance',
    'Leave Applciation Status',
    'General Request',
    'Expense Claim',
    'Leave Entry'
];

const MenuListSelection = (props) => {

    const { data, error, loading, post } = useApi()
    const { data: dataSubmoduleList, loading: loadingSubmoduleList, error: errorSubmoduleList, get: getSubmoduleList } = useApi()

    const { company_details, selectedItem, callProductsAlloted } = props


    useEffect(() => {

        console.log("dataSubmoduleList", dataSubmoduleList)

    }, [dataSubmoduleList])

    useEffect(() => {

        if (data?.result?.trim().toUpperCase() == "SAVED") {
            alert("Successfully Saved")
            callProductsAlloted()
        }
    }, [data])


    const getSubModulesInAModule = (selectedItem) => {
        console.log("getSubModulesInAModule ", `https://cubixweberp.com:213/api/ClientMenuControl/CUBOT/CUBIX/SUBMODULES/${selectedItem.MODULEID}`)
        getSubmoduleList(`https://cubixweberp.com:213/api/ClientMenuControl/CUBOT/CUBIX/SUBMODULES/${selectedItem.MODULEID}`)
    }

    useEffect(() => {

        if (selectedItem) {
            getSubModulesInAModule(selectedItem)
        }

    }, [selectedItem])


    const allotModuleToCompany = () => {
        let newArray = [
            {
                CMPCODE: "CUBOT",
                COMPID: company_details.COMPID,
                MODULEID: selectedItem.MODULEID,
                IMAGEPATH: "",
                MODE: "ENTRY"
            }
        ]

        let serializedData = JSON.stringify(newArray)



        post('https://cubixweberp.com:213/api/CRMModuleClientReg', serializedData, {
            headers: {
                "Content-Type": "application/json",
            },
        })
    }



    return (
        <div className="border px-4 py-4 mt-4">
            <h2 className=" mb-4">Select SubModules</h2>

            
            {
                                dataSubmoduleList?.map((item) => {
                                    return (
                                        <div className='flex shadow p-4'>
                                            
                                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-200 text-gray-800">{item.SUBMODULEID}</span>
                                            <p className='ms-4'>{item.SUBMODULENAME}</p>
                                        </div>
                                    )
                                })
                            }

            <button
                type="button"
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md mt-4"
                onClick={() => allotModuleToCompany()}
            >
                Save
            </button>
        </div>
    );
};

export default MenuListSelection;

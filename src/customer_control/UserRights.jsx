import React, { useEffect, useState } from 'react';
import useApi from '../utils/useApi';
import "../css/User.css"
import { useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';

import ic_no_data from "../img/ic_no_data.svg"
import "../css/toggle_switch.css"
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import ic_user from "../img/ic_user.png"
import UserRightsSetting from './UserRightsSetting';
import DepartmentRightsSetting from './DepartmentRightsSetting';
import LocationRightsSetting from './LocationRightsSetting';

const UserRights = () => {

    const [activeTab, setActiveTab] = useState("User Rights");


    const tabList = ["User Rights", "Departments", "Location"];

    const query = new URLSearchParams(useLocation().search)

    const user_name = query.get('user_name');

    console.log("user_name", user_name)




    const renderContent = () => {
        switch (activeTab) {
            case "User Rights":
                return <UserRightsSetting />;
            case "Departments":
                return <DepartmentRightsSetting />;
            case "Location":
                return <LocationRightsSetting />;
            default:
                return null;
        }
    };

    return (
        <div className=" mx-auto p-6 bg-white rounded shadow-md" >

            <h4>User Rights</h4>

            <div className='shadow w-1/4 mt-4 flex items-center p-4'>

                <div>
                    <img src={ic_user} />
                </div>
                <h4 className='ms-3 font-bold'>{user_name}</h4>
            </div>


            <div className="w-full  mx-auto mt-6 bg-white shadow rounded">
                <div className="border-b border-gray-200 flex">
                    {tabList.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-6 py-3 text-sm font-medium ${activeTab === tab
                                ? "border-b-2 border-blue-600 text-blue-600"
                                : "text-gray-500 hover:text-blue-500"
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="bg-gray-50">{renderContent()}</div>
            </div>








        </div >
    );
};

export default UserRights;

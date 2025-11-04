import React from "react"
import { useNavigate } from "react-router-dom";


function Settings_Sidebar_Popup() {

    let navigate = useNavigate()

    return (
        <div class="max-w-md mx-auto mt-10 bg-white shadow-md rounded-md p-6">
            <ul class="space-y-4">
                <li onClick={() => navigate("/customer_control")} class="flex items-center space-x-3">

                    <svg class="w-6 h-6 text-pink-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M4 22V10h16v12M2 22h20M6 22V12h4v10M14 22v-6h4v6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <span class="text-gray-800 font-medium">Company</span>
                </li>
                <li onClick={() => navigate("/customer_control/modules")} class="flex items-center space-x-3">
                    <svg class="w-6 h-6 text-pink-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 0h6v6h-6v-6z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <span class="text-gray-800 font-medium">Modules</span>
                </li>
                <li onClick={() => navigate("/customer_control/roles")} class="flex items-center space-x-3">
                    <svg class="w-6 h-6 text-pink-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-4 0-8 2-8 4v2h16v-2c0-2-4-4-8-4z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <span class="text-gray-800 font-medium">Roles</span>
                </li>
                <li onClick={() => navigate("/customer_control/users")} class="flex items-center space-x-3">
                    <svg class="w-6 h-6 text-pink-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M17 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1m14-10a4 4 0 1 0-8 0 4 4 0 0 0 8 0z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <span class="text-gray-800 font-medium">Users</span>
                </li>
                <li onClick={() => navigate("/customer_control/gl_voucher_settings")} class="flex items-center space-x-3">
                    <svg class="w-6 h-6 text-pink-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M3 3h18v4H3V3zm0 6h18v4H3V9zm0 6h12v4H3v-4z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <span class="text-gray-800 font-medium">GL Voucher Settings</span>
                </li>
                <li onClick={() => navigate("/customer_control/g_and_l_management")} class="flex items-center space-x-3">
                    <svg class="w-6 h-6 text-pink-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M6 10h12M6 14h12M6 6h12M4 20h16v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <span class="text-gray-800 font-medium">Group and Ledger Voucher Settings</span>
                </li>
            </ul>
        </div>
    )
}

export default Settings_Sidebar_Popup

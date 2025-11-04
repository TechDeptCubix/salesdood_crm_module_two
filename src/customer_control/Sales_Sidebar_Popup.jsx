import React from "react"
import { useNavigate } from "react-router-dom";


function Sales_Sidebar_Popup() {

    let navigate = useNavigate()

    return (
        <div class="max-w-md mx-auto mt-10 bg-white shadow-md rounded-md p-6">
            <ul class="space-y-4">
                <li onClick={() => navigate("/quotationsListViewFull")} class="flex items-center space-x-3">

                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#ec4899" stroke-width="0.768" stroke-linecap="round" stroke-linejoin="round">
  <g id="SVGRepo_iconCarrier">
    <path d="M5 5C5 3.89543 5.89543 3 7 3H11.75C11.8881 3 12 3.11193 12 3.25V8C12 9.10457 12.8954 10 14 10H18.75C18.8881 10 19 10.1119 19 10.25V19C19 20.1046 18.1046 21 17 21H7C5.89543 21 5 20.1046 5 19V5Z" fill="#ec4899" fill-opacity="0.24"></path>
    <path d="M13 8V3.60355C13 3.38083 13.2693 3.26929 13.4268 3.42678L18.5732 8.57322C18.7307 8.73071 18.6192 9 18.3964 9H14C13.4477 9 13 8.55228 13 8Z" fill="#ec4899"></path>
    <path d="M8.5 13.5L14.5 13.5" stroke="#ec4899"></path>
    <path d="M8.5 16.5L13.5 16.5" stroke="#ec4899"></path>
  </g>
</svg>

                    <span class="text-gray-800 font-medium">Quotation</span>
                </li>
                <li onClick={() => navigate("/salesOrderListViewFull")} class="flex items-center space-x-3">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
     xmlns="http://www.w3.org/2000/svg" stroke="#ec4899" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <g id="SVGRepo_iconCarrier">
    <rect x="5" y="3" width="14" height="18" rx="2" stroke="#ec4899" fill="none"></rect>
    <path d="M9.5 7.5H14.5" />
    <path d="M9.5 10.5H12.5" />
    <path d="M9.5 13.5H13.5" />
    <path d="M9.5 16.5H12.5" />
    <rect x="7" y="7" width="1" height="1" rx="0.5" fill="#ec4899" stroke="none"></rect>
    <rect x="7" y="10" width="1" height="1" rx="0.5" fill="#ec4899" stroke="none"></rect>
    <rect x="7" y="13" width="1" height="1" rx="0.5" fill="#ec4899" stroke="none"></rect>
    <rect x="7" y="16" width="1" height="1" rx="0.5" fill="#ec4899" stroke="none"></rect>
  </g>
</svg>


                    <span class="text-gray-800 font-medium">Order</span>
                </li>
                <li onClick={() => navigate("/invoice_list")} class="flex items-center space-x-3">
                <svg viewBox="0 0 1024 1024" class="icon" version="1.1"
     xmlns="http://www.w3.org/2000/svg"
     fill="#ec4899"
     stroke="#ec4899"
     width="24"
     height="24">
  <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
  <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
  <g id="SVGRepo_iconCarrier">
    <path d="M804.58 73.14H219.44v731.43h585.14V73.14z m-73.14 658.29H292.58V146.29h438.86v585.14z" fill="#ec4899"></path>
    <path d="M841.15 621.71v256H182.87v-256h-73.15v329.15h804.57V621.71zM512 219.43H329.14v182.86H512V219.43z m-73.14 109.71h-36.57v-36.57h36.57v36.57zM548.57 219.43h146.29v73.14H548.57zM548.57 329.14h146.29v73.14H548.57zM329.14 475.43h365.71v73.14H329.14z" fill="#ec4899"></path>
    <path d="M329.14 585.14h365.71v73.14H329.14z" fill="#ec4899"></path>
  </g>
</svg>

                    <span class="text-gray-800 font-medium">Invoice</span>
                </li>
               
            </ul>
        </div>
    )
}

export default Sales_Sidebar_Popup

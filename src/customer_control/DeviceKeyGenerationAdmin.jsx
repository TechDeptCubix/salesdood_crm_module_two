import React, { useEffect, useState } from 'react';
import SearchableDropdownAdmin from './SearchableDropdownAdmin';
import useApi from '../utils/useApi';

const DeviceKeyGeneration = (props) => {

    const{data, error, loading,post} = useApi()

    const {setShowDeviceKeyGeneration, company_details, getDeviceList} = props
    const [inputOne, setInputOne] = useState('');
    const [inputTwo, setInputTwo] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedOption, setSelectedOption] = useState('');

    const fruits = [
        'ABC Autoparts',
        'BBC Autoparts',
        'Ramees Auto'
    ];



    const handleSubmit = (e) => {
        e.preventDefault();
        console.log({ selectedOption, inputOne, inputTwo });
    };


    useEffect(()=>{

        if(data?.result?.trim()?.toUpperCase() === "GENERATED"){
            alert("Successfully Generated Device Key ")
            setShowDeviceKeyGeneration(prev => !prev)
            getDeviceList()
        }

    },[data])

    const generateDeviceKeys = ()=>{

       let arrayOfObjects = []

       for(let i= 0;i < inputOne ; i++){

            arrayOfObjects.push({
                CMPCODE: "CUBOT",
                COMPID: company_details?.COMPID,
                MODE: "ENTRY"
              }) 
        }
       

        let arraytoPassStringified = JSON.stringify(arrayOfObjects)

        post(`https://cubixweberp.com:213/api/CRMLicense`,arraytoPassStringified, {
            headers: {
                "Content-Type": "application/json",
            },
        })
    }

    return (
        <div
            className="max-w-md mx-auto p-6 bg-white shadow-md rounded-md space-y-4"
        >


            <button className="flex items-center text-blue-600 hover:text-blue-800 font-medium text-xl font-semibold mb-4" onClick={() => setShowDeviceKeyGeneration(prev=> !prev)}>
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Device Key Generation
            </button>


            {/* Filter/Search Input for Dropdown */}

           

            {/* Input One */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Number of Devices</label>
                <input
                    type="number"
                    value={inputOne}
                    onChange={(e) => setInputOne(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-300"
                    placeholder="Enter"
                />
            </div>

            {/* Input Two */}
            {/* <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Invoice Reference</label>
                <input
                    type="text"
                    value={inputTwo}
                    onChange={(e) => setInputTwo(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-300"
                    placeholder="Enter"
                />
            </div> */}

            <div className="flex justify-end space-x-4">

                <button
                    type="button"
                    className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-md"
                    onClick={() => console.log('Cancelled')}
                >
                    Cancel
                </button>
                <button 
                    onClick={()=>generateDeviceKeys()}
                    type="button"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md"
                >
                    Submit
                </button>


            </div>
        </div>
    );
};

export default DeviceKeyGeneration;

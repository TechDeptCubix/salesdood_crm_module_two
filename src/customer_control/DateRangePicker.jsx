import React, { useState } from 'react';

const DateRangePicker = () => {
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('From:', fromDate, 'To:', toDate);
        // Do something with the date range
    };

    return (
        <div
        >
            <div className='mt-2'>
                <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
                <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-300"
                />
            </div>

            <div className='mt-2'>
                <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
                <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    min={fromDate || undefined}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-300"
                />
            </div>

           
        </div>
    );
};

export default DateRangePicker;

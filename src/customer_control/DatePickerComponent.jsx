// components/DatePickerTailwind.jsx
import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

export default function DatePickerComponent(props) {

  const {setSelectedDate,selectedDate , textFromparent="Select Date"} = props
  

  return (
    <div className="w-full max-w-xs" style={{zIndex:4}}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {textFromparent}
      </label>
      <DatePicker
        selected={selectedDate}
        onChange={(date) => setSelectedDate(date)}
        showYearDropdown
        showMonthDropdown
        dropdownMode="select" // Makes dropdowns more user-friendly
        dateFormat="yyyy-MM-dd"
        className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
      />
    </div>
  );
}

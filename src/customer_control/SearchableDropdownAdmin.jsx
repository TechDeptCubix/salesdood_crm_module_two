import React, { useState } from 'react';

const SearchableDropdownAdmin = ({ options }) => {
  const [inputValue, setInputValue] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const filteredOptions = options.filter(option =>
    option.toLowerCase().includes(inputValue.toLowerCase())
  );

  const handleSelect = (option) => {
    setInputValue(option);
    setShowDropdown(false);
  };

  return (
    <div className="relative w-full mx-auto">
      <label className="block text-sm font-medium text-gray-700 mb-1">Search Item</label>
      <input
        type="text"
        value={inputValue}
        onChange={(e) => {
          setInputValue(e.target.value);
          setShowDropdown(true);
        }}
        onFocus={() => setShowDropdown(true)}
        onBlur={() => setTimeout(() => setShowDropdown(false), 150)} // Delay to allow click
        placeholder="Type to search..."
        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring focus:ring-blue-300"
      />

      {showDropdown && (
        <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 max-h-48 overflow-y-auto shadow">
          {filteredOptions.length === 0 ? (
            <li className="px-3 py-2 text-gray-500">No results found</li>
          ) : (
            filteredOptions.map((option, index) => (
              <li
                key={index}
                onClick={() => handleSelect(option)}
                className="px-3 py-2 hover:bg-blue-100 cursor-pointer"
              >
                {option}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
};

export default SearchableDropdownAdmin;

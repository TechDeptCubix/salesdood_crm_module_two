import React, { useState } from 'react';
import SearchableDropdownAdmin from './SearchableDropdownAdmin';
import DateRangePicker from './DateRangePicker';
import ModuleListOfCompanyAdmin from './ModuleListOfCompanyAdmin';

const ModuleTabAdmin = (props) => {

    const {company_details} = props

    const [inputOne, setInputOne] = useState('');
    const [inputTwo, setInputTwo] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedOption, setSelectedOption] = useState('');

    const fruits = [
        'Bondtime',
        'Salesdood',
        'Topline'
    ];



    const handleSubmit = (e) => {
        e.preventDefault();
        console.log({ selectedOption, inputOne, inputTwo });
    };

    return (
        <div>
            
            <ModuleListOfCompanyAdmin company_details={company_details}/>

        </div>
    );
};

export default ModuleTabAdmin;

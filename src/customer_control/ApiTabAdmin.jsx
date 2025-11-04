import React, { useState } from 'react';
import ApiListManager from './ApiListManager';
import ApiListTesterAdmin from './ApiListTesterAdmin';

const ApiTabAdmin = () => {
    const [show, setShow] = useState(false);
    const [showTest, setshowTest] = useState(false)

    const toggleVisibility = () => {
        setShow((prev) => !prev);
    };

    const testApi = () => {
        setshowTest(prev => !prev)

    }
    return (
        <div className="p-4  mx-auto flex w-full">

            <div className='w-1/2'>

                <ApiListManager />
            </div>
            <div className='w-1/2'>
                <ApiListTesterAdmin />
            </div>


        </div>
    );
};

export default ApiTabAdmin;

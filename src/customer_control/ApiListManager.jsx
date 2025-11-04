import React, { useState, useEffect } from 'react';
import ic_error from "../img/ic_error.svg"
import ic_pending from "../img/ic_pending.svg"
import ready_to_use from "../img/ic_ready_to_use.svg"


const LOCAL_STORAGE_KEY = 'apiListAdvanced';

const METHOD_OPTIONS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];


const ApiListManager = () => {

    const [selectedMethod, setSelectedMethod] = useState('GET');

    const [apis, setApis] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        status: 'pending',
        endpoint: '',
        method: 'GET',
        params: [{ key: '', value: '' }],
        headers: [{ key: '', value: '' }],
    });
    const [editingIndex, setEditingIndex] = useState(null);

    // Load from localStorage
    useEffect(() => {
        const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (saved) setApis(JSON.parse(saved));
    }, []);

    // Save to localStorage
    useEffect(() => {
        if (apis) {


            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(apis));
        }
    }, [apis]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleParamChange = (index, field, value, type = 'params') => {
        const updated = [...formData[type]];
        updated[index][field] = value;
        setFormData((prev) => ({ ...prev, [type]: updated }));
    };

    const addKeyValueField = (type) => {
        setFormData((prev) => ({
            ...prev,
            [type]: [...prev[type], { key: '', value: '' }],
        }));
    };

    const removeKeyValueField = (index, type) => {
        const updated = [...formData[type]];
        updated.splice(index, 1);
        setFormData((prev) => ({ ...prev, [type]: updated }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.name || !formData.endpoint) return;

        const cleanForm = {
            ...formData,
            endpoint: "https://jsonplaceholder.typicode.com/" + formData.endpoint,
            method: selectedMethod,
            params: formData.params.filter((p) => p.key),
            headers: formData.headers.filter((h) => h.key),
        };

        if (editingIndex !== null) {
            const updated = [...apis];
            updated[editingIndex] = cleanForm;
            setApis(updated);
            setEditingIndex(null);
        } else {
            setApis([...apis, cleanForm]);
        }

        setFormData({
            name: '',
            endpoint: '',
            method: 'GET',
            params: [{ key: '', value: '' }],
            headers: [{ key: '', value: '' }],
        });
    };

    const handleEdit = (index) => {
        setFormData(apis[index]);
        setEditingIndex(index);
    };

    const handleDelete = (index) => {
        const updated = [...apis];
        updated.splice(index, 1);
        setApis(updated);

        // if (confirm('Are you sure you want to delete this API?')) {
        //   const updated = [...apis];
        //   updated.splice(index, 1);
        //   setApis(updated);
        // }
    };

    const getImageName = (value) => {

        switch (value) {
            case "pending": return ic_pending
            case "error": return ic_error
            case "ready_to_use": return ready_to_use
        }

    }
    return (
        <div className="mx-auto p-6 bg-white shadow-md rounded-md">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Add New</h2>

            <form onSubmit={handleSubmit} className="space-y-4 mb-8">
                {/* Name & Endpoint */}
                <div className="flex flex-col">
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="API Name"
                        className="px-4 py-2 border border-gray-300 rounded-md w-full"
                        required
                    />

                    <div className='flex mt-4 items-center'>
                        <label className='text-gray-500'>https://jsonplaceholder.typicode.com/ </label>
                        <input
                            type="text"
                            name="endpoint"
                            value={formData.endpoint}
                            onChange={handleInputChange}
                            placeholder=""
                            className="px-4 py-2 border border-gray-300 rounded-md w-full ms-1"
                            required
                        />
                    </div>


                    <div className="flex gap-6 items-center p-4">
                        {METHOD_OPTIONS.map((method) => (
                            <label key={method} className="flex items-center cursor-pointer gap-2">
                                <input
                                    type="radio"
                                    name="method"
                                    value={method}
                                    checked={selectedMethod === method}
                                    onChange={() => setSelectedMethod(method)}
                                    className="hidden"
                                />
                                <span
                                    className={`w-4 h-4 inline-block rounded-full border-2 ${selectedMethod === method ? 'border-transparent' : 'border-gray-400'
                                        }`}
                                    style={{
                                        backgroundColor: selectedMethod === method ? '#F89E16' : 'transparent',
                                        borderColor: selectedMethod === method ? '#F89E16' : undefined,
                                    }}
                                ></span>
                                <span className="text-gray-800">{method}</span>
                            </label>
                        ))}
                    </div>

                    {/* <select
                        name="method"
                        value={formData.method}
                        onChange={handleInputChange}
                        className="px-4 py-2 border border-gray-300 rounded-md w-full mt-4"
                    >
                        {METHOD_OPTIONS.map((method) => (
                            <option key={method} value={method}>
                                {method}
                            </option>
                        ))}
                    </select> */}
                </div>

                {/* Parameters */}
                <div>
                    <label className="font-semibold text-gray-700">Query Parameters</label>
                    {formData.params.map((param, idx) => (
                        <div key={idx} className="flex gap-2 mt-2">
                            <input
                                type="text"
                                placeholder="Key"
                                value={param.key}
                                onChange={(e) => handleParamChange(idx, 'key', e.target.value, 'params')}
                                className="flex-1 px-3 py-1 border rounded"
                            />
                            <input
                                type="text"
                                placeholder="Value"
                                value={param.value}
                                onChange={(e) => handleParamChange(idx, 'value', e.target.value, 'params')}
                                className="flex-1 px-3 py-1 border rounded"
                            />
                            <button
                                type="button"
                                onClick={() => removeKeyValueField(idx, 'params')}
                                className="text-red-500 hover:text-red-700"
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={() => addKeyValueField('params')}
                        className="text-sm text-blue-600 hover:underline mt-2"
                    >
                        + Add Parameter
                    </button>
                </div>

                {/* Headers */}
                <div>
                    <label className="font-semibold text-gray-700">Headers</label>
                    {formData.headers.map((header, idx) => (
                        <div key={idx} className="flex gap-2 mt-2">
                            <input
                                type="text"
                                placeholder="Header Name"
                                value={header.key}
                                onChange={(e) => handleParamChange(idx, 'key', e.target.value, 'headers')}
                                className="flex-1 px-3 py-1 border rounded"
                            />
                            <input
                                type="text"
                                placeholder="Value"
                                value={header.value}
                                onChange={(e) => handleParamChange(idx, 'value', e.target.value, 'headers')}
                                className="flex-1 px-3 py-1 border rounded"
                            />
                            <button
                                type="button"
                                onClick={() => removeKeyValueField(idx, 'headers')}
                                className="text-red-500 hover:text-red-700"
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={() => addKeyValueField('headers')}
                        className="text-sm text-blue-600 hover:underline mt-2"
                    >
                        + Add Header
                    </button>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end">
                    <button
                        type="submit"
                        className={`px-6 py-2 rounded-md text-white ${editingIndex !== null ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-blue-600 hover:bg-blue-700'
                            }`}
                    >
                        {editingIndex !== null ? 'Update API' : 'Add API'}
                    </button>
                </div>
            </form>

            <h2 className="text-2xl font-bold mb-6 text-gray-800">List</h2>

            {/* API List Table */}
            {apis?.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                        <thead className="bg-gray-100 text-gray-600 uppercase">
                            <tr>
                                <th className="p-3 text-left">Status</th>
                                <th className="p-3 text-left">Name</th>
                                <th className="p-3 text-left">Method</th>
                                <th className="p-3 text-left">Endpoint</th>
                                <th className="p-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {apis?.map((api, index) => (
                                <tr key={index} className="border-t">
                                    <td className="p-3"><img src={getImageName(api.status)} />{api.status}</td>
                                    <td className="p-3">{api.name}</td>
                                    <td className="p-3">{api.method}</td>
                                    <td className="p-3 break-all text-blue-600">{api.endpoint}</td>
                                    <td className="p-3 text-center space-x-2">
                                        <button
                                            onClick={() => handleEdit(index)}
                                            className="text-yellow-600 hover:underline"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(index)}
                                            className="text-red-600 hover:underline"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="text-sm text-gray-500">No APIs added yet.</p>
            )}
        </div>
    );
};

export default ApiListManager;

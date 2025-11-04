import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ic_play from "../img/ic_play.png"


const LOCAL_STORAGE_KEY = 'apiListAdvanced';
const METHOD_OPTIONS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];


const ApiListTesterAdmin = () => {
    const [apis, setApisToTest] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        endpoint: '',
        method: 'GET',
        params: [{ key: '', value: '' }],
        headers: [{ key: '', value: '' }],
    });
    const [editingIndex, setEditingIndex] = useState(null);
    const [responses, setResponses] = useState({}); // store responses/errors

    useEffect(() => {
        const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (saved) setApisToTest(JSON.parse(saved));
    }, []);

    useEffect(() => {
        if (apis) {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(apis));
        }

    }, [apis]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };
    const handleKVChange = (idx, field, value, type) => {
        const arr = [...formData[type]];
        arr[idx][field] = value;
        setFormData((prev) => ({ ...prev, [type]: arr }));
    };
    const addKV = (type) =>
        setFormData((prev) => ({ ...prev, [type]: [...prev[type], { key: '', value: '' }] }));
    const removeKV = (idx, type) => {
        const arr = [...formData[type]];
        arr.splice(idx, 1);
        setFormData((prev) => ({ ...prev, [type]: arr }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const clean = {
            ...formData,
            params: formData.params.filter((p) => p.key),
            headers: formData.headers.filter((h) => h.key),
        };
        if (editingIndex !== null) {
            const updated = [...apis];
            updated[editingIndex] = clean;
            setApisToTest(updated);
            setEditingIndex(null);
        } else {
            setApisToTest([...apis, clean]);
        }
        setFormData({
            name: '',
            endpoint: '',
            method: 'GET',
            params: [{ key: '', value: '' }],
            headers: [{ key: '', value: '' }],
        });
    };

    const handleEdit = (idx) => {
        setFormData(apis[idx]);
        setEditingIndex(idx);
    };
    const handleDelete = (idx) => {
        // if (confirm('Delete this API?')) {
        //   const updated = [...apis];
        //   updated.splice(idx, 1);
        //   setApisToTest(updated);
        //   setResponses((prev) => {
        //     const r = { ...prev };
        //     delete r[idx];
        //     return r;
        //   });
        // }
    };

    const sendTest = async (api, idx) => {
        try {
            const config = {
                method: api.method,
                url: api.endpoint,
                params: api.method === 'GET' ? Object.fromEntries(api.params.map(p => [p.key, p.value])) : undefined,
                data: api.method !== 'GET' ? Object.fromEntries(api.params.map(p => [p.key, p.value])) : undefined,
                headers: Object.fromEntries(api.headers.map(h => [h.key, h.value])),
            };
            const res = await axios(config);
            setResponses((prev) => ({ ...prev, [idx]: { ok: true, data: res.data } }));
        } catch (err) {
            setResponses((prev) => ({ ...prev, [idx]: { ok: false, error: err.toString() } }));
        }
    };

    return (
        <div className="max-w-5xl mx-auto p-6 bg-white shadow-md rounded-md space-y-6">
            <h2 className="text-2xl font-bold">Test</h2>




            {/* API List */}
            {apis?.map((api, idx) => (
                <div key={idx} className="border p-4 rounded-md space-y-3">
                    <div className="flex justify-between items-center">
                        <div>
                            <strong>{api.name}</strong> — <em>{api.method}</em> {api.endpoint}
                        </div>
                        <div className="space-x-2">
                            {/* <button onClick={() => handleEdit(idx)} className="text-yellow-600 hover:underline">Edit</button>
                            <button onClick={() => handleDelete(idx)} className="text-red-600 hover:underline">Delete</button> */}


                            {
                                responses[idx] ?
                                    <button
                                        onClick={() => setResponses({})}
                                        className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                                    >
                                        Clear 
                                    </button>
                                    :
                                    <button
                                        onClick={() => sendTest(api, idx)}
                                        className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                                    >
                                        Test <img style={{ width: "20px" }} src={ic_play} />
                                    </button>
                            }

                        </div>
                    </div>
                    <div >
                        {responses[idx] && (
                            <pre className={`p-3  rounded bg-gray-100 overflow-auto text-sm ${responses[idx].ok ? 'text-green-700' : 'text-red-700'}`}>
                                {responses[idx].ok
                                    ? JSON.stringify(responses[idx].data, null, 2)
                                    : responses[idx].error}
                            </pre>
                        )}
                    </div>
                </div>
            ))}

            {apis?.length === 0 && <p className="text-gray-500">No APIs added yet.</p>}
        </div>
    );
};

export default ApiListTesterAdmin;

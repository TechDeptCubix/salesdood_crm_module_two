import React, { useState } from 'react';
import { Switch } from '@headlessui/react';
import { ChevronDownIcon } from '@heroicons/react/24/solid';

export const AdvancePayment = () => {
  const [notifyCustomer, setNotifyCustomer] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [amount, setAmount] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [paymentDate, setPaymentDate] = useState('2025-03-25');

  return (
    <div className="p-4 space-y-6  mx-auto">
      <h2 className="text-center text-lg font-medium text-blue-500">Record Payment</h2>

      {/* Summary Box */}
      <div className="grid grid-cols-3 gap-4 border rounded-lg p-4 text-center text-sm font-semibold text-gray-700">
        <div>
          <div>Total</div>
          <div className="text-blue-500 text-base">AED 1,155.00</div>
        </div>
        <div>
          <div>Paid</div>
          <div className="text-gray-500 text-base">AED 0.00</div>
        </div>
        <div>
          <div>Due</div>
          <div className="text-red-600 text-base">AED 1,155.00</div>
        </div>
      </div>

      {/* Form */}
      <div className="space-y-4 text-sm text-gray-600">
        {/* Payment Method */}
        <div>
          <label className="block mb-1 text-xs font-medium text-gray-500">Payment Method</label>
          <select
            className="w-full border rounded px-3 py-2"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <option value="">Select Payment Method</option>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="bank">Bank Transfer</option>
          </select>
        </div>

        {/* Currency & Amount */}
        <div className="flex gap-2">
          <div className="w-1/3">
            <label className="block mb-1 text-xs font-medium text-gray-500">Currency</label>
            <div className="border rounded px-3 py-2 flex justify-between items-center">
              <span>AED (AED)</span>
              <ChevronDownIcon className="w-4 h-4 text-gray-400" />
            </div>
          </div>
          <div className="flex-1">
            <label className="block mb-1 text-xs font-medium text-gray-500">Amount</label>
            <input
              type="number"
              className="w-full border rounded px-3 py-2"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
            />
          </div>
        </div>

        {/* Reference Number */}
        <div>
          <label className="block mb-1 text-xs font-medium text-gray-500">Payment reference number</label>
          <input
            type="text"
            className="w-full border rounded px-3 py-2"
            value={referenceNumber}
            onChange={(e) => setReferenceNumber(e.target.value)}
          />
        </div>

        {/* Payment Date */}
        <div>
          <label className="block mb-1 text-xs font-medium text-gray-500">Payment Date</label>
          <input
            type="date"
            className="w-full border rounded px-3 py-2"
            value={paymentDate}
            onChange={(e) => setPaymentDate(e.target.value)}
          />
        </div>

        {/* Notify Switch */}
        <div className="flex justify-between items-center">
          <label className="text-sm">Notify customer (SMS & e-mail)?</label>
          <Switch
            checked={notifyCustomer}
            onChange={setNotifyCustomer}
            className={`${
              notifyCustomer ? 'bg-blue-600' : 'bg-gray-300'
            } relative inline-flex items-center h-6 rounded-full w-11 transition-colors`}
          >
            <span
              className={`${
                notifyCustomer ? 'translate-x-6' : 'translate-x-1'
              } inline-block w-4 h-4 transform bg-white rounded-full transition-transform`}
            />
          </Switch>
        </div>
      </div>

      {/* Save Button */}
      <button className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition">
        SAVE
      </button>
    </div>
  );
};

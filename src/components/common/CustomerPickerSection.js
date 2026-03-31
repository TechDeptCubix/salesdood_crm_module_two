import React, { useRef, useState } from "react";
import CommonModal from "../common/CommonModal";
import CreditCustomerList from "../common/CreditCustomerList";

const CustomerPickerSection = ({
  label = "Customer Name",
  value,
  onChange,
  inputCls = "",
  labelCls = "",
  placeholder = "Client Name",
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const inputRef = useRef();

  // Open modal on F2
  const handleKeyDown = (e) => {
    if (e.key === "F2") {
      e.preventDefault();
      setModalOpen(true);
    }
  };

  // When a customer is selected from modal
  const handleCustomerSelect = (customer) => {
    if (customer) {
      onChange(customer.DESCRIPTION || "");
      setModalOpen(false);
    }
  };

  return (
    <div className="flex flex-col col-span-2">
      <label className={labelCls}>{label}</label>
      <input
        type="text"
        className={inputCls}
        placeholder={placeholder}
        value={value}
        ref={inputRef}
        onKeyDown={handleKeyDown}
        onChange={e => onChange(e.target.value)}
        readOnly
        style={{ cursor: "pointer", background: "#f9fafb" }}
        onClick={() => setModalOpen(true)}
      />
      <CommonModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Select Customer"
        size="xxl"
      >
        <CreditCustomerList
          handleCustomerSelect={handleCustomerSelect}
          showSidebar={true}
        />
      </CommonModal>
    </div>
  );
};

export default CustomerPickerSection;

import React from "react";
import BillOfMaterialsTable from "./BillOfMaterialsTable";

const BillofMaterials = ({
  formData,
  setFormData,
  bomEntries,
  setBomEntries,
  onBOMChange,
  isEdit
}) => {
  const updateBomEntries = (newEntries) => {
    setFormData((prev) => ({ ...prev, bomEntries: newEntries }));
  };
  return (
    <div>
      <BillOfMaterialsTable
      isEdit={isEdit}
        formData={formData}
        setFormData={setFormData}
        bomEntries={bomEntries}
        setBomEntries={setBomEntries}
        onBomEntriesChange={updateBomEntries}
        onEntriesChange={onBOMChange}
      />
    </div>
  );
};

export default BillofMaterials;

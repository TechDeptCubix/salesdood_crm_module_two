import React from "react";
import BillOfMaterialsTable from "./BillOfMaterialsTable";

const BillofMaterials = ({
  formData,
  setFormData,
  bomEntries,
  setBomEntries,
  onBOMChange
}) => {
  const updateBomEntries = (newEntries) => {
    setFormData((prev) => ({ ...prev, bomEntries: newEntries }));
  };
  return (
    <div>
      <BillOfMaterialsTable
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

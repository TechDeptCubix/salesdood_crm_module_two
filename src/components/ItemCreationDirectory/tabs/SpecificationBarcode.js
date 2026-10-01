import React, { useState, useRef, useEffect } from "react";
import Barcode from "react-barcode";
import { QRCodeSVG } from "qrcode.react";

const SpecificationBarcode = ({ formData, setFormData ,codeFromItemCreationEdit}) => {

  console.log("codeFromItemCreationEdit", codeFromItemCreationEdit)
  
  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };


    // Sync the item code into formData when it has a value
    useEffect(() => {
      if (codeFromItemCreationEdit) {
        handleChange("desc1", codeFromItemCreationEdit);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [codeFromItemCreationEdit]);

  const [type, setType] = useState("barcode");
  const printRef = useRef(null);
  const value = formData.desc1?.trim() || "";

  const handlePrint = () => {
    if (!value || !printRef.current) return;

    const printWindow = window.open("", "_blank", "width=400,height=400");
    if (!printWindow) {
      alert("Please allow popups to print.");
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Print ${type === "barcode" ? "Barcode" : "QR Code"}</title>
          <style>
            body {
              margin: 0;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
            }
            @page { margin: 10mm; }
          </style>
        </head>
        <body>${printRef.current.innerHTML}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();

    // Wait for content to render, then print and close
    printWindow.onload = () => {
      printWindow.print();
      printWindow.close();
    };
  };

  return (
    <div className="border border-gray-300 p-4 rounded-md bg-gray-50">
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <textarea
            className="w-full h-[280px] border border-gray-300 rounded-md bg-white p-3 text-sm placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500 outline-none resize-none"
            placeholder="Enter details here..."
            onChange={(e) => handleChange("desc1", e.target.value)}
            value={formData.desc1 || ""}
          />
        </div>

        <div className="col-span-1 flex flex-col items-center justify-start space-y-4">
          <button
            type="button"
            onClick={handlePrint}
            disabled={!value}
            className="bg-green-300 hover:bg-green-400 px-4 py-2 rounded shadow border border-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {type === "barcode" ? "Barcode Print" : "QR Code Print"}
          </button>

          <div className="flex items-center space-x-6">
            <label className="flex items-center space-x-1">
              <input type="radio" checked={type === "barcode"} onChange={() => setType("barcode")} />
              <span className="text-sm ml-4">Barcode</span>
            </label>
            <label className="flex items-center space-x-2">
              <input type="radio" checked={type === "qrcode"} onChange={() => setType("qrcode")} />
              <span className="text-sm ml-4">QR Code</span>
            </label>
          </div>

          {/* Only this div's content gets printed */}
          <div className="mt-4" ref={printRef}>
            {!value ? (
              <p className="text-sm text-gray-400">Type something to generate a code</p>
            ) : type === "barcode" ? (
              <Barcode value={value} width={1.5} height={80} />
            ) : (
              <QRCodeSVG value={value} size={140} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpecificationBarcode;
import React, { useCallback, useEffect, useState } from "react";
import { TextField } from "@mui/material";
import useApi from "../../hooks/useApi";
const ProductionGeneral = ({
  productionData,
  setPurchaseInvoiceData,
  BASE_URL,
  COMPANY_CODE,
  DEPARTMENT,
  unitCostManual,
  setUnitCostManual,
}) => {
  const { request, loading } = useApi();
  const [glSettings, setGlSettings] = useState([]);

  const fetchGLSettings = useCallback(async () => {
    const url = `${BASE_URL}/api/CRMGLSettings/${COMPANY_CODE}/SCRN_CODE/IN/-/${DEPARTMENT}/-`;
    try {
      const response = await request({ url, method: "GET", timeout: 10000 });
      setGlSettings(response || []);
    } catch (error) {
      console.error("Failed to fetch GL settings", error);
      setGlSettings([]);
    }
  }, [BASE_URL, COMPANY_CODE]);

  useEffect(() => {
    fetchGLSettings();
  }, [fetchGLSettings]);

  const getINAccounts = (gls) => {
    const findAcc = (code) =>
      gls.find((x) => x.Scrn_code === code)?.ACCOUNT?.trim() || "########";

    const stockAccount = findAcc("IN-STK-C");

    return {
      debitAcc: stockAccount,
      creditAcc: stockAccount,
    };
  };

  useEffect(() => {
    if (!glSettings.length) return;

    const { debitAcc, creditAcc } = getINAccounts(glSettings);

    setPurchaseInvoiceData((prev) => ({
      ...prev,
      drAccount: debitAcc,
      crAccount: creditAcc,
    }));
  }, [glSettings, setPurchaseInvoiceData]);

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4">
        {/* Section 1 - Production Info */}
        <div className="lg:col-span-4 col-span-1 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-sm text-gray-600">Production No:</span>
              <span className="text-red-500 font-semibold">
                {productionData?.documentNo}
              </span>
            </div>
            <TextField
              label="Date"
              type="date"
              variant="outlined"
              size="small"
              value={productionData?.date}
              // onChange={(e) => handleFieldChange("date", e.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
          </div>
          <div className="flex items-center gap-4">
            <TextField
              label="Estimation Number"
              variant="outlined"
              size="small"
              value={productionData?.estimationNumber}
              fullWidth
            />

            <TextField
              label="WO No"
              variant="outlined"
              size="small"
              value={productionData?.woNo}
              fullWidth
            />
          </div>
          <div className="p-3 bg-gray-100 flex justify-between rounded-lg">
            <div>
              <span className="text-sm text-gray-600">Credit A/C:</span>{" "}
              <span className="font-bold text-orange-600">
                {productionData?.crAccount || "######"}
              </span>
            </div>
            <div>
              <span className="text-sm text-gray-600">Debit A/C:</span>
              <span className="font-bold text-green-600">
                {productionData?.drAccount || "#####"}
              </span>
            </div>
          </div>
        </div>

        {/* Section 2 - Estimation & WO */}
        <div className="lg:col-span-4 col-span-1 flex flex-col gap-4">
          <TextField
            label="Product Code"
            variant="outlined"
            size="small"
            value={productionData?.productCode}
            // // onChange={(e) => handleFieldChange("productCode", e.target.value)}
            fullWidth
          />

          <TextField
            label="Product Description"
            variant="outlined"
            size="small"
            value={productionData?.productDescription}
            fullWidth
            multiline
            rows={2}
          />
        </div>

        {/* Section 3 - Production Details & Tracking */}
        <div className="lg:col-span-4 col-span-1 flex flex-col gap-4">
          <div className="flex gap-4">
            <TextField
              label="Production Qty"
              variant="outlined"
              size="small"
              type="number"
              value={productionData?.productionQty}
              fullWidth
              InputProps={{
                readOnly: true,
              }}
            />
            <TextField
              label="Unit Cost"
              variant="outlined"
              size="small"
              type="number"
              value={productionData?.unitCost ?? ""}
              onChange={(e) => {
                const val = Number(e.target.value || 0);
                setPurchaseInvoiceData((prev) => ({ ...prev, unitCost: val }));
                if (setUnitCostManual) setUnitCostManual(true);
              }}
              fullWidth
              InputProps={{
                readOnly: true,
              }}
            />
          </div>
          <div className="flex gap-4">
            <TextField
              label="Track History Code"
              variant="outlined"
              size="small"
              value={productionData?.trackHistoryCode}
              fullWidth
            />

            <TextField
              label="Track ID"
              variant="outlined"
              size="small"
              value={productionData?.trackId}
              // onChange={(e) => handleFieldChange("trackId", e.target.value)}
              fullWidth
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductionGeneral;

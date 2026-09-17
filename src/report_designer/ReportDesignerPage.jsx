import React from 'react';

export default function ReportDesignerPage() {
  const erpApiUrl = "https://cubixweberp.com:213/api/CRMStockReport/SUNRISEWEB/STK_MAIN_QTY_COST_ASON/2026-08-20/-/-/-/-/All/-/1/1000"; // Your ERP API
  const designerUrl = `http://localhost:5144/api/reports/designer?apiUrl=${encodeURIComponent(erpApiUrl)}`;

  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <iframe
        src={designerUrl}
        title="FastReport Designer"
        style={{ width: '100%', height: '100%', border: 'none' }}
      />
    </div>
  );
}
const vatReportData = {
    // --- General Info (Placeholders + TRN/Name/Address from image source structure) ---
    generalInfo: {
      trn: '1000000000123456', // Placeholder
      taxableCompanyName: 'EXAMPLE TRADING LLC', // Placeholder
      companyAddress: 'Unit 101, Business Tower, Dubai, UAE', // Placeholder
      vatReturnPeriod: 'Q3 2025', // Placeholder
      vatReturnDueDate: '30/10/2025', // Placeholder
      taxYearEnd: '31/12/2024', // Placeholder
    },
  
    // --- VAT on Sales and All Other Outputs (Table 1) ---
    outputVat: [
      { no: '1.A', category: 'Standard rate supplies in Abu Dhabi', amount: '0.00', vatAmount: '0.00', adjustment: '0.00' },
      { no: '1.B', category: 'Standard rate supplies in Dubai', amount: '61,038,671.87', vatAmount: '3,321,643.35', adjustment: '0.00' },
      { no: '1.C', category: 'Standard rate supplies in Sharjah', amount: '0.00', vatAmount: '0.00', adjustment: '0.00' },
      { no: '1.D', category: 'Standard rate supplies in Ajman', amount: '0.00', vatAmount: '0.00', adjustment: '0.00' },
      { no: '1.E', category: 'Standard rate supplies in Umm Al Quwain', amount: '0.00', vatAmount: '0.00', adjustment: '0.00' },
      { no: '1.F', category: 'Standard rate supplies in Ras Al Khaimah', amount: '0.00', vatAmount: '0.00', adjustment: '0.00' },
      { no: '1.G', category: 'Standard rate supplies in Fujairah', amount: '0.00', vatAmount: '0.00', adjustment: '0.00' },
      { no: '2', category: 'Tax Refunds provided to Tourists under the Tax Refunds for Tourists Scheme*', amount: '0.00', vatAmount: '0.00', adjustment: '0.00' },
      { no: '3', category: 'Supplies subject to the reverse charge provisions*', amount: '0.00', vatAmount: '0.00', adjustment: '0.00' },
      { no: '4', category: 'Zero rated supplies*', amount: '3,027,193.65', vatAmount: '0.00', adjustment: '0.00' },
      { no: '5', category: 'Exempt supplies*', amount: '0.00', vatAmount: '0.00', adjustment: '0.00' }, // Added '0.00' for Amount (Blank in source)
      { no: '6', category: 'Goods imported into the UAE*', amount: '21,864,581.86', vatAmount: '1,030,123.79', adjustment: '0.00' },
      { no: '7', category: 'Adjustments to goods imported into the UAE*', amount: '0.00', vatAmount: '0.00', adjustment: '0.00' },
      { no: '8', category: 'Totals', amount: '85,950,436.88', vatAmount: '4,421,620.15', adjustment: '' },
    ],
  
    // --- VAT on Expenses and All Other Inputs (Table 2) ---
    inputVat: [
      { no: '9', category: 'Standard rated Expenses *', amount: '8,018,075.40', vatAmount: '3,237,225.81' },
      { no: '10', category: 'Supplies subject to the reverse charge provisions *', amount: '21,875,574.87', vatAmount: '1,104,117.80' },
      { no: '11', category: 'Totals*', amount: '29,893,650.27', vatAmount: '4,401,343.81' },
    ],
  
    // --- Net VAT Due ---
    netVatDue: {
      totalDueTax: '4,421,620.15',
      totalRecoverableTax: '4,401,343.81',
      payableTax: '20,276.34',
      excessRefundRequest: 'Do you wish to request a refund for the above amount of excess recoverable tax',
    },
  
    // --- Declaration ---
    declaration: {
      profitMarginSchemeApplied: true,
      declarationText: 'I declare all the information provided is true, accurate and complete to the best of my knowledge and belief',
      
      // --- Signatory Details (Placeholders) ---
      nameInEnglish: 'Ahmed Al Marzooqi',
      phoneCountryCode: '+971',
      phoneNumber: '501234567',
      dateOfSubmission: '29/10/2025',
      emailAddress: 'ahmed.m@example.com',
    }
  };

  export default vatReportData
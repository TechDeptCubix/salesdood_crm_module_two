import React from "react";
import { PDFViewer, PDFDownloadLink } from "@react-pdf/renderer";
import StatementDocument from "./StatementDocument";
import { useLocation, useNavigate } from "react-router-dom";
import StatementAgeingDocument from "./StatementAgeingDocument";

const StatementAgeingPreview = ({
  statementDataFromAPI,
  handleCloseStatement,
}) => {
  const location = useLocation();
  // const statementDataFromAPI = location.state?.statementData || [];
  console.log("statementDataFromAPI in print:", statementDataFromAPI);
  const limitedData = statementDataFromAPI?.apiData?.slice(0, 1000) || [];
  console.log("limitedData:", limitedData);

  // // Mock data
  const statementData = {
    period: "Nov 01 2022 – Nov 05 2022",
    customer: {
      name: "Andrea Pitatini",
      address: "East Low",
      city: "City, Country - Zip",
    },
    account: {
      holder: "Nick Jonas",
      iban: "GB00P0556666HH92922",
      currency: "GBP",
    },
    summary: {
      opening: "GBP 500.00",
      closing: "GBP 10618.00",
    },
    transactions: [
      {
        date: "26/02/2024 03:08 PM",
        party: "Monzo (CLR8999559595)",
        type: "debit",
        amount: "GBP 4000",
        balance: "GBP 8000.00",
      },
      {
        date: "26/02/2024 03:08 PM",
        party: "Monzo (CLR8999559595)",
        type: "credit",
        amount: "GBP 2000",
        balance: "GBP 10000.00",
      },
      {
        date: "26/02/2024 03:08 PM",
        party: "Monzo (CLR8999559595)",
        type: "credit",
        amount: "GBP 2000",
        balance: "GBP 12000.00",
      },
    ],
  };

  const navigate = useNavigate();

  // const onBack=()=>{
  //   navigate('/statements')
  // }

  return (
    <div className="mx-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold my-4">Statement Ageing Preview</h2>
        <button
          className="text-white px-2 py-1 rounded  bg-gray-800 hover:bg-black "
          // onClick={onBack}
          onClick={handleCloseStatement}
        >
          Back
        </button>
      </div>

      <div className="flex flex-col items-center h-screen">
        {/* PDF Viewer */}
        <div className="w-full h-screen border border-gray-300 mb-4">
          <PDFViewer width="100%" height="100%">
            <StatementAgeingDocument
              statement={statementData}
              statementDataFromAPI={limitedData}
              accountData={statementDataFromAPI}
            />
          </PDFViewer>
        </div>

        {/* Download Button */}
        <div className="mt-4 mb-6">
          <PDFDownloadLink
            document={
              <StatementAgeingDocument
                statement={statementData}
                statementDataFromAPI={limitedData}
              />
            }
            fileName="statement.pdf"
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            {({ loading }) => (loading ? "Loading..." : "Download Statement")}
          </PDFDownloadLink>
        </div>
      </div>
    </div>
  );
};

export default StatementAgeingPreview;

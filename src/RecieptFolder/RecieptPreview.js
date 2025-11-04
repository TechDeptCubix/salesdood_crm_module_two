import React from "react";
import { PDFViewer, PDFDownloadLink } from "@react-pdf/renderer";
import { useLocation, useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import RecieptDocument from "./RecieptDocument";


const RecieptPreview = () => {
  // const location = useLocation();
  // const statementDataFromAPI = location.state?.statementData || [];
  const statementDataFromAPI = [];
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

  const onBack = () => {
    navigate("/reciept");
  };

  return (
    <div className="mx-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-normal my-4">Receipt Print Preview</h2>
        <button
          onClick={onBack} // replace with your back handler (e.g., navigate(-1))
          className="mb-3 relative bg-gray-600 text-white font-medium text-[17px] px-2 py-[0.25em] pl-3 h-[1.8em] rounded-[0.9em] flex items-center overflow-hidden cursor-pointer group"
        >
          <span className="mr-10">Back</span>
          <div className="absolute right-[0.3em] bg-white h-[1.4em] w-[1.4em] rounded-[0.7em] flex items-center justify-center transition-all duration-300 group-hover:w-[calc(100%-0.6em)] active:scale-95">
            <FaArrowLeft className="text-gray-600" />
          </div>
        </button>
      </div>

      <div className="flex flex-col items-center h-screen">
        {/* PDF Viewer */}
        <div className="w-full h-screen border border-gray-300 mb-4">
          <PDFViewer width="100%" height="100%">
            <RecieptDocument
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
              <RecieptDocument
                statement={statementData}
                statementDataFromAPI={statementDataFromAPI}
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

export default RecieptPreview;

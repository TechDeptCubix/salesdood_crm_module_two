import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Box } from "@mui/material";
import StatementPanel from "./StatementPanel";
import StatementTable from "./StatementTable";
import OutstandingTable from "./OutstandingTable";
import AgeingTable from "./AgeingTable";
import GroupStatementTable from "./GroupStatementTable";
import { useLocation } from "react-router-dom";

const Statements = () => {
  const [fromDate, setFromDate] = useState(null);
  const [soNumber, setSONumber] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [value, setValue] = useState(0);
  const [statementDataMain, setStatementDataMain] = useState(null);
  const [outstandingStatementDataMain, setOutstandingStatementDataMain] =
    useState(null);
  const [ageingStatementDataMain, setAgeingStatementDataMain] = useState(null);
  const [showAccountStatement, setShowAccountStatement] = useState(false);
  const [showOutstandingStatement, setShowOutstandingStatement] =
    useState(false);
  const [showAgeingStatement, setShowAgeingStatement] = useState(false);
  const [isGroup, setIsGroup] = useState(false);
  const location = useLocation();
  const [initialAccountData, setInitialAccountData] = useState(null);

  useEffect(() => {
    console.log("IsGroup: in statement parent", isGroup);
    // console.log('setIsGroup: in statement parent',setIsGroup)
  }, [isGroup]);

  useEffect(() => {
    const soNo = location.state?.soNo;
    const accountCode = location.state?.accountCode;
    const accountName = location.state?.accountName;
    const accountBalance = location.state?.accountBalance;
    console.log("Account from navigation:", {
      accountCode,
      accountName,
      accountBalance,
    });
    if (accountCode) {
      setInitialAccountData({
        ACCOUNT: accountCode,
        DESCRIPTION: accountName,
        BALANCE: accountBalance,
      });
    }

    console.log("soNo:", soNo);
    setSONumber(soNo);
    if (soNo) {
      //
    }
  }, [location.state]);

  function CustomTabPanel(props) {
    const { children, value, index, ...other } = props;
    return (
      <div
        role="tabpanel"
        hidden={value !== index}
        id={`simple-tabpanel-${index}`}
        aria-labelledby={`simple-tab-${index}`}
        {...other}
      >
        {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
      </div>
    );
  }

  CustomTabPanel.propTypes = {
    children: PropTypes.node,
    index: PropTypes.number.isRequired,
    value: PropTypes.number.isRequired,
  };

  const handleStatementsData = (data) => {
    setStatementDataMain(data);
    setShowAccountStatement(true);
    setShowOutstandingStatement(false);
    setShowAgeingStatement(false);
  };

  const handleOutstandingStatementsData = (data) => {
    setOutstandingStatementDataMain(data);
    setShowAccountStatement(false);
    setShowOutstandingStatement(true);
    setShowAgeingStatement(false);
  };

  const handleAgeingStatementsData = (data) => {
    setAgeingStatementDataMain(data);
    setShowAccountStatement(false);
    setShowOutstandingStatement(false);
    setShowAgeingStatement(true);
  };

  // helper: render empty skeleton table
  const renderEmptyTable = () => (
    <table className="min-w-full h-[79vh] table-auto border-collapse mx-2">
      <thead className="bg-gray-100 sticky top-0 z-10">
        <tr>
          <th className="border pl-1 text-sm text-left w-[125px] font-normal">
            Date
          </th>
          <th className="border pl-1 text-sm text-left font-normal">Type</th>
          <th className="border pl-1 text-sm text-left w-[125px] font-normal">
            Ref
          </th>
          <th className="border pl-1 text-sm text-left font-normal">
            Description
          </th>
          <th className="border pl-1 text-sm text-left font-normal">Debit</th>
          <th className="border pl-1 text-sm text-left font-normal">Credit</th>
          <th className="border pl-1 text-sm text-left font-normal">Balance</th>
        </tr>
      </thead>
      <tbody className="bg-white h-full ">
        {Array.from({ length: 15 }, (_, index) => (
          <tr key={index} className="h-8">
            <td className="border">&nbsp;</td>
            <td className="border">&nbsp;</td>
            <td className="border">&nbsp;</td>
            <td className="border">&nbsp;</td>
            <td className="border">&nbsp;</td>
            <td className="border">&nbsp;</td>
            <td className="border">&nbsp;</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div className="min-h-screen m-2">
      <h2 className="text-xl font-normal mb-4">Financial Statements</h2>
      <div className="flex justify-between items-start ">
        <div className="w-[400px] ml-2 bg-[#ECF6FE] shadow-md shadow-blue-400/50 rounded-lg py-4 pl-4 pr-6">
          <StatementPanel
            onStatementDataFetched={handleStatementsData}
            onOutstandingStatementDataFetched={handleOutstandingStatementsData}
            onAgeingStatementDataFetched={handleAgeingStatementsData}
            isGroup={isGroup}
            setIsGroup={setIsGroup}
            initialAccountData={initialAccountData}
          />
        </div>

        <div className="flex-1 overflow-x-auto mx-4">
          {showAccountStatement ? (
            statementDataMain && statementDataMain.length > 0 ? (
              isGroup ? (
                <GroupStatementTable tableData={statementDataMain} />
              ) : (
                <StatementTable tableData={statementDataMain} 
                initialAccountData={initialAccountData} />
              )
            ) : (
              renderEmptyTable()
            )
          ) : showOutstandingStatement ? (
            outstandingStatementDataMain &&
            outstandingStatementDataMain.length > 0 ? (
              <OutstandingTable tableData={outstandingStatementDataMain} />
            ) : (
              renderEmptyTable()
            )
          ) : showAgeingStatement ? (
            ageingStatementDataMain && ageingStatementDataMain.length > 0 ? (
              <AgeingTable tableData={ageingStatementDataMain} />
            ) : (
              renderEmptyTable()
            )
          ) : (
            renderEmptyTable()
          )}
        </div>
      </div>
    </div>
  );
};

export default Statements;

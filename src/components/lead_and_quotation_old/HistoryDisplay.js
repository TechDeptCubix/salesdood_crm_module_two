import React, { useEffect, useState } from "react";
import Tooltip from "@mui/material/Tooltip";
import axios from "axios";
import { format } from "date-fns";
import useApi from "../../hooks/useApi";
import { API_PATHS } from "../../utils/constants";

const HistoryDisplay = ({ selectedLead, activityEntry, rows2 }) => {
  const COMPANY_CODE = localStorage.getItem("companyCode");
  const [rows, setRows] = useState([]);

  const [fullHistoryOfStatusChange, setFullHistoryOfStatusChange] =
    useState(null);

  useEffect(() => {
    if (selectedLead) {
      callApiToGetFullHistoryOfStatusChange();
    }
  }, [selectedLead]);

  useEffect(() => {
    if (activityEntry) {
      // Append activityEntry dynamically when it's set
      setRows((prevRows) => {
        const updatedRows = [...prevRows, activityEntry].sort(
          (a, b) => new Date(a.date) - new Date(b.date)
        );

        // Update local storage with the new timeline
        localStorage.setItem("leadsHistory", JSON.stringify(updatedRows));
        return updatedRows;
      });
    }
  }, [activityEntry]);

  const { request, loading, error } = useApi();
  const callApiToGetFullHistoryOfStatusChange = async () => {
    console.log("selectedLead History ", selectedLead);

    let compcode = COMPANY_CODE;
    let mode = "LEADTIMELINE";
    let task_owner_id = selectedLead.deptno;
    let task_id = selectedLead.lead_id;

    const apiUrl = `${API_PATHS[0].API_CONFIG}/api/CRMTaskHistoryList/${compcode}/${mode}/${task_owner_id}/${task_id}`;

    try {
      const response = await request({
        url: apiUrl,
        method: "GET",
        timeout: 5000,
      });
      setFullHistoryOfStatusChange(response);
    } catch (err) {}
  };

  return (
    <div>
      <h3 className="text-xl font-semibold my-4">Lead Timeline</h3>

      <div>
        {loading ? (
          <p>Loading...</p>
        ) : fullHistoryOfStatusChange &&
          fullHistoryOfStatusChange.length > 0 ? (
          fullHistoryOfStatusChange.map((item, index) => (
            <div key={index}>
              <p>{format(new Date(item.create_date), "yyyy-MM-dd")}</p>
              <p>{item.status}</p>
            </div>
          ))
        ) : (
          <p>No Data available</p>
        )}
      </div>
    </div>
  );
};

export default HistoryDisplay;

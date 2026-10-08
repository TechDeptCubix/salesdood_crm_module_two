import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import PhoneIcon from "@mui/icons-material/Phone";

import emptyListImage from "../../../assets/emptyList.png";
import { BASE_URL, companyCode } from "../../databaseName";

const PartsOpenJobCard = ({ onJobListCountChange }) => {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchQueryResult, setSearchQueryResult] = useState([]);
  const [technicianJobData, setTechnicianJobData] = useState([]);
  const [userType, setUserType] = useState("");
  const [loading, setLoading] = useState(true);
  const [emptyList, setEmptyList] = useState(false);

  const onOpenDetails = (jno) => {
    navigate(`/parts-open-jobcard-detail/${jno}`);
  };

  const getStatus = (card) => card.STATUS || card.Status || "UNKNOWN";

  const getStatusStyle = (status) => {
    switch (status?.toUpperCase()) {
      case "NEW":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "IN PROGRESS":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "READY":
        return "bg-blue-100 text-blue-700 border-blue-200";
      default:
        return "bg-gray-100 text-gray-600 border-gray-200";
    }
  };

  // ================== FETCH FUNCTIONS ==================
  const onSearchJobListAll = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST_TOISSUE&deptno=HO&JobNo=NA&searchKey=NA`
      );

      console.log("🔍 API Raw Response:", response.data); // ← Debugging

      const data = Array.isArray(response.data) ? response.data : [];
      
      const sortedData = [...data].sort((a, b) => 
        new Date(b.DATE || b.date) - new Date(a.DATE || a.date)
      );

      setSearchQueryResult(sortedData);
      onJobListCountChange?.(sortedData.length);
      setEmptyList(sortedData.length === 0);

    } catch (err) {
      console.error("❌ Error fetching jobs:", err);
      setSearchQueryResult([]);
      setEmptyList(true);
    } finally {
      setLoading(false);
    }
  };

  // ... (other functions remain same - getTechnicianJob, onSearchJobList, useEffects)

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) return;

    const userData = JSON.parse(currentUser);
    const userTypeData = userData?.userDataLogin?.[0]?.accessgrp?.toLowerCase();

    setUserType(userTypeData);

    if (userTypeData === "technician") {
      // getTechnicianJob(userData?.userName);
      onSearchJobListAll();
    } else if (["admin", "accounts"].includes(userTypeData)) {
      onSearchJobListAll();
    } else {
      setLoading(false);
    }
  }, []);
  // }, [onJobListCountChange]);

  // Search effect
  useEffect(() => {
    if (searchQuery.trim().length === 0) {
      onSearchJobListAll();
    } else {
      // your search function...
    }
  }, [searchQuery]);

  return (
    <div className="min-h-screen bg-gray-50 p-4 ">
      {/* Search Bar - Same as before */}

      <div className="max-w-4xl  mb-6">
        <div className="relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Search by Job No, Customer, or Vehicle..."
            className="w-full pl-12 pr-12 py-3.5 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <CloseIcon className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Job Cards */}
      <div className="space-y-4 grid grid-cols-3 gap-2">
        {loading && <div className="flex justify-center py-20">Loading...</div>}

        {!loading && emptyList && (
          <div className="text-center py-20">
            <img src={emptyListImage} alt="No jobs" className="mx-auto w-48 mb-6" />
            <h3 className="text-xl font-semibold">No Jobs Found</h3>
          </div>
        )}

        {/* ADMIN / ACCOUNTS VIEW */}
        {/* {["admin", "accounts"].includes(userType) && */}
          {searchQueryResult.map((card, index) => (
            <div
              key={card.Jno || index}
              onClick={() => onOpenDetails(card.Jno)}
              className="bg-white rounded-3xl shadow hover:shadow-xl transition-all cursor-pointer border border-gray-100 hover:border-blue-200"
            >
              <div className="p-5">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-600 text-white font-bold px-4 py-2 rounded-2xl text-lg">
                      #{card.Jno}
                    </div>
                    <span className={`px-4 py-1.5 text-xs font-semibold rounded-full border ${getStatusStyle(getStatus(card))}`}>
                      {getStatus(card)}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400">
                    {card.DATE ? new Date(card.DATE).toLocaleDateString() : ""}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm text-gray-500">Customer</p>
                    <p className="font-semibold text-lg">{card.Customer || "N/A"}</p>
                    <div className="flex items-center gap-2 mt-2 text-gray-600">
                      <PhoneIcon />
                      <span>{card.Mobile || "N/A"}</span>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Vehicle</p>
                    <p className="font-semibold">{card.Model || "N/A"}</p>
                    <p className="text-sm text-gray-600 font-mono">{card.Regno || "N/A"}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

export default PartsOpenJobCard;
import React, { useEffect, useState } from "react";
import { AiFillDelete } from "react-icons/ai";
import delete_Vector from "../../utils/delete_Vector.jpg";
import Drawer from "./Drawer";
import LeadStageModal from "../../modals/LeadStageModal";
import expand from "../../utils/expand.png";
import { useNavigate } from "react-router-dom";
import { useBreadcrumbs } from "../../modals/BreadcrumbsContext";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import { Link as RouterLink } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { format } from "date-fns";
import { LOST_LEADS, WON_LEADS } from "../../utils/constants";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Pagination from "./PaginationWithPages";

const QualifiedGrouped = ({
  stageMapping,
  deleteSelectedLeads,
  calculateAgedDays,
  filteredQualifiedLeadRows,
  selectedLeads,
  setSelectedLeads,
  rows,
  setRows,
  history,
}) => {
  const [showDrawer, setShowDrawer] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [showStageModal, setShowStageModal] = useState(false);
  const [discoveryLeads, setDiscoveryLeads] = useState(
    JSON.parse(localStorage.getItem("discoveryLeads")) || []
  );
  const [wonLeads, setWonLeads] = useState(WON_LEADS || []);
  const [lostLeads, setLostLeads] = useState(LOST_LEADS || []);
  const [currentPages, setCurrentPages] = useState({});
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const handleDelete = () => {
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
  };

  const openStatusModal = (lead) => {
    setSelectedLead(lead);
    setShowStageModal(true);
  };

  const closeStatusModal = () => {
    setShowStageModal(false);
  };

  const groupedQualifiedLeads = filteredQualifiedLeadRows?.reduce(
    (groups, lead) => {
      const stage = lead.stage || "new";
      if (!groups[stage]) {
        groups[stage] = [];
      }
      groups[stage].push(lead);
      return groups;
    },
    {}
  );

  const viewLead = (id) => {
    const lead = groupedQualifiedLeads.new.find((lead) => lead.lead_id === id);
    setSelectedLead(lead);
    setShowDrawer(true);
  };

  useEffect(() => {
    // Initialize currentPages for each stage
    const initialPages = Object.keys(groupedQualifiedLeads).reduce(
      (acc, stage) => {
        acc[stage] = 1; // Start at page 1 for each stage
        return acc;
      },
      {}
    );
    setCurrentPages(initialPages);
  }, [filteredQualifiedLeadRows]);

  const updateStageToWon = (leadId) => {
    const leadToMoveWon = rows.find((row) => row.lead_id === leadId);
    if (!leadToMoveWon) return;
    const currentTimestamp = new Date().toISOString();
    const statusChangeTimeline = {
      date: currentTimestamp,
      activity: "Stage changed to Won",
    };
    const updatedQualifiedLeadWon = {
      ...leadToMoveWon,
      stage: "won",
      timeline: Array.isArray(leadToMoveWon.timeline)
        ? [...leadToMoveWon.timeline, statusChangeTimeline]
        : [statusChangeTimeline],
    };
    setRows((prevRows) => {
      const updatedRows = prevRows.filter((row) => row.lead_id !== leadId);
      return updatedRows;
    });
    const updatedWonLeads = [...wonLeads, updatedQualifiedLeadWon];
    setWonLeads(updatedWonLeads);
    localStorage.setItem("wonLeads", JSON.stringify(updatedWonLeads));
    setShowStageModal(false);
  };

  const updateStageToLost = (leadId) => {
    const leadToMoveLost = rows.find((row) => row.lead_id === leadId);
    if (!leadToMoveLost) return;
    const updatedQualifiedLeadLost = { ...leadToMoveLost, stage: "lost" };
    setRows((prevRows) => {
      const updatedRows = prevRows.filter((row) => row.lead_id !== leadId);
      return updatedRows;
    });
    const updatedLostLeads = [...lostLeads, updatedQualifiedLeadLost];
    setLostLeads(updatedLostLeads);
    localStorage.setItem("lostLeads", JSON.stringify(updatedLostLeads));
    setShowStageModal(false);
  };

  const updateLeadStage = (leadId, newStage) => {
    setRows((prevRows) => {
      const updatedRows = prevRows.map((row) =>
        row.lead_id === leadId ? { ...row, stage: newStage } : row
      );
      return updatedRows;
    });
    closeStatusModal();
  };

  const stageOrder = [
    "new",
    "discovery",
    "proposal",
    "negotiation",
    "won",
    "lost",
  ];

  const { showBreadcrumbs, setShowBreadcrumbs } = useBreadcrumbs();
  const [filteredQualifiedGroupedRows, setFilteredQualifiedGroupedRows] =
    useState({});
  const [qualifiedLeads, setQualifiedLeads] = useState([]);

  useEffect(() => {
    const grouped = qualifiedLeads?.reduce((acc, lead) => {
      if (!acc[lead.stage]) acc[lead.stage] = [];
      acc[lead.stage].push(lead);
      return acc;
    }, {});
    const sortedGroupedQualifiedLeads = Object.keys(grouped ?? {})
      .sort((a, b) => stageOrder.indexOf(a) - stageOrder.indexOf(b))
      ?.reduce((sorted, key) => {
        sorted[key] = grouped[key];
        return sorted;
      }, {});
    setFilteredQualifiedGroupedRows(sortedGroupedQualifiedLeads);
  }, [rows]);

  const navigate = useNavigate();
  const [quoteLeadId, setQuoteLeadId] = useState("");

  const handleQuoteButtonClick = (leadId) => {
    setQuoteLeadId(leadId);
    navigate(`/qualifiedLeadsTable/quoteLead/${leadId}`);
    if (setShowDrawer) setShowDrawer(false);
    setShowBreadcrumbs(true);
  };

  const handleInputChange = (e, field) => {
    setSelectedLead((prevLead) => ({
      ...prevLead,
      [field]: e.target.value,
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    const updatedLead = { ...selectedLead };
    const allLeads = Object.values(filteredQualifiedGroupedRows).flat();
    const originalLead = allLeads.find((lead) => lead.id === selectedLead.id);
    if (!originalLead) {
      console.error("Original lead not found.");
      return;
    }
    let isChanged = false;
    const updatedHistory = [...(updatedLead.history || [])];
    Object.keys(updatedLead).forEach((field) => {
      const oldValue = originalLead[field];
      const newValue = updatedLead[field];
      if (oldValue !== newValue) {
        updatedHistory.push({
          date: new Date().toISOString(),
          activity: `Field "${field}" updated`,
          note: `Changed from "${oldValue}" to "${newValue}"`,
        });
        isChanged = true;
      }
    });
    if (isChanged) {
      updatedLead.history = updatedHistory;
    }
    const updatedGroupedLeads = { ...filteredQualifiedGroupedRows };
    Object.keys(updatedGroupedLeads).forEach((stage) => {
      updatedGroupedLeads[stage] = updatedGroupedLeads[stage].map((lead) =>
        lead.id === selectedLead.id ? updatedLead : lead
      );
    });
    setFilteredQualifiedGroupedRows(updatedGroupedLeads);
    setShowDrawer(false);
  };

  const location = useLocation();
  const selectedQuotationDate = location.state?.formattedDate || "";
  const isQuotationRoute = location.pathname.includes("quoteLead");

  const splitText = (stringReceived) => {
    let n = 10;
    let insertChar = "\n";
    let outputString = stringReceived.split(",");
    return outputString;
  };

  const arrangeSalesPersonNameArray = (arrayToBeOrdered) => {
    let newArray = arrayToBeOrdered.map((textToBeEdited) => {
      if (textToBeEdited.includes("@")) {
        return "Email : " + textToBeEdited;
      } else if (!isNaN(textToBeEdited.replace(/\s/g, ""))) {
        return "Mob : " + textToBeEdited;
      } else {
        return textToBeEdited;
      }
    });
    let mobObject = newArray.filter((itemFilter) => {
      return itemFilter.includes("Mob");
    });
    let emailObject = newArray.filter((itemFilter) => {
      return itemFilter.includes("@");
    });
    let nameObject = newArray.filter((itemFilter) => {
      return !itemFilter.includes("@") && !itemFilter.includes("Mob");
    });
    return [nameObject, mobObject, emailObject];
  };

  const handlePageChange = (stage, page) => {
    setCurrentPages((prev) => ({
      ...prev,
      [stage]: page,
    }));
  };

  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    // Reset to first page for all stages when items per page changes
    setCurrentPages((prev) =>
      Object.keys(prev).reduce((acc, stage) => {
        acc[stage] = 1;
        return acc;
      }, {})
    );
  };

  return (
    <div className="w-full overflow-x-auto">
      {selectedLeads?.length > 0 && (
        <div className="mb-2">
          <button
            onClick={handleDelete}
            className="bg-red-500 text-white px-2 py-2 rounded mr-2"
            disabled={selectedLeads?.length === 0}
          >
            <AiFillDelete size={18} />
          </button>
        </div>
      )}
      {Object.entries(groupedQualifiedLeads).map(([stage, leads]) => {
        const totalPages = Math.ceil(leads.length / itemsPerPage);
        const currentPage = currentPages[stage] || 1;
        const startIndex = (currentPage - 1) * itemsPerPage;
        const paginatedLeads = leads.slice(
          startIndex,
          startIndex + itemsPerPage
        );
        return (
          <div key={stage} className="mb-6 w-full ">
            <div className="flex justify-between items-center mb-2 ">
              <h2 className="lg:text-lg font-thin mb-2">
                {stageMapping[stage] || stage} Leads ({leads?.length})
              </h2>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                itemsPerPage={itemsPerPage}
                itemsPerPageOptions={[10, 25, 50, 100]}
                totalItems={leads.length}
                handlePageChange={(page) => handlePageChange(stage, page)}
                handleItemsPerPageChange={handleItemsPerPageChange}
                variant="full" // or "compact"
              />
            </div>
            <div className=" overflow-x-auto  " style={{ minHeight: "220px" }}>
              <table className="min-w-full border-collapse border border-gray-200">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="shadow-sm px-1 py-0.5 text-left">
                      <input
                        type="checkbox"
                        className="rounded border border-sm shadow"
                        onChange={(e) =>
                          setSelectedLeads(
                            e.target.checked
                              ? paginatedLeads.map((row) => row.lead_id)
                              : selectedLeads.filter(
                                  (id) =>
                                    !leads.some((row) => row.lead_id === id)
                                )
                          )
                        }
                        checked={
                          paginatedLeads.length > 0 &&
                          paginatedLeads.every((row) =>
                            selectedLeads.includes(row.lead_id)
                          )
                        }
                      />
                    </th>
                    <th className="shadow-sm px-1 py-0.5 text-left font-normal">
                      Lead ID
                    </th>
                    <th
                      className="shadow-sm px-1 py-0.5 text-left font-normal"
                      style={{ whiteSpace: "nowrap" }}
                    >
                      Date
                    </th>
                    <th className="shadow-sm px-1 py-0.5 text-left font-normal">
                      SalesPerson
                    </th>
                    <th className="shadow-sm px-1 py-0.5 text-left font-normal">
                      Customer / Organization
                    </th>
                    <th className="shadow-sm px-1 py-0.5 text-left font-normal">
                      Stage
                    </th>
                    <th className="shadow-sm px-1 py-0.5 text-left font-normal">
                      Project
                    </th>
                    <th className="shadow-sm px-1 py-0.5 text-left font-normal">
                      Contact Person
                    </th>
                    <th className="shadow-sm px-1 py-0.5 text-left font-normal">
                      Title
                    </th>
                    <th className="shadow-sm px-1 py-0.5 text-left font-normal">
                      Email
                    </th>
                    <th className="shadow-sm px-1 py-0.5 text-left font-normal">
                      Phone
                    </th>
                    <th className="shadow-sm px-1 py-0.5 text-left font-normal">
                      Entry Location
                    </th>
                    <th className="shadow-sm px-1 py-0.5 text-left font-normal">
                      Probability
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {paginatedLeads.map((row) => (
                    <tr
                      key={row.lead_id}
                      className={`${
                        selectedLeads.includes(row.lead_id) ? "bg-blue-100" : ""
                      }`}
                    >
                      <td className="shadow-sm px-1 py-0.5 text-left">
                        <div className="flex justify-between items-center">
                          <input
                            type="checkbox"
                            className="rounded border border-sm"
                            checked={selectedLeads.includes(row.lead_id)}
                            onChange={() =>
                              setSelectedLeads((prev) =>
                                prev.includes(row.lead_id)
                                  ? prev.filter((id) => id !== row.lead_id)
                                  : [...prev, row.lead_id]
                              )
                            }
                          />
                          {row?.Cnt > 0 && (
                            <div className="w-1 h-1 bg-green-500 text-xs p-1 rounded-lg"></div>
                          )}
                        </div>
                      </td>
                      <td className="shadow-sm px-1 py-0.5">{row.lead_id}</td>
                      <td
                        className="shadow-sm px-1 py-0.5"
                        style={{ whiteSpace: "nowrap" }}
                      >
                        {format(row.lead_entryTime, "dd-MM-yyyy")}
                      </td>
                      <td className="shadow-sm px-1 py-0.5">
                        {row.lead_salespersonName
                          ? arrangeSalesPersonNameArray(
                              splitText(row.lead_salespersonName)
                            )[0] || "--"
                          : "--"}
                      </td>
                      <td className="shadow-sm px-1 py-0.5">
                        <div className="flex items-start justify-between gap-2">
                          {row.lead_organization}
                          {row.lead_teamid !== "0" && (
                            <div
                              style={{
                                backgroundColor: "#000000",
                                borderRadius: "17px",
                                padding: "2px 10px",
                                color: "#ffffff",
                                fontSize: "12px",
                              }}
                            >
                              {row.lead_teamid}
                            </div>
                          )}
                          <div className="flex items-center justify-center gap-2">
                            <img
                              onClick={() => viewLead(row.lead_id)}
                              src={expand}
                              alt="expand-icon"
                              className="w-4 h-4 cursor-pointer"
                            />
                            <div className="text-xs font-thin bg-gray-400 px-0.5 rounded-lg text-white p-0.5 text-center">
                              {calculateAgedDays(row.lead_entryTime)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="shadow-sm px-1 py-0.5 cursor-pointer">
                        {row.lead_stage && (
                          <button
                            className={`w-full text-white text-center p-1 rounded ${
                              row.lead_stage === "new"
                                ? "bg-yellow-500"
                                : row.lead_stage === "discovery"
                                ? "bg-teal-500"
                                : row.lead_stage === "proposal"
                                ? "bg-sky-500"
                                : row.lead_stage === "negotiation"
                                ? "bg-orange-600"
                                : row.lead_stage === "won"
                                ? "bg-green-600"
                                : row.lead_stage === "lost"
                                ? "bg-red-600"
                                : "bg-blue-500"
                            }`}
                            onClick={() => openStatusModal(row)}
                          >
                            {stageMapping[row.lead_stage] || row.lead_stage}
                          </button>
                        )}
                      </td>
                      <td className="shadow-sm px-1 py-0.5">
                        {row.lead_CampaignId}
                      </td>
                      <td className="shadow-sm px-1 py-0.5">
                        {row.lead_primarycontact}
                      </td>
                      <td className="shadow-sm px-1 py-0.5">
                        {row.lead_primarycontacttitle}
                      </td>
                      <td className="shadow-sm px-1 py-0.5">
                        {row.lead_email}
                      </td>
                      <td className="shadow-sm px-1 py-0.5 text-center">
                        {row.lead_phone}
                      </td>
                      <td className="shadow-sm px-1 py-0.5">
                        {row.lead_assignedto?.length > 0 ? (
                          <a
                            href={`http://maps.google.com/?q=${row.lead_assignedto}`}
                          >
                            View
                          </a>
                        ) : (
                          ""
                        )}
                      </td>
                      <td className="shadow-sm px-1 py-0.5 text-center">
                        {row.lead_probability}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                itemsPerPage={itemsPerPage}
                itemsPerPageOptions={[10, 25, 50, 100]}
                totalItems={leads.length}
                handlePageChange={(page) => handlePageChange(stage, page)}
                handleItemsPerPageChange={handleItemsPerPageChange}
                variant="compact" // or "compact"
              />
            </div>
            {showDeleteModal && selectedLeads.length > 0 && (
              <div className="fixed inset-0 z-50 flex justify-center items-center">
                <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full text-center relative">
                  <div className="flex justify-center mb-2">
                    <img
                      src={delete_Vector}
                      alt="Delete Icon"
                      className="w-1/2 h-auto max-w-xs"
                    />
                  </div>
                  <button
                    className="absolute top-6 right-8 text-gray-500 hover:text-black"
                    onClick={closeDeleteModal}
                  >
                    ✖
                  </button>
                  <div className="text-xl font-semibold text-black">
                    {selectedLeads?.length === 1
                      ? "Lead Selected"
                      : "Leads Selected"}
                  </div>
                  <div className="text-gray-700 mb-6">
                    {selectedLeads?.length === 1 ? (
                      <span className="font-bold">
                        Are you sure you want to delete?
                      </span>
                    ) : (
                      <span className="font-bold">
                        Are you sure you want to delete {selectedLeads?.length}{" "}
                        leads?
                      </span>
                    )}
                  </div>
                  <div className="flex justify-center space-x-4">
                    <button
                      className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                      onClick={deleteSelectedLeads}
                    >
                      Delete
                    </button>
                    <button
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                      onClick={closeDeleteModal}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
            {showStageModal && selectedLead && (
              <LeadStageModal
                closeStatusModal={closeStatusModal}
                updateStageToWon={updateStageToWon}
                updateStageToLost={updateStageToLost}
                selectedLead={selectedLead}
                updateLeadStage={updateLeadStage}
              />
            )}
            <Drawer
              showDrawer={showDrawer}
              setShowDrawer={setShowDrawer}
              selectedLead={selectedLead}
              handleInputChange={handleInputChange}
              handleSave={handleSave}
              rows={rows}
              setRows={setRows}
              leadsWithHistory={history}
              stageMapping={stageMapping}
              handleQuoteButtonClick={handleQuoteButtonClick}
              setShowBreadcrumbs={setShowBreadcrumbs}
            />
          </div>
        );
      })}
    </div>
  );
};

export default QualifiedGrouped;

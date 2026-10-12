export { getPortfolioSummary } from "./propertyTools";
export { getExpiringContracts } from "./contractTools";
export { getTenants } from "./tenantTools";
export { getOverdueTenants, getOutstandingReceivables } from "./rentTools";
export { getOverdueMaintenance } from "./maintenanceTools";
export { getUpcomingPreventiveMaintenance } from "./preventiveMaintenanceTools";
export { getBuildingMaintenanceCosts, getBuildingSummary } from "./portfolioTools";
export { compareMaintenanceCosts, getDailyPropertyInsights } from "./insightTools";

export const aiToolRegistry = [
  {
    name: "getPortfolioSummary",
    description: "Returns an overall property portfolio summary including total properties, units, occupancy rate, active contracts, monthly rent, overdue receivables, and open maintenance requests.",
    parameters: {},
  },
  {
    name: "getExpiringContracts",
    description: "Returns contracts expiring within a specified number of days. Useful for answering questions about upcoming contract renewals.",
    parameters: {
      days: { type: "number", description: "Number of days to look ahead (default: 60)", default: 60 },
    },
  },
  {
    name: "getTenants",
    description: "Returns tenant information, optionally filtered by building. Includes tenant name, contact details, unit, and status.",
    parameters: {
      buildingId: { type: "string", description: "Optional building ID to filter tenants by", required: false },
    },
  },
  {
    name: "getOverdueTenants",
    description: "Returns tenants with overdue rent payments, aggregated by tenant. Shows total outstanding amounts and overdue days.",
    parameters: {},
  },
  {
    name: "getOverdueMaintenance",
    description: "Returns maintenance requests that require attention (OPEN, ASSIGNED, IN_PROGRESS, or ON_HOLD). Useful for identifying pending maintenance work.",
    parameters: {},
  },
  {
    name: "getUpcomingPreventiveMaintenance",
    description: "Returns preventive maintenance schedules coming up within a specified period, plus overdue schedules. Useful for PM planning.",
    parameters: {
      days: { type: "number", description: "Number of days to look ahead (default: 30)", default: 30 },
    },
  },
  {
    name: "getBuildingMaintenanceCosts",
    description: "Returns maintenance costs aggregated by building, sorted by total cost descending. Useful for cost analysis questions.",
    parameters: {},
  },
  {
    name: "compareMaintenanceCosts",
    description: "Compares maintenance costs between the current month and previous month. Includes percentage change and category-level breakdown.",
    parameters: {},
  },
  {
    name: "getOutstandingReceivables",
    description: "Returns unit-level outstanding receivables with tenant and building information. Useful for overdue rent and receivable analysis.",
    parameters: {},
  },
  {
    name: "getBuildingSummary",
    description: "Returns a complete building-level summary including units, occupancy, contracts, rent, receivables, maintenance, and upcoming PM schedules.",
    parameters: {
      buildingId: { type: "string", description: "The building ID to get summary for", required: true },
    },
  },
  {
    name: "getDailyPropertyInsights",
    description: "Returns a consolidated view of important daily insights: expiring contracts, overdue receivables, overdue maintenance, overdue PM schedules, and occupancy summary.",
    parameters: {},
  },
];

export const getToolByName = (name) => {
  return aiToolRegistry.find((t) => t.name === name);
};

export const getToolFunction = (name) => {
  const map = {
    getPortfolioSummary: getPortfolioSummary,
    getExpiringContracts: getExpiringContracts,
    getTenants: getTenants,
    getOverdueTenants: getOverdueTenants,
    getOverdueMaintenance: getOverdueMaintenance,
    getUpcomingPreventiveMaintenance: getUpcomingPreventiveMaintenance,
    getBuildingMaintenanceCosts: getBuildingMaintenanceCosts,
    compareMaintenanceCosts: compareMaintenanceCosts,
    getOutstandingReceivables: getOutstandingReceivables,
    getBuildingSummary: getBuildingSummary,
    getDailyPropertyInsights: getDailyPropertyInsights,
  };
  return map[name] || null;
};

export const CONTRACT_EXPIRY_DATA = [
  { contract: "CNT-1024", tenant: "ABC Trading", property: "Sunrise Tower", unit: "304", expiry: "12/10/2026", monthlyRent: 62000 },
  { contract: "CNT-1031", tenant: "XYZ LLC", property: "Marina View", unit: "220", expiry: "18/10/2026", monthlyRent: 54000 },
  { contract: "CNT-1042", tenant: "Green Properties", property: "Downtown Plaza", unit: "110", expiry: "02/11/2026", monthlyRent: 48500 },
  { contract: "CNT-1051", tenant: "Alpha LLC", property: "Sunrise Tower", unit: "405", expiry: "08/11/2026", monthlyRent: 55000 },
  { contract: "CNT-1058", tenant: "Beta Corp", property: "Marina Heights", unit: "502", expiry: "15/11/2026", monthlyRent: 41000 },
  { contract: "CNT-1063", tenant: "Omega Traders", property: "Palm Residence", unit: "101", expiry: "22/11/2026", monthlyRent: 38000 },
  { contract: "CNT-1071", tenant: "Delta Holdings", property: "Downtown Plaza", unit: "330", expiry: "01/12/2026", monthlyRent: 67000 },
  { contract: "CNT-1078", tenant: "Sigma Enterprises", property: "Al Nazriya Building", unit: "201", expiry: "10/12/2026", monthlyRent: 59500 },
];

export const OVERDUE_RENT_DATA = [
  { tenant: "ABC Trading", property: "Sunrise Tower", unit: "304", outstanding: 42500, days: 45 },
  { tenant: "XYZ LLC", property: "Marina View", unit: "220", outstanding: 31200, days: 32 },
  { tenant: "Green Properties", property: "Downtown Plaza", unit: "110", outstanding: 28750, days: 27 },
  { tenant: "Alpha LLC", property: "Sunrise Tower", unit: "405", outstanding: 24800, days: 22 },
  { tenant: "Beta Corp", property: "Marina Heights", unit: "502", outstanding: 18600, days: 18 },
  { tenant: "Omega Traders", property: "Palm Residence", unit: "101", outstanding: 36600, days: 38 },
];

export const MAINTENANCE_COST_DATA = [
  { building: "Sunrise Tower", cost: 184500 },
  { building: "Marina View", cost: 142300 },
  { building: "Downtown Plaza", cost: 118750 },
  { building: "Marina Heights", cost: 96200 },
  { building: "Palm Residence", cost: 72400 },
];

export const MAINTENANCE_INCREASE_DATA = {
  currentMonth: 184500,
  previousMonth: 160700,
  increase: 23800,
  percentage: 14.8,
  categories: [
    { name: "HVAC", amount: 17800 },
    { name: "Plumbing", amount: 4200 },
    { name: "Electrical", amount: 1800 },
    { name: "Other", amount: 0 },
  ],
};

export const PORTFOLIO_SUMMARY = {
  properties: 120,
  units: 486,
  occupancy: 91.6,
  monthlyRent: "4.2M",
  contractsExpiring: 8,
  receivablesOverdue: 182450,
  maintenanceOpen: 7,
  pmOverdue: 2,
};

export const SUGGESTED_QUESTIONS = [
  "Which contracts expire in the next 60 days?",
  "Show tenants with overdue rent above AED 10,000.",
  "Which buildings have the highest maintenance cost this year?",
  "Summarize my property portfolio.",
  "Why did maintenance cost increase this month?",
];

export const detectQuestionType = (question) => {
  const q = question.toLowerCase();
  if (q.includes("expire") || q.includes("expiring") || q.includes("contract")) {
    return "contracts";
  }
  if (q.includes("overdue") || q.includes("rent") || q.includes("outstanding")) {
    return "overdue";
  }
  if (q.includes("maintenance cost") || q.includes("highest maintenance")) {
    return "maintenance_cost";
  }
  if (q.includes("increase") || q.includes("why did") || q.includes("cost increase")) {
    return "maintenance_increase";
  }
  if (q.includes("portfolio") || q.includes("summarize") || q.includes("summary")) {
    return "portfolio";
  }
  return "general";
};

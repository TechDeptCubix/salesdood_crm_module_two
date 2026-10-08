import { receivables } from "../data/rent";
import { wrapResult, sortBy } from "../utils/calculationUtils";
import { daysFromToday } from "../utils/dateUtils";

export const getOverdueTenants = () => {
  const overdueRecords = receivables.filter((r) => r.status === "OVERDUE");

  const tenantMap = {};
  overdueRecords.forEach((r) => {
    if (!tenantMap[r.tenantId]) {
      tenantMap[r.tenantId] = {
        tenantId: r.tenantId,
        tenantName: r.tenantName,
        buildingName: r.buildingName,
        totalOutstanding: 0,
        oldestDueDate: r.dueDate,
        invoices: 0,
      };
    }
    tenantMap[r.tenantId].totalOutstanding += r.outstandingAmount;
    tenantMap[r.tenantId].invoices += 1;
    if (r.dueDate < tenantMap[r.tenantId].oldestDueDate) {
      tenantMap[r.tenantId].oldestDueDate = r.dueDate;
    }
  });

  const tenants = sortBy(Object.values(tenantMap), "totalOutstanding", "desc").map((t) => ({
    ...t,
    overdueDays: daysFromToday(t.oldestDueDate) * -1,
  }));

  const totalOutstanding = tenants.reduce((acc, t) => acc + t.totalOutstanding, 0);

  return wrapResult({
    count: tenants.length,
    totalOutstanding,
    tenants,
  });
};

import { buildings } from "../data/buildings";
import { units } from "../data/units";
import { contracts } from "../data/contracts";
import { receivables } from "../data/rent";
import { maintenance } from "../data/maintenance";
import { preventiveMaintenance } from "../data/preventiveMaintenance";
import { wrapResult, sum, sortBy } from "../utils/calculationUtils";
import { daysFromToday, today, toISODate, subDays } from "../utils/dateUtils";

export const compareMaintenanceCosts = () => {
  const now = today();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;

  const currentMonthLabel = `${["January","February","March","April","May","June","July","August","September","October","November","December"][currentMonth]} ${currentYear}`;
  const prevMonthLabel = `${["January","February","March","April","May","June","July","August","September","October","November","December"][prevMonth]} ${prevYear}`;

  const completed = maintenance.filter((m) => m.status === "COMPLETED" && m.completedDate);

  const currentMonthRecords = completed.filter((m) => {
    const d = new Date(m.completedDate);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const prevMonthRecords = completed.filter((m) => {
    const d = new Date(m.completedDate);
    return d.getMonth() === prevMonth && d.getFullYear() === prevYear;
  });

  const currentTotal = sum(currentMonthRecords, "cost");
  const prevTotal = sum(prevMonthRecords, "cost");
  const difference = currentTotal - prevTotal;
  const percentageChange = prevTotal > 0 ? Math.round((difference / prevTotal) * 1000) / 10 : 0;

  const categories = {};
  const allCategories = ["HVAC", "PLUMBING", "ELECTRICAL", "CIVIL", "PAINTING", "GENERAL"];
  allCategories.forEach((cat) => {
    const currentCost = sum(
      currentMonthRecords.filter((m) => m.category === cat),
      "cost"
    );
    const previousCost = sum(
      prevMonthRecords.filter((m) => m.category === cat),
      "cost"
    );
    categories[cat] = {
      category: cat,
      currentCost,
      previousCost,
      difference: currentCost - previousCost,
    };
  });

  return wrapResult({
    currentMonth: { label: currentMonthLabel, totalCost: currentTotal },
    previousMonth: { label: prevMonthLabel, totalCost: prevTotal },
    difference,
    percentageChange,
    categories: Object.values(categories).sort((a, b) => b.currentCost - a.currentCost),
  });
};

export const getDailyPropertyInsights = () => {
  const now = today();

  const contractsExpiringSoon = contracts
    .filter((c) => {
      if (c.status !== "ACTIVE") return false;
      const diff = daysFromToday(c.endDate);
      return diff >= 0 && diff <= 60;
    })
    .map((c) => ({
      contractNo: c.contractNo,
      tenant: c.tenantName,
      building: c.buildingName,
      unit: c.unitNo,
      expiryDate: c.endDate,
      daysRemaining: daysFromToday(c.endDate),
    }))
    .sort((a, b) => a.daysRemaining - b.daysRemaining);

  const overdueReceivables = receivables
    .filter((r) => r.status === "OVERDUE" && r.outstandingAmount > 0)
    .map((r) => ({
      tenant: r.tenantName,
      building: r.buildingName,
      unit: r.unitNo,
      outstandingAmount: r.outstandingAmount,
      overdueDays: Math.abs(daysFromToday(r.dueDate)),
    }))
    .sort((a, b) => b.outstandingAmount - a.outstandingAmount);

  const overdueMaintenance = maintenance
    .filter((m) => m.status === "OPEN" || m.status === "ASSIGNED" || m.status === "IN_PROGRESS")
    .map((m) => ({
      maintenanceNo: m.maintenanceNo,
      building: m.buildingName,
      unit: m.unitNo,
      category: m.category,
      priority: m.priority,
      status: m.status,
      createdDate: m.createdDate,
    }));

  const overduePM = preventiveMaintenance
    .filter((pm) => {
      if (pm.status !== "ACTIVE") return false;
      return daysFromToday(pm.nextServiceDate) < 0;
    })
    .map((pm) => ({
      pmNo: pm.pmNo,
      building: pm.buildingName,
      asset: pm.assetName,
      serviceType: pm.serviceType,
      nextServiceDate: pm.nextServiceDate,
      daysOverdue: Math.abs(daysFromToday(pm.nextServiceDate)),
    }))
    .sort((a, b) => b.daysOverdue - a.daysOverdue);

  const occupiedUnits = units.filter((u) => u.status === "OCCUPIED");
  const totalUnits = units.length;

  return wrapResult({
    contractsExpiringSoon,
    overdueReceivables,
    overdueMaintenance,
    overduePreventiveMaintenance: overduePM,
    occupancySummary: {
      total: totalUnits,
      occupied: occupiedUnits.length,
      vacant: totalUnits - occupiedUnits.length,
      rate: totalUnits > 0 ? Math.round((occupiedUnits.length / totalUnits) * 100) : 0,
    },
  });
};

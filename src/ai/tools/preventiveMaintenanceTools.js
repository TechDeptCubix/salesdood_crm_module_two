import { preventiveMaintenance } from "../data/preventiveMaintenance";
import { wrapResult, sortBy } from "../utils/calculationUtils";
import { daysFromToday } from "../utils/dateUtils";

export const getUpcomingPreventiveMaintenance = (days = 30) => {
  const upcoming = preventiveMaintenance
    .filter((pm) => {
      if (pm.status !== "ACTIVE") return false;
      const diff = daysFromToday(pm.nextServiceDate);
      return diff >= 0 && diff <= days;
    })
    .map((pm) => ({
      pmNo: pm.pmNo,
      building: pm.buildingName,
      unit: pm.unitNo,
      asset: pm.assetName,
      serviceType: pm.serviceType,
      frequency: pm.frequency,
      lastServiceDate: pm.lastServiceDate,
      nextServiceDate: pm.nextServiceDate,
      daysRemaining: daysFromToday(pm.nextServiceDate),
    }))
    .sort((a, b) => a.daysRemaining - b.daysRemaining);

  const overdue = preventiveMaintenance
    .filter((pm) => {
      if (pm.status !== "ACTIVE") return false;
      return daysFromToday(pm.nextServiceDate) < 0;
    })
    .map((pm) => ({
      pmNo: pm.pmNo,
      building: pm.buildingName,
      unit: pm.unitNo,
      asset: pm.assetName,
      serviceType: pm.serviceType,
      frequency: pm.frequency,
      nextServiceDate: pm.nextServiceDate,
      daysOverdue: Math.abs(daysFromToday(pm.nextServiceDate)),
    }))
    .sort((a, b) => b.daysOverdue - a.daysOverdue);

  return wrapResult({
    upcoming: {
      count: upcoming.length,
      schedules: upcoming,
    },
    overdue: {
      count: overdue.length,
      schedules: overdue,
    },
    totalActive: preventiveMaintenance.filter((pm) => pm.status === "ACTIVE").length,
  });
};

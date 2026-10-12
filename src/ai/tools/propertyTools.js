import { buildings } from "../data/buildings";
import { units } from "../data/units";
import { contracts } from "../data/contracts";
import { receivables } from "../data/rent";
import { maintenance } from "../data/maintenance";
import { preventiveMaintenance } from "../data/preventiveMaintenance";
import { wrapResult, sum, percent } from "../utils/calculationUtils";

export const getPortfolioSummary = () => {
  const totalProperties = buildings.length;
  const totalUnits = sum(units, "monthlyRent") ? units.length : units.length;
  const occupiedUnits = units.filter((u) => u.status === "OCCUPIED").length;
  const vacantUnits = units.filter((u) => u.status === "VACANT").length;
  const occupancyRate = percent(occupiedUnits, totalUnits);

  const activeContracts = contracts.filter((c) => c.status === "ACTIVE").length;
  const monthlyRent = sum(units.filter((u) => u.status === "OCCUPIED"), "monthlyRent");

  const overdueReceivables = receivables
    .filter((r) => r.status === "OVERDUE")
    .reduce((acc, r) => acc + r.outstandingAmount, 0);

  const openMaintenance = maintenance.filter(
    (m) => m.status === "OPEN" || m.status === "ASSIGNED" || m.status === "IN_PROGRESS"
  ).length;

  const overduePM = preventiveMaintenance.filter((pm) => {
    if (pm.status !== "ACTIVE") return false;
    const diff = Math.ceil(
      (new Date(pm.nextServiceDate) - new Date()) / (1000 * 60 * 60 * 24)
    );
    return diff < 0;
  }).length;

  return wrapResult({
    totalProperties,
    totalUnits,
    occupiedUnits,
    vacantUnits,
    occupancyRate,
    activeContracts,
    monthlyRent,
    overdueReceivables,
    openMaintenance,
    overduePreventiveMaintenance: overduePM,
  });
};

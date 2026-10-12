import { buildings } from "../data/buildings";
import { units } from "../data/units";
import { contracts } from "../data/contracts";
import { receivables } from "../data/rent";
import { maintenance } from "../data/maintenance";
import { preventiveMaintenance } from "../data/preventiveMaintenance";
import { wrapResult, sum, sortBy } from "../utils/calculationUtils";

export const getBuildingMaintenanceCosts = () => {
  const completedMaintenance = maintenance.filter((m) => m.status === "COMPLETED");

  const costMap = {};
  completedMaintenance.forEach((m) => {
    if (!costMap[m.buildingId]) {
      costMap[m.buildingId] = {
        buildingId: m.buildingId,
        buildingName: m.buildingName,
        totalCost: 0,
        maintenanceCount: 0,
      };
    }
    costMap[m.buildingId].totalCost += m.cost;
    costMap[m.buildingId].maintenanceCount += 1;
  });

  const buildingCosts = sortBy(Object.values(costMap), "totalCost", "desc");

  return wrapResult({
    buildings: buildingCosts,
  });
};

export const getOutstandingReceivables = () => {
  const overdueRecords = receivables
    .filter((r) => r.status === "OVERDUE" && r.outstandingAmount > 0)
    .sort((a, b) => b.outstandingAmount - a.outstandingAmount);

  const totalOutstanding = sum(overdueRecords, "outstandingAmount");

  return wrapResult({
    totalOutstanding,
    units: overdueRecords.map((r) => ({
      buildingName: r.buildingName,
      unitNo: r.unitNo,
      tenantName: r.tenantName,
      outstandingAmount: r.outstandingAmount,
      oldestDueDate: r.dueDate,
      overdueDays: Math.abs(
        Math.ceil(
          (new Date(r.dueDate) - new Date()) / (1000 * 60 * 60 * 24)
        )
      ),
    })),
  });
};

export const getBuildingSummary = (buildingId) => {
  if (!buildingId) {
    return { success: false, data: null, error: "buildingId is required" };
  }

  const building = buildings.find((b) => b.id === buildingId);
  if (!building) {
    return { success: false, data: null, error: `Building ${buildingId} not found` };
  }

  const buildingUnits = units.filter((u) => u.buildingId === buildingId);
  const occupiedUnits = buildingUnits.filter((u) => u.status === "OCCUPIED");
  const vacantUnits = buildingUnits.filter((u) => u.status === "VACANT");

  const buildingContracts = contracts.filter(
    (c) => c.buildingId === buildingId && c.status === "ACTIVE"
  );

  const monthlyRent = sum(occupiedUnits, "monthlyRent");

  const buildingReceivables = receivables.filter(
    (r) => r.buildingId === buildingId && r.status === "OVERDUE"
  );
  const outstandingReceivables = sum(buildingReceivables, "outstandingAmount");

  const buildingMaintenance = maintenance.filter(
    (m) => m.buildingId === buildingId
  );
  const openMaintenance = buildingMaintenance.filter(
    (m) => m.status === "OPEN" || m.status === "ASSIGNED" || m.status === "IN_PROGRESS"
  ).length;
  const maintenanceCost = buildingMaintenance
    .filter((m) => m.status === "COMPLETED")
    .reduce((acc, m) => acc + m.cost, 0);

  const upcomingPM = preventiveMaintenance.filter(
    (pm) =>
      pm.buildingId === buildingId &&
      pm.status === "ACTIVE" &&
      Math.ceil(
        (new Date(pm.nextServiceDate) - new Date()) / (1000 * 60 * 60 * 24)
      ) <= 30
  );

  return wrapResult({
    building: {
      id: building.id,
      name: building.name,
      code: building.code,
      location: building.location,
      propertyType: building.propertyType,
    },
    totalUnits: buildingUnits.length,
    occupiedUnits: occupiedUnits.length,
    vacantUnits: vacantUnits.length,
    occupancyRate:
      buildingUnits.length > 0
        ? Math.round((occupiedUnits.length / buildingUnits.length) * 100)
        : 0,
    activeContracts: buildingContracts.length,
    monthlyRent,
    outstandingReceivables,
    openMaintenance,
    maintenanceCost,
    upcomingPreventiveMaintenance: upcomingPM.map((pm) => ({
      pmNo: pm.pmNo,
      asset: pm.assetName,
      serviceType: pm.serviceType,
      nextServiceDate: pm.nextServiceDate,
    })),
  });
};

import { maintenance } from "../data/maintenance";
import { wrapResult } from "../utils/calculationUtils";

export const getOverdueMaintenance = () => {
  const needsAttention = maintenance.filter(
    (m) => m.status === "OPEN" || m.status === "ASSIGNED" || m.status === "IN_PROGRESS" || m.status === "ON_HOLD"
  );

  return wrapResult({
    count: needsAttention.length,
    maintenance: needsAttention.map((m) => ({
      maintenanceNo: m.maintenanceNo,
      building: m.buildingName,
      unit: m.unitNo,
      category: m.category,
      description: m.description,
      priority: m.priority,
      status: m.status,
      createdDate: m.createdDate,
    })),
  });
};

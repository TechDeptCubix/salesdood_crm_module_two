import { tenants } from "../data/tenants";
import { wrapResult } from "../utils/calculationUtils";

export const getTenants = (buildingId = null) => {
  let result = [...tenants];

  if (buildingId) {
    result = result.filter((t) => t.buildingId === buildingId);
  }

  return wrapResult({
    count: result.length,
    tenants: result.map((t) => ({
      id: t.id,
      tenantCode: t.tenantCode,
      name: t.name,
      building: t.buildingName,
      unit: t.unitNo,
      phone: t.phone,
      email: t.email,
      status: t.status,
    })),
  });
};

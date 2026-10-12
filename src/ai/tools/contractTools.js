import { contracts } from "../data/contracts";
import { today, daysFromToday } from "../utils/dateUtils";
import { wrapResult, wrapError, sum } from "../utils/calculationUtils";

export const getExpiringContracts = (days = 60) => {
  if (typeof days !== "number" || days < 1) {
    return wrapError("days must be a positive number");
  }

  const now = today();

  const expiring = contracts
    .filter((c) => {
      if (c.status !== "ACTIVE") return false;
      const endDate = new Date(c.endDate);
      const diffDays = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));
      return diffDays >= 0 && diffDays <= days;
    })
    .map((c) => ({
      contractNo: c.contractNo,
      tenant: c.tenantName,
      building: c.buildingName,
      unit: c.unitNo,
      expiryDate: c.endDate,
      monthlyRent: c.monthlyRent,
      daysRemaining: daysFromToday(c.endDate),
    }))
    .sort((a, b) => a.daysRemaining - b.daysRemaining);

  return wrapResult({
    count: expiring.length,
    totalMonthlyRent: sum(expiring, "monthlyRent"),
    contracts: expiring,
  });
};

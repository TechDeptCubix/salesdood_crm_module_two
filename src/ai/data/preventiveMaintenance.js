import { today, addDays, toISODate, subDays } from "../utils/dateUtils";

const now = today();

export const preventiveMaintenance = [
  { id: "PM001", pmNo: "PM-1001", buildingId: "BLD001", buildingName: "Sunrise Tower", unitNo: "101", assetName: "Split AC Unit 101", serviceType: "AC General Service", frequency: "6 Months", lastServiceDate: subDays(toISODate(now), 180), nextServiceDate: addDays(toISODate(now), 30), status: "ACTIVE" },
  { id: "PM002", pmNo: "PM-1002", buildingId: "BLD001", buildingName: "Sunrise Tower", unitNo: "-", assetName: "Central AC System", serviceType: "AC Filter Cleaning", frequency: "3 Months", lastServiceDate: subDays(toISODate(now), 85), nextServiceDate: addDays(toISODate(now), 5), status: "ACTIVE" },
  { id: "PM003", pmNo: "PM-1003", buildingId: "BLD001", buildingName: "Sunrise Tower", unitNo: "-", assetName: "Fire Alarm Panel", serviceType: "Fire Alarm Inspection", frequency: "12 Months", lastServiceDate: subDays(toISODate(now), 400), nextServiceDate: subDays(toISODate(now), 35), status: "ACTIVE" },
  { id: "PM004", pmNo: "PM-1004", buildingId: "BLD002", buildingName: "Marina View", unitNo: "-", assetName: "Water Pump A", serviceType: "Water Pump Service", frequency: "3 Months", lastServiceDate: subDays(toISODate(now), 92), nextServiceDate: toISODate(now), status: "ACTIVE" },
  { id: "PM005", pmNo: "PM-1005", buildingId: "BLD003", buildingName: "Downtown Plaza", unitNo: "-", assetName: "Standby Generator", serviceType: "Generator Service", frequency: "6 Months", lastServiceDate: subDays(toISODate(now), 150), nextServiceDate: addDays(toISODate(now), 30), status: "ACTIVE" },
  { id: "PM006", pmNo: "PM-1006", buildingId: "BLD003", buildingName: "Downtown Plaza", unitNo: "-", assetName: "Passenger Elevator", serviceType: "Elevator Maintenance", frequency: "3 Months", lastServiceDate: subDays(toISODate(now), 100), nextServiceDate: subDays(toISODate(now), 10), status: "ACTIVE" },
  { id: "PM007", pmNo: "PM-1007", buildingId: "BLD004", buildingName: "Al Noor Residence", unitNo: "1A", assetName: "Split AC 1A", serviceType: "AC General Service", frequency: "6 Months", lastServiceDate: subDays(toISODate(now), 210), nextServiceDate: subDays(toISODate(now), 30), status: "ACTIVE" },
  { id: "PM008", pmNo: "PM-1008", buildingId: "BLD005", buildingName: "Business Bay Offices", unitNo: "-", assetName: "Chiller Unit", serviceType: "Chiller Service", frequency: "12 Months", lastServiceDate: subDays(toISODate(now), 180), nextServiceDate: addDays(toISODate(now), 185), status: "ACTIVE" },
  { id: "PM009", pmNo: "PM-1009", buildingId: "BLD001", buildingName: "Sunrise Tower", unitNo: "201", assetName: "Split AC 201", serviceType: "AC Filter Cleaning", frequency: "3 Months", lastServiceDate: subDays(toISODate(now), 200), nextServiceDate: subDays(toISODate(now), 20), status: "PAUSED" },
  { id: "PM010", pmNo: "PM-1010", buildingId: "BLD002", buildingName: "Marina View", unitNo: "-", assetName: "Water Pump B", serviceType: "Water Pump Service", frequency: "6 Months", lastServiceDate: subDays(toISODate(now), 45), nextServiceDate: addDays(toISODate(now), 135), status: "ACTIVE" },
];

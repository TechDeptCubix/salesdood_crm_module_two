const today = new Date();
const formatDate = (d) => {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${yyyy}-${mm}-${dd}`;
};

const addDays = (d, days) => {
  const r = new Date(d);
  r.setDate(r.getDate() + days);
  return r;
};

const subDays = (d, days) => addDays(d, -days);

export const BUILDINGS = [
  "Sunrise Tower",
  "Marina Heights",
  "Al Nazriya Building",
  "Al Qusais Residence",
  "Palm Residence",
  "Downtown Towers",
];

export const UNITS = ["101", "201", "304", "405", "502", "110", "220", "330"];

export const ASSETS = [
  "AC-101-01",
  "AC-201-01",
  "AC-304-01",
  "AC-405-01",
  "PUMP-001",
  "PUMP-002",
  "FIRE-210",
  "FIRE-330",
  "GEN-001",
  "ELEV-001",
  "FAN-101-01",
  "CHiller-001",
];

export const SERVICES = [
  "AC General Service",
  "AC Filter Cleaning",
  "Water Pump Service",
  "Fire Alarm Inspection",
  "Generator Service",
  "Water Tank Cleaning",
  "Elevator Maintenance",
  "Exhaust Fan Service",
  "Chiller Service",
];

export const FREQUENCY_UNITS = ["Days", "Weeks", "Months", "Years"];

export const TECHNICIANS = [
  "Ahmed",
  "Mohammed",
  "Ali",
  "Hassan",
  "Khalid",
  "Omar",
];

export const initialPmPlans = [
  {
    id: 1,
    pmNo: "PM-00001",
    asset: "AC-304-01",
    building: "Sunrise Tower",
    unit: "304",
    service: "AC General Service",
    frequencyValue: 6,
    frequencyUnit: "Months",
    startDate: formatDate(subDays(today, 365)),
    lastServiceDate: formatDate(subDays(today, 182)),
    nextServiceDate: formatDate(addDays(today, 30)),
    status: "ACTIVE",
    history: [
      {
        date: formatDate(subDays(today, 182)),
        service: "AC General Service",
        status: "Completed",
        technician: "Ahmed",
      },
      {
        date: formatDate(subDays(today, 365)),
        service: "AC General Service",
        status: "Completed",
        technician: "Mohammed",
      },
    ],
  },
  {
    id: 2,
    pmNo: "PM-00002",
    asset: "PUMP-001",
    building: "Marina Heights",
    unit: "-",
    service: "Water Pump Service",
    frequencyValue: 3,
    frequencyUnit: "Months",
    startDate: formatDate(subDays(today, 400)),
    lastServiceDate: formatDate(subDays(today, 92)),
    nextServiceDate: formatDate(today),
    status: "ACTIVE",
    history: [
      {
        date: formatDate(subDays(today, 92)),
        service: "Water Pump Service",
        status: "Completed",
        technician: "Ali",
      },
      {
        date: formatDate(subDays(today, 183)),
        service: "Water Pump Service",
        status: "Completed",
        technician: "Hassan",
      },
      {
        date: formatDate(subDays(today, 274)),
        service: "Water Pump Service",
        status: "Completed",
        technician: "Ali",
      },
    ],
  },
  {
    id: 3,
    pmNo: "PM-00003",
    asset: "FIRE-210",
    building: "Sunrise Tower",
    unit: "210",
    service: "Fire Alarm Inspection",
    frequencyValue: 12,
    frequencyUnit: "Months",
    startDate: formatDate(subDays(today, 730)),
    lastServiceDate: formatDate(subDays(today, 400)),
    nextServiceDate: formatDate(subDays(today, 35)),
    status: "ACTIVE",
    history: [
      {
        date: formatDate(subDays(today, 400)),
        service: "Fire Alarm Inspection",
        status: "Completed",
        technician: "Khalid",
      },
      {
        date: formatDate(subDays(today, 730)),
        service: "Fire Alarm Inspection",
        status: "Completed",
        technician: "Khalid",
      },
    ],
  },
  {
    id: 4,
    pmNo: "PM-00004",
    asset: "AC-201-01",
    building: "Al Qusais Residence",
    unit: "201",
    service: "AC Filter Cleaning",
    frequencyValue: 6,
    frequencyUnit: "Months",
    startDate: formatDate(subDays(today, 300)),
    lastServiceDate: formatDate(subDays(today, 200)),
    nextServiceDate: formatDate(addDays(today, 165)),
    status: "PAUSED",
    history: [
      {
        date: formatDate(subDays(today, 200)),
        service: "AC Filter Cleaning",
        status: "Completed",
        technician: "Omar",
      },
    ],
  },
  {
    id: 5,
    pmNo: "PM-00005",
    asset: "GEN-001",
    building: "Marina Heights",
    unit: "-",
    service: "Generator Service",
    frequencyValue: 6,
    frequencyUnit: "Months",
    startDate: formatDate(subDays(today, 500)),
    lastServiceDate: formatDate(subDays(today, 120)),
    nextServiceDate: formatDate(addDays(today, 65)),
    status: "ACTIVE",
    history: [
      {
        date: formatDate(subDays(today, 120)),
        service: "Generator Service",
        status: "Completed",
        technician: "Ahmed",
      },
      {
        date: formatDate(subDays(today, 305)),
        service: "Generator Service",
        status: "Completed",
        technician: "Mohammed",
      },
    ],
  },
  {
    id: 6,
    pmNo: "PM-00006",
    asset: "ELEV-001",
    building: "Downtown Towers",
    unit: "-",
    service: "Elevator Maintenance",
    frequencyValue: 3,
    frequencyUnit: "Months",
    startDate: formatDate(subDays(today, 200)),
    lastServiceDate: formatDate(subDays(today, 10)),
    nextServiceDate: formatDate(addDays(today, 80)),
    status: "ACTIVE",
    history: [
      {
        date: formatDate(subDays(today, 10)),
        service: "Elevator Maintenance",
        status: "Completed",
        technician: "Hassan",
      },
      {
        date: formatDate(subDays(today, 100)),
        service: "Elevator Maintenance",
        status: "Completed",
        technician: "Hassan",
      },
    ],
  },
  {
    id: 7,
    pmNo: "PM-00007",
    asset: "AC-101-01",
    building: "Al Nazriya Building",
    unit: "101",
    service: "AC General Service",
    frequencyValue: 6,
    frequencyUnit: "Months",
    startDate: formatDate(subDays(today, 400)),
    lastServiceDate: formatDate(subDays(today, 210)),
    nextServiceDate: formatDate(subDays(today, 30)),
    status: "ACTIVE",
    history: [
      {
        date: formatDate(subDays(today, 210)),
        service: "AC General Service",
        status: "Completed",
        technician: "Ali",
      },
    ],
  },
  {
    id: 8,
    pmNo: "PM-00008",
    asset: "PUMP-002",
    building: "Palm Residence",
    unit: "-",
    service: "Water Pump Service",
    frequencyValue: 3,
    frequencyUnit: "Months",
    startDate: formatDate(subDays(today, 250)),
    lastServiceDate: formatDate(subDays(today, 85)),
    nextServiceDate: formatDate(addDays(today, 5)),
    status: "ACTIVE",
    history: [
      {
        date: formatDate(subDays(today, 85)),
        service: "Water Pump Service",
        status: "Completed",
        technician: "Omar",
      },
    ],
  },
  {
    id: 9,
    pmNo: "PM-00009",
    asset: "FIRE-330",
    building: "Al Qusais Residence",
    unit: "330",
    service: "Fire Alarm Inspection",
    frequencyValue: 12,
    frequencyUnit: "Months",
    startDate: formatDate(subDays(today, 600)),
    lastServiceDate: formatDate(subDays(today, 370)),
    nextServiceDate: formatDate(subDays(today, 5)),
    status: "ACTIVE",
    history: [
      {
        date: formatDate(subDays(today, 370)),
        service: "Fire Alarm Inspection",
        status: "Completed",
        technician: "Khalid",
      },
    ],
  },
  {
    id: 10,
    pmNo: "PM-00010",
    asset: "CHiller-001",
    building: "Downtown Towers",
    unit: "-",
    service: "Chiller Service",
    frequencyValue: 12,
    frequencyUnit: "Years",
    startDate: formatDate(subDays(today, 180)),
    lastServiceDate: formatDate(subDays(today, 180)),
    nextServiceDate: formatDate(addDays(today, 365)),
    status: "ACTIVE",
    history: [
      {
        date: formatDate(subDays(today, 180)),
        service: "Chiller Service",
        status: "Completed",
        technician: "Ahmed",
      },
    ],
  },
  {
    id: 11,
    pmNo: "PM-00011",
    asset: "AC-405-01",
    building: "Sunrise Tower",
    unit: "405",
    service: "AC Filter Cleaning",
    frequencyValue: 3,
    frequencyUnit: "Months",
    startDate: formatDate(subDays(today, 300)),
    lastServiceDate: formatDate(subDays(today, 50)),
    nextServiceDate: formatDate(addDays(today, 40)),
    status: "ACTIVE",
    history: [
      {
        date: formatDate(subDays(today, 50)),
        service: "AC Filter Cleaning",
        status: "Completed",
        technician: "Omar",
      },
    ],
  },
  {
    id: 12,
    pmNo: "PM-00012",
    asset: "FAN-101-01",
    building: "Al Nazriya Building",
    unit: "101",
    service: "Exhaust Fan Service",
    frequencyValue: 6,
    frequencyUnit: "Months",
    startDate: formatDate(subDays(today, 200)),
    lastServiceDate: formatDate(subDays(today, 200)),
    nextServiceDate: formatDate(addDays(today, 180)),
    status: "CANCELLED",
    history: [],
  },
  {
    id: 13,
    pmNo: "PM-00013",
    asset: "AC-502-01",
    building: "Marina Heights",
    unit: "502",
    service: "AC General Service",
    frequencyValue: 6,
    frequencyUnit: "Months",
    startDate: formatDate(subDays(today, 350)),
    lastServiceDate: formatDate(subDays(today, 170)),
    nextServiceDate: formatDate(addDays(today, 10)),
    status: "ACTIVE",
    history: [
      {
        date: formatDate(subDays(today, 170)),
        service: "AC General Service",
        status: "Completed",
        technician: "Mohammed",
      },
    ],
  },
  {
    id: 14,
    pmNo: "PM-00014",
    asset: "PUMP-001",
    building: "Al Nazriya Building",
    unit: "-",
    service: "Water Pump Service",
    frequencyValue: 3,
    frequencyUnit: "Months",
    startDate: formatDate(subDays(today, 300)),
    lastServiceDate: formatDate(subDays(today, 15)),
    nextServiceDate: formatDate(addDays(today, 75)),
    status: "ACTIVE",
    history: [
      {
        date: formatDate(subDays(today, 15)),
        service: "Water Pump Service",
        status: "Completed",
        technician: "Ali",
      },
    ],
  },
  {
    id: 15,
    pmNo: "PM-00015",
    asset: "ELEV-001",
    building: "Palm Residence",
    unit: "-",
    service: "Elevator Maintenance",
    frequencyValue: 3,
    frequencyUnit: "Months",
    startDate: formatDate(subDays(today, 500)),
    lastServiceDate: formatDate(subDays(today, 45)),
    nextServiceDate: formatDate(addDays(today, 45)),
    status: "PAUSED",
    history: [
      {
        date: formatDate(subDays(today, 45)),
        service: "Elevator Maintenance",
        status: "Completed",
        technician: "Hassan",
      },
    ],
  },
  {
    id: 16,
    pmNo: "PM-00016",
    asset: "GEN-001",
    building: "Sunrise Tower",
    unit: "-",
    service: "Generator Service",
    frequencyValue: 6,
    frequencyUnit: "Months",
    startDate: formatDate(subDays(today, 400)),
    lastServiceDate: formatDate(subDays(today, 190)),
    nextServiceDate: formatDate(addDays(today, 0)),
    status: "ACTIVE",
    history: [
      {
        date: formatDate(subDays(today, 190)),
        service: "Generator Service",
        status: "Completed",
        technician: "Khalid",
      },
    ],
  },
];

export const generateNewPmNo = (plans) => {
  const maxId = plans.reduce((max, p) => {
    const num = parseInt(p.pmNo.replace("PM-", ""), 10);
    return num > max ? num : max;
  }, 0);
  return `PM-${String(maxId + 1).padStart(5, "0")}`;
};

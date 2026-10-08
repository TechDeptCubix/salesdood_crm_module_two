export const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

export const parseDate = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const daysBetween = (dateA, dateB) => {
  const a = parseDate(dateA);
  const b = parseDate(dateB);
  if (!a || !b) return 0;
  return Math.ceil((b - a) / (1000 * 60 * 60 * 24));
};

export const daysFromToday = (dateStr) => {
  return daysBetween(today(), dateStr);
};

export const addDays = (dateStr, days) => {
  const d = parseDate(dateStr);
  if (!d) return null;
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
};

export const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  const d = parseDate(dateStr);
  if (!d) return "-";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

export const isWithinDays = (dateStr, days) => {
  const diff = daysFromToday(dateStr);
  return diff >= 0 && diff <= days;
};

export const isPast = (dateStr) => {
  return daysFromToday(dateStr) < 0;
};

export const isToday = (dateStr) => {
  return daysFromToday(dateStr) === 0;
};

export const getCurrentMonth = () => {
  const d = new Date();
  return { year: d.getFullYear(), month: d.getMonth() };
};

export const getMonthLabel = (year, month) => {
  const names = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  return `${names[month]} ${year}`;
};

export const toISODate = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  return d.toISOString().split("T")[0];
};

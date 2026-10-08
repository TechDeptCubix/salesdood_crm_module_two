export const sum = (arr, field) => {
  return arr.reduce((acc, item) => acc + (Number(item[field]) || 0), 0);
};

export const groupBy = (arr, key) => {
  return arr.reduce((acc, item) => {
    const k = typeof key === "function" ? key(item) : item[key];
    if (!acc[k]) acc[k] = [];
    acc[k].push(item);
    return acc;
  }, {});
};

export const sortBy = (arr, field, direction = "desc") => {
  return [...arr].sort((a, b) => {
    const aVal = Number(a[field]) || 0;
    const bVal = Number(b[field]) || 0;
    return direction === "desc" ? bVal - aVal : aVal - bVal;
  });
};

export const countBy = (arr, key) => {
  return arr.reduce((acc, item) => {
    const k = typeof key === "function" ? key(item) : item[key];
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});
};

export const unique = (arr, key) => {
  const seen = new Set();
  return arr.filter((item) => {
    const k = typeof key === "function" ? key(item) : item[key];
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

export const wrapResult = (data) => ({
  success: true,
  data,
  meta: {
    generatedAt: new Date().toISOString(),
    source: "dummy",
  },
});

export const wrapError = (message) => ({
  success: false,
  data: null,
  error: message,
});

export const round2 = (num) => Math.round((Number(num) || 0) * 100) / 100;

export const percent = (part, total) => {
  if (!total) return 0;
  return round2((part / total) * 100);
};

// Generate 6 ageing bucket labels from 5 intervals (e.g. [30,60,90,120,130] => 0-30,31-60,61-90,91-120,121-150,150>)
export const getAgeingLabels = (intervals) => {
  const ivs = Array.isArray(intervals) && intervals.length === 5
    ? intervals.map((v) => Number(v)).filter((v) => !isNaN(v) && v >= 0)
    : [];
  if (ivs.length !== 5) {
    // fallback to default
    const def = [30, 60, 90, 120, 130];
    const labels = [];
    labels.push(`0-${def[0]}`);
    for (let i = 1; i < def.length; i++) {
      labels.push(`${def[i - 1] + 1}-${def[i]}`);
    }
    labels.push(`${def[def.length - 1]}>`);
    return labels;
  }
  const labels = [];
  labels.push(`0-${ivs[0]}`);
  for (let i = 1; i < ivs.length; i++) {
    labels.push(`${ivs[i - 1] + 1}-${ivs[i]}`);
  }
  labels.push(`${ivs[ivs.length - 1]}>`);
  return labels;
};
export default getAgeingLabels;
export const PERCENTILES = [0.01, 0.05, 0.20, 0.50, 0.80, 0.95, 0.99];
export const HORIZONS = [50, 40, 30, 20, 10];

// Small, deterministic PRNG so every reviewer gets the same CSV from the same seed.
export function mulberry32(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function uniform(random, min, max) {
  return min + (max - min) * random();
}

export function percentile(sortedValues, probability) {
  if (sortedValues.length === 0) throw new Error("Cannot find a percentile of an empty array");
  if (probability < 0 || probability > 1) throw new RangeError("Probability must be in [0, 1]");

  // Linear interpolation (the common spreadsheet/NumPy inclusive definition).
  const position = probability * (sortedValues.length - 1);
  const lowerIndex = Math.floor(position);
  const upperIndex = Math.ceil(position);
  const weight = position - lowerIndex;
  return sortedValues[lowerIndex] * (1 - weight) + sortedValues[upperIndex] * weight;
}

export function simulate({ trials = 10_001, maxYears = 50, seed = 0x6c726963 } = {}) {
  if (!Number.isInteger(trials) || trials < 2) throw new RangeError("trials must be an integer >= 2");
  if (!Number.isInteger(maxYears) || maxYears < 1) throw new RangeError("maxYears must be a positive integer");

  const random = mulberry32(seed);
  const outcomes = Object.fromEntries(
    HORIZONS.filter((years) => years <= maxYears).map((years) => [years, { stock: [], bond: [], balanced: [] }]),
  );

  for (let trial = 0; trial < trials; trial += 1) {
    let stockValue = 1;
    let bondValue = 1;
    let balancedValue = 1;

    for (let year = 1; year <= maxYears; year += 1) {
      const stockFactor = uniform(random, 0.7, 1.5);
      const bondFactor = uniform(random, 0.9, 1.2);

      stockValue *= stockFactor;
      bondValue *= bondFactor;
      // Annual rebalancing makes the year's portfolio return the weighted
      // average of that year's independent stock and bond factors.
      balancedValue *= (2 * stockFactor + bondFactor) / 3;

      if (outcomes[year]) {
        outcomes[year].stock.push(stockValue);
        outcomes[year].bond.push(bondValue);
        outcomes[year].balanced.push(balancedValue);
      }
    }
  }

  for (const group of Object.values(outcomes)) {
    group.stock.sort((a, b) => a - b);
    group.bond.sort((a, b) => a - b);
    group.balanced.sort((a, b) => a - b);
  }
  return outcomes;
}

function csvCell(value) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function formatCsv(outcomes, decimals = 6) {
  const topHeader = [""];
  const subHeader = [""];
  for (const years of HORIZONS) {
    topHeader.push(`${years} year`, "", "");
    subHeader.push("Stock", "Bond", "2/3 in Stock + 1/3 in Bond");
  }

  const rows = [topHeader, subHeader];
  for (const probability of PERCENTILES) {
    const row = [`${Math.round(probability * 100)}%`];
    for (const years of HORIZONS) {
      const group = outcomes[years];
      row.push(
        percentile(group.stock, probability).toFixed(decimals),
        percentile(group.bond, probability).toFixed(decimals),
        percentile(group.balanced, probability).toFixed(decimals),
      );
    }
    rows.push(row);
  }
  return `${rows.map((row) => row.map(csvCell).join(",")).join("\n")}\n`;
}

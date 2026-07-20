import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { formatCsv, simulate } from "./simulation.js";

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const outputPath = `${projectRoot}/output/investment_percentiles.csv`;
const outcomes = simulate({ trials: 10_001, maxYears: 50, seed: 0x6c726963 });

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, formatCsv(outcomes), "utf8");
console.log(`Wrote ${outputPath}`);

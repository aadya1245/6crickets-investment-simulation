import test from "node:test";
import assert from "node:assert/strict";
import { formatCsv, mulberry32, percentile, simulate, uniform } from "../src/simulation.js";

test("seeded generator is reproducible and uniform stays in bounds", () => {
  const first = mulberry32(1234);
  const second = mulberry32(1234);
  for (let i = 0; i < 100; i += 1) {
    assert.equal(first(), second());
  }

  const boundedRandom = mulberry32(5678);
  for (let i = 0; i < 100; i += 1) {
    const value = uniform(boundedRandom, 0.7, 1.5);
    assert.ok(value >= 0.7 && value < 1.5);
  }
});

test("percentile uses inclusive linear interpolation", () => {
  assert.equal(percentile([0, 10, 20, 30, 40], 0.25), 10);
  assert.equal(percentile([0, 10], 0.25), 2.5);
  assert.equal(percentile([0, 10], 0.5), 5);
});

test("simulation returns the requested number of positive outcomes", () => {
  const result = simulate({ trials: 101, maxYears: 50, seed: 42 });
  for (const years of [10, 20, 30, 40, 50]) {
    for (const strategy of ["stock", "bond", "balanced"]) {
      assert.equal(result[years][strategy].length, 101);
      assert.ok(result[years][strategy].every((value) => value > 0));
    }
  }
});

test("CSV matches the 16-column submission template", () => {
  const csv = formatCsv(simulate({ trials: 101, maxYears: 50, seed: 42 }));
  const rows = csv.trim().split("\n");
  assert.equal(rows.length, 9);
  assert.ok(rows.every((row) => row.split(",").length === 16));
  assert.equal(rows[0].split(",")[1], "50 year");
  assert.equal(rows.at(-1).split(",")[0], "99%");
});

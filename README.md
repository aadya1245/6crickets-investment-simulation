# 6crickets investment simulation

This project answers the Phase 2 coding exercise with a reproducible Monte Carlo simulation. It invests $1 for 10, 20, 30, 40, or 50 years and estimates the requested 1%, 5%, 20%, 50%, 80%, 95%, and 99% final-value percentiles from 10,001 trials.

The three strategies are:

- stocks, with each annual factor sampled uniformly from `[0.7, 1.5]`;
- bonds, with each annual factor sampled uniformly from `[0.9, 1.2]`;
- a portfolio rebalanced annually to 2/3 stocks and 1/3 bonds. Its annual factor is `(2 * stockFactor + bondFactor) / 3`.

Stock and bond factors are sampled independently. A fixed pseudorandom seed makes the submitted CSV exactly reproducible. Since annual returns are independent and identically distributed, “wait 10 years and then invest for 40” has the same distribution as any other 40-year investment period; the CSV therefore reports results by years invested.

## Run

Requires Node.js 20 or newer.

```bash
npm test
npm run simulate
```

The submission file is written to `output/investment_percentiles.csv` and follows the provided Google Sheets template exactly.

## Method notes

Percentiles use inclusive linear interpolation, matching the common spreadsheet/NumPy definition. With 10,001 trials, every requested percentile lands on an exact sorted observation, so interpolation does not alter these seven reported results.

Monte Carlo results are estimates, not forecasts or investment advice. The model intentionally follows the exercise's simplified uniform, independent annual-return assumptions.

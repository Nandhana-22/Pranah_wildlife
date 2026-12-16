# Data Quality Notes: 2021-22 Division-wise Conflict Data

## Source

Kerala Forest Department, Forest Statistics 2021-22.

Table 3.2, PDF pages 133-137
(printed pages 121-125).

## Extracted dataset

- Range records: 105
- Administrative units: 8
- Divisions: 35
- Unique ranges: 105

## Measures

1. Cattle loss
2. Crop damage
3. Human deaths
4. House damage
5. Human injuries
6. Property damage

## Source discrepancy 1: Southern Circle

Calculated from displayed range rows:

(103, 782, 24, 54, 258, 70)

Published subtotal:

(93, 782, 24, 54, 258, 70)

The difference is 10 cattle-loss cases.

## Source discrepancy 2: High Range Circle

Calculated from displayed range rows:

(65, 509, 14, 39, 129, 77)

Published subtotal:

(65, 1295, 38, 93, 387, 147)

The differences are:

- Cattle loss: 0
- Crop damage: -786
- Human deaths: -24
- House damage: -54
- Human injuries: -258
- Property damage: -70

The original PDF page 122 contains the same range-level
values as the extracted CSV and displays the published
High Range subtotal separately.

The published High Range figures for several measures
match the Southern Circle subtotal plus the High Range
range-level sum. This suggests a possible cumulative
subtotal or reporting error. Its cause is not established.

## Range-level grand total

(637, 6617, 144, 194, 1416, 636)

## Sum of published administrative subtotals

(627, 7403, 168, 248, 1674, 706)

Both totals are preserved separately.

## Data handling

- Original range-level values are preserved.
- Published administrative subtotals are retained as
  separate validation references.
- No source value has been modified.
- Two administrative-unit discrepancies are documented.
- See conflict_division_validation_2021_22.csv for
  the detailed comparison.

## Important interpretation

The six measures are separate reported impact categories.
They must not be added together and interpreted as unique
human-wildlife conflict incidents.

The statewide incident total of 7,966 in Table 3.1 is
a separate statistic and is not a direct validation
total for the six Table 3.2 measures.

Southern Circle must not automatically be treated as
equivalent to Kollam district.

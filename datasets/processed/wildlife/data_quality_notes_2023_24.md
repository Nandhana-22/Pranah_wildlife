# Data Quality Notes: Wildlife Rescue 2023-24

## Source
Kerala Forest Department, Forest Statistics 2023-24.
Division-wise bird and animal rescue tables, PDF pages 97-99.

## High Range Circle discrepancy
The displayed division rows add up to:
- Birds: 46
- Animals: 171
- Total: 217

The published High Range Circle subtotal is:
- Birds: 46
- Animals: 157
- Total: 217

The animal count differs by 14.

The original division-level values have been preserved.
No source values have been silently modified.

## Grand total
The sum of all displayed division rows is:
- Birds: 1,499
- Animals: 3,616
- Total: 5,115

This matches the published grand total.

## Unidentified continuation row
One row containing 8 birds, 14 animals and 22 total
has no division name or serial number in the extracted report.
It is preserved with division_status = unidentified.

## Interpretation
These values represent wildlife rescues, not human-wildlife
conflict incidents, wildlife population estimates or animal
mortality counts. They must not be used directly as conflict
incident labels for model training.

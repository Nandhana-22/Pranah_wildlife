
import pandas as pd
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

INPUT_DIR = (
    ROOT
    / "datasets"
    / "raw"
    / "conflict"
    / "extracted_tables"
    / "forest_statistics_2023-24"
)

OUTPUT_DIR = ROOT / "datasets" / "processed" / "wildlife"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

FILES = [
    ("page_097_table_03.csv", 97),
    ("page_098_table_02.csv", 98),
    ("page_099_table_02.csv", 99),
]

COLUMNS = [
    "serial_no",
    "division_original",
    "birds_rescued",
    "animals_rescued",
    "total_rescued",
]


def to_count(value):
    """Convert report counts to integers; missing values and '-' mean zero."""
    if pd.isna(value):
        return 0

    value = str(value).strip().replace(",", "")
    value = value.replace("\u00a0", "")

    if value in ("", "-", "–", "—"):
        return 0

    result = pd.to_numeric(value, errors="coerce")

    if pd.isna(result) or result < 0 or result != int(result):
        raise ValueError(f"Invalid rescue count: {value}")

    return int(result)


records = []
current_unit = None

for filename, page_number in FILES:

    file_path = INPUT_DIR / filename

    df = pd.read_csv(
        file_path,
        skiprows=1,
        header=None,
        names=COLUMNS,
        encoding="utf-8"
    )

    for _, row in df.iterrows():

        first = (
            str(row["serial_no"]).strip()
            if pd.notna(row["serial_no"])
            else ""
        )

        if first.lower().startswith("sl"):
            continue

        if "total" in first.lower():
            continue

        # Detect administrative-unit heading.
        if (
            first
            and not first.isdigit()
            and pd.isna(row["birds_rescued"])
            and pd.isna(row["animals_rescued"])
            and pd.isna(row["total_rescued"])
        ):
            current_unit = first
            continue

        if current_unit is None:
            raise ValueError(
                f"Administrative unit missing on page {page_number}"
            )

        birds = to_count(row["birds_rescued"])
        animals = to_count(row["animals_rescued"])
        total = to_count(row["total_rescued"])

        # Preserve the unidentified continuation row.
        if not first:
            serial_no = None
            division_name = None
            division_status = "unidentified"

        elif first.isdigit():
            serial_no = int(first)
            division_name = str(
                row["division_original"]
            ).strip()
            division_status = "identified"

            if not division_name or division_name.lower() == "nan":
                raise ValueError(
                    f"Division name missing on page {page_number}"
                )

        else:
            continue

        if birds + animals != total:
            raise ValueError(
                f"Row total mismatch on page {page_number}: {row}"
            )

        records.append({
            "report_year": "2023-24",
            "administrative_unit": current_unit,
            "serial_no": serial_no,
            "division_name": division_name,
            "division_status": division_status,
            "birds_rescued": birds,
            "animals_rescued": animals,
            "total_rescued": total,
            "source_pdf": "forest_statistics_2023-24.pdf",
            "source_page": page_number,
        })


data = pd.DataFrame(records)

# Published administrative-unit subtotals:
# (birds, animals, total)
EXPECTED_TOTALS = {
    "SOUTHERN CIRCLE": (326, 536, 862),
    "HIGH RANGE CIRCLE": (46, 157, 217),
    "CENTRAL CIRCLE": (303, 1145, 1448),
    "EASTERN CIRCLE": (635, 628, 1263),
    "NORTHERN CIRCLE": (171, 858, 1029),
    "FIELD DIRECTOR(PERIYAR TR)": (15, 19, 34),
    "FIELD DIRECTOR(PARAMBIKULAM TR)": (3, 259, 262),
}

print("\nADMINISTRATIVE UNIT VALIDATION")
print("--------------------------------")

validation_results = []

for unit, expected in EXPECTED_TOTALS.items():

    subset = data[data["administrative_unit"] == unit]

    calculated = (
        int(subset["birds_rescued"].sum()),
        int(subset["animals_rescued"].sum()),
        int(subset["total_rescued"].sum()),
    )

    status = (
        "PASSED"
        if calculated == expected
        else "SOURCE_MISMATCH"
    )

    validation_results.append({
        "administrative_unit": unit,
        "calculated_birds": calculated[0],
        "reported_birds": expected[0],
        "calculated_animals": calculated[1],
        "reported_animals": expected[1],
        "calculated_total": calculated[2],
        "reported_total": expected[2],
        "validation_status": status,
    })

    print(f"\n{unit}")
    print("Calculated:", calculated)
    print("Published:", expected)
    print("Status:", status)

    # Only the known High Range source discrepancy is allowed.
    if unit != "HIGH RANGE CIRCLE" and calculated != expected:
        raise ValueError(
            f"Unexpected mismatch for {unit}: "
            f"expected {expected}, got {calculated}"
        )

    if unit == "HIGH RANGE CIRCLE":
        if calculated != (46, 171, 217):
            raise ValueError(
                f"Unexpected High Range values: {calculated}"
            )


# Validate grand total directly from all displayed division rows.
expected_grand_total = (1499, 3616, 5115)

actual_grand_total = (
    int(data["birds_rescued"].sum()),
    int(data["animals_rescued"].sum()),
    int(data["total_rescued"].sum()),
)

print("\nGRAND TOTAL OF DISPLAYED ROWS")
print("Calculated:", actual_grand_total)
print("Published:", expected_grand_total)

if actual_grand_total != expected_grand_total:
    raise ValueError(
        f"Unexpected grand total: {actual_grand_total}"
    )


# Verify exactly one unidentified continuation row.
unknown = data[data["division_status"] == "unidentified"]

if len(unknown) != 1:
    raise ValueError(
        f"Expected one unidentified row, found {len(unknown)}"
    )

# Save validation audit.
audit_file = (
    OUTPUT_DIR
    / "wildlife_rescue_division_validation_2023_24.csv"
)

pd.DataFrame(validation_results).to_csv(
    audit_file,
    index=False,
    encoding="utf-8-sig"
)

# Save the processed dataset.
output_file = (
    OUTPUT_DIR
    / "wildlife_rescue_by_division_2023_24.csv"
)

data.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig"
)

# Save a clear explanation of the source discrepancy.
notes_file = OUTPUT_DIR / "data_quality_notes_2023_24.md"

notes_file.write_text(
    """# Data Quality Notes: Wildlife Rescue 2023-24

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
""",
    encoding="utf-8"
)

print("\nDIVISION-WISE WILDLIFE RESCUE DATASET")
print("---------------------------------------")
print("Records:", len(data))
print(
    "Identified divisions:",
    int((data["division_status"] == "identified").sum())
)
print("Unidentified rows:", len(unknown))

print("\nGRAND TOTAL")
print("Birds rescued:", actual_grand_total[0])
print("Animals rescued:", actual_grand_total[1])
print("Total rescued:", actual_grand_total[2])

print("\nUNIDENTIFIED ROW")
print(unknown.to_string(index=False))

print("\nOUTPUT FILES")
print("Dataset:", output_file)
print("Audit:", audit_file)
print("Quality notes:", notes_file)

print("\nVALIDATION: PASSED WITH DOCUMENTED SOURCE DISCREPANCY")

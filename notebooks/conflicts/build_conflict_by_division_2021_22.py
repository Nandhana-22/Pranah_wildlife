
import pandas as pd
from pathlib import Path


# ============================================================
# 1. PROJECT PATHS
# ============================================================

ROOT = Path(__file__).resolve().parents[2]

INPUT_DIR = (
    ROOT / "datasets" / "raw" / "conflict"
    / "extracted_tables" / "forest_statistics_2021-22"
)

OUTPUT_DIR = ROOT / "datasets" / "processed" / "conflict"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


# ============================================================
# 2. INPUT FILES
# ============================================================

FILES = [
    ("page_133_table_02.csv", 133),
    ("page_134_table_01.csv", 134),
    ("page_135_table_01.csv", 135),
    ("page_136_table_01.csv", 136),
    ("page_137_table_01.csv", 137),
]

COLUMNS = [
    "division",
    "range",
    "cattle_loss",
    "crop_damage",
    "human_deaths",
    "house_damage",
    "human_injuries",
    "property_damage",
]


# ============================================================
# 3. DIVISION MAPPING
# ============================================================

DIVISION_TO_UNIT = {
    # Southern Circle
    "TVM Division": "SOUTHERN CIRCLE",
    "Thenmala": "SOUTHERN CIRCLE",
    "Punalur": "SOUTHERN CIRCLE",
    "Ranni": "SOUTHERN CIRCLE",
    "Konni": "SOUTHERN CIRCLE",
    "Achenkovil": "SOUTHERN CIRCLE",

    # High Range Circle
    "Kothamangalam": "HIGH RANGE CIRCLE",
    "Kottayam": "HIGH RANGE CIRCLE",
    "Mankulam": "HIGH RANGE CIRCLE",
    "Marayoor": "HIGH RANGE CIRCLE",
    "Munnar": "HIGH RANGE CIRCLE",

    # Central Circle
    "Chalakudy": "CENTRAL CIRCLE",
    "Thrissur": "CENTRAL CIRCLE",
    "Vazhachal": "CENTRAL CIRCLE",
    "Malayattoor": "CENTRAL CIRCLE",

    # Eastern Circle
    "Mannarkkad": "EASTERN CIRCLE",
    "Nenmara": "EASTERN CIRCLE",
    "Nilambur (N)": "EASTERN CIRCLE",
    "Nilambur (S)": "EASTERN CIRCLE",
    "Palakkad": "EASTERN CIRCLE",

    # Northern Circle
    "Kozhikkode": "NORTHERN CIRCLE",
    "South Wayanad": "NORTHERN CIRCLE",
    "Wayanad North": "NORTHERN CIRCLE",
    "Kannur": "NORTHERN CIRCLE",
    "Kasargode": "NORTHERN CIRCLE",

    # Agasthyavanam Biological Park
    "WL TVM": "AGASTHYAVANAM BIOLOGICAL PARK",
    "WLSchendurney": "AGASTHYAVANAM BIOLOGICAL PARK",

    # Field Director (Project Tiger)
    "Periyar East": "FIELD DIRECTOR (PROJECT TIGER)",
    "Periyar West": "FIELD DIRECTOR (PROJECT TIGER)",
    "WL Idukki": "FIELD DIRECTOR (PROJECT TIGER)",
    "WL Munnar": "FIELD DIRECTOR (PROJECT TIGER)",

    # Wildlife Palakkad
    "Parambikulam": "WILDLIFE PALAKKAD",
    "Silent Valley": "WILDLIFE PALAKKAD",
    "WL Wayanad": "WILDLIFE PALAKKAD",
    "WL Peechi": "WILDLIFE PALAKKAD",
}

NORMALIZED_DIVISION_MAP = {
    " ".join(name.lower().split()): unit
    for name, unit in DIVISION_TO_UNIT.items()
}


# ============================================================
# 4. PUBLISHED ADMINISTRATIVE TOTALS
# ============================================================

# Measure order:
# cattle_loss, crop_damage, human_deaths,
# house_damage, human_injuries, property_damage

EXPECTED_TOTALS = {
    "SOUTHERN CIRCLE": (93, 782, 24, 54, 258, 70),
    "HIGH RANGE CIRCLE": (65, 1295, 38, 93, 387, 147),
    "CENTRAL CIRCLE": (82, 625, 21, 14, 196, 142),
    "EASTERN CIRCLE": (121, 1181, 56, 15, 307, 167),
    "NORTHERN CIRCLE": (196, 2844, 25, 61, 512, 124),
    "AGASTHYAVANAM BIOLOGICAL PARK": (2, 25, 1, 1, 3, 1),
    "FIELD DIRECTOR (PROJECT TIGER)": (1, 44, 1, 0, 3, 40),
    "WILDLIFE PALAKKAD": (67, 607, 2, 10, 8, 15),
}

MEASURES = [
    "cattle_loss",
    "crop_damage",
    "human_deaths",
    "house_damage",
    "human_injuries",
    "property_damage",
]

EXPECTED_RANGE_GRAND_TOTAL = (
    637, 6617, 144, 194, 1416, 636
)

EXPECTED_PUBLISHED_GRAND_TOTAL = (
    627, 7403, 168, 248, 1674, 706
)


# ============================================================
# 5. HELPER FUNCTIONS
# ============================================================

def clean_text(value):

    if pd.isna(value):
        return ""

    return (
        str(value)
        .replace("\u00a0", " ")
        .replace("\n", " ")
        .strip()
    )


def normalize_text(value):

    return " ".join(clean_text(value).lower().split())


def to_count(value):

    if pd.isna(value):
        return 0

    value = clean_text(value).replace(",", "")

    if value in ("", "-", "–", "—"):
        return 0

    number = pd.to_numeric(value, errors="coerce")

    if pd.isna(number):
        raise ValueError(f"Invalid count: {value}")

    if number < 0 or number != int(number):
        raise ValueError(f"Invalid count: {value}")

    return int(number)


def calculate_totals(frame):

    return tuple(
        int(frame[column].sum())
        for column in MEASURES
    )


# ============================================================
# 6. CHECK INPUT FILES
# ============================================================

print("\nCHECKING INPUT FILES")
print("--------------------")

for filename, page_number in FILES:

    file_path = INPUT_DIR / filename

    if not file_path.exists():

        raise FileNotFoundError(
            f"Missing input file: {file_path}"
        )

    print(f"Found: {filename} (PDF page {page_number})")


# ============================================================
# 7. EXTRACT RANGE RECORDS
# ============================================================

records = []
current_division = None

for filename, page_number in FILES:

    print(f"\nProcessing {filename}...")

    df = pd.read_csv(
        INPUT_DIR / filename,
        skiprows=1,
        header=None,
        names=COLUMNS,
        dtype=str,
        encoding="utf-8",
    )

    for row_index, row in df.iterrows():

        division_value = clean_text(row["division"])
        range_name = clean_text(row["range"])

        normalized_division = normalize_text(division_value)

        # Skip repeated headers.
        if normalized_division in ("division", "range"):
            continue

        # Skip subtotal rows.
        if "total" in normalized_division:
            continue

        # Skip source notes.
        if normalized_division.startswith("source"):
            continue

        # Skip fully empty rows.
        if not division_value and not range_name:
            continue

        # Carry forward division name for continuation rows.
        if division_value:
            current_division = division_value

        # Ignore rows without range names.
        if not range_name:
            continue

        if current_division is None:

            raise ValueError(
                f"Missing division for range {range_name}, "
                f"page {page_number}"
            )

        normalized_current = normalize_text(current_division)

        if normalized_current not in NORMALIZED_DIVISION_MAP:

            raise ValueError(
                f"Unmapped division: {current_division}, "
                f"page {page_number}"
            )

        administrative_unit = NORMALIZED_DIVISION_MAP[
            normalized_current
        ]

        values = {
            "cattle_loss": to_count(row["cattle_loss"]),
            "crop_damage": to_count(row["crop_damage"]),
            "human_deaths": to_count(row["human_deaths"]),
            "house_damage": to_count(row["house_damage"]),
            "human_injuries": to_count(row["human_injuries"]),
            "property_damage": to_count(row["property_damage"]),
        }

        records.append({
            "report_year": "2021-22",
            "administrative_unit": administrative_unit,
            "division": current_division,
            "range": range_name,
            **values,
            "source_pdf": "forest_statistics_2021-22.pdf",
            "source_page": page_number,
        })

    print(
        f"Processed {filename}: "
        f"{len(records)} cumulative records"
    )


# ============================================================
# 8. CREATE DATAFRAME
# ============================================================

data = pd.DataFrame(records)

if data.empty:
    raise ValueError("No range records extracted.")

print("\nDATASET SUMMARY")
print("---------------")
print("Total records:", len(data))
print("Administrative units:", data["administrative_unit"].nunique())
print("Divisions:", data["division"].nunique())
print("Ranges:", data["range"].nunique())


# ============================================================
# 9. DATA QUALITY CHECKS
# ============================================================

print("\nDATA QUALITY CHECKS")
print("--------------------")

if data["range"].isna().any():
    raise ValueError("Missing range names.")

if data["division"].isna().any():
    raise ValueError("Missing division names.")

if data[MEASURES].isna().any().any():
    raise ValueError("Missing impact values.")

if (data[MEASURES] < 0).any().any():
    raise ValueError("Negative impact values.")

if data.duplicated(
    subset=["administrative_unit", "division", "range"]
).any():

    raise ValueError("Duplicate division/range records.")

print("Missing-value check: PASSED")
print("Negative-value check: PASSED")
print("Duplicate check: PASSED")


# ============================================================
# 10. RANGE GRAND TOTAL VALIDATION
# ============================================================

actual_range_grand_total = calculate_totals(data)

print("\nRANGE GRAND TOTAL")
print("-----------------")
print("Calculated:", actual_range_grand_total)
print("Expected:", EXPECTED_RANGE_GRAND_TOTAL)

if actual_range_grand_total != EXPECTED_RANGE_GRAND_TOTAL:

    raise ValueError(
        "Range grand total does not match the independently "
        f"verified extracted values: {actual_range_grand_total}"
    )

print("Range grand total: PASSED")


# ============================================================
# 11. ADMINISTRATIVE UNIT VALIDATION
# ============================================================

print("\nADMINISTRATIVE UNIT VALIDATION")
print("------------------------------")

audit = []

for unit, published in EXPECTED_TOTALS.items():

    subset = data[
        data["administrative_unit"] == unit
    ]

    calculated = calculate_totals(subset)

    differences = tuple(
        calculated[i] - published[i]
        for i in range(len(MEASURES))
    )

    if calculated == published:
        status = "PASSED"

    elif unit in ("SOUTHERN CIRCLE", "HIGH RANGE CIRCLE"):
        status = "DOCUMENTED_SOURCE_MISMATCH"

    else:
        status = "UNEXPECTED_MISMATCH"

    audit_record = {
        "report_year": "2021-22",
        "administrative_unit": unit,
    }

    for i, measure in enumerate(MEASURES):

        audit_record[f"calculated_{measure}"] = calculated[i]
        audit_record[f"published_{measure}"] = published[i]
        audit_record[f"difference_{measure}"] = differences[i]

    audit_record["validation_status"] = status

    audit.append(audit_record)

    print(f"\n{unit}")
    print("Calculated:", calculated)
    print("Published:", published)
    print("Difference:", differences)
    print("Status:", status)

    if status == "UNEXPECTED_MISMATCH":

        raise ValueError(
            f"Unexpected mismatch in {unit}. "
            f"Calculated: {calculated}; Published: {published}"
        )


# ============================================================
# 12. PUBLISHED SUBTOTAL GRAND TOTAL
# ============================================================

published_grand_total = tuple(
    sum(values[i] for values in EXPECTED_TOTALS.values())
    for i in range(len(MEASURES))
)

print("\nPUBLISHED SUBTOTAL GRAND TOTAL")
print("------------------------------")
print("Calculated:", published_grand_total)
print("Expected:", EXPECTED_PUBLISHED_GRAND_TOTAL)

if published_grand_total != EXPECTED_PUBLISHED_GRAND_TOTAL:

    raise ValueError(
        "Published subtotal grand total does not match "
        "the verified reference values."
    )


# ============================================================
# 13. SAVE PROCESSED DATASET
# ============================================================

output_file = (
    OUTPUT_DIR / "conflict_by_division_range_2021_22.csv"
)

data.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig",
)

print("\nPROCESSED DATASET SAVED")
print(output_file)


# ============================================================
# 14. SAVE VALIDATION AUDIT
# ============================================================

audit_file = (
    OUTPUT_DIR / "conflict_division_validation_2021_22.csv"
)

audit_df = pd.DataFrame(audit)

audit_df.to_csv(
    audit_file,
    index=False,
    encoding="utf-8-sig",
)

print("\nVALIDATION AUDIT SAVED")
print(audit_file)


# ============================================================
# 15. SAVE DATA QUALITY NOTES
# ============================================================

notes_file = (
    OUTPUT_DIR / "conflict_data_quality_notes_2021_22.md"
)

notes = f"""# Data Quality Notes: 2021-22 Division-wise Conflict Data

## Source

Kerala Forest Department, Forest Statistics 2021-22.

Table 3.2, PDF pages 133-137
(printed pages 121-125).

## Extracted dataset

- Range records: {len(data)}
- Administrative units: {data['administrative_unit'].nunique()}
- Divisions: {data['division'].nunique()}
- Unique ranges: {data['range'].nunique()}

## Measures

1. Cattle loss
2. Crop damage
3. Human deaths
4. House damage
5. Human injuries
6. Property damage

## Source discrepancy 1: Southern Circle

Calculated from displayed range rows:

{calculate_totals(data[data['administrative_unit'] == 'SOUTHERN CIRCLE'])}

Published subtotal:

{EXPECTED_TOTALS['SOUTHERN CIRCLE']}

The difference is 10 cattle-loss cases.

## Source discrepancy 2: High Range Circle

Calculated from displayed range rows:

{calculate_totals(data[data['administrative_unit'] == 'HIGH RANGE CIRCLE'])}

Published subtotal:

{EXPECTED_TOTALS['HIGH RANGE CIRCLE']}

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

{actual_range_grand_total}

## Sum of published administrative subtotals

{published_grand_total}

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
"""

notes_file.write_text(
    notes,
    encoding="utf-8",
)

print("\nDATA QUALITY NOTES SAVED")
print(notes_file)


# ============================================================
# 16. FINAL STATUS
# ============================================================

print("\n" + "=" * 60)
print("PROCESSING COMPLETED")
print("=" * 60)

print("Range records:", len(data))
print("Administrative units:", data["administrative_unit"].nunique())
print("Divisions:", data["division"].nunique())
print("Ranges:", data["range"].nunique())

print("\nRange grand total:", actual_range_grand_total)
print("Published subtotal sum:", published_grand_total)

print("\nDocumented source discrepancies:")

for item in audit:
    if item["validation_status"] == "DOCUMENTED_SOURCE_MISMATCH":
        print("-", item["administrative_unit"])

print("\nOUTPUT FILES")
print("1.", output_file)
print("2.", audit_file)
print("3.", notes_file)

print("\nVALIDATION: COMPLETED WITH DOCUMENTED SOURCE DISCREPANCIES")

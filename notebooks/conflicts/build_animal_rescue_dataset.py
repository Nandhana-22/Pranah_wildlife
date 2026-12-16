
import pandas as pd
from pathlib import Path

# Project root
ROOT = Path(__file__).resolve().parents[2]

# Input directory
INPUT_DIR = (
    ROOT
    / "datasets"
    / "raw"
    / "conflict"
    / "extracted_tables"
    / "forest_statistics_2023-24"
)

# Output directory
OUTPUT_DIR = ROOT / "datasets" / "processed" / "wildlife"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Source files
FILES = [
    ("page_099_table_03.csv", 99),
    ("page_100_table_02.csv", 100),
]

frames = []

for filename, page_number in FILES:

    file_path = INPUT_DIR / filename

    # Skip generic extracted header; supply column names
    df = pd.read_csv(
        file_path,
        skiprows=1,
        header=None,
        names=["serial_no", "species_original", "rescue_count"],
        encoding="utf-8"
    )

    # Remove whitespace
    df["serial_no"] = df["serial_no"].astype(str).str.strip()
    df["species_original"] = (
        df["species_original"].astype(str).str.strip()
    )

    # Convert values
    df["rescue_count"] = pd.to_numeric(
        df["rescue_count"], errors="coerce"
    )

    # Keep numbered species/category records only
    df = df[
        df["serial_no"].str.fullmatch(r"\d+")
    ].copy()

    df["serial_no"] = df["serial_no"].astype(int)
    df["source_page"] = page_number

    frames.append(df)

# Combine both pages
data = pd.concat(frames, ignore_index=True)

# Add metadata
data.insert(0, "report_year", "2023-24")
data.insert(4, "source_pdf", "forest_statistics_2023-24.pdf")

# Sort by serial number
data = data.sort_values("serial_no").reset_index(drop=True)

# Expected total from the report
EXPECTED_TOTAL = 5115

calculated_total = int(data["rescue_count"].sum())

# Validation
print("\nANIMAL RESCUE DATASET VALIDATION")
print("-----------------------------------")
print("Number of records:", len(data))
print("Calculated total:", calculated_total)
print("Expected total:", EXPECTED_TOTAL)

if len(data) != 34:
    raise ValueError(
        f"Expected 34 records, found {len(data)}"
    )

if calculated_total != EXPECTED_TOTAL:
    raise ValueError(
        f"Total mismatch: expected {EXPECTED_TOTAL}, "
        f"got {calculated_total}"
    )

if data["rescue_count"].isna().any():
    raise ValueError("Missing rescue counts detected")

# Save processed dataset
output_file = (
    OUTPUT_DIR / "animal_rescue_by_species_2023_24.csv"
)

data.to_csv(output_file, index=False, encoding="utf-8-sig")

print("\nDATASET CREATED SUCCESSFULLY")
print("-----------------------------------")
print("Output:", output_file)
print(data.to_string(index=False))
print("\nValidation: PASSED")

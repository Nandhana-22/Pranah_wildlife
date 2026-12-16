
from pathlib import Path
import pandas as pd

# --------------------------------------------------
# 1. Project paths
# --------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[2]

RAW_DIR = (
    PROJECT_ROOT
    / "datasets"
    / "raw"
    / "conflict"
    / "extracted_tables"
    / "forest_statistics_2023-24"
)

OUTPUT_DIR = PROJECT_ROOT / "datasets" / "processed" / "wildlife"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

OUTPUT_FILE = OUTPUT_DIR / "snake_rescue_2023_24.csv"

# --------------------------------------------------
# 2. Source files and their PDF page numbers
# --------------------------------------------------

source_files = [
    ("page_100_table_03.csv", 100),
    ("page_101_table_02.csv", 101),
]

frames = []

for filename, page_number in source_files:

    file_path = RAW_DIR / filename

    if not file_path.exists():
        raise FileNotFoundError(f"Missing source file: {file_path}")

    df = pd.read_csv(
        file_path,
        skiprows=1,
        header=None,
        names=["serial_no", "species_original", "rescue_count"],
        dtype=str
    )

    # Keep numbered species/category rows only.
    df = df[
        df["serial_no"].str.strip().str.fullmatch(r"\d+").fillna(False)
    ].copy()

    df["serial_no"] = pd.to_numeric(
        df["serial_no"], errors="raise"
    ).astype(int)

    df["rescue_count"] = pd.to_numeric(
        df["rescue_count"], errors="raise"
    ).astype(int)

    df["report_year"] = "2023-24"
    df["source_pdf"] = "forest_statistics_2023-24.pdf"
    df["source_page"] = page_number

    frames.append(df)

# --------------------------------------------------
# 3. Combine the records
# --------------------------------------------------

data = pd.concat(frames, ignore_index=True)

data = data[
    [
        "report_year",
        "serial_no",
        "species_original",
        "rescue_count",
        "source_pdf",
        "source_page",
    ]
]

data = data.sort_values("serial_no").reset_index(drop=True)

# --------------------------------------------------
# 4. Validate the dataset
# --------------------------------------------------

calculated_total = int(data["rescue_count"].sum())

assert len(data) == 32, (
    f"Expected 32 records, found {len(data)}"
)

assert calculated_total == 15051, (
    f"Expected 15051, found {calculated_total}"
)

assert data["serial_no"].tolist() == list(range(1, 33)), (
    "Serial numbers are missing or duplicated"
)

assert data["species_original"].notna().all()
assert data["rescue_count"].ge(0).all()

# --------------------------------------------------
# 5. Save the processed dataset
# --------------------------------------------------

data.to_csv(OUTPUT_FILE, index=False, encoding="utf-8-sig")

# --------------------------------------------------
# 6. Display validation results
# --------------------------------------------------

print("\nSNAKE RESCUE DATASET CREATED")
print("-----------------------------------")
print("Output:", OUTPUT_FILE)
print("Records:", len(data))
print("Total rescues:", calculated_total)
print("Expected total: 15051")
print("Validation: PASSED")

print("\nSpecies/category records:")
print(data.to_string(index=False))

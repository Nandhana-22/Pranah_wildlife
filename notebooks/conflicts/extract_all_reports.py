
from pathlib import Path
import pdfplumber
import pandas as pd
import re

# Project directory
BASE_DIR = Path(__file__).resolve().parents[2]

# Input and output folders
PDF_DIR = BASE_DIR / "datasets/raw/conflict/pdfs"
OUTPUT_DIR = BASE_DIR / "datasets/raw/conflict/extracted_tables"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Find all PDF files
pdf_files = sorted(PDF_DIR.glob("*.pdf"))

if not pdf_files:
    print("ERROR: No PDF files found!")
    print("Check:", PDF_DIR)
    raise SystemExit(1)

inventory = []

print(f"Found {len(pdf_files)} PDF reports.")

for pdf_path in pdf_files:

    print(f"\nProcessing: {pdf_path.name}")

    report_name = pdf_path.stem
    report_folder = OUTPUT_DIR / report_name

    report_folder.mkdir(parents=True, exist_ok=True)

    with pdfplumber.open(pdf_path) as pdf:

        print("Total pages:", len(pdf.pages))

        for page_number, page in enumerate(pdf.pages, start=1):

            tables = page.extract_tables()

            if not tables:
                continue

            for table_number, table in enumerate(tables, start=1):

                if not table:
                    continue

                # Convert extracted table into DataFrame
                df = pd.DataFrame(table)

                # Remove completely empty rows and columns
                df = df.dropna(how="all")
                df = df.dropna(axis=1, how="all")

                if df.empty:
                    continue

                # Preserve original extracted cell text
                df = df.apply(
                    lambda col: col.map(
                        lambda x: x.strip() if isinstance(x, str) else x
                    )
                )

                # Give temporary column names
                df.columns = [
                    f"column_{i+1}" for i in range(len(df.columns))
                ]

                # Save each table separately
                output_file = (
                    report_folder /
                    f"page_{page_number:03d}_table_{table_number:02d}.csv"
                )

                df.to_csv(output_file, index=False, encoding="utf-8-sig")

                inventory.append({
                    "source_pdf": pdf_path.name,
                    "page_number": page_number,
                    "table_number": table_number,
                    "rows": len(df),
                    "columns": len(df.columns),
                    "output_file": str(output_file.relative_to(BASE_DIR))
                })

                print(
                    f"  Page {page_number}: "
                    f"Table {table_number} extracted"
                )

# Create extraction inventory
inventory_df = pd.DataFrame(inventory)

inventory_path = OUTPUT_DIR / "extraction_inventory.csv"

inventory_df.to_csv(
    inventory_path,
    index=False,
    encoding="utf-8-sig"
)

print("\n--------------------------------")
print("PDF EXTRACTION COMPLETED")
print("--------------------------------")
print("Reports processed:", len(pdf_files))
print("Tables extracted:", len(inventory))
print("Inventory:", inventory_path)

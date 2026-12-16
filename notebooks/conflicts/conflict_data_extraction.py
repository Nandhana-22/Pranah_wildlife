
import pdfplumber
import pandas as pd

pdf_path = (
    "datasets/raw/conflict/"
    "forest_statistics_2022_23.pdf"
)

all_tables = []

with pdfplumber.open(pdf_path) as pdf:

    for page_number, page in enumerate(pdf.pages):

        tables = page.extract_tables()

        for table in tables:

            if table:
                df = pd.DataFrame(table)

                all_tables.append({
                    "page": page_number + 1,
                    "table": df
                })

print("Tables extracted:", len(all_tables))

for i, item in enumerate(all_tables):
    print(f"\nTable {i + 1}, page {item['page']}")
    print(item["table"].head(10))

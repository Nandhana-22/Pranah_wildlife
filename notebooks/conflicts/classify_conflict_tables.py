
from pathlib import Path
import csv
import re

# Project directories
BASE_DIR = Path(__file__).resolve().parents[2]

EXTRACTED_DIR = (
    BASE_DIR / "datasets" / "raw" / "conflict" / "extracted_tables"
)

OUTPUT_DIR = (
    BASE_DIR / "datasets" / "processed" / "conflict"
)

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

OUTPUT_FILE = OUTPUT_DIR / "conflict_table_candidates.csv"

# Keywords that may identify human-wildlife conflict information
KEYWORD_GROUPS = {
    "conflict": [
        "human wildlife conflict",
        "human-wildlife conflict",
        "man animal conflict",
        "man-animal conflict",
        "wildlife conflict",
        "animal attack",
        "wild animal attack",
        "conflict incident",
        "conflict cases",
    ],
    "species": [
        "elephant",
        "wild boar",
        "wild pig",
        "leopard",
        "tiger",
        "bison",
        "gaur",
        "monkey",
        "snake",
        "bear",
    ],
    "human_impact": [
        "human death",
        "human deaths",
        "human casualty",
        "human casualties",
        "human injury",
        "human injuries",
        "persons killed",
        "persons injured",
    ],
    "property_damage": [
        "crop damage",
        "crop loss",
        "agricultural damage",
        "property damage",
        "house damage",
        "damage to crops",
    ],
    "livestock": [
        "livestock",
        "cattle killed",
        "cattle loss",
        "domestic animals",
        "animal loss",
    ],
    "compensation": [
        "compensation",
        "ex gratia",
        "relief amount",
        "compensation paid",
    ],
    "prevention": [
        "mitigation",
        "preventive measures",
        "solar fence",
        "elephant proof trench",
        "rapid response team",
    ],
    "location": [
        "district wise",
        "district-wise",
        "forest division",
        "forest circle",
        "range wise",
        "panchayat",
    ],
}

# Flatten keywords for matching
ALL_KEYWORDS = [
    keyword
    for keywords in KEYWORD_GROUPS.values()
    for keyword in keywords
]

csv_files = [
    path
    for path in EXTRACTED_DIR.rglob("*.csv")
    if path.name.lower() != "extraction_inventory.csv"
]

print(f"Total extracted CSV tables: {len(csv_files)}")

results = []

for file_path in csv_files:

    try:
        with open(
            file_path,
            "r",
            encoding="utf-8-sig",
            errors="replace",
            newline=""
        ) as file:

            rows = list(csv.reader(file))

        # Combine all cells into searchable text
        text = " ".join(
            str(cell)
            for row in rows
            for cell in row
        ).lower()

        text = re.sub(r"\s+", " ", text)

        matched_keywords = []
        matched_categories = []

        for category, keywords in KEYWORD_GROUPS.items():

            category_matches = [
                keyword
                for keyword in keywords
                if keyword in text
            ]

            if category_matches:
                matched_categories.append(category)
                matched_keywords.extend(category_matches)

        if matched_keywords:

            # Extract report name and page/table numbers
            report_name = file_path.parent.name

            match = re.search(
                r"page_(\d+)_table_(\d+)",
                file_path.stem
            )

            page_number = match.group(1) if match else ""
            table_number = match.group(2) if match else ""

            results.append({
                "source_pdf": report_name + ".pdf",
                "page_number": page_number,
                "table_number": table_number,
                "matched_categories": ", ".join(matched_categories),
                "matched_keywords": ", ".join(
                    sorted(set(matched_keywords))
                ),
                "number_of_categories": len(matched_categories),
                "relative_file": str(
                    file_path.relative_to(BASE_DIR)
                ),
                "table_preview": text[:500],
            })

    except Exception as error:
        print(f"Could not read {file_path.name}: {error}")

# Rank tables with more relevant categories first
results.sort(
    key=lambda item: item["number_of_categories"],
    reverse=True
)

# Save candidate inventory
fieldnames = [
    "source_pdf",
    "page_number",
    "table_number",
    "matched_categories",
    "matched_keywords",
    "number_of_categories",
    "relative_file",
    "table_preview",
]

with open(
    OUTPUT_FILE,
    "w",
    encoding="utf-8-sig",
    newline=""
) as file:

    writer = csv.DictWriter(
        file,
        fieldnames=fieldnames
    )

    writer.writeheader()
    writer.writerows(results)

print("\n========== CLASSIFICATION COMPLETED ==========")
print(f"Tables scanned: {len(csv_files)}")
print(f"Potential conflict tables: {len(results)}")
print(f"Output saved to: {OUTPUT_FILE}")

print("\nTop candidate tables:")

for item in results[:20]:
    print(
        f"{item['source_pdf']} | "
        f"Page {item['page_number']} | "
        f"Categories: {item['matched_categories']}"
    )

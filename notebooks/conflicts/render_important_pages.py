
from pathlib import Path
import fitz

BASE_DIR = Path(__file__).resolve().parents[2]

PDF_DIR = BASE_DIR / "datasets" / "raw" / "conflict" / "pdfs"

OUTPUT_DIR = (
    BASE_DIR
    / "datasets"
    / "processed"
    / "conflict"
    / "pdf_page_previews"
)

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

TARGET_PAGES = {
    "forest_statistics_2020-21.pdf": [94, 95],
    "forest_statistics_2021-22.pdf": [137, 144],
    "forest_statistics_2022-23.pdf": [130],
    "forest_statistics_2023-24.pdf": [104],
}

for pdf_name, pages in TARGET_PAGES.items():

    pdf_path = PDF_DIR / pdf_name

    if not pdf_path.exists():
        print(f"PDF not found: {pdf_name}")
        continue

    document = fitz.open(pdf_path)

    for page_number in pages:

        page_index = page_number - 1

        if page_index < 0 or page_index >= len(document):
            print(f"Invalid page {page_number}: {pdf_name}")
            continue

        page = document.load_page(page_index)

        # Render at higher resolution for readability
        pix = page.get_pixmap(
            matrix=fitz.Matrix(2.5, 2.5),
            alpha=False
        )

        output_name = (
            f"{Path(pdf_name).stem}_page_{page_number:03d}.png"
        )

        output_path = OUTPUT_DIR / output_name

        pix.save(output_path)

        print(f"Saved: {output_path}")

    document.close()

print("\nPDF page rendering completed.")

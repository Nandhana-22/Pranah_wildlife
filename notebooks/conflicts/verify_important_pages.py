
from pathlib import Path
import fitz
import pdfplumber

BASE_DIR = Path(__file__).resolve().parents[2]

PDF_DIR = BASE_DIR / "datasets" / "raw" / "conflict" / "pdfs"

OUTPUT_DIR = (
    BASE_DIR
    / "datasets"
    / "processed"
    / "conflict"
    / "verified_text"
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

    output_file = OUTPUT_DIR / f"{Path(pdf_name).stem}_verified.txt"

    with fitz.open(pdf_path) as document, \
            pdfplumber.open(pdf_path) as plumber_pdf:

        with open(output_file, "w", encoding="utf-8") as file:

            for page_number in pages:

                index = page_number - 1

                if index >= len(document):
                    continue

                fitz_page = document[index]
                plumber_page = plumber_pdf.pages[index]

                fitz_text = fitz_page.get_text("text")
                plumber_text = plumber_page.extract_text(layout=True)

                file.write("\n" + "=" * 80 + "\n")
                file.write(f"PDF: {pdf_name}\n")
                file.write(f"PAGE: {page_number}\n")
                file.write("=" * 80 + "\n\n")

                file.write("--- PyMuPDF extraction ---\n")
                file.write(fitz_text or "No text extracted")

                file.write("\n\n--- pdfplumber layout extraction ---\n")
                file.write(plumber_text or "No text extracted")

                file.write("\n\n")

    print(f"Saved: {output_file}")

print("\nVerification text extraction completed.")

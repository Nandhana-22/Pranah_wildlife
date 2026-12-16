
from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parents[2]

OUTPUT_DIR = (
    BASE_DIR
    / "datasets"
    / "processed"
    / "conflict"
)

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


# --------------------------------------------------
# DATASET 1: SPECIES-WISE CONFLICT INCIDENTS (2020-21)
# Source: Kerala Forest Statistics 2020-21, Table 7.3
# --------------------------------------------------

species_data = {
    "Snake": {
        "Human death": 52,
        "Human injury": 767,
        "Cattle death": 27,
        "Crop damage & property loss": 0
    },
    "Elephant": {
        "Human death": 27,
        "Human injury": 34,
        "Cattle death": 1,
        "Crop damage & property loss": 2945
    },
    "Wild boar": {
        "Human death": 8,
        "Human injury": 146,
        "Cattle death": 3,
        "Crop damage & property loss": 1898
    },
    "Wild gaur": {
        "Human death": 0,
        "Human injury": 2,
        "Cattle death": 0,
        "Crop damage & property loss": 58
    },
    "Tiger": {
        "Human death": 1,
        "Human injury": 0,
        "Cattle death": 141,
        "Crop damage & property loss": 23
    },
    "Leopard": {
        "Human death": 0,
        "Human injury": 0,
        "Cattle death": 164,
        "Crop damage & property loss": 7
    },
    "Others": {
        "Human death": 0,
        "Human injury": 39,
        "Cattle death": 64,
        "Crop damage & property loss": 1610
    }
}

incident_rows = []

for species, categories in species_data.items():
    for category, count in categories.items():
        incident_rows.append({
            "reporting_year": "2020-21",
            "state": "Kerala",
            "species": species,
            "impact_category": category,
            "reported_count": count,
            "measurement_type": "reported_conflict_incidents",
            "source_report": "forest_statistics_2020-21.pdf",
            "source_table": "Table 7.3",
            "source_page": 94
        })

incident_df = pd.DataFrame(incident_rows)

incident_path = OUTPUT_DIR / "conflict_incidents_2020_21.csv"
incident_df.to_csv(incident_path, index=False)


# --------------------------------------------------
# DATASET 2: COMPENSATION STATISTICS
# Sources: Tables 7.5, 3.8, 3.7 and 3.8
# --------------------------------------------------

compensation_columns = [
    "reporting_year",
    "administrative_unit",
    "administrative_level",
    "human_death_applicants",
    "human_death_amount_lakh",
    "human_injury_applicants",
    "human_injury_amount_lakh",
    "cattle_loss_applicants",
    "cattle_loss_amount_lakh",
    "crop_property_applicants",
    "crop_property_amount_lakh",
    "grand_total_applicants",
    "grand_total_amount_lakh",
    "source_report",
    "source_table",
    "source_page"
]

compensation_rows = []


def add_compensation(
    year, unit, level, values,
    report, table, page
):
    compensation_rows.append({
        "reporting_year": year,
        "administrative_unit": unit,
        "administrative_level": level,
        "human_death_applicants": values[0],
        "human_death_amount_lakh": values[1],
        "human_injury_applicants": values[2],
        "human_injury_amount_lakh": values[3],
        "cattle_loss_applicants": values[4],
        "cattle_loss_amount_lakh": values[5],
        "crop_property_applicants": values[6],
        "crop_property_amount_lakh": values[7],
        "grand_total_applicants": values[8],
        "grand_total_amount_lakh": values[9],
        "source_report": report,
        "source_table": table,
        "source_page": page
    })


# Values are stored in this order:
# Human death: applicants, amount
# Human injury: applicants, amount
# Cattle loss: applicants, amount
# Crop/property loss: applicants, amount
# Grand total: applicants, amount


# 2020-21: Table 7.5, PDF page 95

report_2020 = "forest_statistics_2020-21.pdf"

data_2020 = {
    "SC, Kollam": (12, 45.00, 187, 37.97, 47, 7.13, 722, 48.75, 968, 138.84),
    "HRC, Kottayam": (5, 0.00, 75, 13.62, 41, 2.13, 332, 27.21, 453, 42.96),
    "CC, Thrissur": (11, 21.00, 132, 50.68, 58, 8.39, 459, 33.13, 660, 113.20),
    "EC, Palakkad": (34, 84.50, 144, 48.54, 49, 7.78, 710, 76.99, 937, 217.81),
    "NC, Kannur": (27, 77.00, 429, 106.08, 114, 24.37, 3467, 216.21, 4037, 423.66),
    "ABP, Tvpm": (1, 5.00, 2, 0.05, 0, 0.00, 46, 2.87, 49, 7.92),
    "FD-PT, Kottayam": (2, 11.00, 1, 0.17, 0, 0.00, 55, 3.56, 58, 14.73),
    "WL, Palakkad": (5, 27.00, 7, 2.16, 71, 4.00, 906, 52.53, 989, 85.69),
    "Kerala statewide": (97, 270.50, 977, 259.27, 380, 53.80, 6697, 461.25, 8151, 1044.82)
}

for unit, values in data_2020.items():
    level = "state" if unit == "Kerala statewide" else "forest_circle"
    add_compensation(
        "2020-21", unit, level, values,
        report_2020, "Table 7.5", 95
    )


# 2021-22: Table 3.8, PDF page 144

report_2021 = "forest_statistics_2021-22.pdf"

data_2021 = {
    "SC, Kollam": (16, 47.00, 107, 28.96, 79, 14.06, 481, 25.87, 683, 115.89),
    "HRC, Kottayam": (30, 16.10, 116, 18.98, 23, 9.00, 285, 38.76, 454, 82.83),
    "CC, Thrissur": (18, 76.00, 129, 52.71, 80, 12.15, 780, 74.73, 1007, 215.60),
    "EC, Palakkad": (52, 176.50, 176, 63.46, 88, 15.05, 1094, 134.70, 1410, 389.71),
    "NC, Kannur": (33, 103.50, 284, 87.74, 133, 34.85, 3049, 176.73, 3499, 402.82),
    "ABP, Tvpm": (1, 10.00, 4, 0.38, 2, 0.38, 23, 1.64, 30, 12.40),
    "FD (PT), Kottayam": (1, 10.00, 5, 0.00, 1, 0.50, 65, 3.36, 72, 13.86),
    "WL, Palakkad": (1, 5.00, 9, 2.66, 87, 25.67, 824, 44.42, 921, 77.75),
    "Kerala statewide": (152, 444.10, 830, 254.90, 493, 111.66, 6601, 500.21, 8076, 1310.87)
}

for unit, values in data_2021.items():
    level = "state" if unit == "Kerala statewide" else "forest_circle"
    add_compensation(
        "2021-22", unit, level, values,
        report_2021, "Table 3.8", 144
    )


# 2022-23: Table 3.7, PDF page 130

report_2022 = "forest_statistics_2022-23.pdf"

data_2022 = {
    "SC, Kollam": (24, 57.50, 179, 41.46, 129, 22.98, 730, 56.99, 1062, 178.93),
    "HRC, Kottayam": (5, 35.00, 109, 35.07, 53, 14.32, 330, 17.45, 497, 101.84),
    "CC, Thrissur": (11, 47.00, 151, 62.64, 47, 7.80, 381, 35.31, 590, 152.75),
    "EC, Palakkad": (28, 79.81, 84, 30.86, 50, 9.35, 383, 34.75, 545, 154.77),
    "NC, Kannur": (25, 92.50, 210, 68.48, 188, 60.94, 2791, 141.03, 3214, 362.95),
    "ABP, Tvpm": (1, 5.00, 4, 0.54, 3, 0.22, 16, 1.34, 24, 7.10),
    "FD (PT), Kottayam": (1, 10.00, 11, 5.28, 2, 0.95, 108, 5.24, 122, 21.47),
    "WL, Palakkad": (4, 10.50, 5, 1.40, 72, 30.10, 517, 27.05, 598, 69.05),
    "Kerala statewide": (99, 337.31, 753, 245.73, 544, 146.66, 5256, 319.16, 6652, 1048.86)
}

for unit, values in data_2022.items():
    level = "state" if unit == "Kerala statewide" else "forest_circle"
    add_compensation(
        "2022-23", unit, level, values,
        report_2022, "Table 3.7", 130
    )


# 2023-24: Table 3.8, PDF page 104
# Statewide figures only; no circle-level breakdown on this page.

report_2023 = "forest_statistics_2023-24.pdf"

data_2023 = (
    184, 709.26,
    1603, 603.41,
    807, 230.11,
    8141, 637.02,
    10735, 2179.80
)

add_compensation(
    "2023-24",
    "Kerala statewide",
    "state",
    data_2023,
    report_2023,
    "Table 3.8",
    104
)

compensation_df = pd.DataFrame(
    compensation_rows,
    columns=compensation_columns
)

compensation_path = OUTPUT_DIR / "compensation_statistics.csv"
compensation_df.to_csv(compensation_path, index=False)


# --------------------------------------------------
# DATASET 3: PREVENTIVE STRUCTURES (2020-21)
# Source: Table 7.4, PDF page 94
# --------------------------------------------------

infrastructure_data = [
    {
        "forest_circle": "SC, Kollam",
        "solar_power_fencing_km": 127.05,
        "elephant_proof_trench_km": 9.104,
        "elephant_proof_wall_km": 1.407,
        "stone_pitched_trench_km": 0,
        "bio_fence_km": 0,
        "kayyala_km": 0.50,
        "others_km": 0
    },
    {
        "forest_circle": "HRC, Kottayam",
        "solar_power_fencing_km": 22.70,
        "elephant_proof_trench_km": 0.85,
        "elephant_proof_wall_km": 0,
        "stone_pitched_trench_km": 0,
        "bio_fence_km": 0,
        "kayyala_km": 0,
        "others_km": 0
    },
    {
        "forest_circle": "CC, Thrissur",
        "solar_power_fencing_km": 45.00,
        "elephant_proof_trench_km": 3.47,
        "elephant_proof_wall_km": 0,
        "stone_pitched_trench_km": 0,
        "bio_fence_km": 0,
        "kayyala_km": 0,
        "others_km": 0
    },
    {
        "forest_circle": "EC, Palakkad",
        "solar_power_fencing_km": 25.89,
        "elephant_proof_trench_km": 0.85,
        "elephant_proof_wall_km": 0.27,
        "stone_pitched_trench_km": 0,
        "bio_fence_km": 0,
        "kayyala_km": 0,
        "others_km": 0
    },
    {
        "forest_circle": "NC, Kannur",
        "solar_power_fencing_km": 188.35,
        "elephant_proof_trench_km": 7.00,
        "elephant_proof_wall_km": 10.13,
        "stone_pitched_trench_km": 0,
        "bio_fence_km": 0,
        "kayyala_km": 5.12,
        "others_km": 0.50
    },
    {
        "forest_circle": "ABP, Tvpm",
        "solar_power_fencing_km": 2.00,
        "elephant_proof_trench_km": 0,
        "elephant_proof_wall_km": 0,
        "stone_pitched_trench_km": 0,
        "bio_fence_km": 0,
        "kayyala_km": 0,
        "others_km": 0
    },
    {
        "forest_circle": "FDPT, Kottayam",
        "solar_power_fencing_km": 18.79,
        "elephant_proof_trench_km": 2.00,
        "elephant_proof_wall_km": 0,
        "stone_pitched_trench_km": 0,
        "bio_fence_km": 0,
        "kayyala_km": 0,
        "others_km": 0
    },
    {
        "forest_circle": "WL, Palakkad",
        "solar_power_fencing_km": 7.80,
        "elephant_proof_trench_km": 0,
        "elephant_proof_wall_km": 0,
        "stone_pitched_trench_km": 0.085,
        "bio_fence_km": 0,
        "kayyala_km": 0,
        "others_km": 0.128
    }
]

infrastructure_df = pd.DataFrame(infrastructure_data)

infrastructure_df.insert(0, "reporting_year", "2020-21")
infrastructure_df["measurement_unit"] = "kilometres"
infrastructure_df["source_report"] = "forest_statistics_2020-21.pdf"
infrastructure_df["source_table"] = "Table 7.4"
infrastructure_df["source_page"] = 94

infrastructure_path = OUTPUT_DIR / "preventive_structures_2020_21.csv"
infrastructure_df.to_csv(infrastructure_path, index=False)


# --------------------------------------------------
# COMPLETION SUMMARY
# --------------------------------------------------

print("\nInitial PRANAH datasets created successfully!\n")

for path in [
    incident_path,
    compensation_path,
    infrastructure_path
]:
    print(f"Created: {path.relative_to(BASE_DIR)}")

print("\nRecord counts:")
print(f"Conflict incident records: {len(incident_df)}")
print(f"Compensation records: {len(compensation_df)}")
print(f"Preventive infrastructure records: {len(infrastructure_df)}")

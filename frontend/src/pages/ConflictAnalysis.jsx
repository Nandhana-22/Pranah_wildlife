
import React, { useEffect, useMemo, useState } from "react";
import Papa from "papaparse";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ComposedChart,
} from "recharts";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Leaf,
  RefreshCcw,
  Search,
  ShieldCheck,
  Trees,
  Users,
  PawPrint,
} from "lucide-react";
import "../styles/ConflictAnalysis.css";

const FILES = {
  range: "/data/conflict_by_division_range_2021_22.csv",
  species: "/data/conflict_incidents_2020_21.csv",
  compensation: "/data/compensation_statistics.csv",
  infrastructure: "/data/preventive_structures_2020_21.csv",
  rescueSpecies: "/data/animal_rescue_by_species_2023_24.csv",
  rescueDivision: "/data/wildlife_rescue_by_division_2023_24.csv",
};

const COLORS = [
  "#245b46",
  "#c5a566",
  "#8ba895",
  "#a56f50",
  "#8996a0",
  "#b9ad8b",
];

const numberValue = (value) => {
  if (value === null || value === undefined || String(value).trim() === "") {
    return null;
  }

  const parsed = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : null;
};

const sumField = (rows, field) =>
  rows.reduce((total, row) => total + (numberValue(row[field]) ?? 0), 0);

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

const displayValue = (value) =>
  value === null || value === undefined ? "—" : formatNumber(value);

const uniqueValues = (rows, field) =>
  [...new Set(rows.map((row) => row[field]).filter(Boolean))].sort();

const groupSum = (rows, groupField, valueField) => {
  const grouped = {};

  rows.forEach((row) => {
    const label = row[groupField] || "Unspecified";
    const value = numberValue(row[valueField]);

    if (value === null) return;
    grouped[label] = (grouped[label] || 0) + value;
  });

  return Object.entries(grouped).map(([name, value]) => ({
    name,
    value,
  }));
};

const loadCsv = (path) =>
  new Promise((resolve, reject) => {
    Papa.parse(path, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const rows = result.data.filter((row) =>
          Object.values(row).some(
            (value) => value !== null && String(value).trim() !== ""
          )
        );

        if (result.errors?.length && rows.length === 0) {
          reject(new Error(result.errors[0].message));
          return;
        }

        resolve(rows);
      },
      error: (error) => reject(error),
    });
  });

function SectionHeading({ index, eyebrow, title, description }) {
  return (
    <div className="ca-section-heading">
      <div>
        <span className="ca-eyebrow">
          {index} / {eyebrow}
        </span>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, children, className = "" }) {
  return (
    <section className={`ca-card ${className}`}>
      <div className="ca-card-heading">
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function EmptyChart({ message = "No records available for this selection." }) {
  return <div className="ca-empty">{message}</div>;
}

function StatCard({ icon: Icon, label, value, note }) {
  return (
    <article className="ca-stat-card">
      <div className="ca-stat-top">
        <span>{label}</span>
        <Icon size={17} strokeWidth={1.7} />
      </div>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  );
}

function exportCsv(rows, filename) {
  if (!rows.length) return;

  const csv = Papa.unparse(rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function ConflictAnalysis() {
  const [datasets, setDatasets] = useState({
    range: [],
    species: [],
    compensation: [],
    infrastructure: [],
    rescueSpecies: [],
    rescueDivision: [],
  });

  const [loading, setLoading] = useState(true);
  const [loadErrors, setLoadErrors] = useState([]);
  const [year, setYear] = useState("All Years");
  const [circle, setCircle] = useState("All Circles");
  const [division, setDivision] = useState("All Divisions");
  const [forestRange, setForestRange] = useState("All Ranges");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const pageSize = 10;

  useEffect(() => {
    let active = true;

    const loadAll = async () => {
      setLoading(true);

      const keys = Object.keys(FILES);
      const results = await Promise.allSettled(
        keys.map((key) => loadCsv(FILES[key]))
      );

      if (!active) return;

      const nextData = {};
      const errors = [];

      results.forEach((result, index) => {
        const key = keys[index];

        if (result.status === "fulfilled") {
          nextData[key] = result.value;
        } else {
          nextData[key] = [];
          errors.push(
            `${key}: ${result.reason?.message || "Could not load CSV file"}`
          );
        }
      });

      setDatasets(nextData);
      setLoadErrors(errors);
      setLoading(false);
    };

    loadAll();

    return () => {
      active = false;
    };
  }, []);

  const rangeYears = useMemo(
    () => uniqueValues(datasets.range, "report_year"),
    [datasets.range]
  );

  const circles = useMemo(
    () => uniqueValues(datasets.range, "administrative_unit"),
    [datasets.range]
  );

  const divisions = useMemo(() => {
    const rows =
      circle === "All Circles"
        ? datasets.range
        : datasets.range.filter((row) => row.administrative_unit === circle);

    return uniqueValues(rows, "division");
  }, [datasets.range, circle]);

  const ranges = useMemo(() => {
    let rows = datasets.range;

    if (circle !== "All Circles") {
      rows = rows.filter((row) => row.administrative_unit === circle);
    }

    if (division !== "All Divisions") {
      rows = rows.filter((row) => row.division === division);
    }

    return uniqueValues(rows, "range");
  }, [datasets.range, circle, division]);

  const filteredRange = useMemo(() => {
    return datasets.range.filter((row) => {
      const matchesYear =
        year === "All Years" || row.report_year === year;
      const matchesCircle =
        circle === "All Circles" || row.administrative_unit === circle;
      const matchesDivision =
        division === "All Divisions" || row.division === division;
      const matchesRange =
        forestRange === "All Ranges" || row.range === forestRange;

      return (
        matchesYear && matchesCircle && matchesDivision && matchesRange
      );
    });
  }, [datasets.range, year, circle, division, forestRange]);

  const searchedRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return filteredRange;

    return filteredRange.filter((row) =>
      Object.values(row).some((value) =>
        String(value ?? "").toLowerCase().includes(term)
      )
    );
  }, [filteredRange, search]);

  useEffect(() => {
    setPage(1);
  }, [year, circle, division, forestRange, search]);

  const cropTotal = sumField(filteredRange, "crop_damage");
  const cattleTotal = sumField(filteredRange, "cattle_loss");
  const deathTotal = sumField(filteredRange, "human_deaths");
  const injuryTotal = sumField(filteredRange, "human_injuries");

  const rangeChartData = useMemo(() => {
    const grouped = {};

    filteredRange.forEach((row) => {
      const name = row.range || "Unspecified";
      if (!grouped[name]) {
        grouped[name] = {
          range: name,
          cropDamage: 0,
          cattleLoss: 0,
          propertyDamage: 0,
          humanImpact: 0,
        };
      }

      grouped[name].cropDamage += numberValue(row.crop_damage) ?? 0;
      grouped[name].cattleLoss += numberValue(row.cattle_loss) ?? 0;
      grouped[name].propertyDamage +=
        (numberValue(row.house_damage) ?? 0) +
        (numberValue(row.property_damage) ?? 0);
      grouped[name].humanImpact +=
        (numberValue(row.human_deaths) ?? 0) +
        (numberValue(row.human_injuries) ?? 0);
    });

    return Object.values(grouped).sort(
      (a, b) =>
        b.cropDamage + b.cattleLoss + b.propertyDamage + b.humanImpact -
        (a.cropDamage + a.cattleLoss + a.propertyDamage + a.humanImpact)
    );
  }, [filteredRange]);

  const impactBreakdown = useMemo(
    () => [
      { name: "Human deaths", value: deathTotal },
      { name: "Human injuries", value: injuryTotal },
      { name: "Cattle loss", value: cattleTotal },
      { name: "Crop damage", value: cropTotal },
      {
        name: "House damage",
        value: sumField(filteredRange, "house_damage"),
      },
      {
        name: "Property damage",
        value: sumField(filteredRange, "property_damage"),
      },
    ].filter((item) => item.value > 0),
    [filteredRange, deathTotal, injuryTotal, cattleTotal, cropTotal]
  );

  const speciesImpact = useMemo(
    () =>
      groupSum(
        datasets.species,
        "impact_category",
        "reported_count"
      ).sort((a, b) => b.value - a.value),
    [datasets.species]
  );

  const compensationRows = useMemo(
    () =>
      datasets.compensation.filter(
        (row) => row.administrative_level === "forest_circle"
      ),
    [datasets.compensation]
  );

  const compensationByYear = useMemo(() => {
    const grouped = {};

    compensationRows.forEach((row) => {
      const reportYear = row.reporting_year;
      const amount = numberValue(row.grand_total_amount_lakh);

      if (!reportYear || amount === null) return;
      grouped[reportYear] = (grouped[reportYear] || 0) + amount;
    });

    return Object.entries(grouped)
      .map(([reportYear, amount]) => ({
        year: reportYear,
        amount: Number(amount.toFixed(2)),
      }))
      .sort((a, b) => a.year.localeCompare(b.year));
  }, [compensationRows]);

  const compensationByCircle = useMemo(
    () =>
      compensationRows
        .filter((row) => row.reporting_year === "2020-21")
        .map((row) => ({
          circle: row.administrative_unit,
          amount: numberValue(row.grand_total_amount_lakh),
        }))
        .filter((row) => row.amount !== null)
        .sort((a, b) => b.amount - a.amount),
    [compensationRows]
  );

  const infrastructureData = useMemo(
    () =>
      datasets.infrastructure.map((row) => ({
        circle: row.forest_circle,
        solar: numberValue(row.solar_power_fencing_km) ?? 0,
        trench: numberValue(row.elephant_proof_trench_km) ?? 0,
        wall: numberValue(row.elephant_proof_wall_km) ?? 0,
        stone: numberValue(row.stone_pitched_trench_km) ?? 0,
        bio: numberValue(row.bio_fence_km) ?? 0,
        kayyala: numberValue(row.kayyala_km) ?? 0,
        others: numberValue(row.others_km) ?? 0,
      })),
    [datasets.infrastructure]
  );

  const rescueSpeciesData = useMemo(
    () =>
      datasets.rescueSpecies
        .map((row) => ({
          species: row.species_original,
          count: numberValue(row.rescue_count),
        }))
        .filter((row) => row.species && row.count !== null)
        .sort((a, b) => b.count - a.count)
        .slice(0, 12),
    [datasets.rescueSpecies]
  );

  const rescueDivisionData = useMemo(
    () =>
      datasets.rescueDivision
        .filter((row) => row.division_status === "identified")
        .map((row) => ({
          division: row.division_name,
          birds: numberValue(row.birds_rescued) ?? 0,
          animals: numberValue(row.animals_rescued) ?? 0,
        }))
        .sort(
          (a, b) =>
            b.birds + b.animals - (a.birds + a.animals)
        ),
    [datasets.rescueDivision]
  );

  const totalPages = Math.max(1, Math.ceil(searchedRows.length / pageSize));
  const visibleRows = searchedRows.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const resetFilters = () => {
    setYear("All Years");
    setCircle("All Circles");
    setDivision("All Divisions");
    setForestRange("All Ranges");
    setSearch("");
    setPage(1);
  };

  const handleCircleChange = (value) => {
    setCircle(value);
    setDivision("All Divisions");
    setForestRange("All Ranges");
  };

  const handleDivisionChange = (value) => {
    setDivision(value);
    setForestRange("All Ranges");
  };

  if (loading) {
    return (
      <main className="ca-layout">
        <div className="ca-loading">
          <Activity size={22} />
          <span>Loading verified PRANAH datasets...</span>
        </div>
      </main>
    );
  }

  return (
    <main className="ca-layout">
      <div className="ca-main">
        <section className="ca-intro">
          <div>
            <span className="ca-eyebrow">
              ENVIRONMENTAL INTELLIGENCE / ANALYTICS
            </span>
            <h1>
              Understanding conflict.
              <br />
              Supporting coexistence.
            </h1>
            <p>
              Explore verified human–wildlife conflict records, forest
              divisions and rescue statistics in Kerala.
            </p>
          </div>
          <div className="ca-intro-icon">
            <Activity size={29} />
          </div>
        </section>

        <section className="ca-data-notice">
          <ShieldCheck size={19} />
          <div>
            <strong>Verified Forest Department source datasets</strong>
            <p>
              Conflict range records: 2021–22. Species conflict and
              preventive infrastructure: 2020–21. Compensation: reporting
              years available in the source file. Wildlife rescue: 2023–24.
              Each chart retains its source reporting period.
            </p>
          </div>
        </section>

        {loadErrors.length > 0 && (
          <section className="ca-warning">
            <AlertCircle size={19} />
            <div>
              <strong>Some datasets could not be loaded.</strong>
              {loadErrors.map((error) => (
                <p key={error}>{error}</p>
              ))}
              <small>
                Check that the CSV files are inside frontend/public/data
                and that their filenames match the code.
              </small>
            </div>
          </section>
        )}

        <SectionHeading
          index="01"
          eyebrow="FILTER YOUR DATA"
          title="Analytical Filters"
          description="Filter the range-level conflict records by reporting year, forest circle, division and forest range."
        />

        <section className="ca-filter-panel">
          <div className="ca-filter-grid">
            <label className="ca-filter">
              <span>Reporting Year</span>
              <select value={year} onChange={(e) => setYear(e.target.value)}>
                <option>All Years</option>
                {rangeYears.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            <label className="ca-filter">
              <span>Forest Circle</span>
              <select
                value={circle}
                onChange={(e) => handleCircleChange(e.target.value)}
              >
                <option>All Circles</option>
                {circles.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            <label className="ca-filter">
              <span>Division</span>
              <select
                value={division}
                onChange={(e) => handleDivisionChange(e.target.value)}
              >
                <option>All Divisions</option>
                {divisions.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            <label className="ca-filter">
              <span>Forest Range</span>
              <select
                value={forestRange}
                onChange={(e) => setForestRange(e.target.value)}
              >
                <option>All Ranges</option>
                {ranges.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="ca-filter-actions">
            <button className="ca-secondary-btn" onClick={resetFilters}>
              <RefreshCcw size={13} />
              Reset Filters
            </button>
            <button
              className="ca-primary-btn"
              onClick={() =>
                exportCsv(filteredRange, "pranah_filtered_conflict_records.csv")
              }
              disabled={!filteredRange.length}
            >
              <Download size={14} />
              Export Filtered CSV
            </button>
          </div>
        </section>

        <SectionHeading
          index="02"
          eyebrow="RANGE-LEVEL OVERVIEW"
          title="Conflict Impact Overview"
          description="Verified range-level conflict records from Kerala Forest Statistics 2021–22."
        />

        <div className="ca-stats-grid">
          <StatCard
            icon={Leaf}
            label="Crop Damage"
            value={displayValue(cropTotal)}
            note="Reported records · 2021–22"
          />
          <StatCard
            icon={PawPrint}
            label="Cattle Loss"
            value={displayValue(cattleTotal)}
            note="Reported records · 2021–22"
          />
          <StatCard
            icon={Activity}
            label="Human Deaths"
            value={displayValue(deathTotal)}
            note="Reported records · 2021–22"
          />
          <StatCard
            icon={Users}
            label="Human Injuries"
            value={displayValue(injuryTotal)}
            note="Reported records · 2021–22"
          />
        </div>

        <p className="ca-data-footnote">
          Values are sums of the selected range-level records. They are
          reported counts, not independently verified unique incidents.
        </p>

        <div className="ca-charts-grid">
          <ChartCard
            title="Range-wise Conflict Impact"
            subtitle="Reported impact categories across the selected forest ranges."
          >
            {rangeChartData.length ? (
              <div className="ca-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rangeChartData} margin={{ top: 8, right: 8, left: 0, bottom: 55 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="range"
                      angle={-28}
                      textAnchor="end"
                      interval={0}
                      height={65}
                      tick={{ fontSize: 9 }}
                    />
                    <YAxis tick={{ fontSize: 9 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Bar dataKey="cropDamage" name="Crop Damage" fill="#245b46" />
                    <Bar dataKey="cattleLoss" name="Cattle Loss" fill="#c5a566" />
                    <Bar dataKey="propertyDamage" name="House + Property" fill="#8ba895" />
                    <Bar dataKey="humanImpact" name="Human Impact" fill="#a56f50" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart />
            )}
          </ChartCard>

          <ChartCard
            title="Impact Category Breakdown"
            subtitle="Combined totals from the selected range records."
          >
            {impactBreakdown.length ? (
              <div className="ca-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={impactBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      innerRadius={55}
                      outerRadius={95}
                      paddingAngle={2}
                    >
                      {impactBreakdown.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: 9 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart />
            )}
          </ChartCard>
        </div>

        <SectionHeading
          index="03"
          eyebrow="STATEWIDE SPECIES DATA"
          title="Species-Level Conflict Impact"
          description="Species and impact categories extracted from Kerala Forest Statistics 2020–21, Table 7.3."
        />

        <div className="ca-charts-grid">
          <ChartCard
            title="Conflict Classification"
            subtitle="Reported counts grouped by impact category."
          >
            {speciesImpact.length ? (
              <div className="ca-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={speciesImpact}
                    layout="vertical"
                    margin={{ top: 5, right: 15, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 9 }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={105}
                      tick={{ fontSize: 9 }}
                    />
                    <Tooltip />
                    <Bar dataKey="value" name="Reported Count" fill="#245b46" radius={[0, 5, 5, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart />
            )}
          </ChartCard>

          <ChartCard
            title="Species Impact Records"
            subtitle="Source records by species and impact category."
          >
            <div className="ca-mini-table-wrap">
              <table className="ca-table">
                <thead>
                  <tr>
                    <th>Species</th>
                    <th>Impact Category</th>
                    <th>Count</th>
                  </tr>
                </thead>
                <tbody>
                  {datasets.species.slice(0, 100).map((row, index) => (
                    <tr key={`${row.species}-${row.impact_category}-${index}`}>
                      <td>{row.species || "—"}</td>
                      <td>{row.impact_category || "—"}</td>
                      <td>{displayValue(numberValue(row.reported_count))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!datasets.species.length && (
                <EmptyChart message="Species conflict dataset is unavailable." />
              )}
            </div>
          </ChartCard>
        </div>

        <SectionHeading
          index="04"
          eyebrow="COMPENSATION"
          title="Compensation Analysis"
          description="Forest-circle compensation applicants and amounts, based on the reporting years present in the source dataset."
        />

        <div className="ca-charts-grid">
          <ChartCard
            title="Compensation by Reporting Year"
            subtitle="Sum of grand total compensation amounts for forest-circle records (₹ lakh)."
          >
            {compensationByYear.length ? (
              <div className="ca-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={compensationByYear} margin={{ top: 12, right: 15, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="year" tick={{ fontSize: 9 }} />
                    <YAxis tick={{ fontSize: 9 }} />
                    <Tooltip formatter={(value) => [`₹${formatNumber(value)} lakh`, "Amount"]} />
                    <Line
                      type="monotone"
                      dataKey="amount"
                      name="Compensation"
                      stroke="#245b46"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: "#c5a566" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart message="No forest-circle compensation records found." />
            )}
          </ChartCard>

          <ChartCard
            title="Compensation by Forest Circle"
            subtitle="Grand total amount for 2020–21 (₹ lakh)."
          >
            {compensationByCircle.length ? (
              <div className="ca-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={compensationByCircle} margin={{ top: 8, right: 8, left: 0, bottom: 55 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="circle"
                      angle={-28}
                      textAnchor="end"
                      interval={0}
                      height={65}
                      tick={{ fontSize: 8 }}
                    />
                    <YAxis tick={{ fontSize: 9 }} />
                    <Tooltip formatter={(value) => [`₹${formatNumber(value)} lakh`, "Amount"]} />
                    <Bar dataKey="amount" name="Compensation (₹ lakh)" fill="#c5a566" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart message="No 2020–21 forest-circle compensation records found." />
            )}
          </ChartCard>
        </div>

        <SectionHeading
          index="05"
          eyebrow="PREVENTION"
          title="Preventive Infrastructure"
          description="Length of preventive structures reported by forest circle in Kerala Forest Statistics 2020–21. Values are in kilometres."
        />

        <ChartCard
          title="Conflict Prevention Structures"
          subtitle="Reported infrastructure length by forest circle (km)."
          className="ca-full-card"
        >
          {infrastructureData.length ? (
            <div className="ca-chart ca-chart-tall">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={infrastructureData} margin={{ top: 8, right: 10, left: 0, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="circle"
                    angle={-25}
                    textAnchor="end"
                    interval={0}
                    height={70}
                    tick={{ fontSize: 9 }}
                  />
                  <YAxis tick={{ fontSize: 9 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 9 }} />
                  <Bar dataKey="solar" name="Solar Fencing" stackId="a" fill="#245b46" />
                  <Bar dataKey="trench" name="Elephant-proof Trench" stackId="a" fill="#c5a566" />
                  <Bar dataKey="wall" name="Elephant-proof Wall" stackId="a" fill="#8ba895" />
                  <Bar dataKey="stone" name="Stone-pitched Trench" stackId="a" fill="#8996a0" />
                  <Bar dataKey="bio" name="Bio Fence" stackId="a" fill="#a56f50" />
                  <Bar dataKey="kayyala" name="Kayyala" stackId="a" fill="#b9ad8b" />
                  <Bar dataKey="others" name="Others" stackId="a" fill="#9caa9e" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChart message="Preventive infrastructure dataset is unavailable." />
          )}
        </ChartCard>

        <SectionHeading
          index="06"
          eyebrow="WILDLIFE RESPONSE"
          title="Wildlife Rescue Analysis"
          description="Rescue records from Kerala Forest Statistics 2023–24. Species totals and division-level totals are shown separately."
        />

        <div className="ca-charts-grid">
          <ChartCard
            title="Rescue by Species"
            subtitle="Top species by reported rescue count."
          >
            {rescueSpeciesData.length ? (
              <div className="ca-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={rescueSpeciesData}
                    layout="vertical"
                    margin={{ top: 5, right: 15, left: 25, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 9 }} />
                    <YAxis
                      type="category"
                      dataKey="species"
                      width={115}
                      tick={{ fontSize: 8 }}
                    />
                    <Tooltip />
                    <Bar dataKey="count" name="Rescue Count" fill="#245b46" radius={[0, 5, 5, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart message="Rescue-by-species dataset is unavailable." />
            )}
          </ChartCard>

          <ChartCard
            title="Rescue by Forest Division"
            subtitle="Identified divisions only. Birds and animals are shown separately."
          >
            {rescueDivisionData.length ? (
              <div className="ca-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rescueDivisionData} margin={{ top: 8, right: 8, left: 0, bottom: 55 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="division"
                      angle={-25}
                      textAnchor="end"
                      interval={0}
                      height={65}
                      tick={{ fontSize: 8 }}
                    />
                    <YAxis tick={{ fontSize: 9 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 9 }} />
                    <Bar dataKey="birds" name="Birds" stackId="rescue" fill="#c5a566" />
                    <Bar dataKey="animals" name="Animals" stackId="rescue" fill="#245b46" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart message="No identified division rescue records found." />
            )}
          </ChartCard>
        </div>

        <section className="ca-source-panel">
          <SectionHeading
            index="07"
            eyebrow="SOURCE RECORDS"
            title="Filtered Conflict Records"
            description="Range-level records matching your selected filters."
          />

          <div className="ca-record-toolbar">
            <label className="ca-search">
              <Search size={15} />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search division or range..."
              />
            </label>

            <button
              className="ca-primary-btn"
              onClick={() =>
                exportCsv(searchedRows, "pranah_filtered_conflict_records.csv")
              }
              disabled={!searchedRows.length}
            >
              <Download size={14} />
              Export CSV
            </button>
          </div>

          <div className="ca-table-wrap">
            <table className="ca-table ca-record-table">
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Circle</th>
                  <th>Division</th>
                  <th>Range</th>
                  <th>Crop</th>
                  <th>Cattle</th>
                  <th>Deaths</th>
                  <th>Injuries</th>
                  <th>House</th>
                  <th>Property</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row, index) => (
                  <tr key={`${row.division}-${row.range}-${index}`}>
                    <td>{row.report_year || "—"}</td>
                    <td>{row.administrative_unit || "—"}</td>
                    <td>{row.division || "—"}</td>
                    <td><strong>{row.range || "—"}</strong></td>
                    <td>{displayValue(numberValue(row.crop_damage))}</td>
                    <td>{displayValue(numberValue(row.cattle_loss))}</td>
                    <td>{displayValue(numberValue(row.human_deaths))}</td>
                    <td>{displayValue(numberValue(row.human_injuries))}</td>
                    <td>{displayValue(numberValue(row.house_damage))}</td>
                    <td>{displayValue(numberValue(row.property_damage))}</td>
                    <td>
                      <small>
                        {row.source_pdf || "—"}
                        {row.source_page ? ` · p.${row.source_page}` : ""}
                      </small>
                    </td>
                  </tr>
                ))}
                {!visibleRows.length && (
                  <tr>
                    <td colSpan="11" className="ca-no-records">
                      No records match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="ca-pagination">
            <span>
              Showing{" "}
              {searchedRows.length ? (page - 1) * pageSize + 1 : 0}
              {"–"}
              {Math.min(page * pageSize, searchedRows.length)} of{" "}
              {searchedRows.length} records
            </span>
            <div>
              <button
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1}
              >
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        </section>

        <section className="ca-methodology">
          <FileSpreadsheet size={19} />
          <div>
            <strong>Data methodology and validation</strong>
            <p>
              The range-level conflict overview is calculated from the
              2021–22 division/range dataset. Species-level conflict
              classifications and preventive infrastructure use their
              2020–21 source tables. Compensation charts use forest-circle
              records from the compensation file and display amounts in
              lakh rupees. Wildlife rescue charts use 2023–24 records.
              These datasets represent different reporting periods and
              measurement categories; their values are not combined into
              a single total.
            </p>
            <p>
              Division rescue charts include rows marked “identified”.
              The source extraction audit identified a difference between
              the displayed division rows and the published High Range
              animal-rescue figure. Division-level values should therefore
              be interpreted as extracted row totals, not as a reconciled
              statewide total.
            </p>
          </div>
        </section>

        <footer className="ca-footer">
          <span>PRANAH · Predictive Risk Analysis Network for Animal-Human Harmony</span>
          <span>Verified source-based analytics</span>
        </footer>
      </div>
    </main>
  );
}

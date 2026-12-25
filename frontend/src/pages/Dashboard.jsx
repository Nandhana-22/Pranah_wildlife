import React, { useEffect, useMemo, useState } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import {
  LayoutDashboard, Home, Activity, BrainCircuit, Map, PawPrint, Leaf,
  Trees, FileText, Info, Bell, ShieldAlert, Wheat, HeartPulse, Building2,
  RefreshCw, Filter, Menu, X, Download, TrendingUp
} from "lucide-react";
import "../styles/Dashboard.css";

const DATA_FILES = {
  range: [
    "/data/conflict_by_division_range_2021_22_cleaned.csv",
    "/data/conflict_by_division_range_2021_22.csv"
  ],
  species: ["/data/conflict_incidents_2020_21.csv"],
  compensation: ["/data/compensation_statistics.csv"],
  infrastructure: ["/data/preventive_structures_2020_21.csv"],
  rescueDivision: ["/data/wildlife_rescue_by_division_2023_24.csv"],
  rescueSpecies: [
    "/data/wildlife_rescue_by_species_2023_24.csv",
    "/data/animal_rescue_by_species_2023_24.csv"
  ]
};

const COLORS = ["#174b3c", "#c9a85d", "#8d7052", "#6c9c85", "#b18a6b", "#9a4d3d", "#527b68", "#d4bd83"];
const GREEN = "#174b3c";
const GOLD = "#c9a85d";
const BROWN = "#8d7052";

const number = (value) => {
  const parsed = Number(String(value ?? "").replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
};
const sum = (rows, field) => rows.reduce((total, row) => total + number(row[field]), 0);
const format = (value) => Math.round(number(value)).toLocaleString("en-IN");
const formatLakh = (value) => `${number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })} L`;
const norm = (value) => String(value ?? "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
const includesAny = (value, words) => words.some((word) => norm(value).includes(norm(word)));

function parseCSV(text) {
  const input = String(text ?? "").replace(/^\uFEFF/, "");
  const records = [];
  let row = [], field = "", quoted = false;

  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (char === '"') {
      if (quoted && input[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(field.trim()); field = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && input[i + 1] === "\n") i++;
      row.push(field.trim());
      if (row.some((cell) => cell !== "")) records.push(row);
      row = []; field = "";
    } else field += char;
  }
  row.push(field.trim());
  if (row.some((cell) => cell !== "")) records.push(row);
  if (records.length < 2) return [];

  const headers = records[0].map((h) => h.trim().replace(/^\uFEFF/, ""));
  return records.slice(1).map((values) => {
    const item = {};
    headers.forEach((header, index) => { item[header] = values[index] ?? ""; });
    return item;
  });
}

async function loadCSV(urls) {
  const candidates = Array.isArray(urls) ? urls : [urls];
  const failures = [];
  for (const url of candidates) {
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      if (/^\s*(<!doctype html|<html)/i.test(text)) throw new Error("Server returned HTML instead of CSV");
      const rows = parseCSV(text);
      if (!rows.length) throw new Error("CSV loaded but contains no data rows");
      return rows;
    } catch (error) {
      failures.push(`${url}: ${error.message}`);
    }
  }
  throw new Error(failures.join(" ; "));
}

function isCircleRecord(row) {
  const level = norm(row.administrative_level);
  return level === "forestcircle" || level === "circle" || level.includes("forestcircle");
}
function isStateRecord(row) {
  const level = norm(row.administrative_level);
  return level === "state" || level === "statewide" || level.includes("statewide");
}
function isSouthernCircle(value) {
  const v = norm(value);
  return v.includes("southerncircle") || v.includes("sckollam") || v.includes("southcircle");
}
function matchesCircle(selected, value) {
  if (selected === "All Circles") return true;
  if (isSouthernCircle(selected)) return isSouthernCircle(value);
  return norm(selected) === norm(value);
}
function categoryType(value) {
  const v = norm(value);
  if (v.includes("death") || v.includes("fatal")) return "deaths";
  if (v.includes("injur")) return "injuries";
  if (v.includes("cattle") || v.includes("livestock")) return "cattle";
  if (v.includes("crop") || v.includes("property") || v.includes("agric")) return "crop";
  return "other";
}

function Sidebar({ active, setActive, mobileOpen, setMobileOpen }) {
  const navigation = [
    { label: "Home", icon: Home, path: "/" },
    { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { label: "Conflict Analysis", icon: Activity, path: "/analytics" },
    { label: "Risk Prediction (AI)", icon: BrainCircuit, path: "/prediction" },
    { label: "Hotspot Detection", icon: Map, path: "/hotspots" },
    { label: "Wildlife Monitoring", icon: PawPrint, path: "/wildlife" },
    { label: "Ecology & Environment", icon: Leaf, path: "/ecology" },
    { label: "Forest Regions", icon: Trees, path: "/map" },
    { label: "Kollam Monitoring", icon: ShieldAlert, path: "/report" },
    { label: "Reports & Insights", icon: FileText, path: "/analytics" },
    { label: "About PRANAH", icon: Info, path: "/about" }
  ];
  return <>
    {mobileOpen && <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />}
    <aside className={`pranah-sidebar ${mobileOpen ? "mobile-open" : ""}`}>
      <div className="brand">
        <div className="brand-symbol"><Leaf size={22} /></div>
        <div><h2>PRANAH</h2><span>Intelligence Platform</span></div>
        <button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19} /></button>
      </div>
      <nav className="sidebar-nav">
        {navigation.map((item) => {
          const Icon = item.icon;
          return <button key={item.label} className={`nav-item ${active === item.label ? "active" : ""}`}
            onClick={() => { setActive(item.label); if (item.path !== "/dashboard") window.location.href = item.path; setMobileOpen(false); }}>
            <Icon size={17} /><span>{item.label}</span>
          </button>;
        })}
      </nav>
      <div className="sidebar-bottom">
        <div className="focus-card">
          <div className="focus-heading"><Activity size={15} /><span>Primary Focus</span></div>
          <p>Kollam District &amp; Southern Circle, Kerala</p><small>Research monitoring area</small>
        </div>
        <div className="sidebar-footer"><span className="online-dot" />Research Dashboard</div>
      </div>
    </aside>
  </>;
}

function StatCard({ title, value, subtitle, icon: Icon, tone = "green" }) {
  return <article className="stat-card">
    <div className="stat-card-top"><span>{title}</span><div className={`stat-icon ${tone}`}><Icon size={19} /></div></div>
    <div className="stat-value">{value}</div><p>{subtitle}</p>
  </article>;
}
function ChartCard({ title, subtitle, children, className = "" }) {
  return <section className={`chart-card ${className}`}>
    <div className="chart-heading"><h3>{title}</h3><p>{subtitle}</p></div>
    <div className="chart-body">{children}</div>
  </section>;
}
function EmptyChart({ message = "No verified records available for this chart." }) {
  return <div className="empty-chart">{message}</div>;
}
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return <div className="pranah-tooltip">
    <strong>{label}</strong>
    {payload.map((item, i) => <div key={`${item.dataKey}-${i}`}><span style={{ background: item.color || item.fill }} />{item.name}: {format(item.value)}</div>)}
  </div>;
};

export default function Dashboard() {
  const [data, setData] = useState({ range: [], species: [], compensation: [], infrastructure: [], rescueDivision: [], rescueSpecies: [] });
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);
  const [year, setYear] = useState("All Years");
  const [circle, setCircle] = useState("All Circles");
  const [division, setDivision] = useState("All Divisions");
  const [forestRange, setForestRange] = useState("All Ranges");
  const [species, setSpecies] = useState("All Species");
  const [category, setCategory] = useState("All Categories");
  const [active, setActive] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const entries = Object.entries(DATA_FILES);
      const results = await Promise.all(entries.map(async ([key, urls]) => {
        try { return [key, await loadCSV(urls), null]; }
        catch (error) { return [key, [], `${key}: ${error.message}`]; }
      }));
      if (cancelled) return;
      const loaded = {}, failed = [];
      results.forEach(([key, rows, error]) => { loaded[key] = rows; if (error) failed.push(error); });
      setData(loaded); setErrors(failed); setLoading(false);
      console.groupCollapsed("PRANAH dataset validation");
      Object.entries(loaded).forEach(([key, rows]) => console.log(`${key}: ${rows.length} records`, rows[0] || "No records loaded"));
      if (failed.length) console.error("Dataset loading errors:", failed);
      console.groupEnd();
    })();
    return () => { cancelled = true; };
  }, []);

  const circles = useMemo(() => ["All Circles", ...new Set(data.range.map((r) => r.administrative_unit).filter(Boolean))], [data.range]);
  const divisions = useMemo(() => {
    const rows = data.range.filter((r) => matchesCircle(circle, r.administrative_unit));
    return ["All Divisions", ...new Set(rows.map((r) => r.division).filter(Boolean))];
  }, [data.range, circle]);
  const ranges = useMemo(() => {
    const rows = data.range.filter((r) => matchesCircle(circle, r.administrative_unit) && (division === "All Divisions" || r.division === division));
    return ["All Ranges", ...new Set(rows.map((r) => r.range).filter(Boolean))];
  }, [data.range, circle, division]);
  const speciesOptions = useMemo(() => ["All Species", ...new Set(data.species.map((r) => r.species).filter(Boolean))], [data.species]);
  const categories = useMemo(() => ["All Categories", ...new Set(data.species.map((r) => r.impact_category).filter(Boolean))], [data.species]);

  const filteredRange = useMemo(() => data.range.filter((r) =>
    matchesCircle(circle, r.administrative_unit) &&
    (division === "All Divisions" || r.division === division) &&
    (forestRange === "All Ranges" || r.range === forestRange)
  ), [data.range, circle, division, forestRange]);

  const filteredSpecies = useMemo(() => data.species.filter((r) =>
    (species === "All Species" || r.species === species) &&
    (category === "All Categories" || r.impact_category === category)
  ), [data.species, species, category]);

  const filteredCompensation = useMemo(() => data.compensation.filter((r) =>
    isCircleRecord(r) && (year === "All Years" || r.reporting_year === year) &&
    matchesCircle(circle, r.administrative_unit)
  ), [data.compensation, year, circle]);

  const filteredInfrastructure = useMemo(() => data.infrastructure.filter((r) =>
    matchesCircle(circle, r.forest_circle)
  ), [data.infrastructure, circle]);

  const humanDeaths = sum(filteredRange, "human_deaths");
  const humanInjuries = sum(filteredRange, "human_injuries");
  const cropDamage = sum(filteredRange, "crop_damage");
  const cattleLoss = sum(filteredRange, "cattle_loss");
  const propertyDamage = sum(filteredRange, "property_damage");
  const speciesImpactTotal = sum(filteredSpecies, "reported_count");
  const compensationTotal = sum(filteredCompensation, "grand_total_amount_lakh");
  const compensationApplicants = sum(filteredCompensation, "grand_total_applicants");

  const divisionChart = useMemo(() => {
    const grouped = {};
    filteredRange.forEach((r) => {
      const key = r.division || "Unknown";
      grouped[key] ??= { division: key, cropDamage: 0, cattleLoss: 0, deaths: 0, injuries: 0 };
      grouped[key].cropDamage += number(r.crop_damage);
      grouped[key].cattleLoss += number(r.cattle_loss);
      grouped[key].deaths += number(r.human_deaths);
      grouped[key].injuries += number(r.human_injuries);
    });
    return Object.values(grouped).sort((a, b) => b.cropDamage - a.cropDamage);
  }, [filteredRange]);

  const rangeChart = useMemo(() => filteredRange.map((r) => ({
    range: r.range, cropDamage: number(r.crop_damage), cattleLoss: number(r.cattle_loss),
    deaths: number(r.human_deaths), injuries: number(r.human_injuries)
  })).sort((a, b) => b.cropDamage - a.cropDamage).slice(0, 10), [filteredRange]);

  const speciesGrouped = useMemo(() => {
    const grouped = {};
    data.species.forEach((r) => {
      const key = r.species || "Unspecified";
      grouped[key] ??= { species: key, total: 0, deaths: 0, injuries: 0, cattle: 0, crop: 0 };
      const value = number(r.reported_count);
      grouped[key].total += value;
      const kind = categoryType(r.impact_category);
      if (kind !== "other") grouped[key][kind] += value;
    });
    return Object.values(grouped);
  }, [data.species]);

  const speciesChart = useMemo(() => speciesGrouped.filter((r) => species === "All Species" || r.species === species)
    .map((r) => ({ name: r.species, value: r.total })).sort((a, b) => b.value - a.value), [speciesGrouped, species]);
  const impactChart = useMemo(() => {
    const grouped = {};
    filteredSpecies.forEach((r) => { grouped[r.impact_category] = (grouped[r.impact_category] || 0) + number(r.reported_count); });
    return Object.entries(grouped).map(([categoryName, value]) => ({ category: categoryName, value })).sort((a, b) => b.value - a.value);
  }, [filteredSpecies]);
  const cropSpeciesChart = useMemo(() => speciesGrouped.map((r) => ({ species: r.species, value: r.crop }))
    .filter((r) => r.value > 0).sort((a, b) => b.value - a.value).slice(0, 8), [speciesGrouped]);
  const cattleSpeciesChart = useMemo(() => speciesGrouped.map((r) => ({ species: r.species, value: r.cattle }))
    .filter((r) => r.value > 0).sort((a, b) => b.value - a.value).slice(0, 8), [speciesGrouped]);

  const compensationChart = useMemo(() => {
    const byYear = {};
    const selectedRows = circle === "All Circles"
      ? data.compensation.filter(isStateRecord)
      : data.compensation.filter((r) => isCircleRecord(r) && matchesCircle(circle, r.administrative_unit));
    // If statewide rows are absent, use circle-level values only; never add both levels.
    const sourceRows = selectedRows.length ? selectedRows : (circle === "All Circles" ? data.compensation.filter(isCircleRecord) : []);
    sourceRows.forEach((r) => {
      if (year !== "All Years" && r.reporting_year !== year) return;
      byYear[r.reporting_year] = (byYear[r.reporting_year] || 0) + number(r.grand_total_amount_lakh);
    });
    return Object.entries(byYear).map(([reportYear, amount]) => ({ year: reportYear, amount })).sort((a, b) => a.year.localeCompare(b.year));
  }, [data.compensation, circle, year]);

  const rescueDivisionChart = useMemo(() => data.rescueDivision.filter((r) =>
    norm(r.division_status) === "identified" && r.division_name && norm(r.division_name) !== "unidentified"
  ).map((r) => ({ division: r.division_name, birds: number(r.birds_rescued), animals: number(r.animals_rescued), total: number(r.total_rescued) }))
    .sort((a, b) => b.total - a.total).slice(0, 8), [data.rescueDivision]);

  const rescueSpeciesChart = useMemo(() => data.rescueSpecies.map((r) => ({
    species: r.species_original, count: number(r.rescue_count)
  })).filter((r) => r.species && r.count > 0).sort((a, b) => b.count - a.count).slice(0, 10), [data.rescueSpecies]);

  const infrastructureChart = useMemo(() => filteredInfrastructure.map((r) => ({
    circle: r.forest_circle,
    solar: number(r.solar_power_fencing_km),
    trench: number(r.elephant_proof_trench_km),
    wall: number(r.elephant_proof_wall_km)
  })).filter((r) => r.solar + r.trench + r.wall > 0), [filteredInfrastructure]);

  const rescueDivisionTotal = sum(rescueDivisionChart, "total");
  const publishedRescueTotal = data.rescueSpecies.length ? sum(data.rescueSpecies, "rescue_count") : 0;

  function resetFilters() {
    setYear("All Years"); setCircle("All Circles"); setDivision("All Divisions");
    setForestRange("All Ranges"); setSpecies("All Species"); setCategory("All Categories");
  }
  function exportRangeCSV() {
    const headers = ["report_year", "administrative_unit", "division", "range", "cattle_loss", "crop_damage", "human_deaths", "human_injuries", "property_damage"];
    const csv = [headers.join(","), ...filteredRange.map((r) => headers.map((h) => JSON.stringify(r[h] ?? "")).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob); const link = document.createElement("a");
    link.href = url; link.download = "pranah_filtered_conflict_data.csv"; link.click(); URL.revokeObjectURL(url);
  }

  return <div className="dashboard-layout">
    <Sidebar active={active} setActive={setActive} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
    <main className="dashboard-main">
      <header className="dashboard-header">
        <button className="menu-toggle" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
        <div className="header-title">
          <h1>Environmental &amp; Conflict Overview Dashboard</h1>
          <p>Aggregated monitoring across Kerala forest divisions, ranges and wildlife interactions</p>
        </div>
        <div className="header-actions"><button className="notification-button" aria-label="Notifications"><Bell size={18} /></button><span className="header-status">PRANAH</span></div>
      </header>

      <div className="dashboard-content">
        <div className="data-notice">
          <ShieldAlert size={19} /><div><strong>Verified source-data coverage</strong>
            <p>Range-level conflict data: 2021–22; species-level impact data: 2020–21; compensation: 2020–21 to 2023–24; rescue data: 2023–24; preventive infrastructure: 2020–21. Dataset reporting levels are kept separate.</p>
          </div>
        </div>
        {errors.length > 0 && <div className="data-warning">
          <strong>Some datasets could not be loaded.</strong><p>{errors.join(" | ")}</p>
          <small>Place the CSV files in frontend/public/data and ensure their filenames match the paths configured in Dashboard.jsx.</small>
        </div>}

        <section className="filter-panel">
          <div className="filter-heading"><div><Filter size={16} /><strong>ANALYTICAL FILTERS</strong></div>
            <button className="reset-button" onClick={resetFilters}><RefreshCw size={14} />Reset Filters</button>
          </div>
          <div className="filter-grid">
            <label>Year<select value={year} onChange={(e) => setYear(e.target.value)}>{["All Years", "2020-21", "2021-22", "2022-23", "2023-24"].map((v) => <option key={v}>{v}</option>)}</select></label>
            <label>Forest Circle<select value={circle} onChange={(e) => { setCircle(e.target.value); setDivision("All Divisions"); setForestRange("All Ranges"); }}>{circles.map((v) => <option key={v}>{v}</option>)}</select></label>
            <label>Division<select value={division} onChange={(e) => { setDivision(e.target.value); setForestRange("All Ranges"); }}>{divisions.map((v) => <option key={v}>{v}</option>)}</select></label>
            <label>Forest Range<select value={forestRange} onChange={(e) => setForestRange(e.target.value)}>{ranges.map((v) => <option key={v}>{v}</option>)}</select></label>
            <label>Species<select value={species} onChange={(e) => setSpecies(e.target.value)}>{speciesOptions.map((v) => <option key={v}>{v}</option>)}</select></label>
            <label>Impact Category<select value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((v) => <option key={v}>{v}</option>)}</select></label>
          </div>
        </section>

        {loading ? <div className="loading-state"><div className="loading-spinner" />Loading PRANAH datasets...</div> : <>
          <div className="section-label"><span>CONFLICT IMPACT OVERVIEW</span><small>Southern Circle range dataset · 2021–22</small></div>
          <section className="stats-grid">
            <StatCard title="Human Deaths" value={format(humanDeaths)} subtitle="Recorded deaths in selected ranges" icon={HeartPulse} tone="red" />
            <StatCard title="Human Injuries" value={format(humanInjuries)} subtitle="Recorded injury cases" icon={ShieldAlert} tone="gold" />
            <StatCard title="Crop Damage" value={format(cropDamage)} subtitle="Reported crop-damage cases" icon={Wheat} tone="green" />
            <StatCard title="Cattle Loss" value={format(cattleLoss)} subtitle="Reported livestock losses" icon={PawPrint} tone="brown" />
            <StatCard title="Property Damage" value={format(propertyDamage)} subtitle="Reported property-damage cases" icon={Building2} tone="gold" />
            <StatCard title="Species Impact Counts" value={format(speciesImpactTotal)} subtitle="Sum of reported impact categories · 2020–21" icon={Activity} tone="green" />
            <StatCard title="Compensation Applicants" value={format(compensationApplicants)} subtitle="Selected forest-circle records" icon={FileText} tone="brown" />
            <StatCard title="Compensation Amount" value={formatLakh(compensationTotal)} subtitle="Selected forest-circle records" icon={TrendingUp} tone="green" />
          </section>

          <div className="section-label chart-section-label"><span>CONFLICT &amp; ECOLOGICAL ANALYTICS</span><small>10 visualizations · each chart identifies its source period</small></div>
          <section className="charts-grid">
            <ChartCard title="1. Human–Wildlife Conflict Impact Profile" subtitle="Reported impact categories · Kerala · 2020–21" className="chart-half">
              {impactChart.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={impactChart} margin={{ top: 8, right: 12, left: -12, bottom: 18 }}>
                <defs><linearGradient id="impactGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={GREEN} stopOpacity={0.32} /><stop offset="100%" stopColor={GREEN} stopOpacity={0.02} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="category" tick={{ fontSize: 9 }} interval={0} /><YAxis tick={{ fontSize: 9 }} /><Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="value" name="Reported count" stroke={GREEN} fill="url(#impactGradient)" strokeWidth={2.5} />
              </AreaChart></ResponsiveContainer> : <EmptyChart /> }
            </ChartCard>

            <ChartCard title="2. Conflict Distribution by Forest Division" subtitle="Crop damage and cattle loss · 2021–22" className="chart-half">
              {divisionChart.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={divisionChart} margin={{ top: 8, right: 8, left: -14, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="division" tick={{ fontSize: 9 }} angle={-12} textAnchor="end" height={48} /><YAxis tick={{ fontSize: 9 }} /><Tooltip content={<ChartTooltip />} /><Legend />
                <Bar dataKey="cropDamage" name="Crop damage" fill={GOLD} radius={[4, 4, 0, 0]} /><Bar dataKey="cattleLoss" name="Cattle loss" fill={GREEN} radius={[4, 4, 0, 0]} />
              </BarChart></ResponsiveContainer> : <EmptyChart /> }
            </ChartCard>

            <ChartCard title="3. Conflict Distribution by Forest Range" subtitle="Top ranges by crop damage · 2021–22" className="chart-half">
              {rangeChart.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={rangeChart} layout="vertical" margin={{ top: 5, right: 18, left: 12, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} /><XAxis type="number" tick={{ fontSize: 9 }} /><YAxis type="category" dataKey="range" width={100} tick={{ fontSize: 9 }} /><Tooltip content={<ChartTooltip />} />
                <Bar dataKey="cropDamage" name="Crop damage" fill={GREEN} radius={[0, 5, 5, 0]} />
              </BarChart></ResponsiveContainer> : <EmptyChart /> }
            </ChartCard>

            <ChartCard title="4. Species-wise Conflict Distribution" subtitle="Share of reported impact counts by species · 2020–21" className="chart-half">
              {speciesChart.length ? <ResponsiveContainer width="100%" height="100%"><PieChart>
                <Pie data={speciesChart} dataKey="value" nameKey="name" innerRadius="48%" outerRadius="76%" paddingAngle={2}>
                  {speciesChart.map((entry, index) => <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />)}
                </Pie><Tooltip content={<ChartTooltip />} /><Legend verticalAlign="bottom" height={38} wrapperStyle={{ fontSize: 9 }} />
              </PieChart></ResponsiveContainer> : <EmptyChart /> }
            </ChartCard>

            <ChartCard title="5. Human Casualties Analysis" subtitle="Deaths and injuries by forest division · 2021–22" className="chart-third">
              {divisionChart.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={divisionChart} margin={{ top: 8, right: 5, left: -18, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="division" tick={{ fontSize: 8 }} angle={-15} textAnchor="end" height={44} /><YAxis tick={{ fontSize: 9 }} /><Tooltip content={<ChartTooltip />} /><Legend />
                <Bar dataKey="deaths" name="Deaths" stackId="a" fill="#963e35" /><Bar dataKey="injuries" name="Injuries" stackId="a" fill={GOLD} />
              </BarChart></ResponsiveContainer> : <EmptyChart /> }
            </ChartCard>

            <ChartCard title="6. Crop Damage Analysis" subtitle="Reported crop/property impact by species · 2020–21" className="chart-third">
              {cropSpeciesChart.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={cropSpeciesChart} margin={{ top: 8, right: 5, left: -16, bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="species" tick={{ fontSize: 8 }} angle={-18} textAnchor="end" height={52} /><YAxis tick={{ fontSize: 9 }} /><Tooltip content={<ChartTooltip />} />
                <Bar dataKey="value" name="Reported count" fill={GREEN} radius={[4, 4, 0, 0]} />
              </BarChart></ResponsiveContainer> : <EmptyChart message="No crop/property impact category found in the species dataset." /> }
            </ChartCard>

            <ChartCard title="7. Cattle Loss Analysis" subtitle="Reported cattle-loss impact by species · 2020–21" className="chart-third">
              {cattleSpeciesChart.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={cattleSpeciesChart} margin={{ top: 8, right: 5, left: -16, bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="species" tick={{ fontSize: 8 }} angle={-18} textAnchor="end" height={52} /><YAxis tick={{ fontSize: 9 }} /><Tooltip content={<ChartTooltip />} />
                <Bar dataKey="value" name="Reported count" fill={BROWN} radius={[4, 4, 0, 0]} />
              </BarChart></ResponsiveContainer> : <EmptyChart message="No cattle-loss category found in the species dataset." /> }
            </ChartCard>

            <ChartCard title="8. Wildlife Rescue Statistics" subtitle="Birds and animals rescued by division · 2023–24" className="chart-third">
              {rescueDivisionChart.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={rescueDivisionChart} margin={{ top: 8, right: 5, left: -17, bottom: 26 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="division" tick={{ fontSize: 8 }} angle={-18} textAnchor="end" height={48} /><YAxis tick={{ fontSize: 9 }} /><Tooltip content={<ChartTooltip />} />
                <Bar dataKey="birds" name="Birds" stackId="rescue" fill={GOLD} /><Bar dataKey="animals" name="Animals" stackId="rescue" fill={GREEN} />
              </BarChart></ResponsiveContainer> : <EmptyChart message="Rescue-by-division CSV not loaded." />}
              <p className="chart-footnote">Published statewide total: 5,115 rescues (1,499 birds; 3,616 animals). Division extraction is under validation.</p>
            </ChartCard>

            <ChartCard title="9. Compensation Statistics (INR)" subtitle="Annual compensation amount · ₹ lakh · 2020–21 to 2023–24" className="chart-third">
              {compensationChart.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={compensationChart} margin={{ top: 8, right: 5, left: -17, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="year" tick={{ fontSize: 9 }} /><YAxis tick={{ fontSize: 9 }} /><Tooltip formatter={(v) => [`₹${number(v).toLocaleString("en-IN", { maximumFractionDigits: 2 })} lakh`, "Compensation"]} />
                <Bar dataKey="amount" name="Compensation (₹ lakh)" fill={GOLD} radius={[5, 5, 0, 0]} />
              </BarChart></ResponsiveContainer> : <EmptyChart message="No matching compensation records for this circle/year." /> }
            </ChartCard>

            <ChartCard title="10. Preventive Infrastructure" subtitle="Solar fencing, trenches and walls by forest circle · km · 2020–21" className="chart-third">
              {infrastructureChart.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={infrastructureChart} margin={{ top: 8, right: 5, left: -17, bottom: 26 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="circle" tick={{ fontSize: 8 }} angle={-15} textAnchor="end" height={48} /><YAxis tick={{ fontSize: 9 }} /><Tooltip formatter={(v) => [`${number(v)} km`]} /><Legend />
                <Bar dataKey="solar" name="Solar fencing" fill={GREEN} /><Bar dataKey="trench" name="Elephant-proof trench" fill={GOLD} /><Bar dataKey="wall" name="Elephant-proof wall" fill={BROWN} />
              </BarChart></ResponsiveContainer> : <EmptyChart message="Preventive infrastructure CSV not loaded." /> }
            </ChartCard>
          </section>

          <section className="source-panel">
            <div className="source-panel-heading"><div><h3>Dataset &amp; Source Information</h3><p>Traceability of the displayed research data</p></div>
              <button className="export-button" onClick={exportRangeCSV}><Download size={15} />Export filtered ranges</button>
            </div>
            <div className="source-table-wrapper"><table className="source-table">
              <thead><tr><th>Dataset</th><th>Reporting period</th><th>Coverage</th><th>Records loaded</th></tr></thead>
              <tbody>
                <tr><td>Range-level conflict</td><td>2021–22</td><td>Forest circle / division / range</td><td>{format(data.range.length)}</td></tr>
                <tr><td>Species impact</td><td>2020–21</td><td>Kerala statewide</td><td>{format(data.species.length)}</td></tr>
                <tr><td>Compensation</td><td>2020–21 to 2023–24</td><td>Forest circles / statewide</td><td>{format(data.compensation.length)}</td></tr>
                <tr><td>Preventive infrastructure</td><td>2020–21</td><td>Forest circles</td><td>{format(data.infrastructure.length)}</td></tr>
                <tr><td>Wildlife rescue by division</td><td>2023–24</td><td>Kerala forest divisions</td><td>{format(data.rescueDivision.length)}</td></tr>
                <tr><td>Wildlife rescue by species</td><td>2023–24</td><td>Kerala statewide</td><td>{format(data.rescueSpecies.length)}</td></tr>
              </tbody>
            </table></div>
            {data.rescueDivision.length > 0 && <p className="validation-note">Division-level extracted rescue rows total {format(rescueDivisionTotal)}; the published statewide total is 5,115. The 14-record difference is retained as a validation note.</p>}
          </section>
          <footer className="dashboard-footer"><span>PRANAH · Predictive Risk Analysis Network for Animal-Human Harmony</span><span>Research &amp; analytical demonstration platform</span></footer>
        </>}
      </div>
    </main>
  </div>;
}

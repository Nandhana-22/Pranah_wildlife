
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Shield,
  Map,
  Leaf,
  Activity,
  FileText,
  PawPrint,
  ChartNoAxesCombined,
  Sprout,
} from "lucide-react";

const indicators = [
  { icon: ChartNoAxesCombined, value: "3,008", label: "Conflict Incidents" },
  { icon: Map, value: "4", label: "Kollam Divisions" },
  { icon: PawPrint, value: "6", label: "Species Tracked" },
  { icon: Activity, value: "4", label: "High-Risk Ranges" },
  { icon: Shield, value: "167", label: "Human Casualties" },
  { icon: Sprout, value: "2,103", label: "Crop & Property Cases" },
];

const features = [
  {
    icon: Activity,
    title: "AI & Machine Learning",
    description:
      "Chronologically validated Random Forest and Decision Tree models with feature importance and uncertainty bounds.",
  },
  {
    icon: Map,
    title: "GIS Hotspot Detection",
    description:
      "Interactive Leaflet and OpenStreetMap layers supporting KDE density and DBSCAN clustering on verified coordinates.",
  },
  {
    icon: Leaf,
    title: "Ecological Integration",
    description:
      "Architecture aligned for ERA5, WorldCover, NASA POWER climate grids and ecological indicators.",
  },
  {
    icon: FileText,
    title: "Decision Reports & PDFs",
    description:
      "Source-attributed incident, division, range, species and compensation reports exportable as CSV and PDF.",
  },
];

const workflow = [
  {
    number: "01",
    title: "Validated Ingestion",
    description:
      "Preserve raw departmental CSVs, audit missing values and duplicates, and validate Kerala division and range hierarchies.",
  },
  {
    number: "02",
    title: "Ecological Alignment",
    description:
      "Align monthly range records with seasonal rainfall, temperature, forest cover and agricultural land-use shares.",
  },
  {
    number: "03",
    title: "GIS & ML Modelling",
    description:
      "Run DBSCAN and KDE on geocoded records and train chronological Scikit-learn pipelines without temporal leakage.",
  },
  {
    number: "04",
    title: "Coexistence Support",
    description:
      "Deliver range-level insights, preventive infrastructure planning and field-verified conservation reporting.",
  },
];

export default function Home() {
  return (
    <main className="home-page">

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');

        .home-page {
          font-family: 'DM Sans', sans-serif;
          font-weight: 400;
        }

        .home-page,
        .home-page * {
          font-family: 'DM Sans', sans-serif;
          box-sizing: border-box;
        }

        .home-page h1,
        .home-page h2,
        .home-page h3,
        .home-page p,
        .home-page span,
        .home-page a {
          font-family: 'DM Sans', sans-serif;
        }

        /* HERO BRAND / LOGO */

        .home-page .hero-brand {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 15px;
          width: fit-content;
          max-width: 100%;
          margin: 26px 0 20px;
          padding: 12px 22px 12px 12px;
          border: 1px solid rgba(213, 189, 121, 0.35);
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.07);
          text-align: left;
        }

        .home-page .hero-brand-symbol {
          flex: 0 0 52px;
          width: 52px;
          height: 52px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #d5bd79;
          background: rgba(213, 189, 121, 0.13);
          border: 1px solid rgba(213, 189, 121, 0.3);
          border-radius: 10px;
        }

        .home-page .hero-brand-text {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          gap: 4px;
          min-width: 0;
        }

        .home-page .hero-brand-name {
          display: block;
          color: #ffffff;
          font-size: 25px;
          font-weight: 800;
          letter-spacing: 0.16em;
          line-height: 1.1;
          margin: 0;
        }

        .home-page .hero-brand-caption {
          display: block;
          color: #d5bd79;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 0.2em;
          line-height: 1.4;
          margin: 0;
        }

        .home-page .hero-subtitle {
          font-family: 'DM Sans', sans-serif;
          font-weight: 500;
        }

        /* TYPOGRAPHY */

        .home-page h1 {
          font-weight: 700;
          letter-spacing: -0.035em;
        }

        .home-page h2 {
          font-weight: 700;
          letter-spacing: -0.025em;
        }

        .home-page h3 {
          font-weight: 700;
        }

        .home-page p {
          line-height: 1.75;
        }

        /* RESPONSIVE LOGO */

        @media (max-width: 600px) {
          .home-page .hero-brand {
            gap: 12px;
            margin-top: 20px;
            margin-bottom: 17px;
            padding: 9px 16px 9px 9px;
          }

          .home-page .hero-brand-symbol {
            flex-basis: 44px;
            width: 44px;
            height: 44px;
          }

          .home-page .hero-brand-name {
            font-size: 21px;
          }

          .home-page .hero-brand-caption {
            font-size: 8px;
          }
        }
      `}</style>

      {/* HERO SECTION */}

      <section className="hero-section">
        <div className="hero-inner">

          <div className="hero-content">

            <div className="hero-location">
              <Map size={13} />
              Kollam District & Southern Circle · Expandable Across Kerala
            </div>

            {/* PRANAH LOGO */}

            <div className="hero-brand">
              <div className="hero-brand-symbol">
                <Leaf size={27} strokeWidth={1.7} />
              </div>

              <div className="hero-brand-text">
                <span className="hero-brand-name">PRANAH</span>
                <span className="hero-brand-caption">
                  WILDLIFE INTELLIGENCE
                </span>
              </div>
            </div>

            <div className="hero-subtitle">
              Predictive Risk Analysis Network for Animal–Human Harmony
            </div>

            <h1>
              Predicting Conflict.
              <br />
              Protecting Wildlife.
              <br />
              Safeguarding Communities.
            </h1>

            <p className="hero-description">
              An intelligent environmental monitoring and predictive
              analytics platform designed to understand human–wildlife
              conflict, identify vulnerable regions and support data-driven
              conservation and community safety.
            </p>

            <div className="hero-actions">
              <Link to="/dashboard" className="btn-gold">
                Explore Dashboard <ArrowRight size={17} />
              </Link>

              <Link to="/map" className="btn-outline-light">
                <Map size={16} /> View Risk Map
              </Link>

              <Link to="/about" className="btn-outline-light">
                Learn About PRANAH
              </Link>
            </div>

          </div>

          {/* PLATFORM SNAPSHOT */}

          <div className="snapshot-card">

            <div className="snapshot-heading">
              <span>ACTIVE PLATFORM SNAPSHOT</span>
              <span className="demo-tag">Illustrative Demo Data</span>
            </div>

            <div className="snapshot-grid">

              <div className="snapshot-item">
                <span>Forest Divisions (Kollam)</span>
                <strong>4</strong>
              </div>

              <div className="snapshot-item">
                <span>Recorded Incidents</span>
                <strong>3,008</strong>
              </div>

              <div className="snapshot-item">
                <span>Wildlife Rescues</span>
                <strong>1,160</strong>
              </div>

              <div className="snapshot-item">
                <span>High-Risk Ranges</span>
                <strong className="gold-text">4</strong>
              </div>

            </div>

            <p>
              Built on scientific transparency: observations,
              administrative boundaries and experimental ML forecasts
              are explicitly separated and source-attributed.
            </p>

          </div>

        </div>
      </section>

      {/* KEY MONITORING INDICATORS */}

      <section className="indicators-section">

        <div className="indicators-heading">

          <div>
            <h2>Key Monitoring Indicators</h2>
            <p>
              PRANAH built-in illustrative demo · Awaiting verified
              departmental records
            </p>
          </div>

          <span className="indicator-note">
            Illustrative Demo Values — Not Verified Live Records
          </span>

        </div>

        <div className="indicators-grid">

          {indicators.map((item) => {
            const Icon = item.icon;

            return (
              <article className="indicator-card" key={item.label}>
                <Icon size={19} />
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </article>
            );
          })}

        </div>

      </section>

      {/* ABOUT PRANAH */}

      <section className="about-section section-container">

        <div className="about-copy">

          <span className="section-label">
            WHY HUMAN–WILDLIFE CONFLICT MATTERS
          </span>

          <h2>
            Bridging Ecological Conservation and Rural Community Safety
            in Kollam
          </h2>

          <p>
            Along the eastern forest fringes of Kollam—spanning Punalur,
            Thenmala, Achencoil and Shendurney—agricultural belts of
            rubber, plantain and tapioca intersect critical Western
            Ghats wildlife corridors. Seasonal rainfall shifts, habitat
            edges and crop availability intensify encounters involving
            Asian elephants, wild boars, gaurs, leopards and snakes.
          </p>

          <p>
            PRANAH replaces fragmented spreadsheets with a unified
            decision-support architecture combining official range-level
            records, environmental indicators, GIS spatial clustering
            and transparent Random Forest risk modelling.
          </p>

        </div>

        <div className="features-grid">

          {features.map((item) => {
            const Icon = item.icon;

            return (
              <article className="feature-card" key={item.title}>

                <div className="feature-icon">
                  <Icon size={21} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

              </article>
            );
          })}

        </div>

      </section>

      {/* SCIENTIFIC WORKFLOW */}

      <section className="workflow-section">

        <div className="section-container">

          <div className="workflow-heading">

            <span className="section-label">
              SCIENTIFIC WORKFLOW
            </span>

            <h2>How PRANAH Works</h2>

            <p>
              From validated observations to transparent, actionable
              environmental intelligence.
            </p>

          </div>

          <div className="workflow-grid">

            {workflow.map((item) => (
              <article className="workflow-card" key={item.number}>

                <span className="step-number">
                  STEP {item.number}
                </span>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

              </article>
            ))}

          </div>

        </div>

      </section>

      {/* PLATFORM CALL TO ACTION */}

      <section className="platform-cta section-container">

        <div className="cta-content">

          <span className="cta-overline">
            <Shield size={13} />
            Ready for Research, Conservation & Departmental Deployment
          </span>

          <h2>
            Explore Kollam Forest Divisions, Conflict Trends &
            Experimental Risk Forecasts
          </h2>

          <p>
            Access interactive dashboards, compare Punalur, Thenmala,
            Achencoil and Shendurney ranges, or sign in as an
            Administrator to upload official CSV datasets.
          </p>

        </div>

        <div className="cta-actions">

          <Link to="/dashboard" className="btn-gold">
            Launch Dashboard <ArrowUpRight size={17} />
          </Link>

          <Link to="/analytics" className="btn-outline-light">
            Generate Reports
          </Link>

        </div>

      </section>

      {/* FOOTER */}

      <footer className="site-footer">

        <div className="section-container footer-inner">

          <span>
            PRANAH — Predictive Risk Analysis Network for Animal–Human
            Harmony (Kollam, Kerala)
          </span>

          <span>
            Scientific Reliability First · Observations, Demo Data
            & Model Predictions Explicitly Separated
          </span>

        </div>

      </footer>

    </main>
  );
}

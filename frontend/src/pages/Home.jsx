
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  MapPin,
  Shield,
  Waves,
  Trees,
  Leaf,
  MoveUpRight,
  Camera,
  Mountain,
  Activity,
  Sprout,
  Network,
  Globe2,
  ChartNoAxesCombined,
  Footprints,
} from "lucide-react";

import heroImage from "../assets/hero.png";

const regions = [
  {
    number: "01",
    name: "Kollam",
    label: "PRIMARY STUDY REGION",
    description:
      "Our initial focus: understanding human–wildlife interactions across Kollam's forest-edge landscapes and neighbouring communities.",
    path: "/map",
  },
  {
    number: "02",
    name: "Palakkad",
    label: "WESTERN GHATS REGION",
    description:
      "A wider regional perspective on forest landscapes, ecological connectivity and human–wildlife interactions.",
    path: "/map",
  },
  {
    number: "03",
    name: "Kannur",
    label: "WESTERN GHATS REGION",
    description:
      "Explore the relationship between forest ecosystems, surrounding settlements and wildlife movement.",
    path: "/map",
  },
];

const capabilities = [
  {
    number: "01",
    icon: <MapPin size={22} />,
    title: "Spatial intelligence",
    description:
      "Understand where human–wildlife interactions occur through geographic data, location patterns and interactive mapping.",
    tag: "GEOSPATIAL ANALYSIS",
    path: "/map",
  },
  {
    number: "02",
    icon: <Waves size={22} />,
    title: "Predictive assessment",
    description:
      "Explore historical and environmental factors to identify locations that may face elevated conflict risk.",
    tag: "RISK MODELLING",
    path: "/prediction",
  },
  {
    number: "03",
    icon: <Shield size={22} />,
    title: "Community protection",
    description:
      "Support awareness, incident reporting and informed decisions for safer human–wildlife coexistence.",
    tag: "COMMUNITY AWARENESS",
    path: "/report",
  },
];

const ecologyCards = [
  {
    icon: <Sprout size={23} />,
    title: "Ecological pyramid",
    description:
      "Understand producers, consumers and trophic levels within forest ecosystems.",
  },
  {
    icon: <Activity size={23} />,
    title: "Energy flow",
    description:
      "Explore how energy moves from the sun through producers and different consumer levels.",
  },
  {
    icon: <Network size={23} />,
    title: "Food webs",
    description:
      "Discover feeding relationships and the ecological connections between species.",
  },
  {
    icon: <Globe2 size={23} />,
    title: "Nutrient cycles",
    description:
      "Understand how nutrients circulate through living organisms and the environment.",
  },
];

const monitoringCards = [
  {
    icon: <Camera size={23} />,
    number: "01",
    title: "Camera-trap reports",
    description:
      "Upload forest camera-trap images with observation dates and available location details.",
    path: "/wildlife",
    action: "EXPLORE MONITORING",
  },
  {
    icon: <Footprints size={23} />,
    number: "02",
    title: "Wildlife observations",
    description:
      "Organise species observations, locations, timestamps and verification status.",
    path: "/wildlife",
    action: "VIEW OBSERVATIONS",
  },
  {
    icon: <MapPin size={23} />,
    number: "03",
    title: "Conflict hotspots",
    description:
      "Study historical incident clusters and identify locations for further risk assessment.",
    path: "/hotspots",
    action: "EXPLORE HOTSPOTS",
  },
];

export default function Home() {
  return (
    <main className="home-page">

      {/* HERO */}
      <section className="hero-section">
        <div className="hero-topline">
          <span>AN ENVIRONMENTAL INTELLIGENCE INITIATIVE</span>
          <span className="topline-location">
            <MapPin size={13} /> KOLLAM, KERALA, INDIA
          </span>
        </div>

        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-kicker">
              <span className="kicker-line" />
              PEOPLE. WILDLIFE. COEXISTENCE.
            </div>

            <h1>
              Where human
              <br />
              lives meet the
              <br />
              <em>wild.</em>
            </h1>

            <p className="hero-description">
              Understanding human–wildlife conflict through ecological
              research, geospatial intelligence and predictive analysis —
              building a foundation for safer communities and healthier
              ecosystems across the Western Ghats.
            </p>

            <div className="hero-buttons">
              <Link to="/dashboard" className="hero-primary">
                Explore PRANAH <ArrowUpRight size={18} />
              </Link>

              <Link to="/about" className="hero-text-link">
                Our approach <ArrowRight size={16} />
              </Link>
            </div>

            <div className="hero-note">
              <span className="note-mark">✳</span>
              <span>
                Kollam-focused research with a wider Western Ghats perspective.
              </span>
            </div>
          </div>

          <div className="hero-image-wrap">
            <div className="hero-image-frame">
              <img
                src={heroImage}
                alt="Forest landscape representing wildlife habitat"
              />

              <div className="image-overlay" />

              <div className="image-top-label">
                <span className="image-label-dot" />
                A LANDSCAPE IN FOCUS
              </div>

              <div className="image-bottom">
                <div>
                  <span className="image-small-label">OUR REGION</span>
                  <h3>Kollam</h3>
                  <p>Kerala · Western Ghats region</p>
                </div>
                <div className="image-arrow">
                  <ArrowUpRight size={23} />
                </div>
              </div>
            </div>

            <div className="image-side-note">
              <span>01 — 05</span>
              <span>OBSERVE · UNDERSTAND · ANTICIPATE</span>
            </div>
          </div>
        </div>

        <div className="hero-bottomline">
          <span>AN INTERSECTION OF PEOPLE AND NATURE</span>
          <span>DATA-DRIVEN ENVIRONMENTAL UNDERSTANDING</span>
          <span>EST. 2026</span>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="manifesto-section">
        <div className="manifesto-label">
          <span className="section-index">01 / THE PURPOSE</span>
          <span className="manifesto-symbol">
            <Leaf size={25} />
          </span>
        </div>

        <div className="manifesto-content">
          <h2>
            Coexistence begins
            <br />
            with <em>understanding.</em>
          </h2>

          <div className="manifesto-description">
            <p>
              Human–wildlife conflict is more than an environmental
              concern. It affects livelihoods, community safety,
              biodiversity and the balance of shared landscapes.
            </p>
            <p>
              PRANAH brings together ecological understanding, data
              analysis, geospatial intelligence and predictive techniques
              to better understand conflict patterns and support informed
              preventive action.
            </p>
            <Link to="/about" className="underlined-link">
              Discover the initiative <MoveUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* WESTERN GHATS REGIONAL LANDSCAPE */}
      <section className="regions-section">
        <div className="section-heading-row">
          <div>
            <span className="section-index">02 / THE LANDSCAPE</span>
            <h2>
              One mountain range.
              <br />
              <em>Connected ecosystems.</em>
            </h2>
          </div>

          <p>
            Exploring human–wildlife interactions across selected
            landscapes of the Western Ghats, beginning with Kollam.
          </p>
        </div>

        <div className="regions-intro">
          <Mountain size={20} />
          <span>
            A regional perspective on forests, wildlife habitats and
            neighbouring communities.
          </span>
        </div>

        <div className="regions-grid">
          {regions.map((region) => (
            <Link
              to={region.path}
              className={`region-card region-${region.number}`}
              key={region.number}
            >
              <div className="region-card-top">
                <span>{region.number}</span>
                <ArrowUpRight size={19} />
              </div>

              <span className="region-label">{region.label}</span>
              <h3>{region.name}</h3>
              <p>{region.description}</p>

              <span className="region-link">
                EXPLORE REGION <ArrowRight size={15} />
              </span>
            </Link>
          ))}
        </div>

        <p className="data-note">
          Regional coverage and available datasets may differ by location.
          Kollam is the initial primary study region.
        </p>
      </section>

      {/* ECOLOGICAL INTELLIGENCE */}
      <section className="ecology-section">
        <div className="section-heading-row">
          <div>
            <span className="section-index">03 / UNDERSTANDING NATURE</span>
            <h2>
              Every species has
              <br />
              <em>a place in the ecosystem.</em>
            </h2>
          </div>

          <p>
            Explore the ecological relationships that sustain forest
            landscapes and influence wildlife movement and habitat balance.
          </p>
        </div>

        <div className="ecology-layout">
          <div className="ecology-visual">
            <span className="visual-caption">ECOSYSTEM STRUCTURE</span>

            <div className="pyramid">
              <div className="pyramid-level pyramid-top">
                <span>TERTIARY CONSUMERS</span>
              </div>
              <div className="pyramid-level pyramid-second">
                <span>SECONDARY CONSUMERS</span>
              </div>
              <div className="pyramid-level pyramid-third">
                <span>PRIMARY CONSUMERS</span>
              </div>
              <div className="pyramid-level pyramid-base">
                <span>PRODUCERS</span>
              </div>
            </div>

            <p className="pyramid-caption">
              A simplified representation of trophic levels.
            </p>
          </div>

          <div className="ecology-content">
            <span className="ecology-overline">THE ECOLOGICAL SYSTEM</span>

            <h3>
              Nature works through
              <br />
              <em>interconnected relationships.</em>
            </h3>

            <div className="ecology-card-grid">
              {ecologyCards.map((item) => (
                <article className="ecology-card" key={item.title}>
                  <div className="ecology-card-icon">{item.icon}</div>
                  <h4>{item.title}</h4>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>

            <Link to="/ecology" className="underlined-link">
              Explore ecological insights <MoveUpRight size={16} />
            </Link>
          </div>
        </div>

        <div className="energy-note">
          <div>
            <span className="energy-note-label">AN IMPORTANT DISTINCTION</span>
            <h3>Energy flows. Nutrients cycle.</h3>
          </div>
          <p>
            Energy moves through trophic levels, while nutrients such as
            carbon and nitrogen are continuously recycled through
            ecosystems.
          </p>
        </div>
      </section>

      {/* WILDLIFE MONITORING */}
      <section className="monitoring-section">
        <div className="section-heading-row">
          <div>
            <span className="section-index">04 / WILDLIFE MONITORING</span>
            <h2>
              Observe wildlife.
              <br />
              <em>Understand its presence.</em>
            </h2>
          </div>

          <p>
            Bring field observations and camera-trap reports together
            to build a clearer picture of wildlife activity.
          </p>
        </div>

        <div className="monitoring-banner">
          <div className="monitoring-banner-icon">
            <Camera size={30} strokeWidth={1.4} />
          </div>

          <div className="monitoring-banner-copy">
            <span>FIELD OBSERVATION · CAMERA TRAPS</span>
            <h3>Every observation tells a story.</h3>
            <p>
              A structured space for recording camera-trap images,
              observation dates, species details and available
              geographic information.
            </p>
          </div>

          <Link to="/wildlife" className="monitoring-banner-link">
            VIEW MONITORING <ArrowUpRight size={19} />
          </Link>
        </div>

        <div className="monitoring-grid">
          {monitoringCards.map((item) => (
            <Link
              to={item.path}
              className="monitoring-card"
              key={item.number}
            >
              <div className="monitoring-card-top">
                <span>{item.number}</span>
                {item.icon}
              </div>

              <h3>{item.title}</h3>
              <p>{item.description}</p>

              <div className="monitoring-card-bottom">
                <span>{item.action}</span>
                <ArrowUpRight size={17} />
              </div>
            </Link>
          ))}
        </div>

        <p className="data-note">
          Camera-trap observations will be based on uploaded field reports.
          Automated species detection can be introduced as a later capability.
        </p>
      </section>

      {/* APPROACH */}
      <section className="approach-section">
        <div className="approach-heading">
          <div>
            <span className="section-index">05 / WHAT WE DO</span>
            <h2>
              Intelligence for a
              <br />
              <em>shared landscape.</em>
            </h2>
          </div>

          <p>
            Connecting ecological observations, spatial patterns and
            community reports to help understand the changing relationship
            between people and wildlife.
          </p>
        </div>

        <div className="capability-grid">
          {capabilities.map((item) => (
            <Link
              to={item.path}
              className="capability-card"
              key={item.number}
            >
              <div className="capability-top">
                <span>{item.number}</span>
                <div className="capability-icon">{item.icon}</div>
              </div>

              <span className="capability-tag">{item.tag}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>

              <div className="capability-bottom">
                <span>EXPLORE CAPABILITY</span>
                <ArrowUpRight size={17} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* DATA AND ANALYSIS FLOW */}
      <section className="intelligence-section">
        <span className="section-index">06 / THE PRANAH APPROACH</span>

        <div className="intelligence-heading">
          <h2>
            From observations
            <br />
            to <em>meaningful insights.</em>
          </h2>

          <p>
            PRANAH aims to connect different sources of environmental
            and conflict information through a structured analytical
            workflow.
          </p>
        </div>

        <div className="intelligence-flow">
          <article>
            <span>01</span>
            <Leaf size={24} />
            <h3>Collect</h3>
            <p>Ecological data, incident reports, camera-trap observations and geographic information.</p>
          </article>

          <div className="flow-arrow"><ArrowRight /></div>

          <article>
            <span>02</span>
            <ChartNoAxesCombined size={24} />
            <h3>Analyse</h3>
            <p>Data processing, spatial analysis, pattern identification and predictive modelling.</p>
          </article>

          <div className="flow-arrow"><ArrowRight /></div>

          <article>
            <span>03</span>
            <Globe2 size={24} />
            <h3>Understand</h3>
            <p>Ecological insights, wildlife observations, hotspot analysis and risk assessment.</p>
          </article>

          <div className="flow-arrow"><ArrowRight /></div>

          <article>
            <span>04</span>
            <Shield size={24} />
            <h3>Support</h3>
            <p>Awareness, informed decisions and preventive planning for coexistence.</p>
          </article>
        </div>
      </section>

      {/* CLOSING */}
      <section className="coexistence-section">
        <div className="coexistence-decoration">
          <Trees size={100} strokeWidth={0.7} />
        </div>

        <div className="coexistence-content">
          <span className="section-index">07 / THE VISION</span>
          <h2>
            A future where
            <br />
            <em>both can thrive.</em>
          </h2>
          <p>
            Better information can lead to better decisions.
            Better decisions can help build safer communities
            and healthier ecosystems.
          </p>

          <Link to="/dashboard" className="coexistence-button">
            Enter the PRANAH platform <ArrowUpRight size={18} />
          </Link>
        </div>

        <span className="coexistence-footnote">
          PEOPLE &nbsp; / &nbsp; WILDLIFE &nbsp; / &nbsp; NATURE
        </span>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-main">
          <Link to="/" className="footer-brand">
            <span className="footer-brand-icon">
              <Leaf size={21} />
            </span>
            <span>
              <strong>PRANAH</strong>
              <small>WILDLIFE INTELLIGENCE</small>
            </span>
          </Link>

          <p>
            Understanding conflict.<br />
            Supporting coexistence.
          </p>

          <div className="footer-location">
            <MapPin size={15} />
            Kollam, Kerala, India
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 PRANAH PROJECT</span>
          <span>BUILT FOR PEOPLE AND THE NATURAL WORLD.</span>
        </div>
      </footer>
    </main>
  );
}

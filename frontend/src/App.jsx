
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import ConflictAnalysis from "./pages/ConflictAnalysis";

function ComingSoon({ title, description }) {
  return (
    <main className="placeholder-page">
      <span className="section-index">PRANAH PLATFORM</span>
      <h1>{title}</h1>
      <p>
        {description || "This section is currently under development."}
      </p>
    </main>
  );
}

export default function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />

        <Route
          path="/analytics"
          element={<ConflictAnalysis />}
        />

        <Route
          path="/prediction"
          element={<ComingSoon title="Risk Prediction" />}
        />

        <Route
          path="/map"
          element={<ComingSoon title="Western Ghats GIS Map" />}
        />

        <Route
          path="/report"
          element={<ComingSoon title="Report an Incident" />}
        />

        <Route
          path="/about"
          element={<ComingSoon title="About PRANAH" />}
        />

        <Route
          path="/ecology"
          element={<ComingSoon title="Ecological Insights" />}
        />

        <Route
          path="/wildlife"
          element={<ComingSoon title="Wildlife Monitoring" />}
        />

        <Route
          path="/hotspots"
          element={<ComingSoon title="Conflict Hotspots" />}
        />

        <Route
          path="*"
          element={<ComingSoon title="Page Not Found" />}
        />
      </Routes>
    </>
  );
}

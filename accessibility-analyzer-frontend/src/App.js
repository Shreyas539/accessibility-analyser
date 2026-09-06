import React, { useState } from "react";
import AnalyzerForm from "./components/AnalyzerForm";
import AccessibilityReport from "./components/AccessibilityReport";
import LoadingIndicator from "./components/LoadingIndicator";
import SeverityFilter from "./components/SeverityFilter";
import ScreenShotOverlay from "./components/ScreenShotOverlay";
import HistoryPanel from "./components/HistoryPanel";
import DiffView from "./components/DiffView";
import "./App.css";
import { Container, Typography } from "@mui/material";
import axios from "axios"; // Import axios

function App() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [severityFilter, setSeverityFilter] = useState("all");

  const [progress, setProgress] = useState(null);

  const [diff, setDiff] = useState(null);

  const handleCompare = (scanIdA, scanIdB) => {
    const backendUrl =
      process.env.REACT_APP_BACKEND_URL || "http://localhost:5001";
    fetch(`${backendUrl}/api/diff?scanIdA=${scanIdA}&scanIdB=${scanIdB}`)
      .then((res) => res.json())
      .then((data) => setDiff(data))
      .catch(() => setDiff(null));
  };

  const analyzeWebsite = (url) => {
    setLoading(true);
    setError(null);
    setReport(null);
    setProgress(null);

    const backendUrl =
      process.env.REACT_APP_BACKEND_URL || "http://localhost:5001";
    const es = new EventSource(
      `${backendUrl}/api/analyze/stream?url=${encodeURIComponent(url)}`
    );

    es.addEventListener("progress", (e) => {
      setProgress(JSON.parse(e.data));
    });

    es.addEventListener("complete", (e) => {
      setReport(JSON.parse(e.data));
      setLoading(false);
      setProgress(null);
      es.close();
    });

    es.addEventListener("error", (e) => {
      // Browser fires a generic 'error' event too (connection issues),
      // so guard against e.data being undefined
      setError(e.data ? JSON.parse(e.data).message : "Connection lost");
      setLoading(false);
      es.close();
    });
  };

  const handleSeverityFilterChange = (event) => {
    setSeverityFilter(event.target.value);
  };

  const filteredViolations = report
    ? report.violations.filter(
        (violation) =>
          severityFilter === "all" || violation.impact === severityFilter
      )
    : [];

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" align="center" gutterBottom>
        Accessibility Analyzer for Physically Challenged Users
      </Typography>
      <AnalyzerForm onAnalyze={analyzeWebsite} />
      {loading && <LoadingIndicator progress={progress} />}
      {error && <Typography color="error">{error}</Typography>}
      {report && (
        <>
          <SeverityFilter
            severityFilter={severityFilter}
            onSeverityFilterChange={handleSeverityFilterChange}
          />
          <ScreenShotOverlay
            screenshot={report.screenshot}
            violations={report.violations}
          />
          <AccessibilityReport
            url={report.url}
            violations={filteredViolations}
          />
          <HistoryPanel url={report.url} onCompare={handleCompare} />
          <DiffView diff={diff} />
        </>
      )}
    </Container>
  );
}

export default App;

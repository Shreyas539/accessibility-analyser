"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Container, Typography, type SelectChangeEvent } from "@mui/material";
import AnalyzerForm from "./AnalyzerForm";
import AccessibilityReport from "./AccessibilityReport";
import LoadingIndicator from "./LoadingIndicator";
import SeverityFilter from "./SeverityFilter";
import ScreenshotOverlay from "./ScreenshotOverlay";
import HistoryPanel from "./HistoryPanel";
import DiffView from "./DiffView";
import { analyzeStreamUrl, fetchDiff } from "@/lib/api";
import type {
  Diff,
  Progress,
  Report,
  SeverityFilterValue,
} from "@/types/accessibility";

export default function AnalyzerApp() {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [severityFilter, setSeverityFilter] =
    useState<SeverityFilterValue>("all");
  const [progress, setProgress] = useState<Progress | null>(null);
  const [diff, setDiff] = useState<Diff | null>(null);

  // Keep a handle on the open stream so it can be closed on re-submit/unmount
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => () => eventSourceRef.current?.close(), []);

  const handleCompare = useCallback((scanIdA: number, scanIdB: number) => {
    fetchDiff(scanIdA, scanIdB)
      .then(setDiff)
      .catch(() => setDiff(null));
  }, []);

  const analyzeWebsite = useCallback((url: string) => {
    eventSourceRef.current?.close();

    setLoading(true);
    setError(null);
    setReport(null);
    setProgress(null);
    setDiff(null);

    const es = new EventSource(analyzeStreamUrl(url));
    eventSourceRef.current = es;

    es.addEventListener("progress", (e) => {
      setProgress(JSON.parse((e as MessageEvent<string>).data) as Progress);
    });

    es.addEventListener("complete", (e) => {
      setReport(JSON.parse((e as MessageEvent<string>).data) as Report);
      setLoading(false);
      setProgress(null);
      es.close();
    });

    es.addEventListener("error", (e) => {
      // The browser also fires a generic 'error' event (connection issues),
      // so guard against `data` being undefined.
      const data = (e as MessageEvent<string | undefined>).data;
      setError(data ? (JSON.parse(data) as { message: string }).message : "Connection lost");
      setLoading(false);
      es.close();
    });
  }, []);

  const handleSeverityFilterChange = (
    event: SelectChangeEvent<SeverityFilterValue>
  ) => {
    setSeverityFilter(event.target.value as SeverityFilterValue);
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
          <ScreenshotOverlay
            screenshot={report.screenshot}
            violations={report.violations}
          />
          <AccessibilityReport
            url={report.url}
            scanId={report.scanId}
            violations={filteredViolations}
          />
          <HistoryPanel url={report.url} onCompare={handleCompare} />
          <DiffView diff={diff} />
        </>
      )}
    </Container>
  );
}

"use client";

import { Box, LinearProgress, Typography } from "@mui/material";
import type { Progress, ProgressStage } from "@/types/accessibility";

const STAGE_LABELS: Record<ProgressStage, string> = {
  launching_browser: "Launching browser...",
  loading_page: "Loading target page...",
  injecting_axe: "Preparing accessibility scanner...",
  running_scan: "Running accessibility scan...",
  capturing_screenshot: "Capturing screenshot...",
  finalizing: "Compiling report...",
};

interface LoadingIndicatorProps {
  progress: Progress | null;
}

export default function LoadingIndicator({ progress }: LoadingIndicatorProps) {
  const percent = progress?.percent ?? 0;
  const label = progress
    ? (STAGE_LABELS[progress.stage] ?? "Working...")
    : "Starting...";

  return (
    <Box sx={{ width: "100%", mt: 3 }}>
      <Typography variant="body2" gutterBottom>
        {label}
      </Typography>
      <LinearProgress variant="determinate" value={percent} />
    </Box>
  );
}

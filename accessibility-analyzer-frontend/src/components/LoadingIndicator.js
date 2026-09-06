import React from "react";
import { Box, LinearProgress, Typography } from "@mui/material";

const STAGE_LABELS = {
  launching_browser: "Launching browser...",
  loading_page: "Loading target page...",
  injecting_axe: "Preparing accessibility scanner...",
  running_scan: "Running accessibility scan...",
  finalizing: "Compiling report...",
};

function LoadingIndicator({ progress }) {
  const percent = progress?.percent ?? 0;
  const label = progress ? STAGE_LABELS[progress.stage] : "Starting...";

  return (
    <Box sx={{ width: "100%", mt: 3 }}>
      <Typography variant="body2" gutterBottom>
        {label}
      </Typography>
      <LinearProgress variant="determinate" value={percent} />
    </Box>
  );
}

export default LoadingIndicator;

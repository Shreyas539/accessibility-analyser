import React, { useState } from "react";
import {
  Box,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";

const SEVERITY_COLORS = {
  critical: "#d32f2f",
  serious: "#ed6c02",
  moderate: "#f9a825",
  minor: "#0288d1",
};

function ScreenshotOverlay({ screenshot, violations }) {
  
  const [visibleSeverities, setVisibleSeverities] = useState([
    "critical",
    "serious",
    "moderate",
    "minor",
  ]);

  if (!screenshot) return null;

  const handleToggle = (_, newValues) => setVisibleSeverities(newValues);

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="subtitle1" gutterBottom>
        Visual Violation Map
      </Typography>
      <ToggleButtonGroup
        value={visibleSeverities}
        onChange={handleToggle}
        size="small"
        sx={{ mb: 2 }}
      >
        {Object.keys(SEVERITY_COLORS).map((sev) => (
          <ToggleButton
            key={sev}
            value={sev}
            sx={{ color: SEVERITY_COLORS[sev] }}
          >
            {sev}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      <Box sx={{ position: "relative", display: "inline-block" }}>
        <img
          src={`data:image/png;base64,${screenshot}`}
          alt="Scanned page screenshot"
          style={{ maxWidth: "100%", display: "block" }}
        />
        {violations
          .filter((v) => visibleSeverities.includes(v.impact))
          .flatMap((v) =>
            (v.boxes || []).map((box, i) => (
              <Box
                key={`${v.id}-${i}`}
                title={v.help}
                sx={{
                  position: "absolute",
                  left: `${box.x}px`,
                  top: `${box.y}px`,
                  width: `${box.width}px`,
                  height: `${box.height}px`,
                  border: `2px solid ${SEVERITY_COLORS[v.impact]}`,
                  boxSizing: "border-box",
                  pointerEvents: "none",
                }}
              />
            ))
          )}
      </Box>
    </Box>
  );
}

export default ScreenshotOverlay;

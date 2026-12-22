"use client";

import { useState, type MouseEvent } from "react";
import {
  Box,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import type { Impact, Violation } from "@/types/accessibility";

const SEVERITY_COLORS: Record<Impact, string> = {
  critical: "#d32f2f",
  serious: "#ed6c02",
  moderate: "#f9a825",
  minor: "#0288d1",
};

const ALL_SEVERITIES = Object.keys(SEVERITY_COLORS) as Impact[];

interface ScreenshotOverlayProps {
  screenshot?: string;
  violations: Violation[];
}

export default function ScreenshotOverlay({
  screenshot,
  violations,
}: ScreenshotOverlayProps) {
  const [visibleSeverities, setVisibleSeverities] =
    useState<Impact[]>(ALL_SEVERITIES);

  if (!screenshot) return null;

  const handleToggle = (_: MouseEvent<HTMLElement>, newValues: Impact[]) =>
    setVisibleSeverities(newValues);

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
        {ALL_SEVERITIES.map((sev) => (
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
        {/* Base64 data URI: next/image can't optimise this, so a plain <img> is correct */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`data:image/png;base64,${screenshot}`}
          alt="Scanned page screenshot"
          style={{ maxWidth: "100%", display: "block" }}
        />
        {violations
          .filter((v) => visibleSeverities.includes(v.impact))
          .flatMap((v) =>
            (v.boxes ?? []).map((box, i) => (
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

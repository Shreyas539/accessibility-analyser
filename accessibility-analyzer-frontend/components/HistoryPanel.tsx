"use client";

import { useEffect, useState } from "react";
import {
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  Checkbox,
  Button,
  Box,
} from "@mui/material";
import { fetchHistory } from "@/lib/api";
import type { ScanSummary } from "@/types/accessibility";

interface HistoryPanelProps {
  url: string;
  onCompare: (olderScanId: number, newerScanId: number) => void;
}

export default function HistoryPanel({ url, onCompare }: HistoryPanelProps) {
  const [scans, setScans] = useState<ScanSummary[]>([]);
  const [selected, setSelected] = useState<number[]>([]);

  useEffect(() => {
    if (!url) return;
    // Ignore results from a stale effect run (URL changed or unmounted,
    // including React StrictMode's dev-only double mount).
    let ignore = false;

    fetchHistory(url)
      .then((data) => {
        if (!ignore) setScans(data);
      })
      .catch(() => {
        if (!ignore) setScans([]);
      });

    return () => {
      ignore = true;
    };
  }, [url]);

  const toggleSelect = (id: number) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((s) => s !== id);
      if (prev.length >= 2) return [prev[1], id]; // keep only latest 2 picks
      return [...prev, id];
    });
  };

  const handleCompare = () => {
    if (selected.length !== 2) return;
    // Compare older -> newer by scan order in the list (scans are DESC by date)
    const [a, b] = selected;
    const idxA = scans.findIndex((s) => s.id === a);
    const idxB = scans.findIndex((s) => s.id === b);
    const [older, newer] = idxA > idxB ? [a, b] : [b, a];
    onCompare(older, newer);
  };

  if (!url || scans.length === 0) return null;

  return (
    <Paper elevation={2} sx={{ p: 2, mt: 3 }}>
      <Typography variant="subtitle1" gutterBottom>
        Scan History ({scans.length} scan{scans.length !== 1 ? "s" : ""})
      </Typography>
      <List dense>
        {scans.map((scan) => (
          <ListItem key={scan.id} disablePadding>
            <Checkbox
              checked={selected.includes(scan.id)}
              onChange={() => toggleSelect(scan.id)}
              slotProps={{
                input: {
                  "aria-label": `Select scan from ${new Date(
                    scan.scanned_at
                  ).toLocaleString()}`,
                },
              }}
            />
            <ListItemText
              primary={new Date(scan.scanned_at).toLocaleString()}
              secondary={`${scan.violation_count} violation${
                scan.violation_count !== 1 ? "s" : ""
              }`}
            />
          </ListItem>
        ))}
      </List>
      <Box sx={{ mt: 1 }}>
        <Button
          variant="outlined"
          disabled={selected.length !== 2}
          onClick={handleCompare}
        >
          Compare Selected Scans
        </Button>
      </Box>
    </Paper>
  );
}

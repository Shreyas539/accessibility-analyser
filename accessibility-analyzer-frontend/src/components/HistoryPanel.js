import React, { useEffect, useState } from "react";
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

function HistoryPanel({ url, onCompare }) {
  const [scans, setScans] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const backendUrl =
    process.env.REACT_APP_BACKEND_URL || "http://localhost:5001";

  useEffect(() => {
    if (!url) return;
    setLoadingHistory(true);
    fetch(`${backendUrl}/api/history?url=${encodeURIComponent(url)}`)
      .then((res) => res.json())
      .then((data) => setScans(data))
      .catch(() => setScans([]))
      .finally(() => setLoadingHistory(false));
  }, [url, backendUrl]);

  const toggleSelect = (id) => {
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

export default HistoryPanel;

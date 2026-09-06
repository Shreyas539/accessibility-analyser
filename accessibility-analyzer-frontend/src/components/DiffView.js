import React from "react";
import { Paper, Typography, Chip, Box, Divider } from "@mui/material";

function ViolationChipList({ violations, color }) {
  if (violations.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        None
      </Typography>
    );
  }
  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
      {violations.map((v) => (
        <Chip key={v.id} label={v.help || v.id} color={color} size="small" />
      ))}
    </Box>
  );
}

function DiffView({ diff }) {
  if (!diff) return null;

  return (
    <Paper elevation={2} sx={{ p: 2, mt: 3 }}>
      <Typography variant="subtitle1" gutterBottom>
        Comparing {new Date(diff.scanA.scanned_at).toLocaleString()} →{" "}
        {new Date(diff.scanB.scanned_at).toLocaleString()}
      </Typography>

      <Box sx={{ mt: 2 }}>
        <Typography variant="body2" fontWeight="bold" color="success.main">
          Fixed ({diff.fixed.length})
        </Typography>
        <ViolationChipList violations={diff.fixed} color="success" />
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box>
        <Typography variant="body2" fontWeight="bold" color="error.main">
          New Issues ({diff.newIssues.length})
        </Typography>
        <ViolationChipList violations={diff.newIssues} color="error" />
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box>
        <Typography variant="body2" fontWeight="bold" color="text.secondary">
          Still Present ({diff.persisting.length})
        </Typography>
        <ViolationChipList violations={diff.persisting} color="default" />
      </Box>
    </Paper>
  );
}

export default DiffView;

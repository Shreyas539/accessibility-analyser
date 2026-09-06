import React from "react";
import { FormControl, InputLabel, Select, MenuItem } from "@mui/material";

function SeverityFilter({ severityFilter, onSeverityFilterChange }) {
  return (
    <FormControl fullWidth>
      <InputLabel id="severity-filter-label">Severity</InputLabel>
      <Select
        labelId="severity-filter-label"
        id="severity-filter"
        value={severityFilter}
        label="Severity"
        onChange={onSeverityFilterChange}
      >
        <MenuItem value="all">All Severities</MenuItem>
        <MenuItem value="critical">Critical</MenuItem>
        <MenuItem value="serious">Serious</MenuItem>
        <MenuItem value="moderate">Moderate</MenuItem>
        <MenuItem value="minor">Minor</MenuItem>
      </Select>
    </FormControl>
  );
}

export default SeverityFilter;

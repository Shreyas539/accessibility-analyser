"use client";

import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  type SelectChangeEvent,
} from "@mui/material";
import type { SeverityFilterValue } from "@/types/accessibility";

interface SeverityFilterProps {
  severityFilter: SeverityFilterValue;
  onSeverityFilterChange: (event: SelectChangeEvent<SeverityFilterValue>) => void;
}

export default function SeverityFilter({
  severityFilter,
  onSeverityFilterChange,
}: SeverityFilterProps) {
  return (
    <FormControl fullWidth>
      <InputLabel id="severity-filter-label">Severity</InputLabel>
      <Select<SeverityFilterValue>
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

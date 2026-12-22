"use client";

import { useState, type FormEvent } from "react";
import { TextField, Button, Grid } from "@mui/material";

interface AnalyzerFormProps {
  onAnalyze: (url: string) => void;
}

export default function AnalyzerForm({ onAnalyze }: AnalyzerFormProps) {
  const [url, setUrl] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onAnalyze(url);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Grid container spacing={2} alignItems="center">
        <Grid size={{ xs: 9 }}>
          <TextField
            fullWidth
            label="Enter URL to Analyze"
            variant="outlined"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        </Grid>
        <Grid size={{ xs: 3 }}>
          <Button variant="contained" color="primary" type="submit">
            Analyze
          </Button>
        </Grid>
      </Grid>
    </form>
  );
}

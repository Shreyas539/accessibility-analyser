import React, { useState } from "react";
import { TextField, Button, Grid } from "@mui/material";

function AnalyzerForm({ onAnalyze }) {
  const [url, setUrl] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    onAnalyze(url);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Grid container spacing={2} alignItems="center">
        <Grid item xs={9}>
          <TextField
            fullWidth
            label="Enter URL to Analyze"
            variant="outlined"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        </Grid>
        <Grid item xs={3}>
          <Button variant="contained" color="primary" type="submit">
            Analyze
          </Button>
        </Grid>
      </Grid>
    </form>
  );
}

export default AnalyzerForm;

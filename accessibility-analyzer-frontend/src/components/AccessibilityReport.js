import React from "react";
import {
  Typography,
  List,
  ListItem,
  ListItemText,
  Link,
  Paper,
} from "@mui/material";

function AccessibilityReport({ url, violations }) {
  return (
    <Paper elevation={3} style={{ padding: "20px", marginTop: "20px" }}>
      <Typography variant="h6" gutterBottom>
        Accessibility Report for:{" "}
        <Link href={url} target="_blank" rel="noopener">
          {url}
        </Link>
      </Typography>
      {violations.length === 0 ? (
        <Typography variant="body1">
          No accessibility violations found with the current filter.
        </Typography>
      ) : (
        <List>
          {violations.map((violation) => (
            <ListItem key={violation.id} alignItems="flex-start">
              <ListItemText
                primary={
                  <>
                    <Typography
                      variant="subtitle1"
                      color={
                        violation.impact === "critical"
                          ? "error"
                          : violation.impact === "serious"
                          ? "warning"
                          : "inherit"
                      }
                    >
                      [{violation.impact.toUpperCase()}] {violation.help} (WCAG:{" "}
                      {violation.id})
                    </Typography>
                  </>
                }
                secondary={
                  <>
                    <Typography variant="body2" component="span">
                      {violation.description}
                      <br />
                      <b>Impact on Users:</b> {violation.userImpact}
                      <br />
                      <b>Remediation:</b> {violation.remediation}
                      <br />
                      <Link
                        href={violation.helpUrl}
                        target="_blank"
                        rel="noopener"
                      >
                        Learn More
                      </Link>
                    </Typography>
                    {violation.nodes.map((node, index) => (
                      <div key={index} style={{ marginTop: "10px" }}>
                        <Typography variant="caption">
                          <b>Target:</b> {node.target.join(", ")}
                          <br />
                          <b>Failure Summary:</b> {node.failureSummary}
                        </Typography>
                      </div>
                    ))}
                  </>
                }
              />
            </ListItem>
          ))}
        </List>
      )}
    </Paper>
  );
}

export default AccessibilityReport;

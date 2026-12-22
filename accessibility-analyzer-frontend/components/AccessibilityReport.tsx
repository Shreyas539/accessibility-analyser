
"use client";

import { useState } from "react";
import {
  Typography,
  List,
  ListItem,
  Link,
  Paper,
  Button,
  CircularProgress,
  Alert,
  Box,
  Divider,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import ReactMarkdown from "react-markdown";

import type { Impact, Violation } from "@/types/accessibility";
import { fetchAIRemediation } from "@/lib/api";

interface AccessibilityReportProps {
  url: string;
  scanId: number;
  violations: Violation[];
}

function impactColor(impact: Impact): "error" | "warning" | "inherit" {
  if (impact === "critical") return "error";
  if (impact === "serious") return "warning";
  return "inherit";
}

export default function AccessibilityReport({
  url,
  scanId,
  violations,
}: AccessibilityReportProps) {
  const [results, setResults] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleExplainWithAI = async (
    violationId: string,
    nodeIndex: number,
    regenerate = false
  ) => {
    const key = `${violationId}-${nodeIndex}`;

    setLoading((previous) => ({
      ...previous,
      [key]: true,
    }));

    setErrors((previous) => ({
      ...previous,
      [key]: "",
    }));

    try {
      const response = await fetchAIRemediation(
        scanId,
        violationId,
        nodeIndex,regenerate
      );

      setResults((previous) => ({
        ...previous,
        [key]: response.remediation,
      }));
    } catch (error) {
      setErrors((previous) => ({
        ...previous,
        [key]:
          error instanceof Error
            ? error.message
            : "Failed to generate AI remediation.",
      }));
    } finally {
      setLoading((previous) => ({
        ...previous,
        [key]: false,
      }));
    }
  };

  return (
    <Paper elevation={3} sx={{ p: "20px", mt: "20px" }}>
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
            <ListItem
              key={violation.id}
              alignItems="flex-start"
              sx={{ display: "block", mb: 2 }}
            >
              <Typography
                variant="subtitle1"
                color={impactColor(violation.impact)}
                fontWeight="bold"
              >
                [{violation.impact.toUpperCase()}] {violation.help} (WCAG:{" "}
                {violation.id})
              </Typography>

              <Typography variant="body2" sx={{ mt: 1 }}>
                {violation.description}
              </Typography>

              <Typography variant="body2" sx={{ mt: 1 }}>
                <b>Impact on Users:</b> {violation.userImpact}
              </Typography>

              <Typography variant="body2" sx={{ mt: 1 }}>
                <b>Existing Remediation:</b> {violation.remediation}
              </Typography>

              <Link
                href={violation.helpUrl}
                target="_blank"
                rel="noopener"
                variant="body2"
                sx={{ display: "inline-block", mt: 1 }}
              >
                Learn More
              </Link>

              {violation.nodes.map((node, index) => {
                const key = `${violation.id}-${index}`;

                return (
                  <Box
                    key={key}
                    sx={{
                      mt: 2,
                      p: 2,
                      bgcolor: "action.hover",
                      borderRadius: 2,
                    }}
                  >
                    <Typography variant="caption" component="div">
                      <b>Affected Element {index + 1}</b>
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{ mt: 1, overflowWrap: "anywhere" }}
                    >
                      <b>Target:</b> {node.target.join(", ")}
                    </Typography>

                    {node.html && (
                      <Typography
                        variant="body2"
                        component="pre"
                        sx={{
                          mt: 1,
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {node.html}
                      </Typography>
                    )}

                    {node.failureSummary && (
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        <b>Failure Summary:</b> {node.failureSummary}
                      </Typography>
                    )}

                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={
                        loading[key] ? (
                          <CircularProgress size={16} />
                        ) : (
                          <AutoAwesomeIcon />
                        )
                      }
                      disabled={!!loading[key]}
                      onClick={() =>
                        handleExplainWithAI(
                          violation.id,
                          index,
                          !!results[key]
                        )
                      }
                      sx={{ mt: 2 }}
                    >
                      {loading[key]
                        ? "Generating explanation..."
                        : results[key]
                          ? "Regenerate with AI"
                          : "Explain with AI"}
                    </Button>

                    {errors[key] && (
                      <Alert severity="error" sx={{ mt: 2 }}>
                        {errors[key]}
                      </Alert>
                    )}

                    {results[key] && (
                      <Box
                        sx={{
                          mt: 2,
                          p: 2,
                          bgcolor: "background.paper",
                          border: 1,
                          borderColor: "divider",
                          borderRadius: 2,
                          overflowWrap: "anywhere",
                          "& h2": {
                            fontSize: "1.15rem",
                            mt: 2,
                            mb: 1,
                          },
                          "& h3": {
                            fontSize: "1rem",
                            mt: 2,
                          },
                          "& pre": {
                            p: 1.5,
                            overflowX: "auto",
                            bgcolor: "action.hover",
                            borderRadius: 1,
                          },
                          "& code": {
                            fontFamily: "monospace",
                          },
                          "& li": {
                            mb: 0.5,
                          },
                        }}
                      >
                        <Typography
                          variant="subtitle1"
                          fontWeight="bold"
                          sx={{ mb: 1 }}
                        >
                          <AutoAwesomeIcon
                            fontSize="small"
                            sx={{ verticalAlign: "middle", mr: 1 }}
                          />
                          AI-Powered Remediation
                        </Typography>

                        <Divider sx={{ mb: 2 }} />

                        <ReactMarkdown>
                          {results[key]}
                        </ReactMarkdown>

                        <Alert severity="info" sx={{ mt: 2 }}>
                          AI-generated suggestions may require developer
                          review and testing before implementation.
                        </Alert>
                      </Box>
                    )}
                  </Box>
                );
              })}
            </ListItem>
          ))}
        </List>
      )}
    </Paper>
  );
}

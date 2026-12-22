export type Impact = "critical" | "serious" | "moderate" | "minor";
export type SeverityFilterValue = Impact | "all";

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ViolationNode {
  target: string[];
  failureSummary: string;
  html?: string;
}

export interface Violation {
  id: string;
  impact: Impact;
  help: string;
  helpUrl: string;
  description: string;
  userImpact: string;
  remediation: string;
  nodes: ViolationNode[];
  /** Bounding boxes (in screenshot pixels) of the offending elements */
  boxes?: BoundingBox[];
}

export interface Report {
  url: string;
  /** Base64-encoded PNG */
  screenshot: string;
  violations: Violation[];
  scanId: number;
}

export type ProgressStage =
  | "launching_browser"
  | "loading_page"
  | "injecting_axe"
  | "running_scan"
  | "capturing_screenshot"
  | "finalizing";

export interface Progress {
  stage: ProgressStage;
  percent: number;
}

export interface ScanSummary {
  id: number;
  url: string;
  scanned_at: string;
  violation_count: number;
}

export interface ScanRef {
  id: number;
  scanned_at: string;
}

export interface Diff {
  scanA: ScanRef;
  scanB: ScanRef;
  fixed: Violation[];
  newIssues: Violation[];
  persisting: Violation[];
}

export interface AIRemediationResponse {
  scanId: string;
  violationId: string;
  nodeIndex: number;
  remediation: string;
}
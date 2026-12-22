import { BACKEND_URL } from "./config";
import type { Diff, ScanSummary,AIRemediationResponse } from "@/types/accessibility";

export async function fetchHistory(url: string): Promise<ScanSummary[]> {
  const res = await fetch(
    `${BACKEND_URL}/api/history?url=${encodeURIComponent(url)}`
  );
  if (!res.ok) throw new Error(`Failed to load history (${res.status})`);
  return (await res.json()) as ScanSummary[];
}

export async function fetchDiff(
  scanIdA: number,
  scanIdB: number
): Promise<Diff> {
  const res = await fetch(
    `${BACKEND_URL}/api/diff?scanIdA=${scanIdA}&scanIdB=${scanIdB}`
  );
  if (!res.ok) throw new Error(`Failed to load diff (${res.status})`);
  return (await res.json()) as Diff;
}

export function analyzeStreamUrl(url: string): string {
  return `${BACKEND_URL}/api/analyze/stream?url=${encodeURIComponent(url)}`;
}



export async function fetchAIRemediation(
  scanId: number,
  violationId: string,
  nodeIndex: number,
  regenerate = false
): Promise<AIRemediationResponse> {
  const res = await fetch(`${BACKEND_URL}/api/ai/remediate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      scanId,
      violationId,
      nodeIndex,
      regenerate,
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to generate AI remediation");
  }

  return (await res.json()) as AIRemediationResponse;
}

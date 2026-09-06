const express = require("express");
const cors = require("cors");
const axe = require("axe-core");
const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");

const Database = require("better-sqlite3");
const db = new Database("scans.db");
db.exec(`
  CREATE TABLE IF NOT EXISTS scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL,
    scanned_at TEXT DEFAULT CURRENT_TIMESTAMP,
    violations_json TEXT NOT NULL,
    violation_count INTEGER
  )
`);

const app = express();
const port = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

const wcagDataPath = path.join(__dirname, "wcag_data.json");
const wcagData = JSON.parse(fs.readFileSync(wcagDataPath, "utf8"));
const wcagDataMap = new Map(wcagData.map((item) => [item.id, item]));

function enrichViolation(violation) {
  const wcagInfo = wcagDataMap.get(violation.id);
  let remediation = wcagInfo
    ? wcagInfo.remediation
    : "No specific remediation advice available.";
  let userImpact = wcagInfo ? wcagInfo.userImpact : "Unknown user impact.";

  if (violation.nodes && violation.nodes.length > 0) {
    const element = violation.nodes[0].target?.[0];
    switch (violation.id) {
      case "image-alt":
        if (element)
          remediation = `Add a meaningful \`alt\` attribute to the \`${element}\` tag. Describe the image's content and function. If decorative, use \`alt=""\`.`;
        break;
      case "color-contrast":
        if (element)
          remediation = `Increase the contrast ratio for text within \`${element}\`. Ensure at least 4.5:1 for normal text, 3:1 for large text.`;
        break;
      case "target-size":
        if (element)
          remediation = `Increase the target size of \`${element}\` to at least 44x44 pixels.`;
        break;
      case "focus-visible":
        if (element)
          remediation = `Add a visible focus indicator to \`${element}\` using CSS (e.g. \`outline: 2px solid blue;\`).`;
        break;
    }
  }

  return { ...violation, remediation, userImpact };
}

app.get("/api/analyze/stream", async (req, res) => {
  const { url } = req.query;
  if (!url) {
    res.writeHead(400);
    return res.end("URL is required");
  }

  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });

  const send = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  let browser;
  try {
    send("progress", { stage: "launching_browser", percent: 10 });
    browser = await puppeteer.launch({
      headless: "new",
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    send("progress", { stage: "loading_page", percent: 30 });
    await page.goto(url, { waitUntil: "networkidle2", timeout: 30000 });

    send("progress", { stage: "injecting_axe", percent: 55 });
    await page.addScriptTag({ content: axe.source });

    send("progress", { stage: "running_scan", percent: 75 });
    const axeResults = await page.evaluate(() => axe.run());

    send("progress", { stage: "capturing_screenshot", percent: 85 });
    const screenshot = await page.screenshot({
      encoding: "base64",
      fullPage: true,
    });

    send("progress", { stage: "finalizing", percent: 95 });

    const violationsWithAdvice = await Promise.all(
      axeResults.violations.map(async (violation) => {
        const enriched = enrichViolation(violation);
        const boxes = [];
        for (const node of violation.nodes) {
          try {
            const el = await page.$(node.target[0]);
            const box = el ? await el.boundingBox() : null;
            if (box) boxes.push(box);
          } catch {
            // element not found / not visible — skip it, don't crash the scan
          }
        }
        return { ...enriched, boxes };
      })
    );

    await browser.close();

    const insertScan = db.prepare(
      "INSERT INTO scans (url, violations_json, violation_count) VALUES (?, ?, ?)"
    );
    const result = insertScan.run(
      url,
      JSON.stringify(violationsWithAdvice),
      violationsWithAdvice.length
    );
    const scanId = result.lastInsertRowid;

    send("complete", {
      url,
      screenshot,
      violations: violationsWithAdvice,
      scanId, // frontend needs this to fetch history/diffs later
    });
  } catch (error) {
    console.error("Error during analysis:", error);
    send("error", { message: error.message });
    if (browser) await browser.close();
  } finally {
    res.end();
  }
});

app.get("/api/history", (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: "URL is required" });

  const rows = db
    .prepare(
      "SELECT id, url, scanned_at, violation_count FROM scans WHERE url = ? ORDER BY scanned_at DESC"
    )
    .all(url);

  res.json(rows);
});

app.get("/api/diff", (req, res) => {
  const { scanIdA, scanIdB } = req.query;
  if (!scanIdA || !scanIdB) {
    return res
      .status(400)
      .json({ error: "Both scanIdA and scanIdB are required" });
  }

  const getScan = db.prepare("SELECT * FROM scans WHERE id = ?");
  const scanA = getScan.get(scanIdA);
  const scanB = getScan.get(scanIdB);

  if (!scanA || !scanB) {
    return res.status(404).json({ error: "One or both scans not found" });
  }

  const violationsA = JSON.parse(scanA.violations_json);
  const violationsB = JSON.parse(scanB.violations_json);

  const idsA = new Set(violationsA.map((v) => v.id));
  const idsB = new Set(violationsB.map((v) => v.id));

  const fixed = violationsA.filter((v) => !idsB.has(v.id)); // was in A, gone in B
  const newIssues = violationsB.filter((v) => !idsA.has(v.id)); // new in B
  const persisting = violationsB.filter((v) => idsA.has(v.id)); // still present

  res.json({
    scanA: { id: scanA.id, scanned_at: scanA.scanned_at },
    scanB: { id: scanB.id, scanned_at: scanB.scanned_at },
    fixed,
    newIssues,
    persisting,
  });
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});

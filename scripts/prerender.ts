import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  driftPosture,
  guardrailRisks,
  payload,
  summary,
  verification,
  zoneLane
} from "../src/services/azureLandingZoneDriftRadarService.js";
import {
  renderDocs,
  renderDriftPosture,
  renderGuardrailRisks,
  renderOverview,
  renderVerification,
  renderZoneLane
} from "../src/services/render.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDir = path.join(root, "site");

fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(outputDir, { recursive: true });
fs.mkdirSync(path.join(outputDir, "api", "dashboard"), { recursive: true });
fs.copyFileSync(path.join(root, "CNAME"), path.join(outputDir, "CNAME"));

const descriptions: Record<string, string> = {
  "zone-lane/index.html": "Sample Azure landing zones by owner, posture and next action, on synthetic data.",
  "guardrail-risks/index.html": "Guardrail risks by severity, owner and subject, built on synthetic sample data.",
  "drift-posture/index.html": "Drift remediation packets with blockers and status, built on synthetic sample data.",
  "verification/index.html": "What this demonstration does and does not claim about its synthetic Azure data.",
  "docs/index.html": "Routes, JSON payloads and command-line use for the landing-zone drift radar sample.",
};

function describe(route: string, html: string) {
  const text = descriptions[route.replace(/\\/g, "/")];
  return text ? html.replace(/((?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*"/g, `$1${text}"`) : html;
}

const pages: Record<string, string> = {
  "index.html": renderOverview(),
  [path.join("zone-lane", "index.html")]: renderZoneLane(),
  [path.join("guardrail-risks", "index.html")]: renderGuardrailRisks(),
  [path.join("drift-posture", "index.html")]: renderDriftPosture(),
  [path.join("verification", "index.html")]: renderVerification(),
  [path.join("docs", "index.html")]: renderDocs()
};

for (const [relativePath, html] of Object.entries(pages)) {
  const fullPath = path.join(outputDir, relativePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, describe(relativePath, html), "utf8");
}

const apiPayloads: Record<string, unknown> = {
  [path.join("api", "dashboard", "summary.json")]: summary(),
  [path.join("api", "zone-lane.json")]: zoneLane(),
  [path.join("api", "guardrail-risks.json")]: guardrailRisks(),
  [path.join("api", "drift-posture.json")]: driftPosture(),
  [path.join("api", "verification.json")]: verification(),
  [path.join("api", "sample.json")]: payload()
};

for (const [relativePath, data] of Object.entries(apiPayloads)) {
  const fullPath = path.join(outputDir, relativePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), "utf8");
}

fs.writeFileSync(
  path.join(outputDir, "robots.txt"),
  "User-agent: *\nAllow: /\nSitemap: https://zone.kineticgain.com/sitemap.xml\n",
  "utf8"
);

fs.writeFileSync(
  path.join(outputDir, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://zone.kineticgain.com/</loc></url>
  <url><loc>https://zone.kineticgain.com/zone-lane/</loc></url>
  <url><loc>https://zone.kineticgain.com/guardrail-risks/</loc></url>
  <url><loc>https://zone.kineticgain.com/drift-posture/</loc></url>
  <url><loc>https://zone.kineticgain.com/verification/</loc></url>
  <url><loc>https://zone.kineticgain.com/docs/</loc></url>
</urlset>
`,
  "utf8"
);

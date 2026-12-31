import type { DriftReport, FindingSeverity } from "./types.js";

const SEVERITY_LABEL: Record<FindingSeverity, string> = {
  high: "🔴 high",
  medium: "🟠 medium",
  low: "🟡 low",
  info: "ℹ️ info"
};

const SEVERITY_RANK: Record<FindingSeverity, number> = {
  high: 0,
  medium: 1,
  low: 2,
  info: 3
};

export function toMarkdown(report: DriftReport): string {
  const lines: string[] = [];
  lines.push(report.ok ? "# Azure landing-zone drift posture ✅" : "# Azure landing-zone drift posture ❌");
  lines.push("");
  lines.push(`Generated: \`${report.generatedAt}\``);
  lines.push("");
  lines.push("## Coverage");
  lines.push("");
  lines.push(`- Zones: **${report.zones}**`);
  lines.push(`- Current baselines: **${report.currentBaselines}**`);
  lines.push(`- Drifts: **${report.drifts}**`);
  lines.push(`- Guardrail drifts: **${report.guardrailDrifts}**`);
  lines.push(`- Network drifts: **${report.networkDrifts}**`);
  lines.push(`- Identity drifts: **${report.identityDrifts}**`);

  const ranked = [...report.findingsList].sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]);
  if (ranked.length > 0) {
    lines.push("");
    lines.push(`## Findings (${ranked.length})`);
    lines.push("");
    lines.push("| severity | code | subject | message |");
    lines.push("|---|---|---|---|");
    for (const finding of ranked) {
      lines.push(
        `| ${SEVERITY_LABEL[finding.severity]} | \`${finding.code}\` | ${finding.subjectName ?? finding.subject} | ${finding.message} |`
      );
    }
  } else {
    lines.push("");
    lines.push("No findings.");
  }

  return lines.join("\n");
}

export function toSummary(report: DriftReport): string {
  const counts: Record<FindingSeverity, number> = { high: 0, medium: 0, low: 0, info: 0 };
  for (const finding of report.findingsList) counts[finding.severity] += 1;
  return `${report.zones} zones · ${report.drifts} drifts · ${counts.high} high-severity findings · ${counts.medium} medium-severity findings (${report.ok ? "ok" : "fail"})`;
}

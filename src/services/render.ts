// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  driftPosture,
  guardrailRisks,
  payload,
  summary,
  verification,
  zoneLane
} from "./azureLandingZoneDriftRadarService.js";

function layout(title: string, active: string, body: string) {
  const nav = [
    { href: "/", label: "Overview" },
    { href: "/zone-lane", label: "Zone Lane" },
    { href: "/guardrail-risks", label: "Guardrail Risks" },
    { href: "/drift-posture", label: "Drift Posture" },
    { href: "/verification", label: "Verification" },
    { href: "/docs", label: "Docs" }
  ];

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
    <style>
      :root{
        --bg:#070a0f; --panel:#0b1220; --panel2:#0a1426;
        --line:rgba(120,255,170,.18); --line2:rgba(120,255,170,.10);
        --text:#e9f3ff; --muted:rgba(233,243,255,.72); --muted2:rgba(233,243,255,.55);
        --bert:#37ff8b; --bert2:#19c7ff;
        --warn:#ffcc66; --bad:#ff5c7a; --good:#37ff8b; --plum:#b88cff;
        --shadow: 0 18px 60px rgba(0,0,0,.55);
        --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
        --sans: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji";
      }
      *{box-sizing:border-box}
      html,body{height:100%}
      body{
        margin:0; font-family:var(--sans); color:var(--text);
        background:
          radial-gradient(1200px 600px at 20% -10%, rgba(55,255,139,.18), transparent 60%),
          radial-gradient(900px 520px at 90% 0%, rgba(25,199,255,.16), transparent 55%),
          radial-gradient(1000px 600px at 50% 110%, rgba(55,255,139,.10), transparent 60%),
          linear-gradient(180deg, #05070c 0%, #070a0f 35%, #05070c 100%);
        overflow-x:hidden;
      }
      .grid-bg{
        position:fixed; inset:0; pointer-events:none; opacity:.12; z-index:-1;
        background-image:
          linear-gradient(to right, rgba(55,255,139,.14) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(55,255,139,.10) 1px, transparent 1px);
        background-size: 46px 46px;
        mask-image: radial-gradient(900px 600px at 40% 10%, #000 60%, transparent 100%);
      }
      .wrap{max-width:1280px; margin:0 auto; padding:24px 22px 80px}
      .topbar{
        display:flex; justify-content:space-between; align-items:flex-start; gap:14px;
        border-bottom:1px solid var(--line2); padding-bottom:14px; margin-bottom:22px;
        font-family:var(--mono); font-size:11px; letter-spacing:.16em; color:var(--muted);
        text-transform:uppercase;
      }
      .topbar .left{color:var(--bert)}
      .topbar .right{text-align:right; color:var(--muted)}
      .topbar .right div{margin-bottom:4px}
      .herorow{display:grid; grid-template-columns: 1.5fr .9fr; gap:18px}
      @media (max-width:1000px){.herorow{grid-template-columns:1fr}}
      .hero{
        background: linear-gradient(180deg, rgba(11,18,32,.95), rgba(8,14,26,.92));
        border:1px solid var(--line); border-radius:22px; padding:28px 28px 24px;
        box-shadow: var(--shadow); position:relative; overflow:hidden;
        border-top:2px solid var(--bert2);
      }
      .hero h1{ font-size:64px; line-height:.95; margin:0 0 18px; letter-spacing:-.5px; font-weight:800; }
      @media (max-width:700px){.hero h1{font-size:42px}}
      .hero p{color:var(--muted); font-size:15px; line-height:1.55; max-width:680px; margin:0 0 18px}
      .chiprow{display:flex; flex-wrap:wrap; gap:8px}
      .meta-chip{
        font-family:var(--mono); font-size:11px; color:var(--muted);
        padding:7px 12px; border-radius:999px; border:1px solid var(--line);
        background:rgba(6,10,18,.4);
      }
      .navrow{display:flex; flex-wrap:wrap; gap:10px; margin-top:18px}
      .navchip{
        font-family:var(--mono); font-size:12px; color:var(--muted);
        padding:10px 14px; border-radius:999px; border:1px solid var(--line);
        background:rgba(6,10,18,.4); text-decoration:none;
      }
      .navchip.active{color:#071017;background:linear-gradient(135deg,var(--bert),var(--bert2));font-weight:700}
      .side{display:flex; flex-direction:column; gap:14px}
      .bluf{
        border:1px solid var(--warn); border-left:4px solid var(--warn);
        background: linear-gradient(180deg, rgba(255,204,102,.06), rgba(11,18,32,.92));
        border-radius:14px; padding:16px 18px;
      }
      .bluf .lbl, .corr .lbl{font-family:var(--mono); font-size:10px; letter-spacing:.18em; text-transform:uppercase}
      .bluf .lbl{color:var(--warn)} .corr .lbl{color:var(--bert)}
      .bluf p, .corr p{color:var(--muted); font-size:13.5px; line-height:1.55; margin:6px 0 0}
      .corr{
        border:1px solid var(--bert); border-left:4px solid var(--bert);
        background: linear-gradient(180deg, rgba(55,255,139,.06), rgba(11,18,32,.92));
        border-radius:14px; padding:16px 18px;
      }
      .section{margin-top:34px}
      .sh{
        display:flex; justify-content:space-between; align-items:baseline; gap:14px;
        padding-bottom:10px; border-bottom:1px solid var(--line2); margin-bottom:14px;
      }
      .sh h2{margin:0; font-size:24px; font-weight:600; letter-spacing:-.2px}
      .sh .note{font-family:var(--mono); font-size:11px; color:var(--muted2); letter-spacing:.16em; text-transform:uppercase}
      .kpis{display:grid; grid-template-columns: repeat(6, 1fr); gap:12px}
      @media (max-width:1100px){.kpis{grid-template-columns: repeat(3, 1fr)}}
      @media (max-width:640px){.kpis{grid-template-columns: repeat(2, 1fr)}}
      .kpi{
        border:1px solid var(--line); border-radius:14px; padding:14px 14px 12px;
        background: linear-gradient(180deg, rgba(11,18,32,.85), rgba(8,14,26,.65));
        position:relative; overflow:hidden;
      }
      .kpi .v{font-family:var(--mono); font-size:26px; font-weight:600; letter-spacing:-.5px}
      .kpi .lbl{font-family:var(--mono); font-size:10px; letter-spacing:.18em; text-transform:uppercase; color:var(--muted); margin-top:6px}
      .kpi .h{font-size:12px; color:var(--muted); line-height:1.45; margin-top:8px}
      .green .v{color:var(--good)} .amber .v{color:var(--warn)} .cyan .v{color:var(--bert2)} .red .v{color:var(--bad)} .plum .v{color:var(--plum)}
      .stack{display:grid; grid-template-columns: repeat(3,1fr); gap:12px}
      @media (max-width:1100px){.stack{grid-template-columns: repeat(2,1fr)}}
      @media (max-width:640px){.stack{grid-template-columns: 1fr}}
      .src{
        border:1px solid var(--line); border-radius:16px; padding:16px;
        background: linear-gradient(180deg, rgba(11,18,32,.85), rgba(8,14,26,.65));
      }
      .src .src-name{font-family:var(--mono); font-size:11px; color:var(--bert); letter-spacing:.2em; text-transform:uppercase}
      .src .src-tit{margin:8px 0 6px; font-size:17px; font-weight:600}
      .src p{margin:0; font-size:13px; color:var(--muted); line-height:1.55}
      .ttbl{
        width:100%; border-collapse:separate; border-spacing:0;
        border:1px solid var(--line); border-radius:14px; overflow:hidden;
      }
      .ttbl th, .ttbl td{padding:13px 14px; text-align:left; font-size:13.5px; vertical-align:top}
      .ttbl thead th{
        font-family:var(--mono); font-size:11px; letter-spacing:.16em; text-transform:uppercase;
        color:var(--muted2); border-bottom:1px solid var(--line); background:rgba(11,18,32,.5);
      }
      .ttbl tbody tr:hover{background:rgba(55,255,139,.03)}
      .ttbl td, .ttbl td *{color:var(--muted)}
      .ttbl b{color:var(--text)}
      .st{font-family:var(--mono); font-size:10px; padding:4px 9px; border-radius:6px; letter-spacing:.1em; text-transform:uppercase; border:1px solid currentColor; display:inline-block}
      .st.red{color:var(--bad)} .st.yellow{color:var(--warn)} .st.green{color:var(--good)} .st.info{color:var(--bert2)}
      .board{display:grid; grid-template-columns: repeat(3,1fr); gap:14px}
      @media (max-width:1000px){.board{grid-template-columns: 1fr}}
      .pcard{
        border:1px solid var(--line); border-radius:16px; padding:18px 20px;
        background: linear-gradient(180deg, rgba(11,18,32,.85), rgba(8,14,26,.65));
        display:flex; flex-direction:column;
      }
      .pcard .ptop{display:flex; justify-content:space-between; align-items:center; margin-bottom:8px}
      .pcard .pnum{font-family:var(--mono); font-size:22px; font-weight:600; color:var(--bert)}
      .pcard .ppri{font-family:var(--mono); font-size:10px; padding:5px 10px; border-radius:999px; border:1px solid var(--line); color:var(--bert); letter-spacing:.14em; background:rgba(55,255,139,.06)}
      .pcard h3{margin:6px 0 8px; font-size:19px; font-weight:600}
      .pcard .pdesc{font-size:13.5px; color:var(--muted); line-height:1.55; margin:0 0 14px}
      .pcard ul.check{list-style:none; padding:0; margin:0 0 14px}
      .pcard ul.check li{display:grid; grid-template-columns: 18px 1fr; gap:10px; padding:6px 0; font-size:13.5px; color:var(--muted); line-height:1.45}
      .pcard ul.check li:before{content:""; width:14px; height:14px; border:1px solid var(--line); border-radius:3px; background:rgba(6,10,18,.4); margin-top:3px;}
      .footer{
        margin-top:30px; padding-top:14px; border-top:1px dashed var(--line2);
        display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap;
        font-family:var(--mono); font-size:11px; color:var(--muted2); letter-spacing:.08em;
      }
      a{color:inherit}
      .footer a{color:var(--bert2); text-decoration:none}
      code{font-family:var(--mono); font-size:12px; color:var(--bert2); background:rgba(25,199,255,.08); padding:1px 6px; border-radius:5px; border:1px solid rgba(25,199,255,.18);}
      @media (max-width:820px){table.ttbl{display:block; overflow-x:auto}}
    </style>
    <meta name="description" content="Azure landing-zone drift radar: a demonstration on synthetic data of policy, owner-role, network, logging and Defender drift, with remediation packets.">
    <link rel="canonical" href="https://zone.kineticgain.com${active === "/" ? "/" : active + "/"}">
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23111c2b'/%3E%3Ctext x='16' y='22' font-size='16' text-anchor='middle' fill='%23f4efe7'%3EZ%3C/text%3E%3C/svg%3E">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="A demonstration on synthetic data of Azure landing-zone policy, identity, network, logging and Defender drift.">
    <meta property="og:url" content="https://zone.kineticgain.com${active === "/" ? "/" : active + "/"}">
    <meta property="og:image" content="https://kineticgain.com/site/og-image.jpg">
  </head>
  <body>
    <div class="grid-bg"></div>
    <div class="wrap">
      <div class="topbar">
        <div class="left">Kinetic Gain · Azure Landing Zone Drift Radar</div>
        <div class="right">
          <div>synthetic landing-zone baselines · drift packets</div>
          <div>azure · landing zones · management groups · platform governance</div>
        </div>
      </div>
      <div class="herorow">
        <section class="hero">
          <div class="chiprow">
            <span class="meta-chip">Azure / Landing Zone / Guardrail proof</span>
            <span class="meta-chip">Synthetic management-group + subscription drift exports</span>
          </div>
          <h1>Azure landing-zone drift, policy guardrails, and platform hygiene that stay operator-readable.</h1>
          <p>This control plane turns Azure landing-zone snapshots into one platform-governance surface: missing policy assignments, owner-role drift, public ingress, Defender coverage, diagnostic gaps, stale baselines, and the remediation packets needed before audit or rollout windows drift.</p>
          <div class="navrow">
            ${nav.map((link) => `<a class="navchip${active === link.href ? " active" : ""}" href="${link.href}">${link.label}</a>`).join("")}
          </div>
        </section>
        <aside class="side">
          <div class="bluf">
            <div class="lbl">Who it is for</div>
            <p><strong>Azure landing-zone, management-group, and guardrail operations for platform, identity, and security teams.</strong><br />Audit-safe visibility into policy inheritance, network exposure, Defender posture, and baseline freshness without exposing tenant credentials.</p>
          </div>
          <div class="corr">
            <div class="lbl">Proof Layer</div>
            <p><strong>Offline drift analyzer + CLI + dashboard surface.</strong><br />This repo includes a reusable analyzer that reads landing-zone drift exports and turns them into owner, guardrail, and remediation packets.</p>
          </div>
        </aside>
      </div>
      ${body}
      <div class="footer">
        <div>azure-landing-zone-drift-radar · synthetic sample data only</div>
        <div>
          <a href="https://github.com/mizcausevic-dev/azure-landing-zone-drift-radar">GitHub</a> ·
          <a href="https://portfolio.kineticgain.com/?q=Azure">Portfolio atlas</a> ·
          <a href="https://suite.kineticgain.com/">Protocol Suite</a> ·
          <a href="https://kineticgain.com/">Kinetic Gain</a>
        </div>
      </div>
    </div>
  </body>
</html>`;
}

function severityClass(value: string) {
  if (value === "high" || value === "red") return "red";
  if (value === "medium" || value === "yellow") return "yellow";
  if (value === "green" || value === "low") return "green";
  return "info";
}

function plural(count: number, noun: string) {
  return count === 1 ? noun : `${noun}s`;
}

export function renderOverview() {
  const metrics = summary();
  return layout(
    "Azure Landing Zone Drift Radar",
    "/",
    `<section class="section">
        <div class="sh"><h2>Operator Snapshot</h2><div class="note">guardrails · identity · network · baseline freshness</div></div>
        <div class="kpis">
          <div class="kpi cyan"><div class="v">${metrics.zones}</div><div class="lbl">zones</div><div class="h">Synthetic Azure landing-zone baselines across management-group and subscription scopes.</div></div>
          <div class="kpi green"><div class="v">${metrics.currentBaselines}</div><div class="lbl">${plural(metrics.currentBaselines, "current baseline")}</div><div class="h">Baselines fresh enough to trust for drift and rollout decisions.</div></div>
          <div class="kpi plum"><div class="v">${metrics.drifts}</div><div class="lbl">drifts</div><div class="h">Observed platform control deviations across policy, identity, network, logging, and Defender.</div></div>
          <div class="kpi red"><div class="v">${metrics.guardrailDrifts}</div><div class="lbl">guardrail drifts</div><div class="h">Control changes that are actively weakening the expected landing-zone posture.</div></div>
          <div class="kpi amber"><div class="v">${metrics.networkDrifts}</div><div class="lbl">network drifts</div><div class="h">Public ingress and route-path changes still visible in the Azure perimeter layer.</div></div>
          <div class="kpi red"><div class="v">${metrics.identityDrifts}</div><div class="lbl">${plural(metrics.identityDrifts, "identity drift")}</div><div class="h">Owner-role and privilege-path deviations needing cleanup before further admin expansion.</div></div>
        </div>
      </section>
      <section class="section">
        <div class="sh"><h2>Why operators care</h2><div class="note">azure platform proof</div></div>
        <div class="stack">
          <div class="src"><div class="src-name">guardrails first</div><div class="src-tit">Repair the drift before certifying the zone</div><p>${metrics.recommendation}</p></div>
          <div class="src"><div class="src-name">control evidence</div><div class="src-tit">Turn baselines into platform-readable proof</div><p>Every lane stays tied to owner, control family, resource path, and the next concrete remediation move.</p></div>
        </div>
      </section>
      <section class="section">
        <div class="sh"><h2>Product depth</h2><div class="note">buyer value · technical proof · GTM story</div></div>
        <div class="stack">
          <div class="src"><div class="src-name">buyer value</div><div class="src-tit">A concise answer for cloud-governance leaders</div><p>Shows where the Azure landing zone drifted, who owns the cleanup, and what must be fixed before audit, migration, expansion, or security-review windows move forward.</p></div>
          <div class="src"><div class="src-name">technical proof</div><div class="src-tit">Analyzer, CLI, routes, and JSON evidence</div><p>Turns synthetic baseline snapshots and drift observations into guardrail findings, zone lanes, remediation posture, route-level HTML, and API-ready evidence packets.</p></div>
          <div class="src"><div class="src-name">GTM story</div><div class="src-tit">Azure complexity translated into decisions</div><p>Connects raw Azure policy, Defender, network, and owner-role drift to board-readable questions about exposure, accountability, cost risk, and rollout readiness.</p></div>
        </div>
      </section>
      <section class="section">
        <div class="sh"><h2>What these repos have in common</h2><div class="note">Kinetic Gain operating pattern</div></div>
        <div class="stack">
          <div class="src"><div class="src-name">risk signal</div><div class="src-tit">Raw drift becomes a control weakness</div><p>Policy inheritance gaps, public ingress, disabled coverage, and stale baselines are framed as readable business and security risk, not just platform noise.</p></div>
          <div class="src"><div class="src-name">owner context</div><div class="src-tit">Every finding stays attached to accountability</div><p>Each lane keeps the owner, control family, resource path, and next action visible so teams can act without rebuilding context from admin exports.</p></div>
          <div class="src"><div class="src-name">evidence packet</div><div class="src-tit">Board, audit, and diligence material</div><p>The static surface, CLI output, and JSON endpoints create reusable proof for cloud governance reviews, security diligence, and portfolio operating updates.</p></div>
        </div>
      </section>`
  );
}

export function renderZoneLane() {
  return layout(
    "Azure Landing Zone Drift Radar — Zone Lane",
    "/zone-lane",
    `<section class="section">
        <div class="sh"><h2>Zone Lane</h2><div class="note">owner · focus · next action</div></div>
        <table class="ttbl" tabindex="0" aria-label="Data table">
          <thead>
            <tr>
              <th>Lane</th>
              <th>Owner</th>
              <th>Focus</th>
              <th>Status</th>
              <th>Findings</th>
              <th>Next action</th>
            </tr>
          </thead>
          <tbody>
            ${zoneLane()
              .map(
                (lane) => `<tr>
                    <td><b>${lane.lane}</b><br />${lane.note}</td>
                    <td>${lane.owner}</td>
                    <td>${lane.focus}</td>
                    <td><span class="st ${severityClass(lane.status)}">${lane.status}</span></td>
                    <td>${lane.relatedFindings}</td>
                    <td>${lane.nextAction}</td>
                  </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </section>`
  );
}

export function renderGuardrailRisks() {
  return layout(
    "Azure Landing Zone Drift Radar — Guardrail Risks",
    "/guardrail-risks",
    `<section class="section">
        <div class="sh"><h2>Guardrail Risks</h2><div class="note">severity · owner · control family</div></div>
        <table class="ttbl" tabindex="0" aria-label="Data table">
          <thead>
            <tr>
              <th>Risk</th>
              <th>Owner</th>
              <th>Subject</th>
              <th>Control family</th>
              <th>Message</th>
            </tr>
          </thead>
          <tbody>
            ${guardrailRisks()
              .map(
                (finding) => `<tr>
                    <td><span class="st ${severityClass(finding.severity)}">${finding.severity}</span><br /><b>${finding.code}</b></td>
                    <td>${finding.owner}</td>
                    <td>${finding.subjectName ?? finding.subject}</td>
                    <td>${finding.controlFamily ?? "—"}<br />${finding.resourceType ?? ""}</td>
                    <td>${finding.message}</td>
                  </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </section>`
  );
}

export function renderDriftPosture() {
  return layout(
    "Azure Landing Zone Drift Radar — Drift Posture",
    "/drift-posture",
    `<section class="section">
        <div class="sh"><h2>Drift Posture</h2><div class="note">packet readiness · blocker · cleanup window</div></div>
        <div class="board">
          ${driftPosture()
            .map(
              (packet) => `<article class="pcard">
                  <div class="ptop">
                    <div class="pnum">${packet.completenessScore}%</div>
                    <div class="ppri">${packet.owner}</div>
                  </div>
                  <h3>${packet.lane}</h3>
                  <p class="pdesc">${packet.decisionNote}</p>
                  <ul class="check">
                    <li>${packet.blocker}</li>
                    <li>${packet.launchWindowHours} hours to the next cleanup checkpoint</li>
                    <li>Status: <span class="st ${severityClass(packet.status)}">${packet.status}</span></li>
                  </ul>
                  <div class="pfoot"><code>${packet.packetId}</code></div>
                </article>`
            )
            .join("")}
        </div>
      </section>`
  );
}

export function renderVerification() {
  return layout(
    "Azure Landing Zone Drift Radar — Verification",
    "/verification",
    `<section class="section">
        <div class="sh"><h2>Verification</h2><div class="note">operator-safe claims only</div></div>
        <div class="stack">
          ${verification()
            .map(
              (item, index) => `<div class="src"><div class="src-name">verification ${index + 1}</div><div class="src-tit">${item}</div><p>This surface is built to stay honest about offline exports, synthetic sample data, and real Azure platform-guardrail posture.</p></div>`
            )
            .join("")}
        </div>
      </section>`
  );
}

export function renderDocs() {
  return layout(
    "Azure Landing Zone Drift Radar — Docs",
    "/docs",
    `<section class="section">
        <div class="sh"><h2>Docs</h2><div class="note">routes · cli · api</div></div>
        <div class="stack">
          <div class="src"><div class="src-name">routes</div><div class="src-tit">Public control surface</div><p><code>/</code>, <code>/zone-lane</code>, <code>/guardrail-risks</code>, <code>/drift-posture</code>, <code>/verification</code>, <code>/docs</code></p></div>
          <div class="src"><div class="src-name">api</div><div class="src-tit">Structured payloads</div><p><code><a href="/api/dashboard/summary.json">/api/dashboard/summary.json</a></code>, <code><a href="/api/zone-lane.json">/api/zone-lane.json</a></code>, <code><a href="/api/guardrail-risks.json">/api/guardrail-risks.json</a></code>, <code><a href="/api/drift-posture.json">/api/drift-posture.json</a></code>, <code><a href="/api/verification.json">/api/verification.json</a></code>, <code><a href="/api/sample.json">/api/sample.json</a></code></p></div>
          <div class="src"><div class="src-name">cli</div><div class="src-tit">Offline landing-zone drift analysis</div><p>In a clone of the <a href="https://github.com/mizcausevic-dev/azure-landing-zone-drift-radar">repository</a>, run <code>npm ci &amp;&amp; npm run build</code>, then <code>node dist/cli.js fixtures/azure-landing-zone-drift.json --format summary</code> for the drift summary of the sample export.</p></div>
        </div>
      </section>`
  );
}

export function renderSample() {
  return JSON.stringify(payload(), null, 2);
}

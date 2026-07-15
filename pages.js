import {
  DASHBOARD_TABS,
  PAGE_TABS,
  SOCIAL_ACCOUNTS,
  money,
  signed
} from "./data.js?v=4173.44";
import { hasPremiumGameDetail, renderPremiumGameDetail } from "./game-detail.js?v=4173.40";

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function fullMoney(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function numericOrDash(value, digits = 1, suffix = "") {
  if (value === null || value === undefined || value === "" || !Number.isFinite(Number(value))) return "—";
  return `${Number(value).toFixed(digits)}${suffix}`;
}

function medianValue(values) {
  const sorted = values.map(Number).filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function evidenceButton(label, title, body, extra = "") {
  return `<button class="evidence-link ${extra}" type="button" data-evidence-title="${escapeHtml(title)}" data-evidence-body="${escapeHtml(body)}">${label}</button>`;
}

function pageIntro(eyebrow, title, description, meta = "") {
  return `
    <header class="page-intro">
      <div>
        <p class="eyebrow accent">${eyebrow}</p>
        <h2 tabindex="-1" data-page-title>${title}</h2>
        <p>${description}</p>
      </div>
      ${meta ? `<div class="page-intro-meta">${meta}</div>` : ""}
    </header>`;
}

function plane(title, eyebrow, content, className = "", description = "") {
  return `
    <section class="data-plane ${className}">
      <header class="plane-heading">
        <div>
          ${eyebrow ? `<p class="eyebrow accent">${eyebrow}</p>` : ""}
          <h3>${title}</h3>
          ${description ? `<p>${description}</p>` : ""}
        </div>
      </header>
      ${content}
    </section>`;
}

function metric(label, value, note, tone = "") {
  return `<div class="metric-cell ${tone}"><span>${label}</span><strong>${value}</strong><small>${note}</small></div>`;
}

function emptyState(title, body, action = "") {
  return `<div class="empty-state"><span class="empty-mark" aria-hidden="true">∅</span><h3>${title}</h3><p>${body}</p>${action}</div>`;
}

function unresolvedEntityState(entity, requestedId, team, backPage, backLabel) {
  const hasId = requestedId !== null && requestedId !== undefined && String(requestedId).trim() !== "";
  const safeEntity = escapeHtml(entity);
  const safeId = escapeHtml(requestedId);
  return `
    ${pageIntro(`${safeEntity} · Unresolved`, hasId ? `${safeEntity} not found in this workspace` : `Select a ${safeEntity.toLowerCase()} to continue`, `ZoneX did not substitute the first available record. This route remains locked to ${escapeHtml(team.name)}, ${escapeHtml(team.sport.toUpperCase())}, ${escapeHtml(team.season)}.`)}
    ${emptyState(
      hasId ? `No selected-context match for ID ${safeId}` : `No ${safeEntity.toLowerCase()} selected`,
      hasId
        ? `The requested ${safeEntity.toLowerCase()} is not present in the ${escapeHtml(team.shortName)} fixture. It may belong to another team, sport, season, or an unresolved source record.`
        : `Open the ${escapeHtml(backLabel.toLowerCase())} and choose a record from the current ${escapeHtml(team.shortName)} context.`,
      `<button class="primary-button" type="button" data-route-page="${escapeHtml(backPage)}">Back to ${escapeHtml(backLabel)}</button>`
    )}
    <div class="truth-note"><strong>Context preserved</strong><p>${escapeHtml(team.name)} · ${escapeHtml(team.conference)} · ${escapeHtml(team.sport.toUpperCase())} · ${escapeHtml(team.season)}. No fallback row was rendered.</p></div>`;
}

function statusDot(status) {
  return `<span class="status-dot ${status === "W" ? "positive" : "negative"}">${status}</span>`;
}

function rowPlayer(player, options = {}) {
  const action = options.action || "player";
  return `
    <button class="player-row" type="button" data-route-page="${action}" data-player-id="${player.id}" aria-label="Open ${escapeHtml(player.name)} player profile">
      <span class="player-avatar">${player.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>
      <span class="player-identity"><strong>${player.name}</strong><small>#${player.number} · ${player.pos} · ${player.height}</small></span>
      <span class="numeric"><strong>${player.ppg.toFixed(1)}</strong><small>PPG</small></span>
      <span class="numeric"><strong>${player.mpg.toFixed(1)}</strong><small>MPG</small></span>
      <span class="trend-mark ${player.trend}">${player.trend === "up" ? "↗" : "→"}</span>
    </button>`;
}

function svgLine(values, labels, options = {}) {
  const width = 720;
  const height = 250;
  const padX = 34;
  const padY = 26;
  const min = options.min ?? Math.min(...values) - 4;
  const max = options.max ?? Math.max(...values) + 4;
  const x = (index) => padX + (index * (width - padX * 2)) / Math.max(1, values.length - 1);
  const y = (value) => padY + ((max - value) * (height - padY * 2)) / Math.max(1, max - min);
  const points = values.map((value, index) => `${x(index)},${y(value)}`).join(" ");
  const zeroY = y(0);
  return `
    <div class="chart-frame" role="img" aria-label="${escapeHtml(options.label || "Trend chart")}" data-motion-chart>
      <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">
        <line class="chart-zero" x1="${padX}" y1="${zeroY}" x2="${width - padX}" y2="${zeroY}" />
        <line class="chart-gridline" x1="${padX}" y1="${padY}" x2="${width - padX}" y2="${padY}" />
        <line class="chart-gridline" x1="${padX}" y1="${height - padY}" x2="${width - padX}" y2="${height - padY}" />
        <polyline class="chart-line" points="${points}" />
        ${values.map((value, index) => `<circle class="chart-point" cx="${x(index)}" cy="${y(value)}" r="4"><title>${labels[index]}: ${value}</title></circle>`).join("")}
      </svg>
      <div class="chart-labels" style="--labels:${labels.length}">${labels.map((label) => `<span>${label}</span>`).join("")}</div>
    </div>`;
}

function dashboardOverviewHero(team, mode, state) {
  const copy = {
    "game-week": {
      eyebrow: "Game-week decision",
      title: `Turn ${team.shortName}'s self-scout into one practice priority.`,
      lead: "No future game is verified in the selected schedule. The workspace stays on self-scouting instead of dressing a previous opponent up as the next one.",
      carry: `${team.record.wins - team.record.losses > 0 ? "Winning" : "Competitive"} season profile`,
      resolve: "Convert the clearest measured weakness into a practice block",
      action: "Build practice block"
    },
    "game-day": {
      eyebrow: "Game-day decision",
      title: `Verify the inputs before ${team.shortName} uses a game-day template.`,
      lead: "No same-day matchup is verified. The template can organize staff decisions, but it cannot invent opponent personnel or medical availability.",
      carry: `${team.roster.length} measured rotation rows`,
      resolve: "Confirm availability, opponent, opening group, and distribution",
      action: "Review checklist"
    },
    live: {
      eyebrow: "Live gateway",
      title: `No live ${team.shortName} game is verified.`,
      lead: "The command center remains deliberately idle until the selected game, clock, score, and feed heartbeat agree. Completed-season data never masquerades as live state.",
      carry: "Selected team and season context",
      resolve: "Open the feed-aware Live surface when a game is connected",
      action: "Open Live"
    },
    offseason: {
      eyebrow: "Offseason brief",
      title: `Build ${team.shortName}'s next roster around creation that already travels.`,
      lead: "The planning scenario protects measured guard production while treating every return, departure, and incoming role as an explicit staff decision.",
      carry: `${team.roster.length} selected-team production rows`,
      resolve: "Frontcourt coverage and governed return status",
      action: "Resolve roster decisions"
    }
  }[mode];

  return `
    <section class="decision-hero mode-${mode}" data-motion-hero>
      ${team.arenaImage ? `<img class="decision-hero-image" src="${escapeHtml(team.arenaImage)}" alt="Basketball arena atmosphere" loading="eager" referrerpolicy="no-referrer" />` : ""}
      <span class="decision-hero-shade" aria-hidden="true"></span>
      <div class="decision-copy">
        <p class="eyebrow accent">${copy.eyebrow}</p>
        <h2 tabindex="-1" data-page-title>${copy.title}</h2>
        <p class="decision-lead">${copy.lead}</p>
        <div class="decision-actions">
          <button class="primary-button large" type="button" data-dashboard-next>${copy.action}</button>
          <button class="text-button" type="button" data-route-page="eddie">Ask Eddie about this <span>→</span></button>
        </div>
      </div>
      <div class="decision-signals">
        <div class="signal"><span class="signal-kicker">Carry forward</span><strong>${copy.carry}</strong><small>Selected-team evidence remains visible and inspectable.</small></div>
        <div class="signal warning"><span class="signal-kicker">Resolve next</span><strong>${copy.resolve}</strong><small>Missing operational state stays explicit.</small></div>
      </div>
    </section>`;
}

function gameWeekOverview(team) {
  const margins = team.games.map((game) => game.team - game.opp).reverse();
  const labels = team.games.map((game) => game.opponent.slice(0, 4)).reverse();
  return `
    <div class="metrics-ribbon">
      ${metric("Season record", `${team.record.wins}-${team.record.losses}`, `${team.games.length} completed-game rows in local fixture`)}
      ${metric("Recent margin", signed(team.recentMargin, " pts"), "Last 8 · derived", team.recentMargin < 0 ? "risk" : "good")}
      ${metric("Season margin", signed(team.seasonMargin, " / game"), "Selected season · derived", "good")}
      ${metric("Possession-use inputs", "Not covered", "FGA, FTA, and turnovers unavailable", "muted")}
    </div>
    ${plane("Self-scout pressure line", "Recent verified results", team.games.length ? svgLine(margins, labels, { label: "Recent game scoring margin" }) : emptyState("No completed-game rows", "A pressure line will appear after selected-team results are connected."), "trend-plane", "Margin is descriptive context, not the practice decision by itself.")}
    <div class="split-workspace">
      ${plane("Rotation workload", "Staff decision rail", team.roster.slice(0, 5).map((player) => rowPlayer(player)).join(""), "compact-plane", "Workload is not medical availability. Every status remains staff verified.")}
      ${plane("Recent results", "Completed games", `<div class="result-list">${team.games.slice(0, 6).map((game) => `<button type="button" data-route-page="game-detail" data-game-id="${game.id}">${statusDot(game.result)}<span><strong>${game.opponent}</strong><small>${game.date} · ${game.location}</small></span><b>${game.team}-${game.opp}</b></button>`).join("") || emptyState("No completed games", "The selected fixture does not include completed game rows.")}</div>`, "compact-plane")}
    </div>`;
}

function teamProfile(team) {
  return `
    ${pageIntro("Game Week · Team profile", `${team.shortName} team profile`, "One selected-team evidence plane: results, scoring shape, shot diet, and source gaps stay together.")}
    <div class="metric-ledger">
      ${metric("Season record", `${team.record.wins}-${team.record.losses}`, "Measured from selected-season games")}
      ${metric("Recent margin", signed(team.recentMargin, " pts"), "Last eight completed games", team.recentMargin < 0 ? "risk" : "good")}
      ${metric("Season margin", signed(team.seasonMargin, " pts"), "Points scored minus allowed", "good")}
      ${metric("Observed attempts", String(team.shots.attempts), `${team.shots.makes} makes · ${team.shots.pct}% · XY unavailable`, "good")}
      ${metric("SOS", "Not covered", "Schedule-strength source not connected", "muted")}
      ${metric("Availability", "Not covered", "Staff confirmation required", "muted")}
    </div>
    ${plane("What the evidence says now", "Analyst read", `<div class="editorial-findings"><article><span>01</span><h4>Scoring travels unevenly</h4><p>The full-season margin remains positive while the latest eight-game window is negative. Treat late-season resistance as the first self-scout question.</p></article><article><span>02</span><h4>The shooting line is usable</h4><p>${team.shots.attempts} selected-team attempts support the observed ${team.shots.pct}% shooting summary. Spatial review remains gated until governed XY events are joined.</p></article><article><span>03</span><h4>Two inputs remain governed</h4><p>Availability and schedule strength require their own sources. They stay unresolved instead of neutral.</p></article></div>`, "editorial-plane")}`;
}

function shotMap(team) {
  return `
    ${pageIntro("Game Week · Shot map", `${team.shots.attempts} covered attempts; spatial coordinates unresolved`, "The season shooting total is observed. Dots, density, and zone maps stay unavailable until the selected-team attempts are joined to governed XY events.", `<strong>${team.shots.pct}%</strong><span>${team.shots.makes} / ${team.shots.attempts} observed</span>`)}
    <div class="shot-workspace">
      <section class="court-plane data-plane">
        <div class="court-toolbar" role="tablist" aria-label="Shot map display">
          <button class="is-selected" role="tab" aria-selected="true" aria-controls="shot-map-court" tabindex="0" type="button">Coverage</button><button role="tab" aria-selected="false" aria-controls="shot-map-court" tabindex="-1" type="button" disabled>Dots</button><button role="tab" aria-selected="false" aria-controls="shot-map-court" tabindex="-1" type="button" disabled>Heat</button><button role="tab" aria-selected="false" aria-controls="shot-map-court" tabindex="-1" type="button" disabled>Zones</button>
        </div>
        <div class="basketball-court" id="shot-map-court" role="tabpanel" aria-label="Shot map visualization" data-court>
          <span class="rim"></span><span class="paint"></span><span class="arc"></span><span class="center-line"></span>
          <div class="court-unavailable"><span aria-hidden="true">⌖</span><strong>Spatial event join required</strong><small>${team.shots.attempts} attempt rows are summarized, but none are plotted without selected-team XY coordinates.</small></div>
        </div>
        <div class="court-legend"><span>Observed makes</span><strong>${team.shots.makes}</strong><span>Observed attempts</span><strong>${team.shots.attempts}</strong><span>Spatially plotted</span><strong>0</strong></div>
      </section>
      <aside class="shot-read">
        <p class="eyebrow accent">Coverage read</p><h3>The shooting line is usable. The spatial story is not yet supported.</h3>
        <dl><div><dt>Observed FG%</dt><dd>${team.shots.pct}%</dd></div><div><dt>Makes / attempts</dt><dd>${team.shots.makes} / ${team.shots.attempts}</dd></div><div><dt>XY event coverage</dt><dd>Unavailable</dd></div><div><dt>Nearest valid action</dt><dd>Connect shot events</dd></div></dl>
        ${evidenceButton("Inspect shot evidence", "Shot-map coverage", `${team.shots.attempts} selected-team attempts and ${team.shots.makes} makes support the observed ${team.shots.pct}% shooting summary. No XY coordinates, player joins, zones, or density surface are present in this fixture, so zero dots are rendered.`)}
      </aside>
    </div>`;
}

function rotationCore(team) {
  const core = [...team.roster].sort((left, right) => right.mpg - left.mpg).slice(0, 5);
  return `
    ${pageIntro("Game Week · Rotation core", "The measured core—not a lineup claim", "Five-player possession data is not covered in this live context. ZoneX presents the five largest roles without labeling them a recommended unit.")}
    <div class="rotation-orbit" data-three-scene="workload-constellation" data-team-id="${escapeHtml(team.id)}">
      <div class="orbit-center"><span>Current core</span><strong>${core.reduce((sum, player) => sum + player.ppg, 0).toFixed(1)}</strong><small>combined PPG</small></div>
      ${core.map((player, index) => `<button type="button" class="orbit-player orbit-${index + 1}" data-three-node data-mpg="${player.mpg}" data-ppg="${player.ppg}" data-shot-quality="${player.shotQuality}" data-photo="${escapeHtml(player.photo || "")}" data-route-page="player" data-player-id="${player.id}"><strong>${player.name}</strong><small>${player.mpg.toFixed(1)} MPG · ${player.ppg.toFixed(1)} PPG</small></button>`).join("")}
      <div class="spatial-legend" aria-label="Workload constellation legend"><span><i class="distance"></i>Distance = MPG</span><span><i class="size"></i>Size = PPG</span><span><i class="halo"></i>Halo = shot-quality index</span></div>
    </div>
    <div class="truth-note"><strong>Evidence boundary</strong><p>Workload is measured. Availability is unresolved. This is workload architecture—not a five-player lineup claim—and no shared-floor relationship is inferred.</p></div>`;
}

function possessions(team) {
  return `
    ${pageIntro("Game Week · Possessions", "Possession contract unavailable", "The live context does not expose a complete selected-team possession contract. The prototype shows the intended analytical structure without turning missing rows into zero.")}
    ${emptyState("Possession layer not covered", "A complete play-by-play possession sample is required for early-, middle-, and late-clock efficiency, action mix, and half-court lineup reads.", `<button class="primary-button" type="button" data-route-page="coverage">Inspect coverage</button>`)}
    <div class="ghost-possession-grid" aria-label="Unavailable possession metrics">
      ${metric("Early clock", "Not covered", "0–8 seconds", "muted")}${metric("Middle clock", "Not covered", "9–18 seconds", "muted")}${metric("Late clock", "Not covered", "19+ seconds", "muted")}
    </div>`;
}

function gameDay(team, tab) {
  const workloadCore = [...team.roster].sort((left, right) => right.mpg - left.mpg).slice(0, 5);
  if (tab === "overview") return `${dashboardOverviewHero(team, "game-day", {})}<div class="metrics-ribbon">${metric("Checklist", "0 / 4", "Staff-owned completion")}${metric("Rotation rows", team.roster.length, "Measured roles")}${metric("Opponent", "Not verified", "Schedule source required", "muted")}${metric("Availability", "Not verified", "Staff source required", "muted")}</div>${plane("The four things to lock", "Game-day checklist", `<ol class="checklist"><li><button type="button" data-check><span></span>Confirm verified availability with staff</button></li><li><button type="button" data-check><span></span>Review the three evidence-backed keys</button></li><li><button type="button" data-check><span></span>Lock the opening group and first substitution</button></li><li><button type="button" data-check><span></span>Distribute the game-day player sheet</button></li></ol>`, "checklist-plane")}`;
  if (tab === "checklist") return `${pageIntro("Game Day", "Game-day checklist", "A staff-owned sequence that never confuses completion with data truth.")}${plane("Four verifications before tip", "Decision sequence", `<ol class="checklist large"><li><button type="button" data-check><span></span>Confirm opponent and venue</button></li><li><button type="button" data-check><span></span>Confirm medical availability</button></li><li><button type="button" data-check><span></span>Lock opening group and substitution trigger</button></li><li><button type="button" data-check><span></span>Distribute player sheet and matchup calls</button></li></ol>`, "checklist-plane")}`;
  if (tab === "personnel") return `${pageIntro("Game Day", "Personnel board", "Current workload is measured. Medical availability remains a separate staff confirmation.")}${plane("Selected-team rotation", "Measured workload", team.roster.map((player) => rowPlayer(player)).join(""), "roster-plane")}`;
  if (tab === "keys") return `${pageIntro("Game Day", "Three verified keys", "Three selected-team reads that can survive without opponent-specific fabrication.")}${plane("Protect possession value", "01", `<p class="large-read">The latest eight-game margin is ${signed(team.recentMargin, " points")}. Reduce empty possessions before changing shot volume.</p>`, "key-plane")}${plane("Start with the measured core", "02", `<p class="large-read">The five largest measured roles account for ${workloadCore.reduce((sum, player) => sum + player.mpg, 0).toFixed(1)} combined minutes per game. Confirm—not infer—the opening five.</p>`, "key-plane")}${plane("Keep availability separate", "03", `<p class="large-read">No medical availability source is connected. Staff confirmation owns that decision.</p>`, "key-plane")}`;
  return `${pageIntro("Game Day", "Player sheet", "A compact printable brief is generated only after game and availability context is verified.")}${emptyState("Player sheet is waiting on context", "Connect a same-day game and confirm availability before distributing a matchup-specific sheet.")}`;
}

function liveDashboard(team, tab) {
  if (tab === "overview") return `${dashboardOverviewHero(team, "live", {})}${emptyState("Idle Live screen", "No game · no feed · no in-game metrics", `<button class="primary-button" type="button" data-route-page="live">Open dedicated Live</button>`)}`;
  const tabCopy = {
    flow: ["Game flow", "Score runs, lead changes, timeouts, and possession leverage appear once the current game is verified."],
    "four-factors": ["Four factors", "Live eFG%, turnover rate, offensive rebounding, and free-throw rate require a current game sample."],
    players: ["Live players", "Box score, foul load, workload, and matchup reads populate from the current feed."],
    "ai-coach": ["AI coach", "Eddie links every live recommendation to score, clock, lineup, and possession evidence."]
  }[tab];
  return `${pageIntro("Live preview", tabCopy[0], tabCopy[1])}${emptyState("Waiting for a verified live game", "This preview remains empty rather than mixing completed-season data with a simulated game.", `<button class="text-button" type="button" data-route-page="games">Review schedule →</button>`)}`;
}

function offseasonOverview(team, state) {
  const metricMap = {
    minutes: ["Minutes", "mpg", team.roster.reduce((sum, player) => sum + player.mpg, 0).toFixed(1), "individual MPG row sum · not team minutes"],
    scoring: ["Scoring", "ppg", team.roster.reduce((sum, player) => sum + player.ppg, 0).toFixed(1), "individual PPG row sum · not team PPG"],
    creation: ["Creation", "apg", team.roster.reduce((sum, player) => sum + player.apg, 0).toFixed(1), "individual APG row sum · not team APG"],
    rebounding: ["Rebounding", "rpg", team.roster.reduce((sum, player) => sum + player.rpg, 0).toFixed(1), "individual RPG row sum · not team RPG"]
  };
  const selected = metricMap[state.metric] || metricMap.minutes;
  const ranked = [...team.roster].sort((a,b) => b[selected[1]] - a[selected[1]]);
  const displayed = ranked.slice(0, 6);
  const contributions = displayed.map((player) => player[selected[1]]);
  const sum = contributions.reduce((total, value) => total + value, 0) || 1;
  const allSum = ranked.reduce((total, player) => total + player[selected[1]], 0) || 1;
  const restValue = Math.max(0, allSum - sum);
  const recentMargins = team.games.map((game) => game.team - game.opp).reverse();
  const recentLabels = team.games.map((game) => game.opponent.slice(0, 4)).reverse();
  const decisions = [
    ["Confirm high-volume return paths", `${ranked.slice(0, 3).map((player) => player.name.split(" ").at(-1)).join(" · ")} · ${selected[0].toLowerCase()} concentration`, "High", "roster"],
    ["Add a second interior anchor", `${team.roster.filter((player) => player.rpg >= 6).length} current player${team.roster.filter((player) => player.rpg >= 6).length === 1 ? "" : "s"} at 6+ RPG`, "High", "talent-market"],
    ["Protect multi-creator overlap", `${team.roster.filter((player) => player.apg >= 2).length} covered creators`, "Medium", "development"]
  ];
  return `
    ${dashboardOverviewHero(team, "offseason", state)}
    <section class="scenario-strip">
      <div><p class="eyebrow">Planning lens</p><p>Scenario language changes; measured values and unresolved status do not.</p></div>
      <div class="scenario-tabs" role="tablist" aria-label="Planning scenario">
        ${[["verified", "Verified only"], ["planning", "Staff planning"], ["upside", "Return ceiling"]].map(([key, label]) => `<button role="tab" type="button" data-scenario="${key}" aria-selected="${state.scenario === key}" class="${state.scenario === key ? "is-selected" : ""}">${label}</button>`).join("")}
      </div>
    </section>
    <div class="dashboard-grid overview-premium-grid">
      <section class="data-plane production-plane visual-plane">
        <header class="plane-heading split-heading"><div><p class="eyebrow accent">What production is on the roster now?</p><h3>Current production architecture</h3><p>Measured player rows only. This view makes no claim about confirmed return status.</p></div><div class="metric-switcher" role="tablist" aria-label="Production metric">${Object.entries(metricMap).map(([key, value]) => `<button role="tab" type="button" data-metric="${key}" aria-selected="${state.metric === key}" class="${state.metric === key ? "is-selected" : ""}">${value[0]}</button>`).join("")}</div></header>
        <div class="continuity-primary"><div class="continuity-value"><span>${selected[2]}</span><small>${selected[3]}</small></div><div class="stacked-bar" role="group" aria-label="${selected[0]} distribution across covered players">${displayed.map((player, index) => `<button class="bar-segment current" type="button" style="--segment:${Math.max(6, (contributions[index] / allSum) * 100)}" data-route-page="player" data-player-id="${player.id}" aria-label="Open ${escapeHtml(player.name)}: ${contributions[index].toFixed(1)} ${escapeHtml(selected[0].toLowerCase())}"><span>${index < 3 ? player.name.split(" ").at(-1) : contributions[index].toFixed(1)}</span></button>`).join("")}${restValue > 0 ? `<span class="bar-segment open" style="--segment:${Math.max(6, (restValue / allSum) * 100)}"><span>${restValue.toFixed(1)}</span></span>` : ""}</div><div class="chart-axis"><span>Largest covered row</span><span>Long-tail depth</span></div></div>
        <div class="continuity-detail"><div><span class="eyebrow">Concentration leader</span><strong>${ranked[0]?.name || "Not covered"}</strong><small>${ranked[0] ? ranked[0][selected[1]].toFixed(1) : "—"} ${selected[0].toLowerCase()}</small></div><div><span class="eyebrow">Top-three share</span><strong>${((ranked.slice(0, 3).reduce((total, player) => total + player[selected[1]], 0) / allSum) * 100).toFixed(0)}%</strong><small>Current covered rows</small></div><div><span class="eyebrow">Team baseline</span><strong>${team.record.wins}-${team.record.losses} · ${signed(team.seasonMargin)}</strong><small>Selected season</small></div></div>
        <div class="chart-legend"><span><i class="legend-swatch retained"></i>Current covered production</span><span><i class="legend-swatch"></i>Remaining covered depth</span></div>
      </section>
      <section class="decision-queue visual-plane"><div class="section-heading"><p class="eyebrow accent">Decision queue</p><h3>What needs an owner next</h3><p class="section-summary">Priority reflects roster exposure, not certainty.</p></div><div class="queue-list">${decisions.map(([title, detail, impact, tab], index) => `<button class="queue-item ${index === 0 ? "is-selected" : ""}" type="button" data-secondary-tab="${tab}"><span class="queue-number">${String(index + 1).padStart(2, "0")}</span><span class="queue-copy"><strong>${title}</strong><small>${detail}</small></span><span class="impact-label ${impact === "High" ? "high" : "medium"}">${impact}</span></button>`).join("")}</div><button class="text-button queue-action" type="button" data-route-page="eddie">Ask Eddie to rank the queue →</button></section>
      <section class="data-plane role-plane visual-plane"><div class="section-heading"><p class="eyebrow accent">Functional coverage</p><h3>Five jobs, not five positions</h3><p class="section-summary">Role coverage is modeled from current production and remains staff-editable.</p></div><div class="court-map"><span class="court-lines"></span>${[["PG","Primary creator",2],["SC","Secondary creator",2],["SP","Spacer",2],["CF","Connector",1],["RA","Rim anchor",1]].map(([code, name, covered], index) => `<button class="role-lane" type="button" data-secondary-tab="roster"><span class="role-code">${code}</span><span class="role-name">${name}</span><span class="role-dots">${Array.from({length:2},(_,dot)=>`<i class="${dot < covered ? "covered" : "open"}"></i>`).join("")}</span><small>${team.roster[index]?.name.split(" ").at(-1) || "Open"}</small></button>`).join("")}</div><div class="coverage-footer"><span><i class="legend-swatch retained"></i>Covered</span><span><i class="legend-swatch"></i>Planning need</span></div></section>
      <section class="portal-plane"><div class="section-heading"><p class="eyebrow accent">Portal matches</p><h3>Role-first acquisition</h3><p class="section-summary">Fit, translation, and price remain separate.</p></div><div class="target-list">${team.portal.slice(0, 3).map((prospect) => `<button class="target-row" type="button" data-route-page="prospect" data-prospect-id="${prospect.id}"><span class="target-avatar media-monogram">${prospect.initials}</span><span class="target-name"><strong>${prospect.name}</strong><small>${prospect.pos} · ${prospect.school}</small></span><span class="target-nil">${money(prospect.nil.mid)} P50</span><span class="fit-meter"><i style="--fit:${prospect.teamFit}%"></i><span>${prospect.teamFit}</span></span></button>`).join("") || `<p class="prototype-disclosure">No selected-team portal rows are represented.</p>`}</div><button class="text-button" type="button" data-secondary-tab="talent-market">Open talent market →</button></section>
      <section class="data-plane season-plane visual-plane"><div class="section-heading"><p class="eyebrow accent">Season signal</p><h3>Resistance rose late</h3><p class="section-summary">Scoring margin is descriptive. Opponent adjustment remains a separate model input.</p></div>${recentMargins.length ? svgLine(recentMargins, recentLabels, {label:"Recent selected-team scoring margin"}) : emptyState("No completed-game series", "Connect selected-team results to render the trend.")}<div class="trend-legend"><span><i class="line-key actual"></i>Game margin</span><span>${team.recentMargin < 0 ? "Late-season pressure" : "Positive latest window"}</span></div><button class="text-button" type="button" data-secondary-tab="season-review">Open season review →</button></section>
    </div>`;
}

function offseasonRoster(team) {
  const players = team.roster;
  return `
    ${pageIntro("Offseason · Roster", "Decision horizon", "Status, role coverage, and staff ownership sit in one plane; active roster membership never becomes a confirmed return by implication.")}
    <div class="decision-horizon">
      <article><span>Now</span><h3>Verify high-volume statuses</h3><p>${players.slice(0, 3).map((player) => player.name).join(", ")}</p><button type="button" data-evidence-title="Return-status coverage" data-evidence-body="The prototype intentionally keeps every current roster status unresolved until a governed staff or public source assigns it.">Review evidence</button></article>
      <article><span>Next 7 days</span><h3>Define two functional needs</h3><p>Primary organizer · Interior anchor</p><button type="button" data-route-page="recruiting" data-tab="portal">Open talent market</button></article>
      <article><span>Before offers</span><h3>Test role overlap</h3><p>Compare each target with a selected-team incumbent.</p><button type="button" data-route-page="compare">Open compare</button></article>
    </div>
    ${plane("Functional role coverage", "Roster architecture", `<div class="role-map">${[
      ["Primary handler", players.slice(0, 1), 1],
      ["Secondary creator", players.slice(1, 3), 0],
      ["Spacing wing", players.slice(3, 4), 1],
      ["Connective forward", players.slice(4, 6), 1],
      ["Interior anchor", players.slice(6, 7), 2]
    ].map(([label, group, open]) => `<div class="role-lane"><strong>${label}</strong><div>${group.map((player) => `<button type="button" data-route-page="player" data-player-id="${player.id}">${player.name}</button>`).join("")}${Array.from({ length: open }, () => `<span class="open-slot">Open</span>`).join("")}</div><small>${group.length} measured · ${open} open</small></div>`).join("")}</div>`, "role-plane", "Roles are functional, not position labels. Assignments remain modeled until staff confirms them.")}`;
}

function offseasonTalent(team) {
  const portal = team.portal.length ? team.portal : [];
  return `
    ${pageIntro("Offseason · Talent market", "Find the player who solves the role", "Selected-conference translation, active roster need, and NIL range remain separate signals.", `<strong>${portal.length}</strong><span>modeled targets</span>`)}
    ${portal.length ? `<div class="market-workspace"><section class="market-map data-plane"><div class="axis-label y">Need fit →</div><div class="axis-label x">Target-conference translation →</div>${portal.map((prospect, index) => `<button type="button" class="market-dot" style="--x:${40 + prospect.teamFit * .55}%;--y:${18 + (100 - prospect.pureFit) * 1.8}%;--size:${28 + (prospect.nil.mid / 5000000) * 26}px" data-route-page="prospect" data-prospect-id="${prospect.id}"><span>${prospect.initials}</span><strong>${prospect.name}</strong><small>${money(prospect.nil.mid)} P50</small></button>`).join("")}<div class="market-quadrant">High fit · high translation</div></section><aside class="active-need"><p class="eyebrow accent">Active need</p><h3>Primary organizer with size</h3><p>Protect creation while adding lineup flexibility and defensive survivability.</p><dl><div><dt>Target role</dt><dd>Primary handler</dd></div><div><dt>Minutes</dt><dd>26–31</dd></div><div><dt>NIL planning</dt><dd>$250K–$800K</dd></div></dl><button class="primary-button" type="button" data-route-page="recruiting" data-tab="portal">Open portal board</button></aside></div>` : emptyState("No portal fixture for this context", "The UI does not substitute another team's targets.")}`;
}

function offseasonDevelopment(team) {
  return `
    ${pageIntro("Offseason · Development", "Development runway", "Compare current production with the benchmark for the next staff-assigned role—not with an abstract universal score.")}
    <div class="development-runway">
      ${team.roster.slice(0, 5).map((player, index) => { const current = 52 + player.shotQuality * .25; const target = Math.min(94, current + 8 + index); return `<button type="button" class="runway-row" data-route-page="player" data-player-id="${player.id}"><span class="runway-player"><strong>${player.name}</strong><small>${player.pos} · current role</small></span><span class="runway-line"><i class="current" style="--at:${current}%"></i><i class="target" style="--at:${target}%"></i><b style="--left:${current}%;--right:${100-target}%"></b></span><span class="runway-gap"><strong>+${(target-current).toFixed(0)}</strong><small>role gap</small></span></button>`; }).join("")}
      <div class="runway-legend"><span><i class="current"></i>Observed current level</span><span><i class="target"></i>Staff benchmark</span></div>
    </div>`;
}

function offseasonReview(team) {
  const values = team.games.map((game) => game.team - game.opp).reverse();
  const labels = team.games.map((game) => game.opponent.slice(0, 4)).reverse();
  return `
    ${pageIntro("Offseason · Season review", "What survives stronger opposition?", "The retrospective separates raw results, schedule pressure, and staff conclusions.")}
    ${plane("Efficiency under schedule pressure", "Selected-season retrospective", team.games.length ? svgLine(values, labels, { label: "Scoring margin across recent games" }) : emptyState("No selected-game series", "Connect completed-game rows before plotting schedule-pressure context."), "season-plane", "Completed-game margin is shown as context. Opponent adjustment remains a separate source contract.")}
    <div class="review-conclusions"><article><p class="eyebrow accent">Carry forward</p><h3>Multiple creation points</h3><p>The current guard group keeps ${team.shortName} from relying on one possession shape.</p></article><article><p class="eyebrow accent">Must change</p><h3>Late-season resistance</h3><p>The latest window moved to ${signed(team.recentMargin, " points")}. Diagnose opponent quality and possession loss before assuming the shooting profile failed.</p></article></div>`;
}

export function renderDashboard(state, team) {
  const mode = state.mode || "offseason";
  const tab = state.tab || "overview";
  let content = "";
  if (mode === "game-week") {
    if (tab === "overview") content = `${dashboardOverviewHero(team, mode, state)}${gameWeekOverview(team)}`;
    if (tab === "team-stats") content = teamProfile(team);
    if (tab === "shooting") content = shotMap(team);
    if (tab === "lineups") content = rotationCore(team);
    if (tab === "possessions") content = possessions(team);
  }
  if (mode === "game-day") content = gameDay(team, tab);
  if (mode === "live") content = liveDashboard(team, tab);
  if (mode === "offseason") {
    if (tab === "overview") content = offseasonOverview(team, state);
    if (tab === "roster") content = offseasonRoster(team);
    if (tab === "talent-market") content = offseasonTalent(team);
    if (tab === "development") content = offseasonDevelopment(team);
    if (tab === "season-review") content = offseasonReview(team);
  }
  return content || offseasonOverview(team, state);
}

function recruitingBanner(team) {
  const committed = team.portal.filter((prospect) => prospect.stage === "Committed").length;
  return `
    <section class="recruiting-banner">
      <div><p class="eyebrow accent">Recruiting · ${team.sport.toUpperCase()} · ${team.season}</p><h2>Which target deserves staff time next?</h2><p>Observed production, conference translation, selected-team fit, incumbent overlap, and NIL remain separate decisions.</p></div>
      <div class="scholarship-ledger" aria-label="Selected-team recruiting coverage"><span><b>${team.roster.length}</b>Covered roster rows</span><span><b>—</b>Departures not connected</span><span><b>${committed}</b>Modeled committed</span><span class="accent"><b>—</b>Scholarships staff-owned</span></div>
    </section>`;
}

function recruitingBoard(team) {
  const portal = team.portal;
  return `
    ${recruitingBanner(team)}
    <section class="board-controls data-plane">
      <div class="search-field"><span>⌕</span><input type="search" aria-label="Search recruiting board" placeholder="Search recruits, schools, positions, tags, or geography…" /></div>
      <div class="control-row"><div class="mini-tabs" role="tablist" aria-label="Board display"><button class="is-selected" role="tab" aria-selected="true" aria-controls="recruiting-board-surface" tabindex="0" type="button" data-board-view="board">Board</button><button role="tab" aria-selected="false" aria-controls="recruiting-board-surface" tabindex="-1" type="button" data-board-view="list">List</button><button role="tab" aria-selected="false" aria-controls="recruiting-board-surface" tabindex="-1" type="button" data-board-view="compare">Compare</button></div><div class="filter-chips" aria-label="Recruiting board filters"><button class="is-selected" type="button" aria-pressed="true">All</button><button type="button" aria-pressed="false">Portal</button><button type="button" aria-pressed="false">JUCO</button><button type="button" aria-pressed="false">High school</button><button type="button" aria-pressed="false">Priority</button><button type="button" aria-pressed="false">Offers out</button><button type="button" aria-pressed="false">Needs film</button></div></div>
    </section>
    ${portal.length ? `<section class="board-surface" id="recruiting-board-surface" role="tabpanel" aria-label="Recruiting board" data-board-surface>
      ${["Watching", "Evaluating", "Offered"].map((stage) => `<div class="board-column"><header><span>${stage}</span><strong>${portal.filter((prospect) => prospect.stage === stage).length}</strong></header><div>${portal.filter((prospect) => prospect.stage === stage).map((prospect) => `<button class="prospect-card" type="button" data-route-page="prospect" data-prospect-id="${prospect.id}" data-source="portal" data-tier="${prospect.tier.toLowerCase()}" data-stage="${prospect.stage.toLowerCase()}" data-pos="${prospect.pos.toLowerCase()}"><span class="prospect-avatar">${prospect.initials}</span><span><strong>${prospect.name}</strong><small>${prospect.pos} · ${prospect.school}</small></span><span class="score-chip">ZX ${prospect.zx}</span><dl><div><dt>Team fit</dt><dd>${prospect.teamFit}</dd></div><div><dt>Pure fit</dt><dd>${prospect.pureFit}</dd></div><div><dt>NIL P50</dt><dd>${money(prospect.nil.mid)}</dd></div></dl><i>${prospect.tier}</i></button>`).join("") || `<p class="column-empty">No targets in this stage.</p>`}</div></div>`).join("")}
    </section>` : emptyState("Verified board feed not connected", `The full recruiting shell is available for ${team.sport.toUpperCase()}, but this selected-team fixture does not contain governed target rows.`)}`;
}

function portalTable(team) {
  if (!team.portal.length) return `${recruitingBanner(team)}${emptyState("No portal fixture for this team", "ZoneX does not borrow another team's portal board.")}`;
  return `
    ${recruitingBanner(team)}
    <div class="portal-command"><div><p class="eyebrow accent">Transfer portal</p><h3>${team.portal.length} modeled targets · every player has an NIL range</h3></div><div class="filter-chips" aria-label="Portal position filters"><button class="is-selected" type="button" aria-pressed="true">All positions</button><button type="button" aria-pressed="false">Guards</button><button type="button" aria-pressed="false">Wings</button><button type="button" aria-pressed="false">Bigs</button></div></div>
    <section class="table-plane data-plane"><div class="table-scroll"><table class="data-table portal-table"><thead><tr><th>Player</th><th>Previous school</th><th>PPG</th><th>RPG</th><th>APG</th><th>ZX</th><th>Team fit</th><th>NIL P10–P90</th><th>Stage</th></tr></thead><tbody>${team.portal.map((prospect) => `<tr role="link" aria-label="Open ${escapeHtml(prospect.name)} prospect profile" data-row-route data-route-page="prospect" data-prospect-id="${prospect.id}" data-pos="${prospect.pos.toLowerCase()}" tabindex="0"><td><span class="table-player"><i>${prospect.initials}</i><span><strong>${prospect.name}</strong><small>${prospect.pos} · ${prospect.status}</small></span></span></td><td>${prospect.school}<small>${prospect.conference}</small></td><td>${prospect.ppg.toFixed(1)}</td><td>${prospect.rpg.toFixed(1)}</td><td>${prospect.apg.toFixed(1)}</td><td><b class="score-value">${prospect.zx}</b></td><td>${prospect.teamFit}</td><td><strong>${money(prospect.nil.low)}–${money(prospect.nil.high)}</strong><small>${money(prospect.nil.mid)} expected · model</small></td><td><span class="stage-label">${prospect.stage}</span></td></tr>`).join("")}</tbody></table></div></section>`;
}

function renderRecruitingFilm(state, team) {
  const tab = state.tab === "upload" ? "upload" : "library";
  if (tab === "upload") {
    const targets = [
      ...team.portal.map((prospect) => ({ id: `prospect:${prospect.id}`, label: `${prospect.name} · prospect` })),
      ...team.roster.map((player) => ({ id: `player:${player.id}`, label: `${player.name} · roster` }))
    ];
    return `
      ${pageIntro("Recruiting · Upload film", "Connect film to a named basketball decision", `Every source must bind to ${team.shortName}, ${team.sport.toUpperCase()}, ${team.season}, and a player or prospect before analysis begins.`)}
      <form class="film-drop data-plane" data-film-upload>
        <div class="film-drop-mark" aria-hidden="true">↥</div><h3>Add a file or verified source URL</h3><p>MP4, MOV, YouTube, Hudl, or Synergy reference · no upload occurs in this front-end prototype</p>
        <div class="form-grid">
          <label>Bind film to<select name="film-target" required><option value="">Choose a selected-context player…</option>${targets.map((target) => `<option value="${escapeHtml(target.id)}">${escapeHtml(target.label)}</option>`).join("")}</select></label>
          <label>Film type<select name="film-type" required><option>Full game</option><option>Possession cut-up</option><option>Workout</option><option>Staff clip</option></select></label>
          <label>Verified source URL<input type="url" name="film-url" placeholder="https://…" inputmode="url" /></label>
          <label>Source owner<input name="film-owner" placeholder="School, platform, or staff owner" /></label>
        </div>
        <div class="film-actions"><button class="quiet-button" type="button" data-toast="Native file selection requires the production media adapter.">Choose local file</button><button class="primary-button" type="submit">Add to review queue</button></div>
      </form>
      ${plane("Ingestion contract", "What production must preserve", `<div class="editorial-findings"><article><span>01</span><h4>Identity</h4><p>Team, sport, season, player or prospect, source owner, and source URL.</p></article><article><span>02</span><h4>Possessions</h4><p>Clock, score, lineup, action, outcome, and clip offsets when play-by-play linkage exists.</p></article><article><span>03</span><h4>Governance</h4><p>Rights, upload status, processing state, reviewer, and last verified timestamp.</p></article></div>`, "editorial-plane")}`;
  }
  return `
    ${pageIntro("Recruiting · Film library", "Find the possession, not another file name", `The library is scoped to ${team.shortName}, ${team.sport.toUpperCase()}, and ${team.season}. No media rows are present in this prototype fixture.`, `<strong>Not connected</strong><span>media index</span>`)}
    <div class="metrics-ribbon">${metric("Indexed clips", "Not connected", "Media source required", "muted")}${metric("Possession links", "Not connected", "Play-by-play join required", "muted")}${metric("Unreviewed", "Not derived", "Queue rows required", "muted")}${metric("Notes", "Staff-owned", "Never inferred from absence")}</div>
    ${plane("Selected-team film library", "Library", emptyState("No governed film rows in this fixture", "ZoneX will not manufacture clip titles, opponents, timestamps, or review status. Connect the media index, then filter by player, prospect, game, action, reviewer, and decision tag.", `<button class="primary-button" type="button" data-tab-link="upload">Upload or link film</button>`), "film-library-plane")}
    <div class="truth-note"><strong>Production behavior</strong><p>Recruiting can deep-link to Upload film with the selected prospect prefilled; player and game profiles can return to the selected-context media source after production integration.</p></div>`;
}

export function renderRecruiting(state, team) {
  if (state.tab === "portal") return portalTable(team);
  if (state.tab === "upload") return renderRecruitingFilm({ ...state, tab: "upload" }, team);
  return recruitingBoard(team);
}

function prospectHeader(prospect, team) {
  return `
    <section class="profile-masthead">
      <button class="back-link" type="button" data-route-page="recruiting" data-tab="portal">← Back to recruiting</button>
      <div class="profile-identity"><span class="profile-avatar">${prospect.initials}</span><div><p class="eyebrow accent">Transfer portal prospect</p><h2>${prospect.name}</h2><p>${prospect.pos} · ${prospect.school} · ${prospect.conference}</p></div></div>
      <div class="profile-context"><span>Evaluated for</span><strong>${team.shortName}</strong><small>${team.conference} · ${team.season}</small></div>
      <div class="profile-actions"><button class="quiet-button" type="button" data-route-page="eddie">Ask Eddie</button><button class="primary-button" type="button" data-toast="Print layout prepared in this prototype.">Print / PDF</button></div>
    </section>`;
}

function prospectOverview(prospect, team) {
  return `
    <section class="prospect-hero">
      <div><p class="eyebrow accent">Acquisition read</p><h2>High-level production with a real role question at ${team.shortName}.</h2><p>${prospect.name} brings ${prospect.ppg.toFixed(1)} points and ${prospect.apg.toFixed(1)} assists per game. The decision is not whether the production is good; it is whether the translated role complements the selected roster.</p></div>
      <div class="score-instrument">
        <div class="score-orbit" data-three-scene="fit-instrument" data-zx="${prospect.zx}" data-pure-fit="${prospect.pureFit}" data-team-fit="${prospect.teamFit}" aria-label="ZoneX ${prospect.zx}, Pure Fit ${prospect.pureFit}, ${escapeHtml(team.shortName)} Team Fit ${prospect.teamFit}"><span>ZoneX</span><strong>${prospect.zx}</strong><small>${prospect.tier}</small></div>
        <div class="score-instrument-legend"><span><i class="zx"></i>ZoneX ${prospect.zx}</span><span><i class="pure"></i>Pure Fit ${prospect.pureFit}</span><span><i class="team"></i>${escapeHtml(team.shortName)} Fit ${prospect.teamFit}</span></div>
      </div>
    </section>
    <div class="metrics-ribbon">${metric("PPG", prospect.ppg.toFixed(1), "Observed production")}${metric("RPG", prospect.rpg.toFixed(1), "Observed production")}${metric("APG", prospect.apg.toFixed(1), "Observed production")}${metric("Team fit", String(prospect.teamFit), `${team.shortName} viewer-relative`)}${metric("Pure fit", String(prospect.pureFit), "Role and translation")}</div>
    ${plane("Staff decision", "What matters next", `<div class="staff-call"><strong>Test possession overlap before extending the role.</strong><p>The profile separates observed talent, competition translation, selected-team fit, incumbent comparison, and price. One score cannot answer all five.</p><button class="primary-button" type="button" data-tab-link="compare">Compare with incumbent</button></div>`, "decision-plane")}`;
}

function prospectTranslation(prospect, team) {
  return `
    ${pageIntro("Prospect · Translation", `How ${prospect.name}'s production may travel`, `Translate from ${prospect.conference} into ${team.conference} without erasing observed production.`)}
    <div class="translation-bridge">
      <article><span>Observed level</span><strong>${prospect.ppg.toFixed(1)} PPG</strong><small>${prospect.school} · ${prospect.conference}</small></article>
      <div class="bridge-arrow"><i></i><b>—</b><span>opponent-adjusted model gate</span></div>
      <article><span>Target-context scenario</span><strong>Not modeled</strong><small>${team.shortName} · ${team.conference}</small></article>
    </div>
    <div class="metrics-ribbon">${metric("Source context", prospect.conference, `${prospect.school} observed production`)}${metric("Target context", team.conference, `${team.shortName} evaluating program`)}${metric("Observed creation", `${prospect.apg.toFixed(1)} APG`, "No target-context forecast")}${metric("Translation status", "Gated", "Opponent exposure and role inputs required", "muted")}</div>
    ${plane("What could break the translation", "Validation plan", `<div class="editorial-findings"><article><span>01</span><h4>Role compression</h4><p>Compare on-ball share and assisted-shot rate before and after the move. Those possession fields are not connected in this fixture.</p></article><article><span>02</span><h4>Opponent quality</h4><p>Join schedule strength and opponent defensive quality instead of treating conference names as a complete adjustment.</p></article><article><span>03</span><h4>Lineup interaction</h4><p>Test the prospect beside a selected incumbent using actual five-player possessions when available.</p></article></div>`, "editorial-plane")}
    <div class="nil-disclosure"><strong>Production model gate</strong><p>A valid translation requires participation-weighted opponent strength, opponent defensive quality, possession role, minutes, lineup context, and a versioned calibration set. Conference name alone never creates a penalty.</p><span>Observed production preserved · target projection withheld</span></div>`;
}

function prospectFit(prospect, team) {
  const fitGap = prospect.teamFit - prospect.pureFit;
  return `
    ${pageIntro("Prospect · Team fit", `Fit is a relationship, not a player grade`, `${prospect.name}'s role is evaluated against ${team.shortName}'s roster, conference, and coaching identity.`)}
    <div class="fit-split"><section class="fit-score"><span>Team fit</span><strong>${prospect.teamFit}</strong><small>${team.shortName} viewer-relative · planning model</small></section><section class="fit-score pure"><span>Pure fit</span><strong>${prospect.pureFit}</strong><small>Role + translation · planning model</small></section><div class="fit-drivers"><article><i>+</i><span><strong>${prospect.ppg.toFixed(1)} PPG scoring volume</strong><small>Observed at ${prospect.school}; translation unresolved</small></span></article><article><i>+</i><span><strong>${prospect.apg.toFixed(1)} APG creation signal</strong><small>Observed per-game production</small></span></article><article class="${fitGap < 0 ? "risk" : ""}"><i>${fitGap >= 0 ? "+" : "−"}</i><span><strong>${Math.abs(fitGap)}-point selected-team adjustment</strong><small>Team fit ${fitGap >= 0 ? "above" : "below"} pure fit</small></span></article></div></div>
    ${plane("Staff recommendation", "Acquisition workflow", `<p class="large-read">Advance to an incumbent comparison and film evaluation before discussing role or price. The current fixture supports a statistical screen; it does not verify possession role, defensive assignment, or staff acceptance.</p>`, "recommendation-plane")}`;
}

function prospectCompare(prospect, team, state) {
  const requestedIncumbent = state.incumbentId;
  const incumbent = requestedIncumbent
    ? team.roster.find((player) => player.id === requestedIncumbent)
    : team.roster[0];
  if (!incumbent) {
    return `${pageIntro("Prospect · Compare", "Incumbent selection is unresolved", `The requested incumbent is not present on ${team.shortName}'s selected roster. ZoneX did not replace that player with the first roster row.`)}${emptyState("Choose a current-roster incumbent", "Return to this comparison after selecting a player from the current team context.", `<button class="primary-button" type="button" data-route-page="players">Open selected roster</button>`)}`;
  }
  return `
    ${pageIntro("Prospect · Compare", "Prospect versus selected-team incumbent", "The staff can switch the incumbent without leaving the profile or losing team context.", `<label class="incumbent-picker"><span>Incumbent</span><select data-incumbent>${team.roster.map((player) => `<option value="${player.id}" ${player.id === incumbent.id ? "selected" : ""}>${player.name}</option>`).join("")}</select></label>`)}
    <section class="comparison-stage">
      <div class="comparison-person"><span>${prospect.initials}</span><h3>${prospect.name}</h3><p>${prospect.pos} · ${prospect.school}</p><strong>${prospect.ppg.toFixed(1)}</strong><small>Observed PPG</small></div>
      <div class="comparison-versus"><span>Role test</span><b>VS</b><small>${team.shortName}</small></div>
      <div class="comparison-person"><span>${incumbent.name.split(" ").map((part) => part[0]).slice(0,2).join("")}</span><h3>${incumbent.name}</h3><p>${incumbent.pos} · incumbent</p><strong>${incumbent.ppg.toFixed(1)}</strong><small>Observed PPG</small></div>
    </section>
    <section class="mirror-metrics data-plane">${[
      ["Scoring · PPG", prospect.ppg, incumbent.ppg],
      ["Creation · APG", prospect.apg, incumbent.apg],
      ["Rebounding · RPG", prospect.rpg, incumbent.rpg]
    ].map(([label, left, right]) => `<div><strong class="${left >= right ? "winner" : ""}">${Number(left).toFixed(1)}</strong><span><b>${label}</b><i style="--left:${Math.min(100,left*4)}%;--right:${Math.min(100,right*4)}%"></i></span><strong class="${right > left ? "winner" : ""}">${Number(right).toFixed(1)}</strong></div>`).join("")}</section>
    <div class="truth-note"><strong>Prospect-only model context</strong><p>${team.shortName} Team Fit ${prospect.teamFit} · Pure Fit ${prospect.pureFit} · ZoneX ${prospect.zx}. These viewer-relative model outputs have no equivalent incumbent field in this fixture, so they are intentionally excluded from the head-to-head rows.</p></div>`;
}

function prospectEvaluation(prospect, team) {
  return `
    ${pageIntro("Prospect · Evaluation", "Turn the statistical screen into a staff-owned evaluation", `Observed production can prioritize film; it cannot assign ${prospect.name}'s handle, decision speed, defensive technique, or role acceptance.`)}
    <div class="metrics-ribbon">${metric("Scoring", `${prospect.ppg.toFixed(1)} PPG`, `${prospect.school} fixture · observed`)}${metric("Creation", `${prospect.apg.toFixed(1)} APG`, "Observed per game")}${metric("Rebounding", `${prospect.rpg.toFixed(1)} RPG`, "Observed per game")}${metric("ZoneX", String(prospect.zx), "Modeled composite · derived")}${metric("Evaluation status", "In progress", `Board stage · ${prospect.stage}`)}</div>
    ${plane("Evaluation card", "Staff rubric", `<div class="evidence-ledger">
      ${[
        ["Advantage creation", "Unscored", `Review rim pressure, paint touches, assisted-shot creation, and turnover decisions.`],
        ["Shooting translation", "Unscored", `Review shot preparation, movement shooting, contest quality, and target-role volume.`],
        ["Defensive transfer", "Unscored", `Review point-of-attack technique, screen navigation, rotation timing, and rebounding responsibility.`],
        ["Role acceptance", "Staff-owned", `Document expected usage, minutes, lineup role, and substitution fit directly with the prospect.`]
      ].map(([label, value, detail]) => `<button type="button" data-evidence-title="${escapeHtml(label)}" data-evidence-body="${escapeHtml(detail)} No grade is inferred from missing film."><span>${label}</span><strong>${value}</strong><i>Film required</i><b>Open rubric</b></button>`).join("")}
    </div>`, "evaluation-plane", "Every unscored category remains unresolved; it never enters the composite as zero.")}
    <div class="decision-horizon"><article><span>Screen</span><h3>Statistical case</h3><p>${prospect.ppg.toFixed(1)} PPG · ${prospect.apg.toFixed(1)} APG · ${prospect.rpg.toFixed(1)} RPG</p><button type="button" data-tab-link="translation">Inspect translation</button></article><article><span>Verify</span><h3>Possession film</h3><p>Tag representative wins, misses, turnovers, coverages, and late-clock decisions.</p><button type="button" data-tab-link="film">Open film workflow</button></article><article><span>Decide</span><h3>Incumbent overlap</h3><p>Compare the intended role with a switchable ${team.shortName} player.</p><button type="button" data-tab-link="compare">Choose incumbent</button></article></div>`;
}

function prospectFilm(prospect, team) {
  return `
    ${pageIntro("Prospect · Film", `Build a possession sample for ${prospect.name}`, `This profile has no governed film rows in the local fixture. The workflow stays ready without inventing games, clips, or evaluation tags.`)}
    <div class="metrics-ribbon">${metric("Linked film", "Not connected", "Media index required", "muted")}${metric("Tagged possessions", "Not connected", "Play-by-play join required", "muted")}${metric("Reviewer coverage", "Not assigned", "Staff-owned", "muted")}${metric("Target context", team.shortName, `${team.sport.toUpperCase()} · ${team.season}`)}</div>
    ${plane("Representative sample", "Film evaluation", emptyState("No verified film attached to this prospect", "Add full games or possession cut-ups, then require both positive and negative examples across half court, transition, late clock, and defensive possessions.", `<button class="primary-button" type="button" data-route-page="recruiting" data-tab="upload" data-prospect-id="${prospect.id}">Upload or link film</button>`), "film-library-plane")}
    ${plane("Minimum evaluation contract", "Before a film grade", `<div class="editorial-findings"><article><span>01</span><h4>Representative</h4><p>Multiple opponents, game states, and possession outcomes—not a highlight reel.</p></article><article><span>02</span><h4>Traceable</h4><p>Source, game, period, clock, score, lineup, action, outcome, and reviewer.</p></article><article><span>03</span><h4>Decision-linked</h4><p>Every clip answers a role, translation, lineup, development, or acquisition question.</p></article></div>`, "editorial-plane")}`;
}

function prospectNotes(prospect, team) {
  return `
    ${pageIntro("Prospect · Notes", `Staff notebook for ${prospect.name}`, `Notes belong to the ${team.shortName} workspace and remain staff-authored. The prototype does not imply that an empty note is a negative evaluation.`)}
    <form class="settings-form" data-prospect-notes>
      <div class="form-grid"><label>Decision status<select name="decision-status"><option>${prospect.stage}</option><option>Watching</option><option>Evaluating</option><option>Offered</option><option>Closed</option></select></label><label>Note visibility<select name="visibility"><option>Recruiting staff</option><option>Full staff</option><option>Private</option></select></label></div>
      <label>Evaluation note<textarea name="evaluation-note" rows="7" placeholder="Write a specific basketball observation, the evidence behind it, and what should be verified next…"></textarea></label>
      <label>Next action<input name="next-action" placeholder="Example: tag 20 pick-and-roll possessions against switching coverage" /></label>
      <div class="profile-actions"><button class="quiet-button" type="button" data-toast="Mentioning and staff assignment require the production collaboration service.">Assign reviewer</button><button class="primary-button" type="submit">Save note</button></div>
    </form>
    <div class="truth-note"><strong>Note governance</strong><p>Production should store author, created and edited timestamps, visibility, linked evidence, and an audit trail. Eddie may summarize staff notes but must never present its own inference as staff-authored.</p></div>`;
}

function prospectNil(prospect, team) {
  const nationalMid = Math.round(prospect.nil.mid * 1.02 / 10000) * 10000;
  const nationalLow = Math.round(prospect.nil.low * 1.03 / 10000) * 10000;
  const nationalHigh = Math.round(prospect.nil.high * 1.017 / 10000) * 10000;
  const selectedAdjustment = prospect.nil.mid - nationalMid;
  const commercial = Math.max(45000, Math.round(prospect.nil.mid * 0.012 / 5000) * 5000);
  const commercialLow = Math.round(commercial * 0.92 / 5000) * 5000;
  const commercialHigh = Math.round(commercial * 1.08 / 5000) * 5000;
  const total = prospect.nil.mid + commercial;
  const totalLow = prospect.nil.low + commercialLow;
  const totalHigh = prospect.nil.high + commercialHigh;
  const guaranteed = [Math.round(prospect.nil.mid * 0.48 / 5000) * 5000, Math.round(prospect.nil.mid * 0.88 / 5000) * 5000];
  const conditional = [Math.round(prospect.nil.mid * 0.095 / 5000) * 5000, Math.round(prospect.nil.mid * 0.175 / 5000) * 5000];
  const noncash = [Math.round(prospect.nil.mid * 0.065 / 5000) * 5000, Math.round(prospect.nil.mid * 0.125 / 5000) * 5000];
  const expectedAt = prospect.nil.high === prospect.nil.low ? 50 : ((prospect.nil.mid - prospect.nil.low) / (prospect.nil.high - prospect.nil.low)) * 100;
  return `
    ${pageIntro("ZoneX NIL intelligence", `Projected annual value at ${team.shortName}`, "A numeric planning estimate exists for every portal profile. Package estimate, allocation model, market calibration, and independent commercial value remain visibly separate.", `<strong>${money(prospect.nil.mid)}</strong><span>P50 package estimate</span>`)}
    <div class="nil-range-hero"><span>${money(prospect.nil.low)}</span><div><i style="--expected:${expectedAt}%"></i><b style="--expected:${expectedAt}%"></b></div><span>${money(prospect.nil.high)}</span><strong>${money(prospect.nil.mid)} expected</strong><small>P10–P90 planning range · modeled estimate, not an offer or reported transaction</small></div>
    <div class="nil-ledger">
      ${metric("Observed production", `${prospect.ppg.toFixed(1)} / ${prospect.rpg.toFixed(1)} / ${prospect.apg.toFixed(1)}`, "PPG / RPG / APG driver")}
      ${metric("Role signal", `ZX ${prospect.zx}`, `${prospect.pos} · modeled composite`)}
      ${metric("Illustrative market anchor", money(nationalMid), `${money(nationalLow)}–${money(nationalHigh)} · circular UI scenario`, "muted")}
      ${metric("Selected-team package", money(prospect.nil.mid), `${money(prospect.nil.low)}–${money(prospect.nil.high)}`)}
      ${metric("Commercial scenario", money(commercial), `${money(commercialLow)}–${money(commercialHigh)} · independence unverified`, "muted")}
      ${metric("Illustrative total", fullMoney(total), `${fullMoney(totalLow)}–${fullMoney(totalHigh)} · scenario only`, "muted")}
    </div>
    ${plane("Illustrative decomposition", "Scenario bridge—not transaction evidence", `<div class="waterfall"><div><span>Circular market-anchor scenario</span><b>${fullMoney(nationalMid)}</b></div><div class="${selectedAdjustment < 0 ? "risk" : "add"}"><span>Selected-team context difference</span><b>${selectedAdjustment >= 0 ? "+" : "−"}${fullMoney(Math.abs(selectedAdjustment))}</b></div><div><span>Selected-team package estimate</span><b>${fullMoney(prospect.nil.mid)}</b></div><div class="add"><span>Unverified commercial scenario</span><b>+${fullMoney(commercial)}</b></div><div class="total"><span>Illustrative total at ${team.shortName}</span><b>${fullMoney(total)}</b></div></div>`, "waterfall-plane", "The market anchor is derived from the selected-team estimate and is not independent evidence. Commercial value is added only to demonstrate a non-overlap scenario; it is not a sourced endorsement forecast.")}
    ${plane("Package breakdown", "Modeled payment form · raw-source truth preserved", `<div class="waterfall"><div><span>Guaranteed cash · modeled range</span><b>${money(guaranteed[0])}–${money(guaranteed[1])}</b></div><div><span>Conditional compensation · modeled range</span><b>${money(conditional[0])}–${money(conditional[1])}</b></div><div><span>Noncash value · modeled range</span><b>${money(noncash[0])}–${money(noncash[1])}</b></div></div>`, "waterfall-plane", "Raw guarantee, incentive, noncash, payer, and overlap fields are not reported for this prospect. These are scenario-allocation outputs, not observed contract terms.")}
    ${plane("Why the number moved", "Concrete model drivers", `<div class="editorial-findings"><article><span>01</span><h4>Production</h4><p>${prospect.ppg.toFixed(1)} PPG, ${prospect.apg.toFixed(1)} APG, and ${prospect.rpg.toFixed(1)} RPG in the ${prospect.conference} fixture.</p></article><article><span>02</span><h4>Role and translation</h4><p>${prospect.pos} · ZX ${prospect.zx} · pure fit ${prospect.pureFit}. Conference and possession calibration remain production integration requirements.</p></article><article><span>03</span><h4>Selected-team demand</h4><p>${team.shortName} team fit ${prospect.teamFit}; target conference ${team.conference}; board stage ${prospect.stage}.</p></article></div>`, "editorial-plane")}
    ${plane("Comparable transactions", "Cited direct comps · 0", emptyState("No direct reported transaction is attached to this prospect", "The current frontend provides a numeric planning prior but does not include its calibration rows. Sparse direct evidence widens the interval; every represented portal player still receives a numeric planning estimate."), "nil-comparables", "Asks, declined offers, source valuations, and signed transactions remain separate evidence types.")}
    ${plane("Representation and provenance", "Model governance", `<div class="coverage-table"><article><span class="source-state partial">represented</span><strong>Player production fixture</strong><small>${prospect.school} · selected-season row</small><b>Observed input</b></article><article><span class="source-state partial">represented</span><strong>Selected-team context</strong><small>${team.name} · ${team.conference} · route state</small><b>Current selection</b></article><article><span class="source-state partial">modeled</span><strong>NIL P10 / P50 / P90</strong><small>zonex-nil-best-available-v1.3 · calibration rows not included here</small><b>Sparse-source</b></article><article><span class="source-state missing">missing</span><strong>Direct comparable transactions</strong><small>No player-specific signed amount found in current coverage</small><b>Interval widened</b></article></div>`, "coverage-plane")}
    <div class="nil-disclosure"><strong>Estimate basis</strong><p>The numeric P10/P50/P90 package range is the best-available planning fixture. The displayed market anchor is derived from that same range, not an independent prior. The commercial amount is an illustrative max($45K, 1.2% of package P50) scenario rounded to $5K; it is not sourced player-specific endorsement value. Production must attach cited calibration rows, refresh time, and model version.</p><span>Sparse-source estimate · zonex-nil-best-available-v1.3 · no confidence score</span></div>`;
}

function prospectEvidence(prospect, team) {
  return `
    ${pageIntro("Prospect · Evidence", "Trace every claim to its method", "Observed, derived, modeled, and staff-owned evidence use different visual and methodological labels.")}
    <section class="evidence-ledger data-plane">${[
      ["Observed production", `${prospect.school} season rows`, "Observed", "Complete"],
      ["ZoneX observed talent", `Composite ${prospect.zx}`, "Derived", "Covered"],
      ["Competition translation", `${prospect.conference} → ${team.conference}`, "Not modeled", "Gated"],
      ["Selected-team fit", `${team.shortName} role context`, "Viewer-relative", "Method not attached"],
      ["NIL range", `${money(prospect.nil.low)}–${money(prospect.nil.high)}`, "Modeled", "Numeric"],
      ["Staff decision", prospect.stage, "Staff-owned", "Editable"]
    ].map((row) => `<button type="button" data-evidence-title="${row[0]}" data-evidence-body="${row[1]} · ${row[2]} · ${row[3]}"><span>${row[0]}</span><strong>${row[1]}</strong><i>${row[2]}</i><b>${row[3]}</b></button>`).join("")}</section>`;
}

export function renderProspect(state, team) {
  const prospect = team.portal.find((item) => item.id === state.prospectId);
  if (!prospect) return unresolvedEntityState("Prospect", state.prospectId, team, "recruiting", "Recruiting");
  const body = state.tab === "translation" ? prospectTranslation(prospect, team)
    : state.tab === "team-fit" ? prospectFit(prospect, team)
    : state.tab === "compare" ? prospectCompare(prospect, team, state)
    : state.tab === "nil" ? prospectNil(prospect, team)
    : state.tab === "evidence" ? prospectEvidence(prospect, team)
    : prospectOverview(prospect, team);
  return `${prospectHeader(prospect, team)}${body}`;
}

function rosterTable(team, state) {
  return `
    ${pageIntro("Players · Roster", `${team.roster.length} measured player rows`, "Sort production, shooting, quality, and form without hiding missing values.", `<label class="sort-control"><span>Sort by</span><select data-roster-sort>${[["ppg","PPG"],["rpg","RPG"],["apg","APG"],["fg","FG%"],["three","3P%"],["shotQuality","Shot quality"],["mpg","MPG"],["gp","Games played"],["name","Name"],["number","Number"],["pos","Position"]].map(([value,label])=>`<option value="${value}" ${state.rosterSort===value?"selected":""}>${label}</option>`).join("")}</select></label>`)}
    <section class="table-plane data-plane"><div class="table-scroll"><table class="data-table roster-table"><thead><tr><th>Player</th><th>Pos</th><th>GP</th><th>MPG</th><th>PPG</th><th>RPG</th><th>APG</th><th>FG%</th><th>3P%</th><th>Shot Q</th><th>Trend</th></tr></thead><tbody data-roster-body>${team.roster.map((player) => `<tr role="link" aria-label="Open ${escapeHtml(player.name)} player profile" tabindex="0" data-row-route data-route-page="player" data-player-id="${player.id}"><td><span class="table-player"><i>${player.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</i><span><strong>${player.name}</strong><small>#${player.number} · ${player.height}</small></span></span></td><td>${player.pos}</td><td>${numericOrDash(player.gp, 0)}</td><td>${numericOrDash(player.mpg)}</td><td><b class="score-value">${numericOrDash(player.ppg)}</b></td><td>${numericOrDash(player.rpg)}</td><td>${numericOrDash(player.apg)}</td><td>${numericOrDash(player.fg, 1, "%")}</td><td>${numericOrDash(player.three, 1, "%")}</td><td>${numericOrDash(player.shotQuality, 1)}</td><td><span class="trend-label ${player.trend}">${player.trendLabel || (player.trend === "up" ? "Heating up" : "Steady")}</span></td></tr>`).join("")}</tbody></table></div></section>`;
}

function compareWorkspace(team, state) {
  const mode = state.compareMode || "player";
  const modeTabs = `<div class="compare-modes" role="tablist" aria-label="Comparison mode">${[["player","Player"],["prospect","Prospect vs. incumbent"],["matchup","Matchup"],["self","Player vs. self"],["team","Team vs. team"]].map(([key,label])=>`<button role="tab" aria-selected="${mode===key}" tabindex="${mode===key?"0":"-1"}" type="button" data-compare-mode="${key}" class="${mode===key?"is-selected":""}">${label}</button>`).join("")}</div>`;
  if (mode === "matchup") return `${pageIntro("Compare · Matchup", "Opponent matchup evidence is not connected", "A matchup requires a selected opponent, opponent roster, assignment evidence, shared windows, and film—not two players from the same roster.")}<section class="compare-controls data-plane">${modeTabs}<p class="mode-callout">Matchup mode remains unresolved until a governed opponent context is selected.</p></section>${emptyState("Choose a verified opponent context", "Open a selected-team game, then enter matchup analysis from that game's opponent roster and possession sample.", `<button class="primary-button" type="button" data-route-page="games">Open games</button>`)}`;
  if (mode === "self") return `${pageIntro("Compare · Player vs. self", "Prior-season rows are not connected", "ZoneX will not create a historical baseline by discounting the current season line.")}<section class="compare-controls data-plane">${modeTabs}<p class="mode-callout">Player vs. self requires two governed seasons or staff-selected date windows.</p></section>${emptyState("Connect a historical player sample", "The current fixture has one selected-season row per player. Open History to inspect available team-season coverage.", `<button class="primary-button" type="button" data-route-page="history">Open history coverage</button>`)}`;
  if (mode === "team") return `${pageIntro("Compare · Team vs. team", "A canonical benchmark is not connected", "Covered roster sums are not team possession metrics, and placeholder national averages are not comparison evidence.")}<section class="compare-controls data-plane">${modeTabs}<p class="mode-callout">Team comparison requires canonical teams, shared windows, opponent adjustment, and eligibility gates.</p></section>${emptyState("Select a governed comparison cohort", "Connect the team/cohort comparison service before rendering a winner, gap, or rank.", `<button class="primary-button" type="button" data-route-page="advanced">Inspect advanced methodology</button>`)}`;
  const requestedLeft = state.leftId;
  const requestedRight = state.rightId;
  if (mode === "player" && (!requestedLeft || !requestedRight)) {
    const unresolvedOptions = (selected) => `<option value="">Choose a player…</option>${team.roster.map((player)=>`<option value="${player.id}" ${player.id===selected?"selected":""}>${player.name}</option>`).join("")}`;
    return `${pageIntro("Compare · Player", "Choose both player anchors", "ZoneX begins unresolved so the staff—not the interface—owns the comparison question.")}<section class="compare-controls data-plane">${modeTabs}<div class="compare-selectors"><label><span>Left anchor</span><select data-compare-left>${unresolvedOptions(requestedLeft)}</select></label><span class="swap-button static">→</span><label><span>Right anchor</span><select data-compare-right>${unresolvedOptions(requestedRight)}</select></label></div><p class="mode-callout">Both players must belong to ${team.shortName}'s selected ${team.season} roster.</p></section>${emptyState("Select two current-roster players", "Results appear only after both anchors are explicit. No default winner, matchup, or comparison is inferred.")}`;
  }
  const baseLeft = requestedLeft ? team.roster.find((player) => player.id === requestedLeft) : team.roster[0];
  const baseRight = requestedRight ? team.roster.find((player) => player.id === requestedRight) : (team.roster[1] || team.roster[0]);
  if (requestedLeft && !baseLeft) return unresolvedEntityState("Player", requestedLeft, team, "players", "Players");
  if (["player", "matchup"].includes(mode) && requestedRight && !baseRight) return unresolvedEntityState("Player", requestedRight, team, "players", "Players");
  if (mode !== "team" && !baseLeft) return unresolvedEntityState("Player", requestedLeft, team, "players", "Players");
  let left = baseLeft;
  let right = baseRight;
  let modeTitle = "Two anchors, one staff decision";
  let modeDescription = "Compare production, role, and decision value inside one selected-team evidence engine.";
  let modeNote = "Player comparison · selected-season fixture values";
  let comparisonMetrics = [["Scoring PPG", left?.ppg, right?.ppg], ["Playmaking APG", left?.apg, right?.apg], ["Rebounding RPG", left?.rpg, right?.rpg], ["Shot-quality index", left?.shotQuality, right?.shotQuality], ["Workload MPG", left?.mpg, right?.mpg]];

  if (mode === "prospect" && team.portal[0]) {
    const prospect = team.portal[0];
    left = { ...prospect, number:"Portal", mpg:null, shotQuality:null };
    right = baseLeft;
    modeTitle = "Can this prospect displace or complement the incumbent?";
    modeDescription = "Observed prospect production stays separate from selected-team role overlap and incumbent value.";
    modeNote = `${prospect.school} → ${team.shortName} · production screen; workload and possession role not connected`;
    comparisonMetrics = [["Scoring PPG", left.ppg, right.ppg], ["Playmaking APG", left.apg, right.apg], ["Rebounding RPG", left.rpg, right.rpg], ["Workload MPG", null, right.mpg]];
  } else if (mode === "prospect") {
    return `${pageIntro("Compare · Prospect", "No selected-team portal target to compare", `The ${team.shortName} context has no portal fixture. ZoneX did not substitute a prospect from another team.`)}${emptyState("No prospect anchor", "Add or select a portal target before opening Prospect vs. incumbent.", `<button class="primary-button" type="button" data-route-page="recruiting" data-tab="portal">Open transfer portal</button>`)}`;
  }

  if (!left || !right) return unresolvedEntityState("Player", requestedLeft || requestedRight, team, "players", "Players");

  const rosterOptions = (selected) => team.roster.map((player)=>`<option value="${player.id}" ${player.id===selected?.id?"selected":""}>${player.name}</option>`).join("");
  const selectors = mode === "prospect"
    ? `<label><span>Portal anchor</span><select disabled><option>${left.name}</option></select></label><span class="swap-button static">→</span><label><span>Incumbent</span><select data-compare-left>${rosterOptions(right)}</select></label>`
    : mode === "self"
      ? `<label><span>Player</span><select data-compare-left>${rosterOptions(left)}</select></label><span class="swap-button static">→</span><label><span>Comparison season</span><select disabled><option>Prior season</option></select></label>`
      : mode === "team"
        ? `<label><span>Selected team</span><select disabled><option>${team.name}</option></select></label><span class="swap-button static">→</span><label><span>Benchmark</span><select disabled><option>National ${team.sport.toUpperCase()} cohort</option></select></label>`
        : `<label><span>Left anchor</span><select data-compare-left>${rosterOptions(left)}</select></label><button type="button" class="swap-button" data-swap>⇄</button><label><span>Right anchor</span><select data-compare-right>${rosterOptions(right)}</select></label>`;
  return `
    ${pageIntro("Compare", modeTitle, modeDescription)}
    <section class="compare-controls data-plane">${modeTabs}<div class="compare-selectors">${selectors}</div><p class="mode-callout">${modeNote}</p></section>
    <div id="compare-results" role="tabpanel" aria-label="${escapeHtml(modeTitle)}">
      <section class="comparison-stage player-comparison"><div class="comparison-person"><span>${left.name.split(" ").map((p)=>p[0]).slice(0,2).join("")}</span><h3>${left.name}</h3><p>${left.pos} · #${left.number}</p><strong>${left.ppg.toFixed(1)}</strong><small>${left.modeled ? "Illustrative model" : "Fixture"} · PPG</small></div><div class="comparison-versus"><span>Selected-team</span><b>VS</b><small>${team.shortName}</small></div><div class="comparison-person"><span>${right.name.split(" ").map((p)=>p[0]).slice(0,2).join("")}</span><h3>${right.name}</h3><p>${right.pos} · #${right.number}</p><strong>${right.ppg.toFixed(1)}</strong><small>${right.modeled ? "Illustrative model" : "Fixture"} · PPG</small></div></section>
      <section class="mirror-metrics data-plane">${comparisonMetrics.map(([label,l,r])=>{ const leftReady=Number.isFinite(l); const rightReady=Number.isFinite(r); return `<div><strong class="${leftReady&&rightReady&&l>=r?"winner":""}">${leftReady?Number(l).toFixed(1):"—"}</strong><span><b>${label}</b><i style="--left:${leftReady?Math.min(100,l*4):0}%;--right:${rightReady?Math.min(100,r*4):0}%"></i></span><strong class="${leftReady&&rightReady&&r>l?"winner":""}">${rightReady?Number(r).toFixed(1):"—"}</strong></div>`; }).join("")}</section>
    </div>
    ${plane("Eddie's comparison read", "Decision brief", `<p class="large-read">${left.ppg >= right.ppg ? left.name : right.name} has the higher displayed scoring value by ${Math.abs(left.ppg-right.ppg).toFixed(1)} points per game. That is a descriptive screen, not the acquisition or lineup decision. Verify possession role, opponent quality, shared-floor fit, and film before acting.</p><button class="primary-button" type="button" data-route-page="eddie">Continue this analysis in Ask Eddie</button>`, "eddie-plane")}`;
}

export function renderPlayers(state, team) {
  return state.tab === "compare" ? compareWorkspace(team, state) : rosterTable(team, state);
}

function playerSummary(player, team) {
  return `
    <div class="metrics-ribbon">${metric("PPG", player.ppg.toFixed(1), "Selected season")}${metric("RPG", player.rpg.toFixed(1), "Selected season")}${metric("APG", player.apg.toFixed(1), "Selected season")}${metric("Shot quality", numericOrDash(player.shotQuality, 1), "Derived · represented")}${metric("Trend", player.trendLabel || (player.trend === "up" ? "Heating up" : "Steady"), "Supplied roster label")}</div>
    <div class="split-workspace">${plane("Recent scoring form", "Player game log", emptyState("Player-by-game rows not connected", "The team fixture does not support a truthful last-five player scoring series."), "trend-plane")}${plane("Coach signals", "Decision layer", `<div class="signal-list"><article><span>Position</span><strong>${player.pos}</strong></article><article><span>Availability</span><strong>Not covered</strong></article><article><span>Shot-quality model</span><strong>${player.shotQuality}</strong></article><article><span>Projection</span><strong>Not modeled</strong></article></div>`, "compact-plane")}</div>`;
}

function playerOffense(player) {
  return `${pageIntro("Player · Offense", "Creation, efficiency, and responsibility", "Separate per-game production from usage, shooting efficiency, and the possessions a player creates for teammates.")}
    <div class="metric-ledger">${metric("PPG",player.ppg.toFixed(1),"Observed per game")}${metric("APG",player.apg.toFixed(1),"Observed per game")}${metric("FG%",numericOrDash(player.fg,1,"%"),"Observed")}${metric("3P%",numericOrDash(player.three,1,"%"),"Observed")}${metric("eFG%","Not connected","Made-shot type required","muted")}${metric("TS%","Not connected","FTA and 2PA/3PA required","muted")}</div>
    ${plane("Offensive responsibility", "Possession load", emptyState("Possession-load inputs are incomplete", "Usage, assist-to-turnover ratio, free-throw creation, assisted-shot rate, and play-type efficiency require attempt and possession fields. PPG and APG are not substitutes."), "gauge-plane")}`;
}

function playerDefense(player) {
  return `${pageIntro("Player · Defense", "Rebounding, disruption, and discipline", "Observed box-score events and derived impact stay separated from matchup or assignment claims.")}
    <div class="metric-ledger">${metric("RPG",player.rpg.toFixed(1),"Observed")}${metric("OREB/G","Not connected","Rebound type required","muted")}${metric("DREB/G","Not connected","Rebound type required","muted")}${metric("Stocks","Not connected","Steals + blocks required","muted")}${metric("PF/G","Not connected","Foul events required","muted")}${metric("Def impact","Not modeled","Matchup + possession evidence required","muted")}</div>
    ${plane("Defensive responsibility map", "Film and tracking required", emptyState("No assignment-level defensive contract", "Position and height cannot truthfully assign point-of-attack frequency, switch range, rim responsibility, or foul exposure."), "defense-plane")}`;
}

function playerShooting(player, team) {
  return `${pageIntro("Player · Shooting", `${player.name}'s covered shooting line`, "Observed percentages stay visible; player shot locations, attempt volume, expected value, zones, and clock profile remain unresolved.", `<strong>${numericOrDash(player.shotQuality,1)}</strong><span>prototype shot-quality index</span>`)}<div class="metrics-ribbon">${metric("FG%",numericOrDash(player.fg,1,"%"),"Observed season fixture")}${metric("3P%",numericOrDash(player.three,1,"%"),"Observed season fixture")}${metric("Attempts","Not connected","FGA / 3PA required","muted")}${metric("Shot locations","Not connected","Player event join required","muted")}</div>${plane("Player shot map", "Spatial coverage", emptyState("No player-level shot events", `The ${team.shortName} team shot total is not redistributed across players. Connect player IDs to shot events before rendering dots, heat, or zones.`), "court-plane")}`;
}

function playerTrends(player) {
  return `${pageIntro("Player · Trends", "Form, splits, and milestone context", "The roster fixture contains a season line but no player game log. Trend direction remains a fixture label until the underlying games are connected.")}${plane("Scoring trend", "Recent games", emptyState("No player game series", "Home, away, win, loss, opponent-strength, and milestone splits cannot be reconstructed from season averages."),"trend-plane")}<div class="metrics-ribbon">${metric("Fixture trend",player.trendLabel || (player.trend === "up" ? "Heating up" : "Steady"),"Label supplied by local fixture")}${metric("Home","Not connected","Player game log required","muted")}${metric("Away","Not connected","Player game log required","muted")}${metric("Wins / losses","Not connected","Player game log required","muted")}</div>`;
}

function playerContext(player, team) {
  return `${pageIntro("Player · Context", "Impact only means something against a cohort", "Selected-team, conference, and comparable-player context remain distinct from raw production. Peer matches are not connected in this fixture.")}<div class="context-orbit"><div class="context-center"><span>${player.name.split(" ").map(p=>p[0]).slice(0,2).join("")}</span><strong>${player.name}</strong><small>${team.shortName}</small></div>${["Usage peer","Shot-role peer","Conference peer","Development peer"].map((label,index)=>`<article class="context-peer peer-${index+1}"><span>—</span><strong>${label}</strong><small>Cohort source required</small></article>`).join("")}</div><div class="metrics-ribbon">${metric("Selected context",team.conference,`${team.shortName} · ${team.season}`)}${metric("Workload",`${player.mpg.toFixed(1)} MPG`,`${player.gp} observed games`)}${metric("Shot-quality index",numericOrDash(player.shotQuality,1),"Fixture-derived · represented")}${metric("Peer comparison","Gated","Canonical cohort and eligibility rules required","muted")}</div>`;
}

export function renderPlayer(state, team) {
  const player = team.roster.find((item)=>item.id===state.playerId);
  if (!player) return unresolvedEntityState("Player", state.playerId, team, "players", "Players");
  const body = state.tab === "offense" ? playerOffense(player)
    : state.tab === "defense" ? playerDefense(player)
    : state.tab === "shooting" ? playerShooting(player,team)
    : state.tab === "trends" ? playerTrends(player)
    : state.tab === "context" ? playerContext(player,team)
    : playerSummary(player,team);
  return `<section class="profile-masthead"><button class="back-link" type="button" data-route-page="players">← Back to roster</button><div class="profile-identity"><span class="profile-avatar">${player.name.split(" ").map(p=>p[0]).slice(0,2).join("")}</span><div><p class="eyebrow accent">${team.shortName} · #${player.number}</p><h2>${player.name}</h2><p>${player.pos} · ${player.height} · ${player.gp} GP</p></div></div><div class="profile-context"><span>Season line</span><strong>${player.ppg.toFixed(1)} · ${player.rpg.toFixed(1)} · ${player.apg.toFixed(1)}</strong><small>PPG · RPG · APG</small></div><div class="profile-actions"><button class="primary-button" type="button" data-route-page="compare" data-left-id="${player.id}">Compare player</button></div></section>${body}`;
}

export function renderCompare(state, team) {
  return compareWorkspace(team,state);
}

function gamesTable(team, filter) {
  const rows = team.games.filter((game)=>filter === "home" ? game.location === "Home" : filter === "away" ? game.location === "Away" : true);
  if (!rows.length) return `${pageIntro("Games", "Which game should we prep, review, or turn into a report packet?", "The selected-team ledger remains empty until governed schedule and result rows arrive.", `<strong>${rows.length}</strong><span>covered in this view</span>`)}${emptyState("No covered games in this view", `The selected-team season summary references ${team.gamesCount} games, but no matching game rows are present in this local view. ZoneX does not borrow another team's schedule.`)}`;
  return `
    ${pageIntro("Games", "Which game should we prep, review, or turn into a report packet?", "Start with the season ledger, then drill into game detail when the staff needs a decision—not another summary.", `<strong>${rows.length} / ${team.gamesCount}</strong><span>covered / season</span>`)}
    <section class="table-plane data-plane"><div class="table-scroll"><table class="data-table games-table"><thead><tr><th>W/L</th><th>Date</th><th>Opponent</th><th>Score</th><th>+/-</th><th>xPPP fixture</th><th>Pts allowed</th><th>Action</th></tr></thead><tbody>${rows.map((game)=>`<tr role="link" aria-label="Open ${escapeHtml(team.shortName)} versus ${escapeHtml(game.opponent)} game detail" tabindex="0" data-row-route data-route-page="game-detail" data-game-id="${game.id}"><td>${statusDot(game.result)}</td><td>${game.date}</td><td><strong>${game.location === "Home" ? "vs" : game.location === "Neutral" ? "N" : "@"} ${game.opponent}</strong>${game.location === "Neutral" ? `<small>Neutral site</small>` : ""}</td><td>${game.team}-${game.opp}</td><td class="${game.team-game.opp>=0?"positive-text":"negative-text"}">${game.team-game.opp>0?"+":""}${game.team-game.opp}</td><td>${game.xppp.toFixed(2)}</td><td>${game.opp}</td><td><span class="row-action">Open →</span></td></tr>`).join("")}</tbody></table></div></section>`;
}

export function renderGames(state, team) {
  return gamesTable(team,state.tab || "all");
}

export function renderGameDetail(state, team) {
  const game = team.games.find((item)=>item.id===state.gameId);
  if (!game) return unresolvedEntityState("Game", state.gameId, team, "games", "Games");
  if (hasPremiumGameDetail(team, game)) return renderPremiumGameDetail(state, team, game);
  const margin = game.team - game.opp;
  const unresolved = (title, body, requirement) => `${pageIntro(`Game detail · ${title}`, title, body)}${emptyState(`${title} not covered for this game`, requirement, `<button class="primary-button" type="button" data-route-page="coverage">Inspect coverage</button>`)}`;
  let body = `
    <section class="scoreboard-plane"><div><span>${game.opponent}</span><strong>${game.opp}</strong></div><p><b>FINAL</b><small>${game.date} · ${game.location}</small></p><div class="selected"><span>${team.shortName}</span><strong>${game.team}</strong></div></section>
    <div class="metrics-ribbon">${metric("Result",game.result,"Completed-game fixture")}${metric("Scoring margin",signed(margin),`${game.team} scored · ${game.opp} allowed`,margin>=0?"good":"risk")}${metric("xPPP",game.xppp.toFixed(2),"Supplied fixture field · method not attached")}${metric("Points allowed",String(game.opp),"Final score, not defensive rating")}</div>
    ${plane("What is verified", "Game summary", `<div class="game-review-grid"><article><span>Selected team</span><strong>${game.team}</strong></article><article><span>Opponent</span><strong>${game.opp}</strong></article><article><span>Net</span><strong>${signed(margin)}</strong></article><article><span>Evidence</span><strong>Final-score fixture</strong></article></div>`, "review-plane", "No half splits, possessions, shooting percentages, turnovers, or four-factor values are inferred from the final score.")}`;
  if (state.tab === "box-score") body = unresolved("Box score", "Player and team box-score rows need a game-stat source keyed to this selected game.", "The roster season averages are not redistributed into a synthetic box score.");
  if (state.tab === "flow") body = unresolved("Game flow", "Runs, lead changes, timeouts, lineup changes, and leverage require timestamped play-by-play.", "Connect period, clock, score state, event, lineup, and possession IDs.");
  if (state.tab === "shot-profile") body = unresolved("Shot profile", "A game-level shot profile requires made and missed attempts keyed to this game and player.", "The selected-team season shot map is not reused as if it were this game's shot chart.");
  if (state.tab === "recap") body = `
    ${pageIntro("Game detail · Recap", `${team.shortName} ${game.result === "W" ? "won" : "lost"} by ${Math.abs(margin)}`, "The recap states the verified outcome and keeps causal explanation unresolved until box score, play-by-play, and film are connected.")}
    ${plane("Verified outcome", `${game.date} · ${game.location}`, `<p class="large-read">${team.shortName} ${game.result === "W" ? "defeated" : "lost to"} ${game.opponent}, ${game.team}–${game.opp}. The final margin was ${signed(margin)}.</p>`, "recommendation-plane")}
    <div class="review-conclusions"><article><p class="eyebrow accent">Known</p><h3>Final result and score</h3><p>Selected-team fixture · game ID ${escapeHtml(game.id)}</p></article><article><p class="eyebrow accent">Resolve</p><h3>Why the game moved</h3><p>Possessions, shot profile, turnovers, rebounds, lineups, and film are not connected for this game.</p></article></div>`;
  return `<section class="profile-masthead game-masthead"><button class="back-link" type="button" data-route-page="games">← Back to games</button><div class="profile-identity"><span class="profile-avatar">${game.result}</span><div><p class="eyebrow accent">Game detail · ${team.season}</p><h2>${team.shortName} ${game.team}, ${game.opponent} ${game.opp}</h2><p>${game.date} · ${game.location} · Final</p></div></div><div class="profile-actions"><button class="quiet-button" type="button" data-route-page="reports" data-tab="games">Open report</button></div></section>${body}`;
}

const LIVE_TABS = [["overview","Gateway"],["flow","Flow"],["four-factors","Four factors"],["tempo","Tempo"],["shot-chart","Shot chart"],["players","Players"],["wars","WARS"],["ai-coach","AI coach"]];

function simulatedLive(team, state) {
  const score = state.liveState === "postgame" ? [82,76] : [54,49];
  const clock = state.liveState === "postgame" ? "FINAL" : "8:42 · 2H";
  if (state.tab === "flow") return `${pageIntro("Live · Flow", "Runs, leverage, and timeout windows", "Every change is attached to current score, clock, and possession.")}${plane("Game flow","Simulated feed",svgLine([0,4,-2,7,3,11,8,5],["Tip","16:00","12:00","8:00","Half","16:00","12:00","Now"],{label:"Simulated live margin"}),"live-chart-plane")}<div class="live-event-stream"><article><time>9:14</time><strong>${team.shortName} 7–0 run</strong><p>Two paint touches, one corner three, opponent timeout.</p></article><article><time>8:42</time><strong>Lineup change</strong><p>${team.roster.slice(0,5).map(p=>p.name.split(" ").at(-1)).join(" · ")}</p></article></div>`;
  if (state.tab === "four-factors") return `${pageIntro("Live · Four factors", "The possession battle now", "Live values remain sample-aware; season baselines stay visible but separate.")}<div class="factor-board">${[["eFG%",57.4,49.2],["TOV%",12.8,18.6],["OREB%",31.6,24.1],["FT rate",28.2,21.7]].map(([label,left,right])=>`<article><span>${label}</span><strong>${left}</strong><i><b style="--left:${left}%;--right:${right}%"></b></i><strong>${right}</strong></article>`).join("")}</div>`;
  if (state.tab === "tempo") return `${pageIntro("Live · Tempo", "Are we playing the game we intended?", "Possession pace, shot-clock entry, and transition frequency update together.")}<section class="tempo-stage"><div class="tempo-dial"><i style="--tempo:67%"></i><strong>72.8</strong><span>projected possessions</span></div><div class="tempo-notes"><article><span>Early offense</span><strong>21%</strong><small>+4 pts above season rate</small></article><article><span>Average shot time</span><strong>13.2s</strong><small>1.4 seconds faster</small></article><article><span>Transition efficiency</span><strong>1.28</strong><small>8 tracked possessions</small></article></div></section>`;
  if (state.tab === "shot-chart") return shotMap({...team,shots:{attempts:46,makes:25,pct:54}});
  if (state.tab === "players") return `${pageIntro("Live · Players", "Workload, fouls, and current impact", "Box-score production is not medical availability or assignment tracking.")}${plane("Current game rotation","Live box score",team.roster.slice(0,7).map((player,index)=>`<div class="live-player-row"><span>${player.name}</span><strong>${12+index*2} min</strong><b>${Math.max(2,Math.round(player.ppg*.62-index))} pts</b><small>${index%4} fouls</small></div>`).join(""),"live-player-plane")}`;
  if (state.tab === "wars") return `${pageIntro("Live · WARS", "Win-added response signals", "WARS is a simulated decision-support layer in this prototype; it is never presented as observed truth.")}<div class="wars-board">${team.roster.slice(0,5).map((player,index)=>`<article><span>${index+1}</span><strong>${player.name}</strong><b>${signed(.9-index*.18)}</b><small>live impact estimate</small></article>`).join("")}</div>`;
  if (state.tab === "ai-coach") return `${pageIntro("Live · AI coach", "Three decisions, each tied to current evidence", "Eddie uses basketball language, takes a position, and names what would change the recommendation.")}<div class="coach-alerts"><article><span>Rotation</span><h3>Keep the two-handler group through the next dead ball.</h3><p>Turnover rate has dropped to 9.8% across six possessions with both creators on the floor.</p><button type="button" data-evidence-title="Two-handler recommendation" data-evidence-body="6 live possessions · 9.8% turnover rate · +7 scoring margin. Small sample; next dead ball is the review point.">Why Eddie thinks this</button></article><article><span>Defense</span><h3>Tag the weak-side roller earlier.</h3><p>The opponent has created four paint touches from empty-corner ball screens in the last five trips.</p><button type="button" data-evidence-title="Weak-side tag" data-evidence-body="4 paint touches on 5 recent possessions · empty-corner ball-screen family · simulated live feed.">Inspect possessions</button></article></div>`;
  return `<section class="live-scoreboard"><div><span>Opponent</span><strong>${score[1]}</strong><small>4 timeouts</small></div><p><b>${clock}</b><span>Simulated live state</span><i>${team.shortName} ball</i></p><div class="selected"><span>${team.shortName}</span><strong>${score[0]}</strong><small>3 timeouts</small></div></section><div class="live-strip">${metric("Run","7–0","Simulated last 2:18","good")}${metric("Possessions","51","Simulated sample")}${metric("Lead changes","8","Simulated game")}${metric("Paint","28–20","Simulated scoring edge","good")}${metric("Turnovers","7–10","Simulated possession edge","good")}</div>${plane("What the bench needs now","Eddie decision · simulation",`<p class="large-read">Stay in the two-handler group until the opponent changes the ball-screen coverage. The simulated unit has created six straight paint-or-kick outcomes without a live-ball turnover.</p><button class="text-button" type="button" data-tab-link="ai-coach">Open AI coach →</button>`,"eddie-plane")}`;
}

export function renderLive(state, team) {
  if (!state.liveState || state.liveState === "idle") return `${pageIntro("Live statcast", "What does the bench need to know right now?", "Scoreboard and state first; deeper intelligence below only after a verified feed.", `<label class="simulation-picker"><span>Prototype state</span><select data-live-state><option value="idle" selected>Idle</option><option value="pregame">Pregame</option><option value="live">Live simulation</option><option value="postgame">Postgame</option></select></label>`)}${emptyState("No live game", "No upcoming games are scheduled for this selected-team fixture.", `<button class="quiet-button" type="button" data-route-page="games">Review completed games</button>`)}`;
  if (state.liveState === "pregame") return `${pageIntro("Live statcast", "Pregame connection check", "The game exists; the live feed has not started.", `<label class="simulation-picker"><span>Prototype state</span><select data-live-state><option value="idle">Idle</option><option value="pregame" selected>Pregame</option><option value="live">Live simulation</option><option value="postgame">Postgame</option></select></label>`)}<section class="pregame-countdown"><p>Tip in</p><strong>00:18:42</strong><span>Opponent · home · feed heartbeat pending</span><div><i class="ready">Game ID</i><i class="ready">Roster</i><i>Clock feed</i><i>Availability</i></div></section>`;
  return `<div class="simulation-banner"><span>Simulated ${state.liveState} state</span><label>Prototype state<select data-live-state><option value="idle">Idle</option><option value="pregame">Pregame</option><option value="live" ${state.liveState==="live"?"selected":""}>Live simulation</option><option value="postgame" ${state.liveState==="postgame"?"selected":""}>Postgame</option></select></label></div>${simulatedLive(team,state)}`;
}

const PLAYBOOK_SETS = [
  { id:"horns-twist", side:"offense", name:"Horns twist", family:"Horns", cue:"Elbow catch · weakside twist", use:"Primary creator + shooting 5", read:"Reject if the nail defender top-locks the lift.", counter:"Flow directly into empty-corner ball screen.", accent:"01" },
  { id:"zoom-exit", side:"offense", name:"Zoom exit", family:"Zoom", cue:"Wide pin · handoff · ghost", use:"Movement shooter", read:"Turn the corner when the big sits below the level.", counter:"Back-cut the top lock and hit the 5 at the nail.", accent:"02" },
  { id:"delay-chicago", side:"offense", name:"Delay Chicago", family:"5-out", cue:"Delay entry · pindown · DHO", use:"Two-handler group", read:"Keep the second side empty until the handoff declares coverage.", counter:"Slip the pindown against switches.", accent:"03" },
  { id:"blue-switch", side:"defense", name:"Blue switch", family:"Switch", cue:"1–4 switch · 5 at level", use:"Closing lineup", read:"Peel the guard out of the post mismatch on the first flight pass.", counter:"Scram before the entry, not after the catch.", accent:"04" },
  { id:"ice-weak", side:"defense", name:"ICE weak", family:"Contain", cue:"Down the side · low man early", use:"Base man coverage", read:"No middle. The tag owns the roller until the big recovers.", counter:"Veer the guard onto the pop when the 5 fades.", accent:"05" },
  { id:"match-23", side:"defense", name:"2–3 matchup", family:"Change-up", cue:"Match first pass · bump cutters", use:"After timeout / foul protection", read:"The wing takes the first cutter through; the middle stays home.", counter:"Fan back to man on the second reversal.", accent:"06" }
];

function playDiagram(play) {
  const offense = play.side === "offense";
  return `<svg class="court-diagram" viewBox="0 0 560 350" role="img" aria-label="${escapeHtml(play.name)} teaching diagram">
    <defs><marker id="arrow-${play.id}" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="currentColor"/></marker></defs>
    <rect x="15" y="15" width="530" height="320" rx="24" class="court-floor"/><path d="M150 335A130 130 0 0 1 410 335" class="court-mark"/><rect x="220" y="15" width="120" height="155" class="court-mark"/><circle cx="280" cy="63" r="31" class="court-mark"/><path d="M266 34h28M280 34v-13" class="court-mark"/>
    ${[[1,280,292],[2,126,238],[3,434,238],[4,220,132],[5,340,132]].map(([label,x,y],index)=>`<g class="diagram-player ${offense?"selected":"defender"}"><circle cx="${x}" cy="${y}" r="20"/><text x="${x}" y="${y+5}" text-anchor="middle">${label}</text></g>`).join("")}
    ${offense
      ? `<path d="M280 270C250 230 245 182 220 153" class="diagram-route primary" marker-end="url(#arrow-${play.id})"/><path d="M126 216C170 202 190 165 218 142" class="diagram-route" marker-end="url(#arrow-${play.id})"/><path d="M434 216C390 196 375 165 342 141" class="diagram-route" marker-end="url(#arrow-${play.id})"/><path d="M340 114C325 90 305 82 282 78" class="diagram-route screen"/>`
      : `<path d="M126 238L205 150L280 292L355 150L434 238" class="diagram-route primary"/><path d="M220 132Q280 95 340 132" class="diagram-route screen"/><circle cx="280" cy="214" r="68" class="coverage-halo"/>`}
    <g class="diagram-ball"><circle cx="300" cy="280" r="7"/><path d="M295 280h10M300 275v10"/></g>
  </svg>`;
}

export function renderPlaybook(state, team) {
  const requestedSide = state.tab === "defense" ? "defense" : state.tab === "offense" ? "offense" : "offense";
  const visibleSets = PLAYBOOK_SETS.filter((play) => play.side === requestedSide);
  const selected = visibleSets[0];
  const personnel = team.roster.slice(0,5);
  return `${pageIntro(state.tab === "overview" ? "Playbook" : `Playbook · ${requestedSide}`, state.tab === "overview" ? "Turn system identity into something the floor can teach" : requestedSide === "offense" ? "Teach the action, the trigger, and the counter" : "Make every coverage call carry an adjustment rule", "A judgeable system-template layer is shown below. Staff-authored sets, linked clips, and effectiveness samples remain owned by the selected program.", `<strong>${PLAYBOOK_SETS.length}</strong><span>system templates</span>`)}
    ${state.tab === "overview" ? `<section class="system-read"><p class="eyebrow accent">Eddie's read on ${team.shortName}</p><h2>Multiple creators. Spacing that keeps the second side alive. Man principles with selective switching.</h2><p>The identity lens comes from staff preferences and selected-team production. It does not overwrite tagged film.</p><div><span>Balanced tempo</span><span>Spacing & rim</span><span>Two-handler close</span><span>Man / switch change-up</span></div><button class="text-button" type="button" data-route-page="settings" data-tab="coaching">Adjust coaching identity →</button></section>` : ""}
    <section class="playbook-command visual-plane">
      <div class="playbook-stage"><header><div><span class="demo-data-badge">System template · not staff-saved</span><p class="eyebrow accent">${selected.family}</p><h3>${selected.name}</h3><p>${selected.cue}</p></div><button class="quiet-button" type="button" data-toast="The drawing editor is represented in this frontend prototype.">Edit on board</button></header>${playDiagram(selected)}<footer><span><b>Trigger</b>${selected.cue}</span><span><b>Best use</b>${selected.use}</span></footer></div>
      <aside class="playbook-library"><header><p class="eyebrow accent">Template library</p><h3>${requestedSide === "offense" ? "Offensive actions" : "Defensive calls"}</h3></header>${visibleSets.map((play,index)=>`<button class="play-card ${index===0?"is-selected":""}" type="button" data-evidence-title="${escapeHtml(play.name)}" data-evidence-body="${escapeHtml(`${play.cue}. Primary read: ${play.read} Counter: ${play.counter}`)}"><span class="set-thumb">${play.accent}</span><span><strong>${play.name}</strong><small>${play.family} · ${play.use}</small></span><i>→</i></button>`).join("")}<button class="primary-button" type="button" data-toast="Create-set persistence requires the production playbook service.">Create staff set</button></aside>
    </section>
    <div class="teaching-grid"><article class="teaching-card"><span>01 · Primary read</span><h3>${selected.read}</h3><p>Teach the first decision before adding optionality.</p></article><article class="teaching-card"><span>02 · Counter</span><h3>${selected.counter}</h3><p>The counter belongs to the same language as the base action.</p></article><article class="teaching-card"><span>03 · Personnel</span><h3>${selected.use}</h3><p>Assign jobs from the selected roster, not generic position labels.</p></article></div>
    <section class="personnel-strip ledger-plane"><header><p class="eyebrow accent">Suggested teaching group</p><h3>${team.shortName} personnel</h3></header>${personnel.map((player,index)=>`<button type="button" data-route-page="player" data-player-id="${player.id}"><span class="media-monogram">${player.name.split(" ").map(p=>p[0]).slice(0,2).join("")}</span><span><strong>${index+1} · ${player.name}</strong><small>${player.pos} · ${player.ppg.toFixed(1)} PPG · ${player.apg.toFixed(1)} APG</small></span></button>`).join("")}</section>
    <section class="film-strip"><article><span class="demo-data-badge">Film link slot</span><strong>Butler · second-half spacing</strong><small>Attach the official game source and tagged possession range.</small><button type="button" data-route-page="game-detail" data-game-id="3423675696">Open game →</button></article><article><span class="demo-data-badge">Teaching note</span><strong>Freeze the weak-side tag</strong><small>Coach-owned annotation and voiceover live with the set.</small><button type="button" data-toast="Teaching-note creation requires production persistence.">Add note →</button></article><article><span class="demo-data-badge">Effectiveness slot</span><strong>Sample-aware outcomes</strong><small>Usage, efficiency, turnover rate, and coverage response belong here after tagged possessions connect.</small><button type="button" data-evidence-title="Effectiveness contract" data-evidence-body="Every set needs possession count, opponent context, coverage, lineup, clock, result, and video linkage before effectiveness can be compared.">Inspect method →</button></article></section>`;
}

function reportOverview(team) {
  const latest = team.games[0];
  const activity = team.games.length ? `<div class="report-timeline">${team.games.slice(0,5).map((game)=>`<button type="button" data-route-page="game-detail" data-game-id="${game.id}"><time>${game.date}</time><span><strong>${game.opponent}</strong><small>Eligible game input · ${game.result} ${game.team}-${game.opp}</small></span><b>Source row</b></button>`).join("")}</div>` : emptyState("No report inputs in this fixture", "Completed selected-team games will populate the report desk.");
  return `${pageIntro("Reports", "Turn evidence into a staff packet", "This prototype demonstrates the report desk and source drill-downs. Generated report objects, reruns, depth controls, and exports remain production integrations.")}<section class="report-brief"><article><span>Latest game input</span><h3>${latest ? `${latest.opponent} · ${latest.result} ${latest.team}-${latest.opp}` : "No game input"}</h3><button type="button" ${latest ? `data-route-page="game-detail" data-game-id="${latest.id}"` : `data-toast="A verified game is required."`}>Open game source →</button></article><article><span>Acquisition input</span><h3>${team.portal[0]?.name || "No acquisition source row"}</h3><button type="button" ${team.portal[0] ? `data-route-page="prospect" data-prospect-id="${team.portal[0].id}"` : `data-toast="No selected-team acquisition is covered."`}>Review source profile →</button></article><article><span>Next opponent</span><h3>Not scheduled in current coverage</h3><button type="button" data-toast="Scout packet waits for a verified opponent.">Build scout packet →</button></article></section>${plane("Available report inputs","Report desk",activity,"report-plane","Rows open their governed source until a report object exists; they are not mislabeled as completed reports.")}`;
}

function reportList(team,type) {
  const rows = type === "games" ? team.games.map((game)=>({id:game.id,title:`${game.location === "Home" ? "vs" : "@"} ${game.opponent}`,meta:`${game.date} · ${game.result} ${game.team}-${game.opp}`,value:signed(game.team-game.opp),page:"game-detail"}))
    : type === "players" ? team.roster.map((player)=>({id:player.id,title:player.name,meta:`${player.pos} · #${player.number}`,value:`${player.ppg.toFixed(1)} PPG`,page:"player"}))
    : type === "scouting" ? team.games.map((game)=>({id:game.id,title:game.opponent,meta:`${game.location} meeting · ${game.result === "W" ? "Won" : "Lost"} last`,value:"Scout",page:"game-detail"}))
    : team.portal.map((prospect)=>({id:prospect.id,title:prospect.name,meta:`${prospect.pos} · ${prospect.school}`,value:`ZX ${prospect.zx}`,page:"prospect"}));
  return `${pageIntro(`Reports · ${type}`, type === "games" ? "Game report inputs" : type === "players" ? "Player report inputs" : type === "scouting" ? "Opponent scouting inputs" : "Prospect / acquisition inputs", "Choose a governed source row for the staff packet you intend to build.", `<strong>${rows.length}</strong><span>source rows</span>`)}${rows.length ? `<section class="report-index data-plane">${rows.map((row)=>`<button type="button" data-route-page="${row.page}" data-${row.page === "player" ? "player" : row.page === "prospect" ? "prospect" : "game"}-id="${row.id}"><span class="report-glyph">↗</span><span><strong>${row.title}</strong><small>${row.meta} · report object not connected</small></span><b>${row.value}</b><i>Open source →</i></button>`).join("")}</section>` : emptyState("No report inputs in this selected-team view", "The report desk does not substitute another team's activity.")}`;
}

export function renderReports(state, team) {
  if (state.tab && state.tab !== "overview") return reportList(team,state.tab);
  return reportOverview(team);
}

const ADVANCED_MCB_COHORT = [
  {name:"Milan Momcilovic",pos:"F",conference:"Big 12",g:37,usage:21.3,ts:69.8,ortg:139.8,porpag:5.5,ws:6.4,comp:99},
  {name:"DeSean Goode",pos:"F",conference:"Horizon",g:32,usage:20.1,ts:72.0,ortg:139.0,porpag:5.2,ws:5.3,comp:98},
  {name:"Bruce Thornton",pos:"G",conference:"Big Ten",g:34,usage:23.6,ts:67.0,ortg:139.1,porpag:7.2,ws:7.4,comp:98},
  {name:"Ven-Allen Lubin",pos:"F",conference:"ACC",g:34,usage:19.0,ts:70.7,ortg:142.0,porpag:4.7,ws:4.7,comp:98},
  {name:"Oscar Cluff",pos:"C",conference:"Big Ten",g:39,usage:17.8,ts:70.4,ortg:146.2,porpag:4.2,ws:5.5,comp:98},
  {name:"Cameron Boozer",pos:"F",conference:"ACC",g:38,usage:29.8,ts:66.3,ortg:134.8,porpag:7.7,ws:10.6,comp:98},
  {name:"Yaxel Lendeborg",pos:"F",conference:"Big Ten",g:40,usage:20.3,ts:65.6,ortg:141.0,porpag:5.4,ws:8.0,comp:98},
  {name:"Rashaud Marshall",pos:"F",conference:"ASUN",g:31,usage:22.2,ts:68.1,ortg:135.3,porpag:5.1,ws:5.1,comp:98},
  {name:"Donovan Atwell",pos:"G",conference:"Big 12",g:34,usage:15.1,ts:68.4,ortg:143.9,porpag:4.8,ws:4.5,comp:98},
  {name:"Jack Karasinski",pos:"F",conference:"ASUN",g:30,usage:31.4,ts:70.3,ortg:133.6,porpag:7.0,ws:4.3,comp:98}
];

export function renderAdvanced(state, team) {
  if (team.sport === "wcb") return `${pageIntro("Advanced · WCB", "Team context without unsupported possession claims", "The deployed WCB contract currently supports a 105-team scoring landscape. Player usage-efficiency and possession-adjusted ORtg, DRtg, and pace remain MCB-only until their source adapter is complete.", `<strong>105</strong><span>team landscape</span>`)}<section class="advanced-command editorial-surface"><span class="demo-data-badge">WCB contract boundary</span><h2>${team.name} stays visible; unsupported player analytics do not.</h2><p>Use points for, points against, scoring differential, schedule context, and selected-team player production. ZoneX should never backfill missing WCB possession metrics with men's data.</p></section>${plane("Selected-team profile","Supported WCB context",`<div class="cohort-summary">${metric("Record",`${team.record.wins}-${team.record.losses}`,"Selected season")}${metric("Scoring margin",signed(team.seasonMargin),"Per game · selected fixture","good")}${metric("Player rows",String(team.roster.length),"Selected-team coverage")}${metric("Possession ratings","Not connected","ORtg / DRtg / pace remain unresolved","muted")}</div>`,"visual-plane")}`;
  const cohort = ADVANCED_MCB_COHORT;
  const usageMedian = medianValue(cohort.map((player) => player.usage));
  const tsMedian = medianValue(cohort.map((player) => player.ts));
  const localLeader = [...team.roster]
    .filter((player) => player.mpg >= 20 && player.gp >= 20)
    .sort((a,b) => (b.ppg * 3 + b.apg * 5 + b.rpg * 2 + b.shotQuality * .4) - (a.ppg * 3 + a.apg * 5 + a.rpg * 2 + a.shotQuality * .4))[0]
    || [...team.roster].sort((a,b)=>b.mpg-a.mpg)[0];
  const x = (usage)=>Math.max(7,Math.min(93,((usage-14)/(33-14))*86+7));
  const y = (ts)=>Math.max(8,Math.min(88,88-((ts-64)/(73-64))*78));
  return `${pageIntro("Advanced", "Explore the represented MCB sample without turning it into a ranking", "Raw usage, efficiency, and production context remain inspectable. Eligibility, opponent adjustment, identity reconciliation, and formula versioning must clear before ZoneX publishes rank or percentile.", `<strong>${cohort.length}</strong><span>represented reference rows · not a national rank</span>`)}
    <section class="advanced-command"><div><span class="demo-data-badge">Represented cohort snapshot</span><p class="eyebrow accent">National context</p><h2>Who combines real usage with strong scoring efficiency?</h2><p>Ten reference rows · usage rate versus true shooting · no ordinal rank.</p></div><div class="metric-pickers"><label><span>X axis</span><select aria-label="Advanced chart X axis" data-advanced-axis="x"><option value="usage" selected>Usage rate</option><option value="porpag">PORPAG</option><option value="ws">Win shares</option></select></label><label><span>Y axis</span><select aria-label="Advanced chart Y axis" data-advanced-axis="y"><option value="ts" selected>True shooting</option><option value="ortg">Offensive rating</option></select></label></div></section>
    <div class="nil-disclosure"><strong>Ranking gate is active</strong><p>This fixture does not include participation-weighted schedule strength, opponent defensive quality, eligibility thresholds, canonical player reconciliation, defensive availability, or a versioned composite formula. The surface therefore supports exploration—not rank.</p><span>Raw values represented · rank withheld</span></div>
    <div class="advanced-hero-grid">
      <section class="advanced-scatter data-plane visual-plane"><header><div><p class="eyebrow accent">Usage–efficiency curve</p><h3>Represented player sample</h3><p>Raw reference rows from the audited Advanced surface.</p></div><div class="filter-chips" aria-label="Advanced position filters"><button class="is-selected" type="button" aria-pressed="true">All positions</button><button type="button" aria-pressed="false">Guards</button><button type="button" aria-pressed="false">Wings</button><button type="button" aria-pressed="false">Bigs</button></div></header><div class="scatter-field"><span class="median-x" data-advanced-median-line="x"></span><span class="median-y" data-advanced-median-line="y"></span><span class="quadrant-label q1">High load · high efficiency</span><span class="quadrant-label q2">Selective efficiency</span>${cohort.map((player)=>`<button type="button" class="scatter-dot national-peer" style="--x:${x(player.usage)}%;--y:${y(player.ts)}%" data-pos="${player.pos.toLowerCase()}" data-usage="${player.usage}" data-ts="${player.ts}" data-ortg="${player.ortg}" data-porpag="${player.porpag}" data-ws="${player.ws}" data-evidence-title="${escapeHtml(player.name)} · represented cohort" data-evidence-body="${escapeHtml(`${player.conference} · ${player.g} G · ${player.usage.toFixed(1)} usage · ${player.ts.toFixed(1)} TS% · ${player.ortg.toFixed(1)} ORtg. Represented snapshot; no SOS-adjusted rank.`)}" aria-label="Inspect ${escapeHtml(player.name)} represented cohort row"><i>${player.name.split(" ").map(p=>p[0]).slice(0,2).join("")}</i><strong>${player.name}</strong><small>${player.usage.toFixed(1)} USG · ${player.ts.toFixed(1)} TS</small></button>`).join("")}<b class="axis-y" data-axis-label="y">True shooting →</b><b class="axis-x" data-axis-label="x">Usage rate →</b></div><footer class="cohort-summary" data-advanced-summary><span><strong data-advanced-visible-count>${cohort.length}</strong><small>visible represented rows</small></span><span><strong data-advanced-median-value="x">${numericOrDash(usageMedian,1)}</strong><small data-advanced-median-label="x">median Usage rate in sample</small></span><span><strong data-advanced-median-value="y">${numericOrDash(tsMedian,1,"%")}</strong><small data-advanced-median-label="y">median True shooting in sample</small></span></footer></section>
      <aside class="data-plane visual-plane local-role-profile"><header><span class="demo-data-badge">Selected-team evidence</span><p class="eyebrow accent">${team.shortName} observed leader</p><h3>${localLeader?.name || "No covered player"}</h3><p>Observed selected-team values remain in their original units; no mixed-unit radar or national percentile is inferred.</p></header>${localLeader ? `<div class="metric-ledger compact-local-ledger">${metric("PPG",localLeader.ppg.toFixed(1),`${localLeader.gp} GP`)}${metric("APG",localLeader.apg.toFixed(1),"Observed per game")}${metric("RPG",localLeader.rpg.toFixed(1),"Observed per game")}${metric("MPG",localLeader.mpg.toFixed(1),"Observed workload")}${metric("Shot quality",numericOrDash(localLeader.shotQuality,1),"Fixture-derived")}</div>` : emptyState("No selected-team player row", "Connect a governed roster sample.")}<button class="text-button" type="button" ${localLeader?`data-route-page="player" data-player-id="${localLeader.id}"`:"disabled"}>Open selected-team profile →</button></aside>
    </div>
    ${plane("Advanced reference values","Represented MCB snapshot",`<div class="table-scroll"><table class="data-table"><thead><tr><th>Player</th><th>Pos</th><th>Conference</th><th>G</th><th>Usage</th><th>TS%</th><th>ORtg</th><th>PORPAG</th><th>WS</th></tr></thead><tbody>${cohort.map((player)=>`<tr><td><strong>${player.name}</strong></td><td>${player.pos}</td><td>${player.conference}</td><td>${player.g}</td><td>${player.usage.toFixed(1)}</td><td>${player.ts.toFixed(1)}</td><td>${player.ortg.toFixed(1)}</td><td>${player.porpag.toFixed(1)}</td><td>${player.ws.toFixed(1)}</td></tr>`).join("")}</tbody></table></div>`,"advanced-table ledger-plane","Reference rows mirror audited raw values. No rank, percentile, or composite is published until eligibility, schedule strength, formula version, and freshness are governed.")}`;
}

export function renderNews(state, team) {
  if (state.tab === "social") {
    const selectedSport = team.sport.toUpperCase();
    const accounts = SOCIAL_ACCOUNTS.filter(([,meta]) => meta.includes(selectedSport));
    return `${pageIntro("News · Social", `Follow the accounts that move ${selectedSport} decisions`, "The directory is isolated to the selected sport and remains separate from sourced staff news.", `<strong>${accounts.length}</strong><span>${selectedSport} curated accounts</span>`)}<section class="social-radar"><div><header><span>${selectedSport}</span><strong>${accounts.length} accounts</strong></header>${accounts.map(([name,meta])=>`<article><span class="media-monogram">${name.split(" ").map(p=>p[0]).slice(0,2).join("")}</span><div><strong>${name}</strong><small>${meta}</small></div><button type="button" data-toast="External social-profile linking belongs to the production news service.">Open ↗</button></article>`).join("")}</div></section>`;
  }
  const news = team.news;
  if (!news.length) return `${pageIntro("News", "What external signal should staff care about today?", `No ${team.sport.toUpperCase()} selected-team stories are represented in this fixture. The page will not borrow another sport's briefing.`)}<section class="editorial-surface"><span class="demo-data-badge">Sport boundary active</span><h2>No selected-team stories cleared the briefing threshold.</h2><p>Open Social to review the curated basketball radar while the selected-team news feed is unresolved.</p><button class="primary-button" type="button" data-secondary-tab="social">Open social radar</button></section>`;
  return `${pageIntro("News", "What external signal should staff care about today?", "Image-first briefing, materiality, staff consequence, and recommended action remain explicit. Stories are ranked only inside the selected team and sport.", `<strong>${news.length}</strong><span>material stories · ${news.filter((story)=>story.image).length} image-backed</span>`)}
    <section class="news-visual-grid">${news.map((story,index)=>`<article class="story-card ${index===0?"is-featured":""} ${index===3?"is-wide":""}"><div class="story-image">${story.image?`<img src="${escapeHtml(story.image)}" alt="Basketball editorial image for ${escapeHtml(story.title)}" loading="${index===0?"eager":"lazy"}" referrerpolicy="no-referrer"/>`:""}</div><div><span class="story-source"><span class="media-monogram">${story.source.split(/\s+/).map(p=>p[0]).slice(0,2).join("")}</span>${story.source} · ${story.date}</span><h${index===0?"2":"3"}>${story.title}</h${index===0?"2":"3"}><p>${index===0?"Why this matters now: ":"Staff consequence: "}${story.action || "Review the selected-team impact before changing a board or role assumption."}</p><div class="impact-chips"><span class="is-material">${story.materiality}% material</span><span>${story.tag}</span><span>${story.horizon || "Current"}</span></div><button class="text-button" type="button" data-toast="The production feed opens the governed source URL in a new tab.">Open source story ↗</button></div></article>`).join("")}</section>
    <section class="editorial-surface news-briefing-read"><span class="demo-data-badge">Eddie staff briefing</span><p class="eyebrow">Cross-signal read</p><h2>Roster movement and staff identity are one decision chain, not two news categories.</h2><p>Before ${team.shortName} scores portal fit, confirm the incoming staff's role language. Then re-rank only the targets whose translated role still solves a real roster need.</p><div class="impact-chips"><span>Roster architecture</span><span>Staff identity</span><span>Portal translation</span></div><button class="primary-button" type="button" data-route-page="eddie">Ask Eddie to brief the staff</button></section>`;
}

export function renderHistory(state, team) {
  const seasons = [{season:team.season,w:team.record.wins,l:team.record.losses,margin:team.seasonMargin}];
  const historicalGames = team.games.length ? `<div class="result-list">${team.games.map((game)=>`<button type="button" data-route-page="game-detail" data-game-id="${game.id}">${statusDot(game.result)}<span><strong>${game.opponent}</strong><small>${game.date} · ${game.location}</small></span><b>${game.team}-${game.opp}</b></button>`).join("")}</div>` : emptyState("No historical game fixture", "This demo view stays selected-team specific.");
  return `${pageIntro("Demo-only · History", "Program timeline", "Only the selected-season fixture is rendered. Prior seasons remain unresolved instead of being invented.", `<strong>${team.record.wins}-${team.record.losses}</strong><span>${team.season} record</span>`)}<section class="history-river">${seasons.map((row)=>`<article class="current"><time>${row.season}</time><span><strong>${row.w}-${row.l}</strong><small>${signed(row.margin)} scoring margin</small></span><i style="--height:${Math.max(18,45+row.margin*6)}px"></i></article>`).join("")}</section>${plane("Longitudinal program history","Coverage gap",emptyState("Prior-season rows are not connected", "Production should hydrate this demo-only view from governed team-season records. The current fixture does not fabricate the missing seasons."),"history-games")}${plane("Historical games","Selected season",historicalGames,"history-games")}`;
}

export function renderCoverage(state, team) {
  const features = [["Schedule / results",team.games.length > 0,`${team.games.length} covered rows`],["News",team.news.length > 0,`${team.news.length} covered stories`],["Player season",team.roster.length > 0,`${team.roster.length} covered rows`],["Shot totals",Number(team.shots?.attempts) > 0,`${team.shots?.attempts || 0} covered attempts`],["Shot coordinates",false,"Selected-team XY event join required"],["Portal targets",team.portal.length > 0,`${team.portal.length} fixture targets`],["Plays",false,"Play-by-play adapter required"],["Availability",false,"Staff or authoritative source required"],["Roster status",false,"Return / departure source required"]];
  const covered = features.filter(([,ready])=>ready).length;
  const sources = features.map(([source,ready,detail])=>[source,ready?"represented":"missing",detail,ready?"Row present":"Unresolved"]);
  return `${pageIntro("Demo-only · Coverage", "Selected-context coverage, without fictional freshness", "This ledger derives from rows actually present in the local selected-team fixture.", `<strong>${covered} / ${features.length}</strong><span>represented contracts</span>`)}<section class="coverage-hero"><div><span class="freshness-pulse"></span><div><p class="eyebrow accent">Fixture coverage</p><h2>${covered} selected-context contracts are represented.</h2><p>${features.length-covered} remain explicit gaps; represented means a row exists—not that it is complete or fresh.</p></div></div><dl><div><dt>Selected team</dt><dd>${team.shortName}</dd></div><div><dt>Sport</dt><dd>${team.sport.toUpperCase()}</dd></div><div><dt>Unresolved</dt><dd>${features.length-covered}</dd></div></dl></section>${plane("Active source contracts","Coverage ledger",`<div class="coverage-table">${sources.map(([source,status,detail,role])=>`<article><span class="source-state ${status === "represented" ? "partial" : status}">${status}</span><strong>${source}</strong><small>${role}</small><b>${detail}</b></article>`).join("")}</div>`,"coverage-plane")}${plane(`Coverage for ${team.name}, ${team.season}`,"Team × feature",`<div class="feature-matrix">${features.map(([label,ready,detail])=>`<article class="${ready?"ready":"missing"}"><span>${ready?"✓":"—"}</span><strong>${label}</strong><small>${ready?detail:"Unresolved"}</small></article>`).join("")}</div>`,"feature-plane")}`;
}

function eddieSuggestions(team) {
  return [
    `What has been ${team.shortName}'s biggest offensive weakness over the last eight games?`,
    "Which five-player group gives us the best half-court scoring balance?",
    "Which players carry the highest workload risk?",
    "What roster need should we prioritize this offseason?"
  ];
}

export function renderEddie(state, team) {
  const messages = state.messages || [];
  return `
    <section class="eddie-shell ${messages.length ? "has-messages" : ""}">
      <aside class="conversation-rail"><header><span>Conversation history</span><button type="button" data-new-chat>＋</button></header><p>Conversations stay isolated by selected team, sport, season, and signed-in user.</p>${messages.length ? `<button class="is-selected" type="button"><strong>Current analysis</strong><small>${team.shortName} · ${team.season}</small></button>` : `<div class="conversation-empty">Saved history appears here when the Eddie API returns it.</div>`}</aside>
      <div class="chat-stage">
        ${messages.length ? `<div class="chat-log" aria-live="polite">${messages.map((message)=>`<article class="chat-message ${message.role}"><span>${message.role === "user" ? "You" : "Eddie"}</span><div>${escapeHtml(message.text).replaceAll("\n","<br>")}${message.sources ? `<footer>${message.sources.map((source)=>`<button type="button" data-evidence-title="${source}" data-evidence-body="Selected-team prototype evidence used for this analytical response.">${source}</button>`).join("")}</footer>` : ""}</div></article>`).join("")}</div>` : `<div class="chat-welcome"><span class="eddie-mark">✣</span><p class="eyebrow accent">Selected-team basketball analyst</p><h2>What should we solve for ${team.shortName}?</h2><p>Eddie combines verified team, player, game, recruiting, and play-by-play evidence into a decision—not a box-score restatement.</p><div class="suggestion-list">${eddieSuggestions(team).map((question)=>`<button type="button" data-suggestion="${escapeHtml(question)}">${question}</button>`).join("")}</div></div>`}
        <form class="eddie-composer" data-eddie-form><textarea name="question" aria-label="Ask Eddie a question" placeholder="Ask Eddie about your team, players, games, recruiting, or roster…" rows="3"></textarea><div><span>${team.name} · ${team.sport.toUpperCase()} · ${team.season}</span><button type="submit">Send ↑</button></div></form>
      </div>
    </section>`;
}

function settingsProfile(team) {
  return `${pageIntro("Settings · Profile", "Account and selected-team identity", "Profile identity and team context are editable without conflating access permissions.")}<form class="settings-form" data-demo-form><div class="avatar-editor"><span>AD</span><div><strong>Anthony Denkinger</strong><button type="button" data-toast="Photo selection is simulated.">Change photo</button></div></div><div class="form-grid"><label>First name<input value="Anthony" /></label><label>Last name<input value="Denkinger" /></label><label>Email<input type="email" value="coach@zonex.local" /></label><label>Role<select><option>Head Coach</option><option>Assistant</option><option>Director of Basketball Ops</option><option>Analyst</option></select></label></div><button class="primary-button" type="submit">Save changes</button></form>`;
}

function settingsCoaching() {
  return `${pageIntro("Settings · Coaching identity", "Teach Eddie how your staff sees basketball", "Preferences guide prioritization; they do not overwrite observed evidence.")}<section class="settings-form coaching-settings" data-demo-form><fieldset><legend>Pace</legend><div class="choice-grid"><button type="button">Controlled</button><button class="is-selected" type="button">Balanced</button><button type="button">Up-tempo</button></div></fieldset><fieldset><legend>Offensive identity</legend><div class="choice-grid"><button class="is-selected" type="button">Spacing & rim</button><button type="button">Inside / post</button><button type="button">Balanced</button></div></fieldset><fieldset><legend>Defensive scheme</legend><div class="choice-grid"><button class="is-selected" type="button">Man</button><button type="button">Zone</button><button type="button">Switch / aggressive</button></div></fieldset><fieldset><legend>Optimize for</legend><div class="choice-grid"><button type="button">Next game</button><button type="button">Player development</button><button class="is-selected" type="button">Recruiting / roster</button></div></fieldset><button class="primary-button" type="button" data-toast="Coaching identity saved in prototype state.">Save coaching identity</button></section>`;
}

function settingsGeneric(tab, team) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.localStorage.getItem("zonex-reduce-motion") === "true";
  const content = {
    notifications: ["Notifications", [["Live-game decision alerts",true],["Portal target movement",true],["New report ready",true],["Data coverage degradation",true],["Team news briefing",false],["Weekly development summary",false]]],
    team: ["Team & roles", [[`Selected team · ${team.name}`,true],["Invite staff members",false],["Manage workspace roles",false],["Demo all-team access",false]]],
    appearance: ["Appearance", [["Follow system theme",false],["Dark analytical workspace",false],["Comfortable density",true],["Reduce motion",reduceMotion]]],
    data: ["Data & privacy", [["Selected-team data boundary",true],["Export account data",false],["API access",false],["Conversation retention",true]]],
    security: ["Security", [["Email sign-in",true],["Google OAuth",true],["Apple OAuth",true],["Two-factor authentication",false],["Active sessions",false]]]
  }[tab] || ["Settings",[]];
  return `${pageIntro(`Settings · ${content[0]}`, content[0], "Available controls are functional in prototype state; future backend-only actions are clearly disabled.")}<section class="settings-list data-plane">${content[1].map(([label,on],index)=>`<article><div><strong>${label}</strong><small>${index===0?"Current workspace setting":"Organization preference"}</small></div><button type="button" role="switch" aria-checked="${on}" data-switch ${label === "Reduce motion" ? 'data-setting-key="reduce-motion"' : ""} ${on?"class=\"is-on\"":""}><i></i><span>${on?"On":"Off"}</span></button></article>`).join("")}</section>`;
}

export function renderSettings(state, team) {
  if (state.tab === "profile") return settingsProfile(team);
  if (state.tab === "coaching") return settingsCoaching();
  return settingsGeneric(state.tab,team);
}

export function renderLogin(state) {
  const create = state.authMode === "create";
  return `<main class="auth-shell" id="main-content"><section class="auth-story"><img src="assets/zonex-logo-wordmark.png" alt="ZoneX" /><div><p class="eyebrow accent">Decision intelligence for college basketball</p><h1>See the possession behind the result.</h1><p>One selected-team workspace for recruiting, player development, game preparation, and evidence-backed staff decisions.</p></div><footer><span>01 Team context</span><span>02 Play-by-play</span><span>03 Coach-ready</span></footer></section><section class="auth-panel"><div class="auth-form"><p class="eyebrow accent">${create?"Create account":"Welcome back"}</p><h2>${create?"Set up ZoneX for your program.":"Sign in to continue."}</h2><div class="auth-modes"><button type="button" class="${!create?"is-selected":""}" data-auth-mode="signin">Sign in</button><button type="button" class="${create?"is-selected":""}" data-auth-mode="create">Create account</button></div><form data-auth-form>${create?`<label>Full name<input required name="name" autocomplete="name" /></label>`:""}<label>Email<input required type="email" name="email" autocomplete="email" placeholder="you@school.edu" /></label><label>Password<input required type="password" name="password" minlength="8" autocomplete="${create?"new-password":"current-password"}" placeholder="At least 8 characters" /></label>${create?`<div class="password-rules"><span>8+ characters</span><span>Upper and lowercase</span><span>Number or symbol</span></div>`:`<label class="remember"><input type="checkbox" /> Remember me on this device</label>`}<button class="primary-button" type="submit">${create?"Create account":"Sign in"} →</button></form><div class="auth-divider"><span>or continue with</span></div><div class="oauth-row"><button type="button" data-toast="Google OAuth is represented, not submitted.">Google</button><button type="button" data-toast="Apple OAuth is represented, not submitted.">Apple</button><button type="button" data-toast="Microsoft OAuth is represented, not submitted.">Microsoft</button></div><button class="demo-access" type="button" data-route-page="onboarding">Enter selected-team preview</button></div></section></main>`;
}

export function renderOnboarding(state, team) {
  const step = Math.min(5,Math.max(1,Number(state.step)||1));
  const steps = {
    1: ["You","Tell Eddie who's coaching.",`<label>Your name<input value="Demo Coach" /></label><fieldset><legend>Your role</legend><div class="choice-grid"><button class="is-selected" type="button">Head Coach</button><button type="button">Assistant</button><button type="button">Director of Basketball Ops</button><button type="button">Analyst</button></div></fieldset>`],
    2: ["Sport","Choose the basketball product your staff works in.",`<div class="onboarding-choice"><button class="${team.sport === "mcb" ? "is-selected" : ""}" type="button"><span>MCB</span><strong>Men's college basketball</strong><small>Recruiting, development, games, and analytics</small></button><button class="${team.sport === "wcb" ? "is-selected" : ""}" type="button"><span>WCB</span><strong>Women's college basketball</strong><small>Full parity fixture and source-aware coverage</small></button></div>`],
    3: ["Team","Lock every answer to the program evaluating it.",`<label>Search team<input value="${team.shortName}" /></label><div class="team-result is-selected"><span>${team.crest}</span><div><strong>${team.name}</strong><small>${team.conference} · ${team.sport.toUpperCase()}</small></div><i>Selected</i></div><p class="onboarding-note">Target team and conference become deterministic from this selection.</p>`],
    4: ["Coaching identity","Give Eddie the lens—not the answer.",`<fieldset><legend>Program priority</legend><div class="choice-grid"><button type="button">Next game</button><button type="button">Player development</button><button class="is-selected" type="button">Recruiting / roster</button></div></fieldset><fieldset><legend>Eddie's voice</legend><div class="choice-grid"><button type="button">Understated</button><button class="is-selected" type="button">Confident, with edge</button><button type="button">Full character</button></div></fieldset>`],
    5: ["Confirm","Your selected-team intelligence layer is ready.",`<div class="launch-summary"><article><span>Team</span><strong>${team.name}</strong><small>${team.conference}</small></article><article><span>Sport</span><strong>${team.sport.toUpperCase()}</strong><small>${team.season} fixture</small></article><article><span>Primary lens</span><strong>Recruiting / roster</strong><small>Editable in Settings</small></article></div>`]
  };
  const current = steps[step];
  return `<div class="onboarding-shell"><header><img src="assets/zonex-logo-wordmark.png" alt="ZoneX" /><span>Workspace setup · ${step} of 5</span></header><i class="onboarding-progress" style="--progress-scale:${step/5}"></i><main id="main-content"><div class="onboarding-copy"><p class="eyebrow accent">Your selected-team intelligence layer</p><h1>${current[0]}</h1><p>${current[1]}</p></div><section class="onboarding-form">${current[2]}</section><footer><button type="button" class="quiet-button" data-onboarding-back ${step===1?"disabled":""}>Back</button><button type="button" class="primary-button" data-onboarding-next>${step===5?"Enter ZoneX":"Next"} →</button></footer></main></div>`;
}

export function getSecondaryTabs(state) {
  if (state.page === "dashboard") return DASHBOARD_TABS[state.mode || "offseason"] || DASHBOARD_TABS.offseason;
  if (state.page === "prospect") return [["overview","Overview"],["translation","Translation"],["team-fit","Team fit"],["compare","Compare"],["nil","NIL"],["evidence","Evidence"]];
  if (state.page === "player") return [["summary","Summary"],["offense","Offense"],["defense","Defense"],["shooting","Shooting"],["trends","Trends"],["context","Context"]];
  if (state.page === "live") return LIVE_TABS;
  if (state.page === "game-detail") return [["summary","Summary"],["flow","Flow"],["shot-profile","Shot profile"],["box-score","Box score"],["play-by-play","Play-by-play"],["recap","Recap"]];
  if (state.page === "history" || state.page === "coverage" || state.page === "compare" || state.page === "eddie") return [];
  return PAGE_TABS[state.page] || [];
}

export function getPageLabel(state) {
  const labels = {dashboard:"Dashboard",eddie:"Ask Eddie",live:"Live",games:"Games","game-detail":"Game detail",playbook:"Playbook",players:"Players",player:"Player profile",recruiting:"Recruiting",prospect:"Prospect profile",compare:"Compare",advanced:"Advanced",history:"History",reports:"Reports",coverage:"Coverage",news:"News",settings:"Settings",login:"Sign in",onboarding:"Onboarding"};
  return labels[state.page] || "ZoneX";
}

export function renderCurrentPage(state, team) {
  if (state.page === "dashboard") return renderDashboard(state,team);
  if (state.page === "eddie") return renderEddie(state,team);
  if (state.page === "live") return renderLive(state,team);
  if (state.page === "games") return renderGames(state,team);
  if (state.page === "game-detail") return renderGameDetail(state,team);
  if (state.page === "playbook") return renderPlaybook(state,team);
  if (state.page === "players") return renderPlayers(state,team);
  if (state.page === "player") return renderPlayer(state,team);
  if (state.page === "recruiting") return renderRecruiting(state,team);
  if (state.page === "prospect") return renderProspect(state,team);
  if (state.page === "compare") return renderCompare(state,team);
  if (state.page === "advanced") return renderAdvanced(state,team);
  if (state.page === "history") return renderHistory(state,team);
  if (state.page === "reports") return renderReports(state,team);
  if (state.page === "coverage") return renderCoverage(state,team);
  if (state.page === "news") return renderNews(state,team);
  if (state.page === "settings") return renderSettings(state,team);
  return renderDashboard(state,team);
}

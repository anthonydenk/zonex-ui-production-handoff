const PROVIDENCE_TEAM_ID = "2955603527";
const PROVIDENCE_BUTLER_GAME_ID = "3423675696";

const TEAM_LOGOS = {
  selected: "https://a.espncdn.com/i/teamlogos/ncaa/500/2507.png",
  opponent: "https://a.espncdn.com/i/teamlogos/ncaa/500/2086.png"
};

const SOURCES = {
  boxScore: "https://butlersports.com/sports/mens-basketball/stats/2025-26/providence-first-round-/boxscore/15318",
  officialPdf: "https://s3.us-east-2.amazonaws.com/sidearm.nextgen.sites/friars.com/documents/2026/3/11/Mens_Basketball_Box_Score_vs_Butler_Big_East_Tournament.pdf?timestamp=20260311111555"
};

const GAME_DETAIL = {
  id: PROVIDENCE_BUTLER_GAME_ID,
  selected: { name: "Providence", short: "PROV", score: 91, record: "15-17", logo: TEAM_LOGOS.selected },
  opponent: { name: "Butler", short: "BUT", score: 81, record: "16-16", logo: TEAM_LOGOS.opponent },
  date: "March 11, 2026",
  event: "2026 Big East Men's Basketball Tournament · First Round",
  venue: "Madison Square Garden",
  city: "New York, NY",
  tip: "4:00 PM",
  duration: "2:06",
  periods: { selected: [40, 51], opponent: [42, 39] },
  teamStats: {
    selected: {
      fg: [34, 65], three: [14, 27], ft: [9, 13], orb: 9, drb: 28, rebounds: 37,
      assists: 21, turnovers: 9, steals: 5, blocks: 3, fouls: 16,
      paintPoints: 34, pointsOffTurnovers: 12, secondChancePoints: 12,
      fastBreakPoints: 11, benchPoints: 3
    },
    opponent: {
      fg: [30, 65], three: [5, 17], ft: [16, 21], orb: 9, drb: 24, rebounds: 33,
      assists: 16, turnovers: 8, steals: 4, blocks: 2, fouls: 14,
      paintPoints: 50, pointsOffTurnovers: 4, secondChancePoints: 10,
      fastBreakPoints: 12, benchPoints: 19
    }
  },
  derived: {
    possessions: 72.6,
    offensiveRating: { selected: 125.4, opponent: 111.6 },
    efg: { selected: 63.1, opponent: 50.0 },
    threeRate: { selected: 41.5, opponent: 26.2 },
    freeThrowRate: { selected: 20.0, opponent: 32.3 },
    offensiveReboundRate: { selected: 27.3, opponent: 24.3 },
    assistRate: { selected: 61.8, opponent: 53.3 }
  },
  state: {
    leadChanges: 2,
    ties: 2,
    biggestLead: { selected: 12, selectedClock: "0:41 · 2H", opponent: 16, opponentClock: "10:55 · 1H" },
    bestRun: { selected: 12, selectedClock: "12:25 · 2H", opponent: 15, opponentClock: "15:19 · 1H" },
    timeWithLead: { selected: "15:25", opponent: "23:41", tied: "0:54" }
  },
  flow: [
    { elapsed: 0, label: "Tip", selected: 0, opponent: 0, margin: 0 },
    { elapsed: 281, label: "15:19 · 1H", selected: 2, opponent: 15, margin: -13 },
    { elapsed: 545, label: "10:55 · 1H", selected: 9, opponent: 25, margin: -16 },
    { elapsed: 1101, label: "1:39 · 1H", selected: 38, opponent: 38, margin: 0 },
    { elapsed: 1200, label: "Half", selected: 40, opponent: 42, margin: -2 },
    { elapsed: 1534, label: "14:26 · 2H", selected: 54, opponent: 52, margin: 2 },
    { elapsed: 1655, label: "12:25 · 2H", selected: 61, opponent: 52, margin: 9 },
    { elapsed: 1925, label: "7:55 · 2H", selected: 74, opponent: 64, margin: 10 },
    { elapsed: 2092, label: "5:08 · 2H", selected: 74, opponent: 70, margin: 4 },
    { elapsed: 2168, label: "3:52 · 2H", selected: 77, opponent: 75, margin: 2 },
    { elapsed: 2230, label: "2:50 · 2H", selected: 82, opponent: 75, margin: 7 },
    { elapsed: 2359, label: "0:41 · 2H", selected: 90, opponent: 78, margin: 12 },
    { elapsed: 2400, label: "Final", selected: 91, opponent: 81, margin: 10 }
  ],
  turningPoints: [
    { clock: "15:19 · 1H", score: "2–15", title: "Butler landed the first blow", body: "A 15–0 Butler run forced Providence to solve the game from sixteen points down." },
    { clock: "1:39 · 1H", score: "38–38", title: "Mela completed the recovery", body: "Ryan Mela's transition three-point play erased the early deficit before Butler carried a two-point lead into halftime." },
    { clock: "12:25 · 2H", score: "61–52", title: "The shot-value flip", body: "A Sellers transition finish capped twelve unanswered Providence points and turned a three-point deficit into a nine-point lead." },
    { clock: "3:52 · 2H", score: "77–75", title: "Providence answered the last test", body: "Butler cut the lead to two. Providence responded 14–6, including two late Vaaks threes, to close the game." }
  ],
  keyPlays: [
    {
      period: "1H", clock: "15:19", selected: 2, opponent: 15, margin: -13,
      event: "Michael Ajayi finished in transition to complete Butler's 15–0 opening run.",
      lineup: "Sellers · Vaaks · Mela · Jones · Erhunmwunse",
      tags: ["run", "first-half"]
    },
    {
      period: "1H", clock: "10:55", selected: 9, opponent: 25, margin: -16,
      event: "Finley Bizjack hit Butler's first three to create the game's largest deficit.",
      lineup: "Sellers · Mela · Daniels · Floyd · Hargrove",
      tags: ["run", "first-half"]
    },
    {
      period: "1H", clock: "1:39", selected: 38, opponent: 38, margin: 0,
      event: "Ryan Mela scored through contact in transition and made the free throw to tie the game.",
      lineup: "Sellers · Vaaks · Mela · Floyd · Hargrove",
      tags: ["run", "first-half", "tie"]
    },
    {
      period: "1H", clock: "0:23", selected: 40, opponent: 42, margin: -2,
      event: "Mela's jumper pulled Providence within two before halftime.",
      lineup: "Sellers · Vaaks · Mela · Jones · Pinnis",
      tags: ["first-half"]
    },
    {
      period: "2H", clock: "14:26", selected: 54, opponent: 52, margin: 2,
      event: "Stefan Vaaks made a three to give Providence its first lead since 2–0.",
      lineup: "Sellers · Vaaks · Mela · Jones · Hargrove",
      tags: ["run", "lead-change"]
    },
    {
      period: "2H", clock: "12:25", selected: 61, opponent: 52, margin: 9,
      event: "Jaylin Sellers finished in transition to cap Providence's 12–0 run.",
      lineup: "Sellers · Vaaks · Mela · Jones · Hargrove",
      tags: ["run"]
    },
    {
      period: "2H", clock: "3:52", selected: 77, opponent: 75, margin: 2,
      event: "Jamie Kaiser Jr. hit a transition three to pull Butler within one possession.",
      lineup: "Sellers · Vaaks · Mela · Daniels · Erhunmwunse",
      tags: ["late"]
    },
    {
      period: "2H", clock: "3:24", selected: 79, opponent: 75, margin: 4,
      event: "Sellers answered in the paint off a Vaaks assist.",
      lineup: "Sellers · Vaaks · Mela · Daniels · Erhunmwunse",
      tags: ["late"]
    },
    {
      period: "2H", clock: "2:50", selected: 82, opponent: 75, margin: 7,
      event: "Vaaks buried a three off a Sellers assist to restore a three-possession lead.",
      lineup: "Sellers · Vaaks · Mela · Jones · Erhunmwunse",
      tags: ["late"]
    },
    {
      period: "2H", clock: "1:36", selected: 87, opponent: 78, margin: 9,
      event: "Vaaks made his eighth three to put the result beyond Butler's final push.",
      lineup: "Sellers · Vaaks · Mela · Jones · Erhunmwunse",
      tags: ["late"]
    },
    {
      period: "2H", clock: "0:41", selected: 90, opponent: 78, margin: 12,
      event: "Vaaks made both free throws to establish Providence's largest lead.",
      lineup: "Sellers · Vaaks · Mela · Jones · Erhunmwunse",
      tags: ["late"]
    },
    {
      period: "2H", clock: "0:34", selected: 91, opponent: 81, margin: 10,
      event: "Sellers split two free throws to set the final score.",
      lineup: "Sellers · Vaaks · Mela · Jones · Erhunmwunse",
      tags: ["late"]
    }
  ],
  shotZones: {
    selected: [
      { key: "paint", label: "Paint", made: 17, attempts: 30, pct: 56.7, points: 34 },
      { key: "midrange", label: "Midrange", made: 3, attempts: 8, pct: 37.5, points: 6 },
      { key: "three", label: "Three", made: 14, attempts: 27, pct: 51.9, points: 42 }
    ],
    opponent: [
      { key: "paint", label: "Paint", made: 25, attempts: 45, pct: 55.6, points: 50 },
      { key: "midrange", label: "Midrange", made: 0, attempts: 3, pct: 0.0, points: 0 },
      { key: "three", label: "Three", made: 5, attempts: 17, pct: 29.4, points: 15 }
    ],
    scoreComposition: {
      selected: { paint: 34, midrange: 6, three: 42, freeThrows: 9 },
      opponent: { paint: 50, midrange: 0, three: 15, freeThrows: 16 }
    },
    threeLeaders: [
      { name: "Stefan Vaaks", line: "8 / 13", pct: 61.5, points: 24 },
      { name: "Jaylin Sellers", line: "3 / 7", pct: 42.9, points: 9 },
      { name: "Ryan Mela", line: "2 / 4", pct: 50.0, points: 6 },
      { name: "Nilavan Daniels", line: "1 / 1", pct: 100.0, points: 3 }
    ]
  },
  lineups: [
    {
      label: "Starting five",
      players: "Sellers · Vaaks · Mela · Jones · Erhunmwunse",
      seconds: 1031, time: "17:11", scored: 39, allowed: 41, net: -2,
      note: "Minus-10 in the opening 5:17; plus-eight across its later scored stints."
    },
    {
      label: "Hargrove five",
      players: "Sellers · Vaaks · Mela · Jones · Hargrove",
      seconds: 360, time: "6:00", scored: 16, allowed: 8, net: 8,
      note: "Best aggregate raw stint. Review the spacing and matchup on film before treating it as causal."
    },
    {
      label: "Daniels + anchor",
      players: "Sellers · Vaaks · Mela · Daniels · Erhunmwunse",
      seconds: 229, time: "3:49", scored: 10, allowed: 6, net: 4,
      note: "Preserved the two-handler core while keeping an interior rebounder on the floor."
    }
  ],
  boxScore: {
    selected: [
      { id:"415311991", name:"Stefan Vaaks", starter:true, min:"37:08", fg:"9-16", three:"8-13", ft:"2-2", orb:0, drb:1, reb:1, pf:0, ast:3, to:1, blk:0, stl:0, pts:28 },
      { id:"414898010", name:"Jaylin Sellers", starter:true, min:"36:24", fg:"8-22", three:"3-7", ft:"4-6", orb:0, drb:7, reb:7, pf:4, ast:4, to:1, blk:0, stl:3, pts:23 },
      { id:"415156117", name:"Ryan Mela", starter:true, min:"35:35", fg:"10-14", three:"2-4", ft:"1-1", orb:1, drb:8, reb:9, pf:1, ast:5, to:2, blk:1, stl:0, pts:23 },
      { id:"415041949", name:"Jamier Jones", starter:true, min:"30:32", fg:"4-7", three:"0-1", ft:"2-4", orb:3, drb:2, reb:5, pf:4, ast:2, to:2, blk:1, stl:0, pts:10 },
      { id:"415164558", name:"Oswin Erhunmwunse", starter:true, min:"25:50", fg:"2-2", three:"0-0", ft:"0-0", orb:2, drb:5, reb:7, pf:3, ast:2, to:0, blk:1, stl:0, pts:4 },
      { id:"415240530", name:"Nilavan Daniels", starter:false, min:"9:45", fg:"1-1", three:"1-1", ft:"0-0", orb:0, drb:0, reb:0, pf:2, ast:2, to:0, blk:0, stl:0, pts:3 },
      { id:"415105782", name:"Cole Hargrove", starter:false, min:"13:19", fg:"0-0", three:"0-0", ft:"0-0", orb:0, drb:2, reb:2, pf:2, ast:1, to:2, blk:0, stl:0, pts:0 },
      { id:"414684718", name:"Corey Floyd Jr.", starter:false, min:"10:53", fg:"0-2", three:"0-1", ft:"0-0", orb:0, drb:2, reb:2, pf:0, ast:2, to:1, blk:0, stl:2, pts:0 },
      { id:"415311993", name:"Peteris Pinnis", starter:false, min:"0:35", fg:"0-1", three:"0-0", ft:"0-0", orb:0, drb:0, reb:0, pf:0, ast:0, to:0, blk:0, stl:0, pts:0 }
    ],
    opponent: [
      { name:"Michael Ajayi", starter:true, min:"33:54", fg:"7-17", three:"0-2", ft:"7-8", orb:0, drb:11, reb:11, pf:4, ast:4, to:2, blk:0, stl:1, pts:21 },
      { name:"Finley Bizjack", starter:true, min:"38:59", fg:"5-15", three:"3-7", ft:"4-6", orb:0, drb:2, reb:2, pf:1, ast:5, to:2, blk:0, stl:1, pts:17 },
      { name:"Efeosa Oliogu-Elabor", starter:true, min:"24:41", fg:"5-9", three:"0-0", ft:"0-0", orb:0, drb:2, reb:2, pf:0, ast:3, to:0, blk:2, stl:0, pts:10 },
      { name:"Drayton Jones", starter:true, min:"20:18", fg:"4-4", three:"0-0", ft:"1-1", orb:2, drb:1, reb:3, pf:2, ast:2, to:2, blk:0, stl:0, pts:9 },
      { name:"Jamie Kaiser Jr.", starter:true, min:"29:30", fg:"1-5", three:"1-3", ft:"2-2", orb:0, drb:1, reb:1, pf:4, ast:1, to:0, blk:0, stl:0, pts:5 },
      { name:"Yohan Traore", starter:false, min:"19:25", fg:"3-6", three:"0-1", ft:"2-4", orb:1, drb:1, reb:2, pf:0, ast:1, to:0, blk:0, stl:0, pts:8 },
      { name:"Evan Haywood", starter:false, min:"19:50", fg:"2-6", three:"1-4", ft:"0-0", orb:1, drb:1, reb:2, pf:3, ast:0, to:0, blk:0, stl:2, pts:5 },
      { name:"Yame Butler", starter:false, min:"6:42", fg:"2-2", three:"0-0", ft:"0-0", orb:0, drb:0, reb:0, pf:0, ast:0, to:2, blk:0, stl:0, pts:4 },
      { name:"Jackson Keith", starter:false, min:"6:41", fg:"1-1", three:"0-0", ft:"0-0", orb:0, drb:2, reb:2, pf:0, ast:0, to:0, blk:0, stl:0, pts:2 }
    ],
    totals: {
      selected: { min:"200", fg:"34-65", three:"14-27", ft:"9-13", reboundSplit:"9-28", reb:37, pf:16, ast:21, to:9, blk:3, stl:5, pts:91 },
      opponent: { min:"200", fg:"30-65", three:"5-17", ft:"16-21", reboundSplit:"9-24", reb:33, pf:14, ast:16, to:8, blk:2, stl:4, pts:81 }
    }
  }
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function truthBadge(label, kind = "derived") {
  return `<span class="demo-data-badge ${kind}">${escapeHtml(label)}</span>`;
}

function signed(value) {
  return `${value > 0 ? "+" : ""}${value}`;
}

function renderSourceLinks() {
  return `
    <div class="game-provenance">
      ${truthBadge("Official box score", "official")}
      ${truthBadge("Official play-by-play", "official")}
      ${truthBadge("ZoneX-derived analysis", "derived")}
      <a href="${SOURCES.boxScore}" target="_blank" rel="noreferrer">Open official source ↗</a>
    </div>`;
}

function renderGameHero(tab) {
  const compact = tab === "summary" ? "" : " is-compact";
  return `
    <section class="game-hero${compact}" aria-labelledby="premium-game-title">
      <div class="game-hero-atmosphere" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="game-hero-actions">
        <button class="back-link" type="button" data-route-page="games">← Back to games</button>
        <button class="quiet-button" type="button" data-route-page="reports" data-tab="games">Open game report</button>
      </div>
      <div class="game-hero-context">
        <p>${escapeHtml(GAME_DETAIL.event)}</p>
        <span>${escapeHtml(GAME_DETAIL.date)} · ${escapeHtml(GAME_DETAIL.venue)} · ${escapeHtml(GAME_DETAIL.city)}</span>
      </div>
      <div class="game-hero-scoreboard">
        <article class="game-team selected">
          <img src="${GAME_DETAIL.selected.logo}" alt="Providence Friars logo" loading="eager" decoding="async" />
          <div><span>${GAME_DETAIL.selected.short}</span><h2 id="premium-game-title">${GAME_DETAIL.selected.name}</h2><small>${GAME_DETAIL.selected.record}</small></div>
          <strong>${GAME_DETAIL.selected.score}</strong>
        </article>
        <div class="game-status">
          <span>FINAL</span>
          <strong>W</strong>
          <small>${GAME_DETAIL.duration} · Neutral</small>
        </div>
        <article class="game-team opponent">
          <strong>${GAME_DETAIL.opponent.score}</strong>
          <div><span>${GAME_DETAIL.opponent.short}</span><h2>${GAME_DETAIL.opponent.name}</h2><small>${GAME_DETAIL.opponent.record}</small></div>
          <img src="${GAME_DETAIL.opponent.logo}" alt="Butler Bulldogs logo" loading="eager" decoding="async" />
        </article>
      </div>
      <div class="game-period-score" aria-label="Score by half">
        <span>1H <b>${GAME_DETAIL.periods.selected[0]}–${GAME_DETAIL.periods.opponent[0]}</b></span>
        <span>2H <b>${GAME_DETAIL.periods.selected[1]}–${GAME_DETAIL.periods.opponent[1]}</b></span>
        <span>Margin <b>+10 Providence</b></span>
      </div>
      ${renderSourceLinks()}
    </section>`;
}

function factorRow(label, selected, opponent, selectedDisplay, opponentDisplay, note = "") {
  const max = Math.max(selected, opponent, 1);
  const selectedWidth = Math.max(4, (selected / max) * 100);
  const opponentWidth = Math.max(4, (opponent / max) * 100);
  return `
    <div class="factor-row">
      <div><strong>${escapeHtml(selectedDisplay)}</strong><span>Providence</span></div>
      <div class="factor-row-center">
        <span>${escapeHtml(label)}</span>
        <div class="factor-track" aria-label="${escapeHtml(label)}: Providence ${escapeHtml(selectedDisplay)}, Butler ${escapeHtml(opponentDisplay)}">
          <i class="selected" style="--factor-width:${selectedWidth}%"></i>
          <i class="opponent" style="--factor-width:${opponentWidth}%"></i>
        </div>
        ${note ? `<small>${escapeHtml(note)}</small>` : ""}
      </div>
      <div><strong>${escapeHtml(opponentDisplay)}</strong><span>Butler</span></div>
    </div>`;
}

function renderFactorBars() {
  return `
    <section class="game-factor-bars" aria-labelledby="factor-title">
      <header><div><p class="eyebrow accent">Possession profile</p><h3 id="factor-title">The value edge was decisive</h3></div>${truthBadge("ZoneX-derived", "derived")}</header>
      ${factorRow("Effective FG%", 63.1, 50.0, "63.1%", "50.0%")}
      ${factorRow("Three-point rate", 41.5, 26.2, "41.5%", "26.2%")}
      ${factorRow("Offensive rebound rate", 27.3, 24.3, "27.3%", "24.3%")}
      ${factorRow("Free-throw rate", 20.0, 32.3, "20.0%", "32.3%", "Butler won the line; Providence won the arc")}
    </section>`;
}

function renderLeaders() {
  const leaders = [
    { initials:"SV", name:"Stefan Vaaks", role:"Shot-making engine", line:"28 PTS · 8/13 3PT", value:"+24 arc pts" },
    { initials:"RM", name:"Ryan Mela", role:"Connector and closer", line:"23 PTS · 9 REB · 5 AST", value:"10/14 FG" },
    { initials:"JS", name:"Jaylin Sellers", role:"Two-way pressure", line:"23 PTS · 7 REB · 4 AST", value:"3 STL" }
  ];
  return `
    <section class="game-leaders" aria-labelledby="leaders-title">
      <header><div><p class="eyebrow accent">Three-player engine</p><h3 id="leaders-title">74 of Providence's 91 points</h3></div>${truthBadge("Official", "official")}</header>
      ${leaders.map((leader, index) => `
        <article class="leader-row">
          <span class="leader-rank">0${index + 1}</span>
          <i aria-hidden="true">${leader.initials}</i>
          <div><strong>${leader.name}</strong><small>${leader.role}</small></div>
          <p>${leader.line}</p><b>${leader.value}</b>
        </article>`).join("")}
    </section>`;
}

function renderTurningPoints(limit = GAME_DETAIL.turningPoints.length) {
  return `
    <section class="turning-point-rail" aria-labelledby="turning-point-title">
      <header><div><p class="eyebrow accent">Game spine</p><h3 id="turning-point-title">Four moments explain the result</h3></div>${truthBadge("Official PBP", "official")}</header>
      <div>${GAME_DETAIL.turningPoints.slice(0, limit).map((moment, index) => `
        <article class="turning-point-card">
          <span>0${index + 1}</span><time>${moment.clock}</time><strong>${moment.score}</strong>
          <h4>${moment.title}</h4><p>${moment.body}</p>
        </article>`).join("")}</div>
    </section>`;
}

function renderSummary() {
  return `
    <section class="game-summary-intelligence">
      <header class="game-decision-headline">
        <div><p class="eyebrow accent">Eddie's game read</p><h2>Providence won the shot-value battle.</h2><p>A +27 scoring edge from three erased Butler's +16 paint advantage and +7 free-throw advantage. The ten-point result is fully reconciled by where each team scored.</p></div>
        <aside><span>Decision</span><strong>Keep the spacing architecture. Fix the paint concessions.</strong><small>Observed outcome + ZoneX-derived scoring decomposition</small></aside>
      </header>
      <div class="game-analysis-grid">
        <article class="game-value-waterfall">
          <header><div><p class="eyebrow accent">Score composition</p><h3>How +10 was built</h3></div>${truthBadge("Reconciles to final", "derived")}</header>
          <div class="value-waterfall" role="img" aria-label="Providence gained 27 points from three and six from midrange, while conceding 16 points in the paint and seven at the free throw line, for a net margin of plus ten.">
            <span class="positive" style="--value:27"><b>+27</b><small>Three</small></span>
            <span class="positive" style="--value:6"><b>+6</b><small>Midrange</small></span>
            <span class="negative" style="--value:16"><b>−16</b><small>Paint</small></span>
            <span class="negative" style="--value:7"><b>−7</b><small>FT line</small></span>
            <span class="total" style="--value:10"><b>+10</b><small>Final</small></span>
          </div>
        </article>
        <article class="game-half-flip">
          <header><p class="eyebrow accent">Halftime adjustment</p><h3>−2 became +10</h3></header>
          <div><span><small>First half</small><strong>40–42</strong><i class="negative">−2</i></span><b>→</b><span><small>Second half</small><strong>51–39</strong><i class="positive">+12</i></span></div>
          <p>Providence shot 18/30 overall and 9/15 from three after halftime—60% on both measures.</p>
        </article>
        <article class="game-warning-card">
          <span aria-hidden="true">⌁</span><p class="eyebrow accent">Do not miss the warning</p><h3>Butler still scored 50 in the paint.</h3><p>The result validates Providence's spacing. It does not validate the interior defense or the 19–3 bench scoring gap.</p>
        </article>
      </div>
      <div class="game-analysis-grid secondary">
        ${renderFactorBars()}
        ${renderLeaders()}
      </div>
      ${renderTurningPoints(4)}
    </section>`;
}

function renderFlowSvg() {
  const width = 920;
  const height = 340;
  const padX = 56;
  const padY = 38;
  const min = -18;
  const max = 14;
  const x = (elapsed) => padX + (elapsed / 2400) * (width - padX * 2);
  const y = (margin) => padY + ((max - margin) / (max - min)) * (height - padY * 2);
  const points = GAME_DETAIL.flow.map((point) => `${x(point.elapsed).toFixed(1)},${y(point.margin).toFixed(1)}`).join(" ");
  const zeroY = y(0).toFixed(1);
  const area = `${padX},${zeroY} ${points} ${width - padX},${zeroY}`;
  const keyIndexes = new Set([2, 3, 5, 6, 9, 11, 12]);
  return `
    <div class="game-pulse">
      <svg class="game-pulse-svg" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="game-flow-title game-flow-desc">
        <title id="game-flow-title">Providence scoring margin across the game</title>
        <desc id="game-flow-desc">Butler led by as many as sixteen in the first half. Providence took the lead with 14 minutes 26 seconds left and won by ten.</desc>
        <defs>
          <linearGradient id="game-pulse-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="var(--teal-strong, #0b8f83)" stop-opacity=".34" />
            <stop offset="1" stop-color="var(--teal-strong, #0b8f83)" stop-opacity=".02" />
          </linearGradient>
        </defs>
        <line class="game-pulse-grid" x1="${padX}" y1="${padY}" x2="${width-padX}" y2="${padY}" />
        <line class="game-pulse-zero" x1="${padX}" y1="${zeroY}" x2="${width-padX}" y2="${zeroY}" />
        <line class="game-pulse-grid" x1="${padX}" y1="${height-padY}" x2="${width-padX}" y2="${height-padY}" />
        <line class="game-pulse-half" x1="${x(1200)}" y1="${padY}" x2="${x(1200)}" y2="${height-padY}" />
        <polygon class="game-pulse-area" points="${area}" fill="url(#game-pulse-fill)" />
        <polyline class="game-pulse-line" points="${points}" />
        ${GAME_DETAIL.flow.map((point, index) => keyIndexes.has(index) ? `<circle class="game-pulse-point ${point.margin >= 0 ? "selected" : "opponent"}" cx="${x(point.elapsed)}" cy="${y(point.margin)}" r="5"><title>${point.label}: Providence ${point.selected}, Butler ${point.opponent}; margin ${signed(point.margin)}</title></circle>` : "").join("")}
        <text class="game-pulse-axis-label" x="${padX}" y="${padY-10}">PROVIDENCE LEAD</text>
        <text class="game-pulse-axis-label" x="${padX}" y="${height-padY+22}">BUTLER LEAD</text>
        <text class="game-pulse-axis-label half" x="${x(1200)+8}" y="${padY+16}">HALF</text>
      </svg>
      <div class="game-pulse-labels" aria-hidden="true"><span>Tip</span><span>10:00 · 1H</span><span>Half</span><span>10:00 · 2H</span><span>Final</span></div>
    </div>`;
}

function renderLineupImpact() {
  return `
    <section class="lineup-impact-section" aria-labelledby="lineup-impact-title">
      <header><div><p class="eyebrow accent">Five-player stints</p><h3 id="lineup-impact-title">The bench configurations changed the game</h3><p>Derived from the official substitution and scoring log. Raw stint margin is descriptive, not causal.</p></div>${truthBadge("ZoneX-derived", "derived")}</header>
      <div class="lineup-impact-grid">
        ${GAME_DETAIL.lineups.map((lineup) => `
          <article class="lineup-impact-card ${lineup.net > 0 ? "positive" : "negative"}">
            <span>${lineup.label}</span><strong>${signed(lineup.net)}</strong><p>${lineup.players}</p>
            <dl><div><dt>Time</dt><dd>${lineup.time}</dd></div><div><dt>Score</dt><dd>${lineup.scored}–${lineup.allowed}</dd></div></dl>
            <small>${lineup.note}</small>
          </article>`).join("")}
      </div>
      <div class="lineup-impact-conclusion"><strong>Non-starting configurations: +12</strong><span>52–40 across 22:49</span><p>The opening five recovered from a −10 first stint and won the scored possessions from 3:14 to the final horn, 12–6.</p></div>
    </section>`;
}

function renderFlow() {
  return `
    <section class="game-flow-page">
      <header class="page-intro game-tab-intro"><div><p class="eyebrow accent">Game detail · Flow</p><h2 tabindex="-1" data-page-title>A sixteen-point hole became a ten-point win.</h2><p>Score state, runs, and lineup changes explain when the game turned. Every marked moment traces to the official play-by-play.</p></div>${truthBadge("Official PBP + ZoneX-derived", "derived")}</header>
      <section class="game-pulse-panel">
        <header><div><p class="eyebrow accent">Signed scoring margin</p><h3>Game pulse</h3></div><div class="game-pulse-summary"><span>Max deficit <b>−16</b></span><span>Max lead <b>+12</b></span><span>Lead changes <b>2</b></span></div></header>
        ${renderFlowSvg()}
        <div class="game-lead-ledger"><span><i class="selected"></i>Providence led <b>${GAME_DETAIL.state.timeWithLead.selected}</b></span><span><i class="tied"></i>Tied <b>${GAME_DETAIL.state.timeWithLead.tied}</b></span><span><i class="opponent"></i>Butler led <b>${GAME_DETAIL.state.timeWithLead.opponent}</b></span></div>
      </section>
      ${renderTurningPoints(4)}
      ${renderLineupImpact()}
    </section>`;
}

function renderCourtChart(side) {
  const team = side === "selected" ? GAME_DETAIL.selected : GAME_DETAIL.opponent;
  const zones = GAME_DETAIL.shotZones[side];
  const zone = Object.fromEntries(zones.map((item) => [item.key, item]));
  const titleId = `court-${side}-title`;
  const descId = `court-${side}-desc`;
  return `
    <figure class="court-shot-chart ${side}">
      <figcaption><img src="${team.logo}" alt="" aria-hidden="true" /><div><strong>${team.name}</strong><small>Official PBP descriptor zones</small></div></figcaption>
      <svg viewBox="0 0 520 360" role="img" aria-labelledby="${titleId} ${descId}">
        <title id="${titleId}">${team.name} aggregate shot profile</title>
        <desc id="${descId}">${zone.paint.made} of ${zone.paint.attempts} in the paint, ${zone.midrange.made} of ${zone.midrange.attempts} from midrange, and ${zone.three.made} of ${zone.three.attempts} from three. This is a descriptor-zone chart, not a shot-location map.</desc>
        <rect class="court-floor" x="1" y="1" width="518" height="358" rx="24" />
        <path class="court-three-zone" d="M34 338V196C34 91 134 25 260 25S486 91 486 196v142Z" />
        <path class="court-mid-zone" d="M102 338V205c0-78 70-132 158-132s158 54 158 132v133Z" />
        <rect class="court-paint-zone" x="190" y="1" width="140" height="164" />
        <rect class="court-paint-line" x="190" y="1" width="140" height="164" />
        <circle class="court-free-throw" cx="260" cy="164" r="56" />
        <path class="court-three-line" d="M55 338V200C55 104 145 44 260 44s205 60 205 156v138" />
        <line class="court-backboard" x1="222" y1="42" x2="298" y2="42" />
        <circle class="court-rim" cx="260" cy="62" r="12" />
        <g class="court-zone-label paint"><text x="260" y="98">PAINT</text><text class="value" x="260" y="121">${zone.paint.made}/${zone.paint.attempts}</text><text class="pct" x="260" y="140">${zone.paint.pct.toFixed(1)}%</text></g>
        <g class="court-zone-label mid"><text x="145" y="205">MID</text><text class="value" x="145" y="229">${zone.midrange.made}/${zone.midrange.attempts}</text><text class="pct" x="145" y="248">${zone.midrange.pct.toFixed(1)}%</text></g>
        <g class="court-zone-label three"><text x="260" y="285">THREE</text><text class="value" x="260" y="311">${zone.three.made}/${zone.three.attempts}</text><text class="pct" x="260" y="331">${zone.three.pct.toFixed(1)}%</text></g>
      </svg>
    </figure>`;
}

function renderShotZoneBoard() {
  return `
    <section class="shot-zone-board" aria-labelledby="shot-zone-title">
      <header><div><p class="eyebrow accent">Scoring value by region</p><h3 id="shot-zone-title">The arc created the result</h3></div>${truthBadge("PBP descriptor-derived", "derived")}</header>
      <div>
        ${GAME_DETAIL.shotZones.selected.map((zone, index) => {
          const opponent = GAME_DETAIL.shotZones.opponent[index];
          const pointNet = zone.points - opponent.points;
          return `<article class="shot-zone-card ${pointNet >= 0 ? "positive" : "negative"}"><span>${zone.label}</span><strong>${signed(pointNet)} pts</strong><div><p><b>${zone.made}/${zone.attempts}</b><small>Providence · ${zone.pct.toFixed(1)}%</small></p><p><b>${opponent.made}/${opponent.attempts}</b><small>Butler · ${opponent.pct.toFixed(1)}%</small></p></div></article>`;
        }).join("")}
        <article class="shot-zone-card free-throws negative"><span>Free throws</span><strong>−7 pts</strong><div><p><b>9/13</b><small>Providence · 69.2%</small></p><p><b>16/21</b><small>Butler · 76.2%</small></p></div></article>
      </div>
    </section>`;
}

function renderShotProfile() {
  return `
    <section class="game-shot-profile-page">
      <header class="page-intro game-tab-intro"><div><p class="eyebrow accent">Game detail · Shot profile</p><h2 tabindex="-1" data-page-title>Providence traded paint volume for higher-value makes.</h2><p>The official play-by-play identifies paint, non-paint two-point, and three-point attempts. ZoneX aggregates those descriptors without inventing XY coordinates.</p></div>${truthBadge("No synthetic shot dots", "official")}</header>
      <section class="shot-profile-stage">
        <div class="shot-profile-courts">${renderCourtChart("selected")}${renderCourtChart("opponent")}</div>
        <aside class="shot-profile-decision"><span>+27</span><p class="eyebrow accent">Three-point scoring edge</p><h3>42 arc points to 15.</h3><p>Providence made nine more threes. That single scoring family outweighed Butler's advantages in paint and free-throw scoring.</p>${truthBadge("ZoneX-derived", "derived")}</aside>
      </section>
      ${renderShotZoneBoard()}
      <section class="game-analysis-grid secondary">
        <article class="game-leaders three-leaders">
          <header><div><p class="eyebrow accent">Providence perimeter production</p><h3>Thirteen of fourteen makes came from the core trio</h3></div>${truthBadge("Official", "official")}</header>
          ${GAME_DETAIL.shotZones.threeLeaders.map((player, index) => `<div class="leader-row"><span class="leader-rank">0${index+1}</span><div><strong>${player.name}</strong><small>${player.points} points from three</small></div><p>${player.line}</p><b>${player.pct.toFixed(1)}%</b></div>`).join("")}
        </article>
        <article class="shot-method-card"><p class="eyebrow accent">Method boundary</p><h3>Descriptor zones, not tracking coordinates.</h3><p>Paint includes official attempts tagged “in the paint.” Three includes official 3PTR events. Remaining field-goal attempts are grouped as non-paint twos. No side, distance, contest, or shot-quality value is inferred.</p><a href="${SOURCES.boxScore}" target="_blank" rel="noreferrer">Inspect the official play-by-play ↗</a></article>
      </section>
    </section>`;
}

function renderBoxTable(side) {
  const selected = side === "selected";
  const team = selected ? GAME_DETAIL.selected : GAME_DETAIL.opponent;
  const rows = GAME_DETAIL.boxScore[side];
  const totals = GAME_DETAIL.boxScore.totals[side];
  return `
    <section class="box-score-team ${side}">
      <header><img src="${team.logo}" alt="" aria-hidden="true" /><div><h3>${team.name}</h3><p>${team.score} points · ${team.record}</p></div>${truthBadge("Official", "official")}</header>
      <div class="table-scroll"><table class="game-box-table">
        <caption>${team.name} official box score</caption>
        <thead><tr><th scope="col">Player</th><th scope="col">GS</th><th scope="col">MIN</th><th scope="col">FG</th><th scope="col">3PT</th><th scope="col">FT</th><th scope="col">OR-DR</th><th scope="col">REB</th><th scope="col">PF</th><th scope="col">A</th><th scope="col">TO</th><th scope="col">BLK</th><th scope="col">STL</th><th scope="col">PTS</th></tr></thead>
        <tbody>${rows.map((player) => `<tr><th scope="row">${selected ? `<button type="button" data-route-page="player" data-player-id="${player.id}">${escapeHtml(player.name)}</button>` : escapeHtml(player.name)}</th><td>${player.starter ? `<span class="starter-marker" aria-label="Starter">●</span>` : ""}</td><td>${player.min}</td><td>${player.fg}</td><td>${player.three}</td><td>${player.ft}</td><td>${player.orb}-${player.drb}</td><td>${player.reb}</td><td>${player.pf}</td><td>${player.ast}</td><td>${player.to}</td><td>${player.blk}</td><td>${player.stl}</td><td><strong>${player.pts}</strong></td></tr>`).join("")}</tbody>
        <tfoot><tr><th scope="row" colspan="2">Team totals</th><td>${totals.min}</td><td>${totals.fg}</td><td>${totals.three}</td><td>${totals.ft}</td><td>${totals.reboundSplit}</td><td>${totals.reb}</td><td>${totals.pf}</td><td>${totals.ast}</td><td>${totals.to}</td><td>${totals.blk}</td><td>${totals.stl}</td><td><strong>${totals.pts}</strong></td></tr></tfoot>
      </table></div>
    </section>`;
}

function renderBoxScore() {
  return `
    <section class="game-box-score-page">
      <header class="page-intro game-tab-intro"><div><p class="eyebrow accent">Game detail · Box score</p><h2 tabindex="-1" data-page-title>Complete official production, reconciled to the final.</h2><p>Player minutes, shooting, rebounding, creation, turnovers, and defensive events are preserved exactly as published.</p></div>${truthBadge("Official Sidearm feed", "official")}</header>
      <section class="box-score-summary" aria-label="Team box score comparison">
        <article><span>Field goals</span><strong>34/65</strong><i>52.3%</i><small>Providence</small></article>
        <article><span>Three-pointers</span><strong>14/27</strong><i>51.9%</i><small>Providence</small></article>
        <article><span>Assists</span><strong>21–16</strong><i>+5</i><small>Providence edge</small></article>
        <article><span>Rebounds</span><strong>37–33</strong><i>+4</i><small>Providence edge</small></article>
        <article><span>Turnovers</span><strong>9–8</strong><i>−1</i><small>Butler edge</small></article>
      </section>
      <div class="box-score-tables">${renderBoxTable("selected")}${renderBoxTable("opponent")}</div>
      <footer class="box-score-footnote"><span>Team rebounds complete the official totals: Providence 3 OR / 1 DR; Butler 5 OR / 3 DR.</span><a href="${SOURCES.officialPdf}" target="_blank" rel="noreferrer">Open official PDF ↗</a></footer>
    </section>`;
}

function renderPlayByPlay() {
  return `
    <section class="game-play-by-play-page">
      <header class="page-intro game-tab-intro"><div><p class="eyebrow accent">Game detail · Play-by-play</p><h2 tabindex="-1" data-page-title>Key play-by-play</h2><p>A decision-focused ledger of the verified scoring events that changed the game. This is not presented as the full event feed.</p></div>${truthBadge("Official key events", "official")}</header>
      <section class="game-pbp-shell">
        <header class="game-pbp-toolbar">
          <div><p class="eyebrow accent">Twelve verified moments</p><h3>From the opening hole to the closing response</h3></div>
          <div class="game-pbp-filters" role="group" aria-label="Filter key play-by-play">
            <button class="is-selected" type="button" data-pbp-filter="all" aria-pressed="true">All key plays</button>
            <button type="button" data-pbp-filter="run" aria-pressed="false">Runs</button>
            <button type="button" data-pbp-filter="lead-change" aria-pressed="false">Lead changes</button>
            <button type="button" data-pbp-filter="late" aria-pressed="false">Final 4:00</button>
          </div>
        </header>
        <div class="game-pbp-ledger" data-pbp-ledger>
          ${GAME_DETAIL.keyPlays.map((play, index) => `
            <article class="game-pbp-row" data-pbp-tags="${play.tags.join(" ")}">
              <span class="pbp-index">${String(index + 1).padStart(2, "0")}</span>
              <time><b>${play.clock}</b><small>${play.period}</small></time>
              <div class="pbp-score"><strong>${play.selected}–${play.opponent}</strong><span class="${play.margin > 0 ? "positive" : play.margin < 0 ? "negative" : "tied"}">${play.margin === 0 ? "Tied" : signed(play.margin)}</span></div>
              <div class="pbp-event"><strong>${play.event}</strong><small>Providence lineup: ${play.lineup}</small></div>
              <div class="pbp-truth"><span>Official event</span><small>Lineup context · ZoneX-derived from substitutions</small></div>
            </article>`).join("")}
        </div>
        <footer class="game-pbp-footer">
          <div>${truthBadge("Score + event · Official", "official")}${truthBadge("Lineup · ZoneX-derived", "derived")}</div>
          <p>The official source contains every attempt, foul, rebound, turnover, substitution, and timeout. ZoneX surfaces only the key decision moments here.</p>
          <a href="${SOURCES.boxScore}" target="_blank" rel="noreferrer">Open the complete official play-by-play ↗</a>
        </footer>
      </section>
    </section>`;
}

function renderRecap() {
  return `
    <section class="game-recap-page">
      <header class="game-recap-hero">
        <div class="game-recap-marks" aria-hidden="true"><img src="${GAME_DETAIL.selected.logo}" alt="" /><span>91</span><i>—</i><span>81</span><img src="${GAME_DETAIL.opponent.logo}" alt="" /></div>
        <p class="eyebrow accent">ZoneX postgame intelligence</p>
        <h2 tabindex="-1" data-page-title>Providence shot its way out of a sixteen-point hole.</h2>
        <p>Fourteen threes, a 51-point second half, and a decisive response after Butler cut the lead to two moved Providence into the Big East quarterfinals.</p>
        <div>${truthBadge("Official evidence", "official")}${truthBadge("ZoneX-derived narrative", "derived")}</div>
      </header>
      <article class="game-recap-story">
        <section><span>01</span><div><p class="eyebrow accent">The hole</p><h3>Butler controlled the first nine minutes.</h3><p>After Jaylin Sellers opened the scoring, Butler ran off fifteen unanswered points and eventually led 25–9. Providence's opening five was outscored 15–5 before the first substitution window.</p></div><aside><strong>−16</strong><small>Maximum deficit · 10:55 first half</small></aside></section>
        <section><span>02</span><div><p class="eyebrow accent">The flip</p><h3>Spacing changed the math.</h3><p>Providence recovered to 38–38 before halftime, then opened the decisive second-half window with twelve unanswered points. Vaaks and Sellers made consecutive threes before Mela and Sellers finished the run.</p></div><aside><strong>12–0</strong><small>Providence run · capped at 12:25</small></aside></section>
        <section><span>03</span><div><p class="eyebrow accent">The close</p><h3>The lead bent but never broke.</h3><p>Jamie Kaiser Jr. cut Providence's lead to 77–75 with 3:52 left. Sellers answered in the paint, Vaaks hit two more threes, and Providence won the remaining segment 14–6.</p></div><aside><strong>14–6</strong><small>Closing response</small></aside></section>
      </article>
      <section class="game-analysis-grid recap-decisions">
        <article class="positive"><span>Carry forward</span><h3>Three-creator spacing</h3><p>Vaaks, Sellers, and Mela combined for 74 points, thirteen made threes, twelve assists, and only four turnovers.</p></article>
        <article class="negative"><span>Correct now</span><h3>Interior resistance</h3><p>Butler scored 50 paint points and received a 19–3 bench scoring advantage. The win cannot hide either issue.</p></article>
        <article><span>Verify on film</span><h3>The Hargrove configuration</h3><p>That group was +8 in six minutes. Review spacing, coverage, and opponent personnel before elevating it from a descriptive result to a rotation decision.</p></article>
      </section>
      <section class="game-recap-evidence"><div><p class="eyebrow accent">Evidence chain</p><h3>Every conclusion has a source boundary.</h3></div><p><b>Official:</b> score, box score, play-by-play, substitutions, and play analysis. <b>ZoneX-derived:</b> possessions, efficiency, descriptor zones, run windows, lineup stints, and this analytical narrative.</p><a href="${SOURCES.boxScore}" target="_blank" rel="noreferrer">Inspect official evidence ↗</a></section>
    </section>`;
}

export function hasPremiumGameDetail(team, game) {
  return Boolean(
    team
    && game
    && String(team.id) === PROVIDENCE_TEAM_ID
    && (!team.sport || team.sport === "mcb")
    && String(game.id) === PROVIDENCE_BUTLER_GAME_ID
  );
}

export function renderPremiumGameDetail(state, team, game) {
  if (!hasPremiumGameDetail(team, game)) return "";
  const allowedTabs = new Set(["summary", "flow", "shot-profile", "box-score", "play-by-play", "recap"]);
  const tab = allowedTabs.has(state?.tab) ? state.tab : "summary";
  const tabBody = tab === "flow"
    ? renderFlow()
    : tab === "shot-profile"
      ? renderShotProfile()
      : tab === "box-score"
        ? renderBoxScore()
        : tab === "play-by-play"
          ? renderPlayByPlay()
          : tab === "recap"
            ? renderRecap()
            : renderSummary();
  return `${renderGameHero(tab)}${tabBody}`;
}

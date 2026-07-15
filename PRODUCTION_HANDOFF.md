# ZoneX 4173 Production Handoff

## Objective

Replace the destination application's ZoneX presentation layer with the frontend demonstrated by this repository while preserving the destination application's live-feed clients, authentication, authorization, APIs, canonical identities, and selected-team behavior.

Use `https://zonex.mdaley.net/` only as the feature, route, interaction, and data-field contract. Do not reproduce its current visual styling. The 4173 product is the visual source of truth.

## Remote-agent operating model

This handoff is intentionally codebase-agnostic. The remote implementation agent already has its own destination repository; that repository is the only implementation target. The agent does not need access to any Anthony Denk local folder or repository.

Use this public repository in read-only mode for:

- the approved UI and interaction implementation;
- design tokens, layout, navigation, charts, motion, tutorials, and tooltips;
- route, page, tab, and state coverage;
- the normalized live-feed contracts and acceptance gates below.

Use the destination repository for all implementation work, commits, tests, and deployment. Its existing live website feed clients and service layer are authoritative. Do not introduce a new database, replace those feeds, scrape rendered ZoneX HTML, or recreate the backend from the reference fixtures.

### Prohibited dependency

Supabase is not part of this product or handoff. Do not add Supabase packages, clients, queries, RPCs, migrations, RLS policies, environment variables, or architectural assumptions. If the destination repository contains obsolete Supabase code, do not wire the redesigned UI to it; use the live feed layer that currently powers the destination application.

## Current integration status — read before swapping

The 4173 folder is frontend-complete but fixture-backed. It does **not** call the destination application's live feeds, authentication services, Eddie service, or live refresh channels. `data.js` contains audit-derived reference data, and the Providence player portraits under `assets/players/` are local copies of the current live media—not a live roster-media feed.

Do not replace the destination application with this static folder and expect live data to flow automatically. The remote implementation must retain the destination repository's existing live-data and authentication layer and bind its responses into the 4173 renderers, or replace the `data.js` import with the typed adapters defined below. In the destination application, player portraits must bind to the canonical player-media URL returned by the live roster response rather than the local reference files.

The safe swap is therefore: **4173 presentation and interaction system + the destination repository's existing ZoneX router, identity, authorization, live-feed clients, APIs, source governance, and live services.**

## Required production outcome — four release gates

The handoff is not complete when the reference frontend merely looks correct. The remote implementation agent owns all four gates below and must report evidence for each one.

| Gate | Required production result | Pass evidence |
|---|---|---|
| **1. Visual and UX handoff** | Every existing MCB/WCB route uses the 4173 design system, shell, page hierarchy, charts, motion, tutorials, tooltips, responsive states, and interaction behavior without removing production features. | Route-by-route desktop/mobile screenshots, interaction tests, accessibility checks, and the page-assessment matrix. |
| **2. Automatic live-data connection** | The destination repository's existing live-feed loaders, requests, subscriptions, permissions, and canonical IDs populate the new components automatically. No audit fixture or locally copied player image is shipped as production data. | Network/feed evidence for at least two MCB teams and one WCB team; team switching and refresh tests; no `TEAM_FIXTURES` import in the destination runtime. |
| **3. `10.0.0.60` AI connection** | Every surface explicitly identified as AI-generated uses the centralized server-side Eddie adapter backed by the existing service at `10.0.0.60`. The browser never calls the private address. | Deployed server connectivity check, traced requests for every AI surface, grounded response citations, failure-state test, and proof that the client bundle contains no private IP. |
| **4. Literal production replacement** | The destination repository's current routes, auth, live data, permissions, and workflows remain intact while the new presentation replaces its old UI. A signed-in user sees live ZoneX data immediately after deployment with no manual fixture toggle or duplicate application. | Destination-environment smoke test covering login → onboarding/authorized workspace → team switch → dashboard → player → recruiting/prospect → game/live → Eddie, plus rollback verification. |

“Drop-in replacement” means the destination repository's existing live-data and service layer is retained and connected beneath the new presentation. It does **not** mean deploying the static reference folder beside or instead of the destination application.

### Explicit production-only removal gate

Before release, the production runtime must contain none of the following reference behaviors:

- `TEAM_FIXTURES` as a user-facing data source;
- `eddieResponse()` or any other hard-coded AI response generator;
- local `assets/players/mcb-2507-*` files as the authoritative roster-image source;
- prototype-only records, scores, roster rows, game rows, stories, NIL estimates, or live simulations presented as current;
- browser requests to `10.0.0.60`;
- Supabase dependencies, clients, environment variables, migrations, or runtime calls;
- a parallel replacement auth, database, router, or entity-ID system.

Fixtures may remain only in isolated development tests and Storybook/demo fixtures that cannot enter authenticated production routes.

## Non-negotiable rules

1. Preserve the ZoneX wordmark and teal identity. Use the logo-derived light mint as the secondary accent; do not introduce yellow.
2. Support MCB and WCB only for this release, with feature parity.
3. Every route and request must remain scoped by `teamId`, `sport`, and `season`.
4. Never show a prior team’s player, story, target, roster, incumbent, or analysis after selected-team context changes.
5. Selected team and authorized workspace are different concepts. Existing backend authorization remains authoritative.
6. Missing evidence is never coerced to zero, average, neutral, or a cross-team fallback.
7. Modeled values must remain numeric when the product promises an estimate—especially transfer-portal NIL—while being labeled with method, range, and evidence quality.
8. History and Coverage remain demo-authorized surfaces. There is no existing Admin product to redesign.
9. Supabase is prohibited. The redesigned UI must bind only to the destination repository's current live website feed layer.

## Route implementation map

| Production surface | 4173 renderer/state |
|---|---|
| Dashboard lifecycle | `renderDashboard`; `mode=game-week|game-day|live|offseason` |
| Recruiting board/portal/upload | `renderRecruiting`; `tab=board|portal|upload` |
| Prospect profile | `renderProspect`; Overview, Translation, Team Fit, Compare, NIL, Evidence |
| Players/roster | `renderPlayers`; Roster and Compare |
| Player profile | `renderPlayer`; Summary, Offense, Defense, Shooting, Trends, Context |
| Canonical compare | `renderCompare`; Player, Prospect/Incumbent, Matchup, Self, Team |
| Games/game detail | `renderGames`, `renderGameDetail`; Summary, Flow, Shot Profile, Box Score, Play-by-play, Recap |
| Dedicated live product | `renderLive`; idle, pregame, live, postgame and eight analysis sections |
| Playbook | `renderPlaybook` |
| Reports | `renderReports`; desk and governed source drill-downs (generated report objects, depth controls, rerun, and export remain backend integrations) |
| Advanced | `renderAdvanced` |
| News/Social | `renderNews` |
| Ask Eddie | `renderEddie` |
| Settings | `renderSettings` |
| Login/onboarding | `renderLogin`, `renderOnboarding` |
| Demo History/Coverage | `renderHistory`, `renderCoverage` |

Keep canonical production paths. Treat the prototype’s query router as a state demonstration, not a requirement to replace the production router. `/compare` should be the canonical comparison workspace; redirect duplicate compare entry points into it while preserving context. The existing prospect path should open the corresponding 4173 prospect layout and selected tab.

## Design-system implementation

- Copy the token definitions and base primitives from `styles.css`.
- Copy product layouts and component states from `product.css`.
- Keep system/SF Pro font stacks—no remote font dependency is required.
- Preserve the three-plane desktop shell: primary left navigation, central workspace, optional evidence inspector.
- Preserve the second-level left section rail on desktop and horizontal section rail on mobile.
- Use glass for navigation/context/overlay hierarchy, not for every content container.
- Use editorial border-separated reads, spatial canvases, tables, scoreboards, or charts according to the decision. Do not collapse all content back into identical cards.
- All interactions must retain keyboard focus, visible focus treatment, 44px touch targets, reduced-motion support, forced-color support, and print behavior.

### Motion and spatial layer

- Reuse `motion.js` as the motion grammar: 100–130ms press feedback, 150–180ms hover/color response, 200–240ms route entry, 240–280ms data reconfiguration, and longer chart draw only once when the visualization first enters view.
- Do not replay page entry when a tooltip, toast, Academy rail, Evidence panel, sort control, or theme state changes.
- Preserve the application-level Reduce Motion preference in addition to the operating-system media query.
- Use `three-scenes.js` only for the two current, governed encodings: Rotation Core workload and Prospect Overview fit. The canvas is always supplemental and `aria-hidden`; exact values and controls remain HTML.
- Do not add Three.js to shot charts without governed XY events, exact game-flow charts, Live idle/pregame, NIL, Reports, Settings, tables, or Eddie decoration.
- Lazy-load the pinned local Three.js module/core pair, cap DPR at 1.5, render on demand, dispose every observer/listener/geometry/material/context, and retain the HTML/CSS fallback for mobile, reduced motion/transparency, forced colors, Save-Data, missing metrics, and WebGL failure.

## ZoneX Academy integration

Preserve the learning system as a product layer, not static help copy:

- Every authenticated tab, lifecycle mode, secondary section, profile section, comparison mode, settings section, and demo utility resolves to a contextual tutorial. The current registry covers 80 distinct view variants.
- `Learn this view` is persistent and replayable. It opens a non-modal right rail on desktop and an accessible bottom/full-height sheet on mobile.
- First-run education is an optional prompt after onboarding; it never auto-launches a blocking tour.
- Tutorial completion is stored by view contract rather than selected team, while tutorial examples always interpolate the current team, sport, season, conference, player, prospect, or game context.
- Analytics labels expose a short hover/focus definition and a full click/tap methodology. Full methodology includes definition, formula or explicit unavailable-method state, inputs, interpretation, caveat, source, missing-value rule, and version.
- Learning and Evidence remain separate: Learning explains meaning and intended use; Evidence proves the source and derivation of the displayed value.
- Formula text must come from the governed metric registry. Never let generative AI invent a formula, calibration sample, source, or model version.
- Production should store progress per signed-in user under a versioned learning contract and invalidate only when the associated workflow or methodology materially changes.

## Data adapter contract

Replace `data.js` fixtures with typed production adapters. The rendering layer should receive a normalized selected-team view model containing:

```ts
type SelectedContext = {
  teamId: string;
  teamName: string;
  conference: string;
  sport: "mcb" | "wcb";
  season: number;
  authorization: "authorized" | "read-only" | "denied";
};

type EvidenceValue<T> = {
  value: T | null;
  state: "observed" | "derived" | "modeled" | "staff-owned" | "unresolved";
  source?: string;
  sample?: string;
  refreshedAt?: string;
  formulaVersion?: string;
};
```

Every dashboard, roster, recruiting, game, report, news, and Eddie request must accept the same selected context. Cancel or discard stale responses when context changes.

Canonical entity resolution is strict: a prospect, player, game, report, or conversation ID that is absent from the selected context renders a not-found/unresolved state. Never substitute the first available row.

### Live website feed binding matrix

The remote agent must map the destination repository's existing live feeds into these normalized UI domains. Existing endpoint names, clients, caching, and transport remain authoritative; the handoff defines the consumer contract, not a replacement backend.

| UI domain | Required live-feed inputs | Required context keys |
|---|---|---|
| Selected workspace | Team identity, display name, conference, sport, season, authorization, crest/media, and available workspaces. | `teamId`, `sport`, `season` |
| Dashboard lifecycle | Schedule/current game state, opponent, team record, season/recent form, team statistics, roster availability, coverage state, and lifecycle-specific decisions. | `teamId`, `sport`, `season`, lifecycle mode |
| Players and player profiles | Canonical player ID, biography, eligibility, roster status, PFP URL, game/season production, advanced metrics, trends, shots, play types, lineups/stints, development context, and evidence metadata. | `teamId`, `sport`, `season`, `playerId` |
| Games and Live | Canonical game ID, schedule status, score, clock, period, possession, box score, play-by-play, shot events, lineups/stints, fouls, timeouts, WARS inputs, recap inputs, and feed completeness. | `teamId`, `sport`, `season`, `gameId` |
| Recruiting board and portal | Board entries, portal status, canonical prospect IDs, source program/conference, availability, staff state, evaluation state, film/coverage, and workflow metadata. | `teamId`, `sport`, `season`, filters |
| Prospect profile | Prospect identity/media, role, production, efficiency, schedule/opponent strength, translation metrics, projection, selected-team fit, eligible incumbent roster, evidence, and portal state. | `teamId`, `sport`, `season`, `prospectId`, optional `incumbentId` |
| NIL | Numeric P10/P50/P90 model outputs, selected-team adjustment, comparable transactions, component drivers, market context, source dates, model version, and estimate disclosure. | `teamId`, `sport`, `season`, `prospectId` |
| Playbook and Advanced | Existing playbook objects, tactical tags, personnel mappings, analytical datasets, benchmarks, filters, and evidence/source metadata. | `teamId`, `sport`, `season`, entity/filter IDs |
| Reports | Report objects, generation state, selected scope, source/evidence bundle, sections, exports, rerun state, and canonical report ID. | `teamId`, `sport`, `season`, `reportId` |
| News and social | Selected-team stories, canonical story/source ID, publisher, timestamp, image/media, team/player associations, materiality signals, and staff workflow state. | `teamId`, `sport`, `season` |
| Eddie | Current selected context plus the governed evidence bundle retrieved from the live domains above. | Selected context, task, entity ID, conversation ID |

Every response must retain its native loading, partial, stale, empty, error, unauthorized, and refresh states. The UI must render those states without consulting `data.js`. Live PFP URLs must populate the Rotation Core portraits while preserving the green halo treatment.

The remote implementation agent must inspect the destination repository and provide a completed mapping table with: destination client/loader, actual live endpoint or service, response type, normalized UI domain, refresh behavior, and error/coverage state. No domain is complete until a real live response has rendered in the redesigned component.

### Automatic live-data migration procedure

1. Inventory the destination repository's route loaders, hooks, live-feed clients, requests, subscriptions, auth guards, cache keys, canonical entity types, and mutation contracts **before** replacing a page.
2. Keep those destination live-feed paths and mutation paths authoritative. Do not recreate them from the reference fixture and do not invent competing endpoints when an existing contract already serves the data.
3. Add a thin normalization layer from each existing destination live-feed response into the view models consumed by the 4173 components. Presentation components must receive data through props/loaders rather than importing `data.js`.
4. Preserve loading, partial, empty, error, stale, unauthorized, modeled, and unresolved states. A missing field must not break the whole page or silently inherit a fixture value.
5. Bind all media—including player PFPs, team marks, news images, film, and generated reports—to the canonical URLs returned by the live feeds. Preserve the green PFP halo treatment in Rotation Core while using live player media.
6. Preserve existing mutations and staff workflows: filters, board state, notes, incumbent selection, uploads, report generation, exports, settings, and onboarding must write through the destination repository's current services.
7. Key requests and caches by `teamId + sport + season + entityId` as applicable. Abort or discard stale requests after a context change.
8. Remove the fixture import from every authenticated production bundle, then prove that hard refresh, deep link, Back/Forward, and team switching all repopulate from live sources.

The migration should be presentation-first: keep the destination route and live loader, replace its rendered component with the corresponding 4173 view, normalize the live result, verify parity against `https://zonex.mdaley.net/`, and only then move to the next route.

## Eddie integration

The production Eddie client must call one centralized internal ZoneX AI service. That server-side adapter must use the existing Eddie service contract at `10.0.0.60`; never expose or depend on a private LAN address directly in browser code.

Configure the server-side adapter through environment configuration rather than scattered literals:

```env
EDDIE_BASE_URL=http://10.0.0.60
```

The exact port, route, authentication, request schema, streaming protocol, and timeout policy must come from the existing Eddie service contract; do not guess them from this reference frontend. If the deployed ZoneX server cannot route to the private `10.0.0.60` network, the production owner must provide a secure server-to-server private-network path or gateway. The public browser must never be used as the bridge.

### AI surface routing matrix

Every item below that produces generative interpretation or recommendation must use the centralized Eddie adapter and the current selected-team evidence bundle:

| Surface | Eddie responsibility | Required grounding |
|---|---|---|
| Ask Eddie | Conversational answer, decision, correlation, bounded estimate, and follow-up reasoning. | Team, player, game, recruiting, shot, lineup/stint, play-by-play, and source metadata relevant to the question. |
| Dashboard decision intelligence | Dynamic decision headline, staff implication, risk/opportunity correlation, and recommended next action. | Current lifecycle mode, selected team, schedule/game context, roster, trends, coverage, and opponent/market context when applicable. |
| Live AI Coach | Score/clock/possession-aware recommendation and what would change it. | Live score, clock, possession, lineup, foul/time-out state, recent sequence, play-by-play, and sample size. |
| Recruiting prospect profile | Dynamic player headline, translation assessment, team-fit narrative, incumbent comparison interpretation, and recruiting recommendation. | Prospect production, role, efficiency, opponent/league strength, schedule strength, projection, selected roster, target conference, and selected incumbent. |
| Transfer-portal NIL narrative | Explanation of the deterministic/model estimate, major drivers, comparable context, team adjustment, and risk. | Governed NIL model outputs, ranges, comparables, role/production/market inputs, evidence age, and selected-team context. Eddie must not invent the numeric estimate. |
| Player development | Correlated strengths/weaknesses, role implication, development priority, and validation plan. | Player trends, possessions, shot profile, play type, lineup context, opponent strength, workload, and film/coverage state. |
| Game analysis and recap | Turning points, tactical explanation, staff consequence, and next-game action. | Box score, play-by-play, lineups/stints, shot events, opponent context, and coverage boundaries. |
| Reports, Advanced, Playbook, and News staff briefs | Decision narrative or recommendation when the UI labels it as AI-generated. | The governed data object for that surface plus selected-team context, timestamps, and source metadata. |

Deterministic statistics, formulas, rankings, NIL calculations, permissions, and source states remain owned by the governed ZoneX data/model layer. Eddie interprets them; it does not replace or fabricate them.

All AI calls must pass a shared envelope similar to:

```ts
type EddieRequest = {
  task: string;
  selectedContext: SelectedContext;
  entity?: { type: "team" | "player" | "prospect" | "game" | "report"; id: string };
  question?: string;
  evidence: Array<{
    key: string;
    value: unknown;
    state: EvidenceValue<unknown>["state"];
    source?: string;
    sample?: string;
    refreshedAt?: string;
    formulaVersion?: string;
  }>;
  conversationId?: string;
};
```

The adapter response must keep the recommendation, reasoning, limitations, citations/evidence keys, and next validation step structurally separate so the UI can render and inspect them. A network/model failure renders a retryable, evidence-preserving state; it must not silently substitute a fixture answer.

Eddie must:

- answer the basketball decision being asked;
- retrieve broadly across team, player, game, recruiting, shot, and play-by-play data;
- correlate multiple metrics rather than repeat rows;
- use sport-specific coaching vocabulary;
- provide a best estimate when exact possession linkage is incomplete;
- distinguish the recommendation from its certainty;
- cite the evidence used and name what would change the conclusion;
- avoid a bare “I don’t know” when a bounded inference can be made.

For lineup questions, search player workload, role, creation, shot quality, play-by-play stints, and any available five-player possession table. If the exact requested segmentation is absent, return the best personnel estimate, the basketball reasoning, the limitation, and the next validation sample.

## NIL integration

NIL belongs inside transfer-portal prospect profiles. Do not create a standalone NIL product.

Every portal prospect must receive:

- P10, P50, and P90 annual package estimates;
- selected-team adjustment;
- a separately labeled commercial scenario or estimate, with independence from the roster package proven before it enters a total;
- value waterfall;
- package components and major drivers;
- comparable transactions when available;
- model version, source recency, and estimate disclosure.

Sparse direct comparisons widen the interval; they do not produce `Unknown`. Do not add national roster-market value and selected-team roster value together because they are alternative views of the same package.

## Acceptance checks

- All four release gates above are explicitly signed off; visual completion alone cannot close the handoff.
- A production build or CI assertion fails if authenticated routes import `TEAM_FIXTURES`, call `eddieResponse()`, or use the local Providence PFP files as authoritative production data.
- The destination repository's existing live-feed requests, cache behavior, auth guards, canonical IDs, writes, and realtime refreshes remain functional after the presentation swap.
- No destination runtime dependency, environment variable, request, migration, or architecture relies on Supabase.
- Every AI-generated surface in the routing matrix reaches the centralized ZoneX server adapter; server traces confirm Eddie at `10.0.0.60`, while the browser bundle and network log contain no private-IP request.
- Eddie unavailability, timeout, malformed output, and incomplete evidence each render an honest retryable state without losing the underlying deterministic analytics.
- All production tabs and secondary sections route to real destinations.
- Browser Back/Forward restores the exact team, sport, season, page, subpage, and entity.
- Team switching clears or refetches every team-owned surface before rendering.
- Providence MCB, Duke MCB prospect 412, and a WCB context pass isolation tests.
- Prospect incumbent selector includes only the selected team’s eligible roster.
- Every portal profile has a numeric NIL interval.
- Dashboard lifecycle, tables, charts, shot-map controls, compare modes, settings toggles, login/create-account views, and onboarding controls work by mouse and keyboard.
- All 80 view-guide keys resolve, every rendered metric-help key resolves to the methodology registry, and no new tab can ship without a guide-coverage assertion.
- Tooltips work by mouse and keyboard without clipping; touch opens full methodology; Escape and mobile focus trapping return focus to the exact launch control.
- Idle and incomplete coverage states never display fabricated live metrics.
- Desktop, tablet, mobile, light, dark, reduced-motion, and print layouts pass visual QA.
- No console errors, uncaught promise rejections, horizontal document overflow, broken links, or unlabeled simulations remain.
- Treat the page-assessment audit as a release gate: frontend-aligned rows may migrate directly; rows marked backend/data/workflow-gated require their production service before the corresponding action can be called complete.

## Local reference

Run the reference frontend from this directory:

```bash
python3 -m http.server 4173
```

Use the 4173 implementation as the visual and interaction reference during production integration. Do not treat the static fixture layer as production code.

See [`../ZONEX_MOTION_3JS_AND_PAGE_ALIGNMENT_AUDIT_2026-07-15.md`](../ZONEX_MOTION_3JS_AND_PAGE_ALIGNMENT_AUDIT_2026-07-15.md) for the final 55-document alignment matrix, required route families, spatial/motion guardrails, and measured browser QA results.

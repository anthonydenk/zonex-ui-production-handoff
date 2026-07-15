# ZoneX Future Product — 4173

This is the standalone ZoneX frontend redesign running at `http://127.0.0.1:4173/`.

The deployed application at `https://zonex.mdaley.net/` is the feature and data-field contract. The visual system, information hierarchy, navigation, charts, and interaction model are the approved 4173 direction: Apple-influenced spacing and material, ZoneX teal and logo-derived mint, editorial decision briefs, distinct analytical canvases, and fewer repetitive cards.

## Run locally

From this directory:

```bash
python3 -m http.server 4173
```

Then open:

```text
http://127.0.0.1:4173/?tab=overview&scenario=planning&metric=minutes
```

There is no package install, build step, CDN dependency, or external font request.

## Implemented product surfaces

- Dashboard lifecycle: Game Week, Game Day, Live, and Offseason.
- Dashboard workspaces: team profile, shot map, rotation core, possessions, roster decisions, talent market, development, and season review.
- Recruiting: board, list view, search/filter controls, transfer portal, recruiting-specific film upload, and routed prospect profiles.
- Prospect profile: Overview, Translation, Team Fit, switchable incumbent Compare, NIL, and Evidence.
- Players: sortable roster, six-section player profile, and five comparison modes.
- Games: all/home/away ledger and game detail with Summary, Flow, Shot Profile, Box Score, and Recap.
- Live: truthful idle and pregame states plus visibly labeled live/postgame simulations across Flow, Four Factors, Tempo, Shot Chart, Players, WARS, and AI Coach.
- Reports desk and governed source drill-downs, Playbook, Advanced, News/Social, demo-only History and Coverage, Settings, login, and five-step onboarding.
- Ask Eddie as a dedicated chat workspace with decision-oriented basketball responses and evidence chips.
- ZoneX Academy across all 80 authenticated page variants: replayable view tutorials, a 52-topic governed analytics glossary, rich hover/focus definitions, and full methodology panels with formula—or an explicit model gate—plus inputs, interpretation, source, version, and limitations.
- Two restrained, data-bound Three.js instruments: a workload constellation on Game Week Rotation Core and a three-signal fit instrument on Prospect Overview. Both are supplemental to exact HTML values and fall back completely on mobile, reduced motion/transparency, forced colors, Save-Data, incomplete bindings, or unavailable WebGL.
- A route-keyed motion system with short content entry, first-view chart resolution, limited pointer depth, an in-product Reduce Motion preference, and no perpetual ambient animation.
- MCB and WCB selected-team contexts with no cross-team fallback.

## Routing and context contract

The prototype is a query-routed SPA. Every product route preserves:

```text
team
teamId
sport
season
page
tab
```

Dashboard routes also preserve lifecycle `mode`; relevant routes preserve player, prospect, game, incumbent, compare-mode, live-state, scenario, and metric values.

Examples:

```text
/?team=providence&mode=game-week&tab=shooting
/?page=recruiting&team=providence&tab=portal
/?page=prospect&team=duke&prospectId=412&tab=nil
/?page=player&team=providence&playerId=414898010&tab=shooting
/?page=live&team=providence&liveState=live&tab=ai-coach
/?page=login&authMode=create
/?page=onboarding&team=providence-w&step=3
```

## Data boundary

The Providence MCB fixture mirrors visible deployed-route fields and values used during the audit, including the 15–18 season record, recent and season margins, shot coverage, all 15 displayed roster production rows, completed-game rows, recruiting fields, and prospect/NIL structure. Duke prospect 412 mirrors the deployed Camren Hunter evaluation and current NIL fields. The WCB fixture proves route-shell parity and selected-team isolation; it does not claim production coverage where the local fixture has no schedule, news, or portal rows.

Values described as simulated, modeled, planning, prototype, or unresolved are intentionally labeled in the UI. Production integration must replace `data.js` with governed API adapters while preserving those semantic states. Missing values and unknown entity IDs must not silently become zero, neutral, the first row, or another team's data.

## File map

- `index.html` — minimal application mount.
- `styles.css` — original approved 4173 tokens, shell, primitives, and responsive foundation.
- `product.css` — the product-wide extension for every route and component.
- `data.js` — selected-team fixtures and navigation/tab contracts.
- `pages.js` — route renderers and analytical visualizations.
- `help-content.js` — the complete per-view tutorial registry and truth-preserving analytics methodology registry.
- `motion.js` — route-keyed interaction motion, viewport-aware chart resolution, and lifecycle cleanup.
- `three-scenes.js` — lazy, disposable spatial instruments and accessibility/performance fallbacks.
- `app.js` — URL state, routing, team context, interaction state, ZoneX Academy, Eddie prototype logic, and accessibility behavior.
- `vendor/three/` — pinned Three.js `0.185.1` module/core pair and upstream MIT license; no runtime CDN.
- `assets/` — ZoneX marks and visual references.

## Production swap boundary

This is a completed frontend design prototype, not a backend deployment. A remote implementation agent should use its own destination repository's existing authentication, authorization, live-feed clients, APIs, source governance, and canonical route handlers; replace the current presentation layer with this system; and map each renderer to the live response types. Supabase is explicitly out of scope and must not be introduced. Do not copy prototype fixtures or simulated Eddie responses into the destination application.

The final page-assessment and QA disposition is documented in [`../ZONEX_MOTION_3JS_AND_PAGE_ALIGNMENT_AUDIT_2026-07-15.md`](../ZONEX_MOTION_3JS_AND_PAGE_ALIGNMENT_AUDIT_2026-07-15.md). It separates frontend-complete behavior from backend-, workflow-, and data-gated production work.

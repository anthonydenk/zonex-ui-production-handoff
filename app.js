import {
  DASHBOARD_TABS,
  PAGE_TABS,
  PRIMARY_NAV,
  TEAM_FIXTURES,
  UTILITY_NAV,
  getTeam
} from "./data.js?v=4173.44";
import {
  escapeHtml,
  getPageLabel,
  getSecondaryTabs,
  renderCurrentPage,
  renderLogin,
  renderOnboarding
} from "./pages.js?v=4173.44";
import {
  GUIDE_REGISTRY_SIZE,
  METRIC_HELP,
  buildTutorial,
  hasTutorialGuide,
  metricHelpGroups,
  resolveMetricHelpKey,
  tutorialRouteKey
} from "./help-content.js?v=4173.42";
import { cancelExperienceMotion, hydrateExperienceMotion } from "./motion.js?v=4173.42";
import { disposeThreeScenes, hydrateThreeScenes } from "./three-scenes.js?v=4173.44";

const app = document.getElementById("app");
const html = document.documentElement;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const mobileNav = window.matchMedia("(max-width: 1040px)");
const LEARNING_STORAGE_KEY = "zonex-learning-v1:demo-coach";
const SIDEBAR_STORAGE_KEY = "zonex-sidebar-collapsed";
let activeTooltipTrigger = null;

function loadSidebarPreference() {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function emptyLearningProgress() {
  return { version: 1, completedGuides: {}, dismissedPrompts: {}, seenTopics: {} };
}

function loadLearningProgress() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(LEARNING_STORAGE_KEY) || "null");
    if (!saved || typeof saved !== "object") return emptyLearningProgress();
    return {
      ...emptyLearningProgress(),
      ...saved,
      completedGuides: saved.completedGuides && typeof saved.completedGuides === "object" ? saved.completedGuides : {},
      dismissedPrompts: saved.dismissedPrompts && typeof saved.dismissedPrompts === "object" ? saved.dismissedPrompts : {},
      seenTopics: saved.seenTopics && typeof saved.seenTopics === "object" ? saved.seenTopics : {}
    };
  } catch {
    return emptyLearningProgress();
  }
}

const defaultTabs = {
  dashboard: "overview",
  recruiting: "board",
  players: "roster",
  player: "summary",
  prospect: "overview",
  reports: "overview",
  games: "all",
  "game-detail": "summary",
  playbook: "overview",
  advanced: "national",
  news: "news",
  settings: "profile",
  live: "overview"
};

const state = {
  page: "dashboard",
  mode: "offseason",
  tab: "overview",
  scenario: "planning",
  metric: "minutes",
  teamSlug: "providence",
  prospectId: null,
  playerId: null,
  gameId: null,
  incumbentId: null,
  leftId: null,
  rightId: null,
  compareMode: "player",
  liveState: "idle",
  authMode: "signin",
  step: 1,
  messageThreads: Object.create(null),
  messages: [],
  inspectorOpen: false,
  inspector: {
    title: "Selected-team evidence",
    body: "Every visible value remains bound to the selected team, sport, season, source, method, and coverage state."
  },
  sidebarOpen: false,
  sidebarCollapsed: loadSidebarPreference(),
  teamMenuOpen: false,
  toolsOpen: false,
  learningOpen: false,
  learningView: "tour",
  learningStep: 0,
  learningMetric: null,
  learningReturnView: "tour",
  learningFocusReturn: null,
  learningTargetMissing: false,
  learningProgress: loadLearningProgress(),
  glossaryQuery: "",
  overlayFocusReturn: null,
  rosterSort: "ppg",
  toast: "",
  toastTimer: null
};

state.contextError = null;

function saveLearningProgress() {
  try {
    window.localStorage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(state.learningProgress));
  } catch {
    // Product education remains usable when storage is blocked or full.
  }
}

function expectedTutorialKeys() {
  const dashboard = Object.entries(DASHBOARD_TABS).flatMap(([mode, tabs]) => tabs.map(([tab]) => `dashboard:${mode}:${tab}`));
  const pageTabs = ["games", "playbook", "players", "recruiting", "reports", "news", "settings"]
    .flatMap((page) => (PAGE_TABS[page] || []).map(([tab]) => `${page}:${tab}`));
  return [
    ...dashboard,
    ...["overview", "flow", "four-factors", "tempo", "shot-chart", "players", "wars", "ai-coach"].map((tab) => `live:${tab}`),
    ...pageTabs,
    ...["summary", "flow", "shot-profile", "box-score", "play-by-play", "recap"].map((tab) => `game-detail:${tab}`),
    ...["summary", "offense", "defense", "shooting", "trends", "context"].map((tab) => `player:${tab}`),
    ...["overview", "translation", "team-fit", "compare", "nil", "evidence"].map((tab) => `prospect:${tab}`),
    ...["player", "prospect", "matchup", "self", "team"].map((mode) => `compare:${mode}`),
    "eddie", "advanced", "history", "coverage"
  ];
}

const missingTutorialGuides = expectedTutorialKeys().filter((key) => !hasTutorialGuide(key));
if (missingTutorialGuides.length) console.error("ZoneX Learning: missing view guides", missingTutorialGuides);

function teamContextKey(team = getTeam(state.teamSlug)) {
  return `${team.id}:${team.sport}:${team.season}`;
}

function messagesForTeam(team = getTeam(state.teamSlug)) {
  const key = teamContextKey(team);
  if (!Array.isArray(state.messageThreads[key])) state.messageThreads[key] = [];
  return state.messageThreads[key];
}

function syncCurrentMessages(team = getTeam(state.teamSlug)) {
  state.messages = messagesForTeam(team);
  return state.messages;
}

function escapeSelectorValue(value) {
  if (window.CSS?.escape) return window.CSS.escape(String(value));
  return String(value).replace(/["\\]/g, "\\$&");
}

function visibleElement(selector) {
  return Array.from(document.querySelectorAll(selector)).find((element) => {
    if (element.hidden || element.closest("[inert]")) return false;
    const style = window.getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.bottom > 0 && rect.left < window.innerWidth && rect.top < window.innerHeight;
  });
}

function renderedElement(selector) {
  return Array.from(document.querySelectorAll(selector)).find((element) => {
    if (element.hidden) return false;
    const style = window.getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
  });
}

function focusVisible(selector) {
  if (!selector) return;
  window.requestAnimationFrame(() => {
    const target = visibleElement(selector) || Array.from(document.querySelectorAll(selector)).find((element) => {
      if (element.hidden || element.closest("[inert]")) return false;
      const style = window.getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
    });
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const offscreen = rect.right <= 0 || rect.bottom <= 0 || rect.left >= window.innerWidth || rect.top >= window.innerHeight;
    if (offscreen) target.scrollIntoView({ block: "center", inline: "nearest", behavior: "auto" });
    target.focus({ preventScroll: true });
  });
}

function focusIdentity(element) {
  const identities = [
    ["mode", "data-mode"],
    ["scenario", "data-scenario"],
    ["metric", "data-metric"],
    ["secondaryTab", "data-secondary-tab"],
    ["tabLink", "data-tab-link"],
    ["compareMode", "data-compare-mode"],
    ["boardView", "data-board-view"],
    ["shotView", "data-shot-view"]
  ];
  const identity = identities.find(([key]) => Object.prototype.hasOwnProperty.call(element.dataset, key));
  if (!identity) return null;
  const [key, attribute] = identity;
  return `[${attribute}="${escapeSelectorValue(element.dataset[key])}"]`;
}

function hydrateInteractiveSemantics() {
  document.querySelectorAll("[data-check]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.classList.contains("is-complete")));
  });
  document.querySelectorAll(".filter-chips button, .choice-grid button, .onboarding-choice button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.classList.contains("is-selected")));
  });
  ["board-view", "shot-view", "compare-mode"].forEach((name) => {
    const buttons = Array.from(document.querySelectorAll(`[data-${name}]`));
    const groups = new Set(buttons.map((button) => button.parentElement));
    groups.forEach((group) => {
      if (!group) return;
      group.setAttribute("role", "tablist");
      group.querySelectorAll(`[data-${name}]`).forEach((button) => {
        button.setAttribute("role", "tab");
        button.setAttribute("aria-selected", String(button.classList.contains("is-selected")));
      });
    });
  });
}

function teamFromParams(params) {
  state.contextError = null;
  const explicit = params.get("team");
  if (explicit) {
    const explicitTeam = TEAM_FIXTURES[explicit]
      || Object.values(TEAM_FIXTURES).find((team) => team.slug === explicit);
    if (explicitTeam) return explicitTeam.slug;
  }
  const teamId = params.get("teamId");
  const match = Object.values(TEAM_FIXTURES).find((team) => team.id === teamId && (!params.get("sport") || team.sport === params.get("sport")));
  if (match) return match.slug;
  if (explicit || teamId) state.contextError = `ZoneX could not resolve the requested team context${teamId ? ` (${teamId})` : ""}. No other team's workspace has been substituted.`;
  return "providence";
}

function validPage(page) {
  return ["dashboard","eddie","live","games","game-detail","playbook","players","player","recruiting","prospect","compare","advanced","history","reports","coverage","news","settings","login","onboarding"].includes(page);
}

function readLocation() {
  const params = new URLSearchParams(window.location.search);
  const page = params.get("page") || "dashboard";
  state.page = validPage(page) ? page : "dashboard";
  state.mode = ["game-week","game-day","live","offseason"].includes(params.get("mode")) ? params.get("mode") : "offseason";
  state.tab = params.get("tab") || defaultTabs[state.page] || "overview";
  state.scenario = ["verified","planning","upside"].includes(params.get("scenario")) ? params.get("scenario") : "planning";
  state.metric = ["minutes","scoring","creation","rebounding"].includes(params.get("metric")) ? params.get("metric") : "minutes";
  state.teamSlug = teamFromParams(params);
  state.prospectId = params.get("prospectId");
  state.playerId = params.get("playerId");
  state.gameId = params.get("gameId");
  state.incumbentId = params.get("incumbentId");
  state.leftId = params.get("leftId");
  state.rightId = params.get("rightId");
  state.compareMode = ["player","prospect","matchup","self","team"].includes(params.get("compareMode")) ? params.get("compareMode") : "player";
  state.liveState = ["idle","pregame","live","postgame"].includes(params.get("liveState")) ? params.get("liveState") : "idle";
  state.authMode = params.get("authMode") === "create" ? "create" : "signin";
  state.step = Math.min(5,Math.max(1,Number(params.get("step")) || 1));
}

function routeUrl(nextState = state) {
  if (nextState.contextError) return `${window.location.pathname}${window.location.search}`;
  const team = getTeam(nextState.teamSlug);
  const params = new URLSearchParams();
  if (nextState.page !== "dashboard") params.set("page", nextState.page);
  params.set("team", team.slug);
  params.set("teamId", team.id);
  params.set("sport", team.sport);
  params.set("season", String(team.season));
  if (nextState.page === "dashboard") params.set("mode", nextState.mode);
  if (nextState.tab) params.set("tab", nextState.tab);
  if (nextState.page === "dashboard" && nextState.mode === "offseason") {
    params.set("scenario", nextState.scenario);
    params.set("metric", nextState.metric);
  }
  if (nextState.prospectId && nextState.page === "prospect") params.set("prospectId", nextState.prospectId);
  if (nextState.playerId && nextState.page === "player") params.set("playerId", nextState.playerId);
  if (nextState.gameId && nextState.page === "game-detail") params.set("gameId", nextState.gameId);
  if (nextState.incumbentId && nextState.page === "prospect") params.set("incumbentId", nextState.incumbentId);
  if (nextState.leftId && nextState.page === "compare") params.set("leftId", nextState.leftId);
  if (nextState.rightId && nextState.page === "compare") params.set("rightId", nextState.rightId);
  if (nextState.page === "compare" && nextState.compareMode !== "player") params.set("compareMode", nextState.compareMode);
  if (nextState.page === "live" && nextState.liveState !== "idle") params.set("liveState", nextState.liveState);
  if (nextState.page === "login" && nextState.authMode === "create") params.set("authMode", "create");
  if (nextState.page === "onboarding") params.set("step", String(nextState.step));
  return `${window.location.pathname}?${params.toString()}`;
}

function normalizeTab(next) {
  const probe = { ...state, ...next };
  if (next.page && !Object.prototype.hasOwnProperty.call(next, "tab")) probe.tab = defaultTabs[next.page] || "overview";
  if (next.mode && next.page !== "live" && !Object.prototype.hasOwnProperty.call(next, "tab")) probe.tab = "overview";
  if (probe.page === "dashboard") {
    const allowed = (DASHBOARD_TABS[probe.mode] || []).map(([key]) => key);
    if (!allowed.includes(probe.tab)) probe.tab = "overview";
  }
  if (probe.page === "prospect" && !["overview","translation","team-fit","compare","nil","evidence"].includes(probe.tab)) probe.tab = "overview";
  if (probe.page === "player" && !["summary","offense","defense","shooting","trends","context"].includes(probe.tab)) probe.tab = "summary";
  if (probe.page === "game-detail" && !["summary","flow","shot-profile","box-score","play-by-play","recap"].includes(probe.tab)) probe.tab = "summary";
  const pageTabs = (PAGE_TABS[probe.page] || []).map(([key]) => key);
  if (pageTabs.length && !pageTabs.includes(probe.tab)) probe.tab = pageTabs[0];
  return probe;
}

function navigate(next, options = {}) {
  hideMetricTooltip();
  Object.assign(state, normalizeTab(next));
  state.sidebarOpen = false;
  state.teamMenuOpen = false;
  state.toolsOpen = false;
  state.inspectorOpen = false;
  state.learningOpen = false;
  state.learningMetric = null;
  state.overlayFocusReturn = null;
  const url = routeUrl(state);
  window.history[options.replace ? "replaceState" : "pushState"]({}, "", url);
  render({ focus: options.focus !== false });
  if (options.scroll !== false) window.scrollTo({ top: 0, behavior: "auto" });
}

function sortedTeam(team) {
  const sortable = ["ppg","mpg","rpg","apg","fg","three","shotQuality","gp","name","number","pos"];
  if (!sortable.includes(state.rosterSort)) return team;
  const key = state.rosterSort;
  const roster = [...team.roster].sort((a,b) => {
    if (key === "name" || key === "pos") return String(a[key]).localeCompare(String(b[key]));
    if (key === "number") return Number(a[key]) - Number(b[key]);
    return Number(b[key] ?? -Infinity) - Number(a[key] ?? -Infinity);
  });
  return { ...team, roster };
}

const ICONS = {
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="4" rx="2"/><rect x="14" y="11" width="7" height="10" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/>',
  eddie: '<path d="M12 2.8l1.7 5.1 5.1 1.7-5.1 1.7-1.7 5.1-1.7-5.1-5.1-1.7 5.1-1.7L12 2.8Z"/><path d="M18.2 15.6l.8 2.3 2.2.8-2.2.8-.8 2.2-.8-2.2-2.3-.8 2.3-.8.8-2.3Z"/>',
  live: '<circle cx="12" cy="12" r="2.2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.6 4.6a10.5 10.5 0 0 0 0 14.8M19.4 4.6a10.5 10.5 0 0 1 0 14.8"/>',
  games: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 10h18M7 14h3M14 14h3M7 18h3"/>',
  playbook: '<path d="M4 4.5c3.3-.9 5.8-.2 8 2v14c-2.2-2.2-4.7-2.9-8-2V4.5ZM20 4.5c-3.3-.9-5.8-.2-8 2v14c2.2-2.2 4.7-2.9 8-2V4.5Z"/><path d="M7 9.5c1.1-.1 2 .2 2.8.8M17 9.5c-1.1-.1-2 .2-2.8.8"/>',
  players: '<circle cx="9" cy="8" r="3.2"/><circle cx="17.5" cy="9" r="2.4"/><path d="M3.5 20c.4-4.1 2.2-6.2 5.5-6.2s5.1 2.1 5.5 6.2M14.2 14.3c3.7-.5 5.8 1.4 6.3 5.7"/>',
  recruiting: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M15.5 8.5l5-5"/>',
  compare: '<path d="M4 8h13M14 5l3 3-3 3M20 16H7M10 13l-3 3 3 3"/>',
  advanced: '<path d="M4 20V4M4 20h16"/><circle cx="8" cy="14" r="1.5"/><circle cx="11.5" cy="9" r="1.5"/><circle cx="16.5" cy="12" r="1.5"/><circle cx="18.5" cy="6" r="1.5"/>',
  reports: '<path d="M6 3h9l4 4v14H6V3Z"/><path d="M15 3v5h4M9 12h6M9 16h6"/>',
  news: '<rect x="3" y="5" width="18" height="15" rx="2.5"/><path d="M7 9h5v4H7V9ZM15 9h3M15 12h3M7 16h11"/>',
  history: '<path d="M4.5 8A8.5 8.5 0 1 1 4 15M4.5 8V3M4.5 8H9"/><path d="M12 7v5l3 2"/>',
  coverage: '<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6M4.5 12v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  evidence: '<path d="M12 3 3.5 7.5 12 12l8.5-4.5L12 3Z"/><path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5"/>',
  learn: '<circle cx="12" cy="12" r="9"/><path d="M9.7 9a2.45 2.45 0 1 1 3.4 2.26c-.78.34-1.1.82-1.1 1.74M12 17h.01"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  collapse: '<path d="M8.5 5 3.5 12l5 7M19.5 4v16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>'
};

function iconSvg(name, className = "") {
  return `<svg class="icon-inline ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.dashboard}</svg>`;
}

function teamCrestMarkup(team) {
  return team.logo
    ? `<img src="${escapeHtml(team.logo)}" alt="${escapeHtml(team.shortName)} crest" loading="eager" referrerpolicy="no-referrer" />`
    : escapeHtml(team.crest);
}

function navMarkup() {
  let group = "";
  return PRIMARY_NAV.map((item) => {
    const nestedActive = (item.id === "players" && state.page === "player") || (item.id === "recruiting" && state.page === "prospect") || (item.id === "games" && state.page === "game-detail");
    const active = state.page === item.id || nestedActive;
    const section = item.group !== group ? `<span class="nav-section-label">${escapeHtml(item.group)}</span>` : "";
    group = item.group;
    return `${section}<button class="nav-link ${active ? "is-active" : ""}" type="button" data-route-page="${item.id}" aria-label="${escapeHtml(item.label)}" title="${escapeHtml(item.label)}" ${active ? 'aria-current="page"' : ""}><span class="nav-glyph">${iconSvg(item.icon)}</span><span>${item.label}</span></button>`;
  }).join("");
}

function toolsMarkup() {
  return `<div class="tools-popover ${state.toolsOpen ? "is-open" : ""}" id="more-intelligence-menu" role="menu" aria-label="Data and demo tools" aria-hidden="${!state.toolsOpen}" ${state.toolsOpen ? "" : "inert"}><p>Data & demo tools</p>${UTILITY_NAV.map((item) => `<button type="button" role="menuitem" data-route-page="${item.id}"><i>${iconSvg(item.icon)}</i><span>${item.label}</span>${item.demo ? "<small>Demo only</small>" : ""}</button>`).join("")}</div>`;
}

function sidebarMarkup(team) {
  const hiddenFromInteraction = mobileNav.matches && (!state.sidebarOpen || state.inspectorOpen || state.learningOpen);
  const guideComplete = Boolean(state.learningProgress.completedGuides[tutorialRouteKey(state)]);
  const collapseLabel = state.sidebarCollapsed ? "Expand navigation" : "Collapse navigation";
  return `
    <aside class="sidebar glass ${state.sidebarOpen ? "is-open" : ""}" id="primary-sidebar" aria-label="Primary navigation" aria-hidden="${hiddenFromInteraction}" ${hiddenFromInteraction ? "inert" : ""}>
      <div class="sidebar-head"><span class="sidebar-brand"><img class="brand-wordmark" src="assets/zonex-logo-wordmark.png" alt="ZoneX" /><img class="brand-mark" src="assets/zonex-logo-mark.png" alt="" /></span><span class="sidebar-actions"><button class="icon-button sidebar-collapse" type="button" data-sidebar-collapse aria-label="${collapseLabel}" title="${collapseLabel}" aria-controls="primary-sidebar" aria-expanded="${!state.sidebarCollapsed}">${iconSvg("collapse")}</button><button class="icon-button sidebar-close" type="button" data-sidebar-close aria-label="Close navigation">${iconSvg("close")}</button></span></div>
      <nav class="primary-nav" aria-label="Application">${navMarkup()}</nav>
      <div class="sidebar-meta">
        <div class="freshness-row"><span class="freshness-pulse"></span><span>Selected-team evidence boundary active</span></div>
        <button class="nav-utility learn-button" type="button" data-learning-open="tour" data-learning-launch="sidebar" aria-label="Learn this view" title="Learn this view" aria-controls="learning-rail" aria-expanded="${state.learningOpen}">${iconSvg("learn")}<span>Learn this view</span>${guideComplete ? "" : '<i class="sidebar-help-dot" aria-label="New guide available"></i>'}</button>
        <div class="tools-anchor"><button class="nav-utility" type="button" data-tools-toggle aria-label="Data and demos" title="Data and demos" aria-controls="more-intelligence-menu" aria-expanded="${state.toolsOpen}">${iconSvg("coverage")}<span>Data & demos</span><b>⌘K</b></button>${toolsMarkup()}</div>
        <button class="nav-utility" type="button" data-route-page="settings" aria-label="Settings" title="Settings">${iconSvg("settings")}<span>Settings</span></button>
        <button class="coach-profile" type="button" data-route-page="login" aria-label="Open Demo Coach profile" title="Demo Coach"><span class="coach-avatar">AD</span><span><strong>Demo Coach</strong><small>${team.shortName} workspace</small></span></button>
      </div>
    </aside>`;
}

function lifecycleMarkup() {
  return `<div class="lifecycle integrated" aria-label="Dashboard lifecycle"><div class="segmented-control" role="tablist" aria-label="Lifecycle mode">${[["game-week","Game Week"],["game-day","Game Day"],["live","Live"],["offseason","Offseason"]].map(([key,label]) => `<button class="${state.page === "dashboard" && state.mode === key ? "is-selected" : ""}" role="tab" aria-selected="${state.page === "dashboard" && state.mode === key}" type="button" data-mode="${key}">${label}</button>`).join("")}</div></div>`;
}

function contextMarkup(team) {
  const guideComplete = Boolean(state.learningProgress.completedGuides[tutorialRouteKey(state)]);
  return `
    <section class="context-bar glass context-expanded ${state.page === "dashboard" ? "dashboard-context" : "route-context"}" aria-label="Selected workspace context">
      <div class="context-main-row">
        <div class="team-selector-wrap">
          <button class="team-context team-context-button" type="button" data-team-toggle aria-controls="team-context-menu" aria-expanded="${state.teamMenuOpen}">
            <span class="team-crest">${teamCrestMarkup(team)}</span><span><span class="eyebrow">Selected team</span><span class="team-title-row"><strong>${team.name}</strong><i class="context-lock">Context locked</i></span><small class="context-subtitle">${team.sportLabel} · ${team.season}</small></span><b>⌄</b>
          </button>
          <div class="team-popover ${state.teamMenuOpen ? "is-open" : ""}" id="team-context-menu" role="menu" aria-label="Select team" aria-hidden="${!state.teamMenuOpen}" ${state.teamMenuOpen ? "" : "inert"}>
            <p>Available ${team.sport.toUpperCase()} workspaces</p>${Object.values(TEAM_FIXTURES).filter((option) => option.sport === team.sport).map((option) => `<button type="button" role="menuitemradio" aria-checked="${option.slug === team.slug}" data-team-slug="${option.slug}"><span class="team-popover-mark">${teamCrestMarkup(option)}</span><span><strong>${option.name}</strong><small>${option.conference} · ${option.sport.toUpperCase()}</small></span>${option.slug === team.slug ? "<i>✓</i>" : ""}</button>`).join("")}
          </div>
        </div>
        <div class="context-actions"><button class="quiet-button" type="button" data-theme-toggle>${html.dataset.theme === "dark" ? "Light view" : "Dark view"}</button><button class="quiet-button learn-button" type="button" data-learning-open="tour" data-learning-launch="context" aria-haspopup="dialog" aria-controls="learning-rail" aria-expanded="${state.learningOpen}">${iconSvg("learn")} Learn this view${guideComplete ? "" : '<i class="sidebar-help-dot" aria-hidden="true"></i>'}</button><button class="quiet-button" type="button" data-evidence-open aria-haspopup="dialog" aria-controls="evidence-inspector" aria-expanded="${state.inspectorOpen}">${iconSvg("evidence")} Evidence</button>${state.page !== "eddie" ? `<button class="primary-button" type="button" data-route-page="eddie">${iconSvg("eddie")} Ask Eddie</button>` : ""}</div>
      </div>
      ${state.page === "dashboard" ? lifecycleMarkup() : ""}
    </section>`;
}

function secondaryMarkup(tabs) {
  if (!tabs.length) return "";
  return `<nav class="workspace-pagination" aria-label="${getPageLabel(state)} sections">${tabs.map(([key,label],index) => `<button class="${state.tab === key ? "is-active" : ""}" type="button" data-secondary-tab="${key}" ${state.tab === key ? 'aria-current="page"' : ""}><span>${String(index + 1).padStart(2,"0")}</span><strong>${label}</strong></button>`).join("")}</nav>`;
}

function pagerMarkup(tabs) {
  if (tabs.length < 2) return "";
  const index = Math.max(0,tabs.findIndex(([key]) => key === state.tab));
  return `<nav class="view-pager" aria-label="Section pagination"><button type="button" data-secondary-tab="${tabs[Math.max(0,index-1)][0]}" ${index === 0 ? "disabled" : ""}>← <span>${tabs[Math.max(0,index-1)][1]}</span></button><strong>${String(index + 1).padStart(2,"0")} / ${String(tabs.length).padStart(2,"0")}</strong><button type="button" data-secondary-tab="${tabs[Math.min(tabs.length-1,index+1)][0]}" ${index === tabs.length-1 ? "disabled" : ""}><span>${tabs[Math.min(tabs.length-1,index+1)][1]}</span> →</button></nav>`;
}

function learningNudgeMarkup() {
  const isWelcomeView = state.page === "dashboard" && state.mode === "offseason" && state.tab === "overview";
  const hidden = state.learningProgress.completedGuides["dashboard:offseason:overview"] || state.learningProgress.dismissedPrompts.workspaceIntro;
  if (!isWelcomeView || hidden) return "";
  return `<section class="learning-nudge" aria-labelledby="learning-nudge-title"><div class="learning-nudge-mark">${iconSvg("learn")}</div><div><p class="eyebrow accent">ZoneX Academy</p><h2 id="learning-nudge-title">Learn the workspace in three minutes.</h2><p>Walk through the real ${escapeHtml(getTeam(state.teamSlug).shortName)} view, then open any calculation for its formula, inputs, interpretation, and limitations.</p></div><div class="learning-nudge-actions"><button class="primary-button" type="button" data-learning-open="tour" data-learning-launch="nudge">Start walkthrough</button><button class="quiet-button" type="button" data-learning-dismiss>I'll explore on my own</button></div></section>`;
}

function guideProgressMarkup(tutorial, stepIndex) {
  const completed = Boolean(state.learningProgress.completedGuides[tutorial.key]);
  return `<div class="guide-progress"><div><span style="--guide-progress:${((stepIndex + 1) / tutorial.steps.length) * 100}%"></span></div><p><strong>Step ${stepIndex + 1} of ${tutorial.steps.length}</strong><span>${completed ? "Completed · replaying" : tutorial.duration}</span></p></div>`;
}

function tourLearningMarkup(team) {
  const tutorial = buildTutorial(state, team);
  const stepIndex = Math.min(tutorial.steps.length - 1, Math.max(0, state.learningStep));
  const step = tutorial.steps[stepIndex];
  return `<div class="learning-tour" data-learning-tour-key="${escapeHtml(tutorial.key)}">
    <div class="learning-view-intro"><span>${escapeHtml(tutorial.duration)} guide</span><h3>${escapeHtml(tutorial.title)}</h3><p>${escapeHtml(tutorial.summary)}</p></div>
    ${guideProgressMarkup(tutorial, stepIndex)}
    <article class="guide-step" id="active-guide-step" aria-live="polite"><span>${escapeHtml(step.kicker)}</span><h4>${escapeHtml(step.title)}</h4><p>${escapeHtml(step.body)}</p><div class="guide-target-note" data-guide-target-missing hidden><strong>Explainer preserved</strong><p>This step's visual target is not present in the current data state, so the lesson remains here without fabricating content.</p></div></article>
    <div class="learning-boundary"><strong>Learning ≠ Evidence</strong><p>This guide explains how to use the view. Open Evidence to verify where a displayed value came from.</p></div>
  </div>`;
}

function glossaryLearningMarkup() {
  const query = state.glossaryQuery.trim().toLowerCase();
  const groups = metricHelpGroups().map(([category, entries]) => [category, entries.filter(([, item]) => {
    const haystack = [item.title, item.quick, item.category, item.status, ...item.aliases].join(" ").toLowerCase();
    return !query || haystack.includes(query);
  })]).filter(([, entries]) => entries.length);
  const count = groups.reduce((total, [, entries]) => total + entries.length, 0);
  return `<div class="learning-glossary"><label class="glossary-search"><span class="sr-only">Search analytics glossary</span><input type="search" value="${escapeHtml(state.glossaryQuery)}" placeholder="Search TS%, Team Fit, NIL…" data-glossary-search autocomplete="off" /><i>${count} result${count === 1 ? "" : "s"}</i></label><div class="glossary-list">${groups.length ? groups.map(([category, entries]) => `<section><header><span>${escapeHtml(category)}</span><small>${entries.length}</small></header>${entries.map(([key, item]) => `<button type="button" data-metric-help="${key}" aria-label="Open ${escapeHtml(item.title)} methodology"><span><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.quick)}</small></span><i>${escapeHtml(item.status)}</i></button>`).join("")}</section>`).join("") : `<div class="glossary-empty"><strong>No matching calculation</strong><p>Try a metric name, abbreviation, or analytical category.</p></div>`}</div></div>`;
}

function metricLearningMarkup(team) {
  const item = METRIC_HELP[state.learningMetric];
  if (!item) return glossaryLearningMarkup();
  return `<article class="method-detail" data-method-topic="${escapeHtml(state.learningMetric)}">
    <button class="method-back" type="button" data-learning-tab="${escapeHtml(state.learningReturnView || "glossary")}">← Back to ${state.learningReturnView === "tour" ? "this view" : "glossary"}</button>
    <header><span>${escapeHtml(item.category)}</span><h3>${escapeHtml(item.title)}</h3><i class="method-status">${escapeHtml(item.status)}</i><p>${escapeHtml(item.quick)}</p></header>
    <section class="method-equation"><span>How it is calculated</span><code>${escapeHtml(item.formula)}</code></section>
    <section class="method-grid"><div><span>Inputs</span><ul>${item.inputs.map((input) => `<li>${escapeHtml(input)}</li>`).join("")}</ul></div><div><span>How to read it</span><p>${escapeHtml(item.interpretation)}</p></div><div class="method-caveat"><span>What to watch</span><p>${escapeHtml(item.caveat)}</p></div><div><span>Source and scope</span><p>${escapeHtml(item.source)}</p></div></section>
    <dl class="method-meta"><div><dt>Selected context</dt><dd>${escapeHtml(team.shortName)} · ${escapeHtml(team.sport.toUpperCase())} · ${escapeHtml(String(team.season))}</dd></div><div><dt>Method version</dt><dd>${escapeHtml(item.version)}</dd></div><div><dt>Missing-value rule</dt><dd>Missing remains missing; it never becomes zero.</dd></div></dl>
    <div class="method-actions"><button class="quiet-button" type="button" data-learning-evidence>Inspect evidence boundary</button><button class="primary-button" type="button" data-learning-ask-eddie>Ask Eddie about this metric</button></div>
  </article>`;
}

function learningRailMarkup(team) {
  const tutorial = buildTutorial(state, team);
  const content = state.learningView === "metric" ? metricLearningMarkup(team) : state.learningView === "glossary" ? glossaryLearningMarkup() : tourLearningMarkup(team);
  const step = Math.min(tutorial.steps.length - 1, Math.max(0, state.learningStep));
  const fullHeight = state.learningView !== "tour";
  return `<aside class="learning-rail glass ${state.learningOpen ? "is-open" : ""} ${fullHeight ? "is-full-height" : ""} ${state.learningView === "tour" ? "is-running" : ""}" id="learning-rail" role="dialog" aria-labelledby="learning-rail-title" aria-modal="${state.learningOpen && mobileNav.matches}" aria-hidden="${!state.learningOpen}" ${state.learningOpen ? "" : "inert"}>
    <header class="learning-rail-header"><div><p class="eyebrow accent">ZoneX Academy</p><h2 id="learning-rail-title">Learn the intelligence</h2><span>${GUIDE_REGISTRY_SIZE} view guides · analytics methodology</span></div><button class="icon-button" type="button" data-learning-close aria-label="Close learning panel">${iconSvg("close")}</button></header>
    <nav class="learning-tabs" role="tablist" aria-label="Learning resources"><button type="button" role="tab" data-learning-tab="tour" aria-selected="${state.learningView === "tour"}" class="${state.learningView === "tour" ? "is-selected" : ""}">This view</button><button type="button" role="tab" data-learning-tab="glossary" aria-selected="${state.learningView !== "tour"}" class="${state.learningView !== "tour" ? "is-selected" : ""}">Analytics glossary</button></nav>
    <div class="learning-rail-body">${content}</div>
    ${state.learningView === "tour" ? `<footer class="learning-rail-footer"><button class="quiet-button" type="button" data-learning-prev ${step === 0 ? "disabled" : ""}>Previous</button><span>${String(step + 1).padStart(2, "0")} / ${String(tutorial.steps.length).padStart(2, "0")}</span>${step === tutorial.steps.length - 1 ? '<button class="primary-button" type="button" data-learning-finish>Finish guide</button>' : '<button class="primary-button" type="button" data-learning-next>Next</button>'}</footer>` : ""}
  </aside>`;
}

function inspectorMarkup() {
  return `<aside class="evidence-inspector glass ${state.inspectorOpen ? "is-open" : ""}" id="evidence-inspector" role="dialog" aria-labelledby="evidence-inspector-title" aria-modal="${state.inspectorOpen && mobileNav.matches}" aria-hidden="${!state.inspectorOpen}" ${state.inspectorOpen ? "" : "inert"}><header class="inspector-header"><div><p class="eyebrow accent">Evidence inspector</p><h2 id="evidence-inspector-title">${escapeHtml(state.inspector.title)}</h2></div><button class="icon-button" type="button" data-inspector-close aria-label="Close evidence">Close</button></header><div class="inspector-body"><p class="inspector-lead">${escapeHtml(state.inspector.body)}</p><dl class="evidence-facts"><div><dt>Selected context</dt><dd>${getTeam(state.teamSlug).name}</dd></div><div><dt>Sport / season</dt><dd>${getTeam(state.teamSlug).sport.toUpperCase()} · ${getTeam(state.teamSlug).season}</dd></div><div><dt>Evidence class</dt><dd>Observed, derived, modeled, scenario, or staff-owned</dd></div><div><dt>Coverage rule</dt><dd>Missing values never become zero</dd></div><div><dt>Runtime sample</dt><dd>Static 2026 reference fixture unless this claim names a governed game sample</dd></div><div><dt>Refresh state</dt><dd>Live refresh is not represented; claims without a timestamp remain visibly bounded</dd></div></dl><section class="inspector-section"><h3>How to trust this</h3><p>The claim above carries its available source, sample, method, and coverage language. If a formula or provider contract is not attached, ZoneX labels the output represented, illustrative, or gated instead of implying production provenance.</p></section></div><div class="inspector-actions"><button class="quiet-button" type="button" data-learning-open="methodology">Open methodology</button><button class="primary-button" type="button" data-route-page="coverage">Open coverage</button></div></aside>`;
}

function shellMarkup(team) {
  const tabs = getSecondaryTabs(state);
  const renderedTeam = state.page === "players" ? sortedTeam(team) : team;
  const mainIsInert = mobileNav.matches && (state.sidebarOpen || state.inspectorOpen || state.learningOpen);
  const scrimOpen = state.sidebarOpen || state.inspectorOpen || state.teamMenuOpen || (state.learningOpen && mobileNav.matches);
  return `
    <div class="concept-banner" role="status"><span class="concept-dot"></span><span class="concept-label">ZoneX Intelligence Cloud</span><span class="concept-separator">/</span><span class="concept-detail">${team.sport.toUpperCase()} · ${team.shortName} · selected-team context secured</span></div>
    <div class="app-shell">
      ${sidebarMarkup(team)}
      <main id="main-content" tabindex="-1" aria-hidden="${mainIsInert}" ${mainIsInert ? "inert" : ""}>
        <header class="mobile-bar glass"><button class="icon-button" type="button" data-sidebar-open aria-label="Open navigation" aria-controls="primary-sidebar" aria-expanded="${state.sidebarOpen}">${iconSvg("menu")}</button><strong>${getPageLabel(state)}</strong><button class="icon-button learn-button" type="button" data-learning-open="tour" data-learning-launch="mobile" aria-label="Learn this view" aria-haspopup="dialog" aria-controls="learning-rail" aria-expanded="${state.learningOpen}">${iconSvg("learn")}</button></header>
        ${contextMarkup(team)}
        <div class="workspace-shell ${tabs.length ? "has-secondary" : "without-secondary"}">
          ${secondaryMarkup(tabs)}
          <div class="workspace-main">${learningNudgeMarkup()}<div class="route-content" data-route-content>${renderCurrentPage(state,renderedTeam)}</div>${pagerMarkup(tabs)}</div>
        </div>
      </main>
      ${inspectorMarkup()}
      ${learningRailMarkup(team)}
    </div>
    <button class="scrim" type="button" tabindex="-1" data-scrim ${scrimOpen ? "" : "hidden"} aria-label="Close overlay"></button>
    <div class="analytics-tooltip" id="analytics-tooltip" role="tooltip" hidden></div>
    <div class="toast ${state.toast ? "is-visible" : ""}" role="status">${escapeHtml(state.toast)}</div>`;
}

function render(options = {}) {
  const team = getTeam(state.teamSlug);
  cancelExperienceMotion();
  disposeThreeScenes();
  syncCurrentMessages(team);
  html.dataset.theme = window.localStorage.getItem("zonex-future-theme") || html.dataset.theme || "light";
  html.classList.toggle("reduce-motion", reducedMotion.matches || window.localStorage.getItem("zonex-reduce-motion") === "true");
  document.body.classList.toggle("inspector-collapsed", !state.inspectorOpen);
  document.body.classList.toggle("sidebar-collapsed", state.sidebarCollapsed && !mobileNav.matches);
  document.body.classList.toggle("learning-open", state.learningOpen);
  document.body.classList.toggle("learning-modal-open", state.learningOpen && mobileNav.matches);
  html.classList.toggle("learning-modal-open", state.learningOpen && mobileNav.matches);
  document.body.classList.toggle("special-page", state.page === "login" || state.page === "onboarding");
  if (state.contextError) app.innerHTML = `<main class="auth-shell" id="main-content"><section class="auth-story"><img src="assets/zonex-logo-wordmark.png" alt="ZoneX" /><div><p class="eyebrow accent">Context integrity</p><h1>That workspace could not be resolved.</h1><p>ZoneX will never replace an unknown team, sport, or season with another program's data.</p></div></section><section class="auth-panel"><div class="auth-form"><p class="eyebrow accent">Selected-team boundary</p><h2>No fallback was rendered.</h2><p>${escapeHtml(state.contextError)}</p><a class="primary-button" href="${window.location.pathname}">Open the default workspace →</a></div></section></main>`;
  else if (state.page === "login") app.innerHTML = renderLogin(state);
  else if (state.page === "onboarding") app.innerHTML = renderOnboarding(state, team);
  else app.innerHTML = shellMarkup(team);
  hydrateInteractiveSemantics();
  hydrateMetricHelp();
  applyTutorialSpotlight();
  hydrateExperienceMotion(state);
  hydrateThreeScenes();
  document.title = `${getPageLabel(state)} · ZoneX Basketball Intelligence`;
  if (options.focus) window.requestAnimationFrame(() => document.querySelector("[data-page-title], #main-content")?.focus({ preventScroll: true }));
}

function attachMetricHelp(element, key) {
  if (!element || !METRIC_HELP[key] || element.querySelector?.(`:scope > [data-metric-help="${escapeSelectorValue(key)}"]`)) return;
  if (element.closest("button, a") || element.matches("button, a, input, select, textarea")) return;
  if (element.matches("h1, h2, h3, h4, h5, h6")) return;
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "metric-help-button";
  trigger.dataset.metricHelp = key;
  trigger.setAttribute("aria-label", `Explain ${METRIC_HELP[key].title}`);
  trigger.setAttribute("aria-describedby", "analytics-tooltip");
  trigger.innerHTML = '<span aria-hidden="true">?</span>';
  element.classList.add("has-metric-help");
  element.append(trigger);
}

function hydrateMetricHelp() {
  if (["login", "onboarding"].includes(state.page) || state.contextError) return;
  const labelSelectors = [
    ".metric-cell > span",
    ".data-table thead th",
    ".games-table thead th",
    ".game-box-table thead th",
    ".box-score-summary article > span",
    ".factor-board article > span",
    ".factor-row-center > span",
    ".percentile-strip > div > span",
    "[data-axis-label]",
    ".tempo-dial > span",
    ".tempo-notes article > span",
    ".lineup-impact-card > span",
    ".game-pulse-summary > span",
    ".shot-zone-card > span",
    ".waterfall span",
    ".impact-chips .is-material",
    "[data-help-key]"
  ];
  document.querySelectorAll(labelSelectors.join(",")).forEach((element) => {
    const explicit = element.dataset.helpKey;
    const key = explicit || resolveMetricHelpKey(element.textContent, state);
    if (key) attachMetricHelp(element, key);
  });

  const manualTopics = [
    [".score-orbit > span", "zonex"],
    [".fit-score:not(.pure) > span", "teamFit"],
    [".fit-score.pure > span", "pureFit"],
    [".translation-bridge article:last-child > span", "translatedPpg"],
    [".translation-bridge .bridge-arrow > span", "competitionAdjustment"],
    [".nil-range-hero > small", "nilRange"],
    [".nil-ledger .metric-cell:nth-child(3) > span", "nilNational"],
    [".nil-ledger .metric-cell:nth-child(4) > span", "nilTeamPackage"],
    [".nil-ledger .metric-cell:nth-child(5) > span", "nilCommercial"],
    [".nil-ledger .metric-cell:nth-child(6) > span", "nilTotal"],
    [".waterfall-plane:nth-of-type(2) .plane-heading .eyebrow", "nilTotal"],
    [".waterfall-plane:nth-of-type(3) .plane-heading .eyebrow", "nilAllocation"],
    [".advanced-scatter header .eyebrow", "usage"],
    [".lineup-impact-section > header .eyebrow", "lineupImpact"],
    [".game-pulse-panel > header .eyebrow", "scoringMargin"],
    [state.page === "live" && state.tab === "wars" ? ".page-intro .eyebrow" : "[data-help-never]", "wars"],
    [state.page === "dashboard" && state.mode === "offseason" && state.tab === "overview" ? ".production-plane .plane-heading .eyebrow" : "[data-help-never]", "workload"],
    [state.page === "dashboard" && state.mode === "offseason" && state.tab === "overview" ? ".role-plane .section-heading .eyebrow" : "[data-help-never]", "roleCoverage"],
    [".context-orbit + .metrics-ribbon .metric-cell:first-child > span", "playerComposite"]
  ];
  manualTopics.forEach(([selector, key]) => {
    const element = document.querySelector(selector);
    if (element) attachMetricHelp(element, key);
  });
}

function hideMetricTooltip() {
  const tooltip = document.getElementById("analytics-tooltip");
  if (tooltip) tooltip.hidden = true;
  activeTooltipTrigger = null;
}

function showMetricTooltip(trigger) {
  if (!trigger || mobileNav.matches) return;
  const item = METRIC_HELP[trigger.dataset.metricHelp];
  const tooltip = document.getElementById("analytics-tooltip");
  if (!item || !tooltip) return;
  activeTooltipTrigger = trigger;
  tooltip.innerHTML = `<span>${escapeHtml(item.status)}</span><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.quick)}</p><dl><div><dt>How</dt><dd>${escapeHtml(item.formula)}</dd></div><div><dt>Read</dt><dd>${escapeHtml(item.interpretation)}</dd></div><div><dt>Watch</dt><dd>${escapeHtml(item.caveat)}</dd></div></dl><small>Click for full methodology</small>`;
  tooltip.hidden = false;
  const rect = trigger.getBoundingClientRect();
  const tipRect = tooltip.getBoundingClientRect();
  const gap = 10;
  const left = Math.max(12, Math.min(window.innerWidth - tipRect.width - 12, rect.left + rect.width / 2 - tipRect.width / 2));
  const below = rect.bottom + gap;
  const top = below + tipRect.height <= window.innerHeight - 12 ? below : Math.max(12, rect.top - tipRect.height - gap);
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
}

function handleTooltipViewportChange() {
  const trigger = activeTooltipTrigger;
  if (trigger?.isConnected && trigger === document.activeElement && !mobileNav.matches) {
    window.requestAnimationFrame(() => showMetricTooltip(trigger));
    return;
  }
  hideMetricTooltip();
}

function applyTutorialSpotlight() {
  document.querySelectorAll(".guide-spotlight").forEach((element) => element.classList.remove("guide-spotlight"));
  if (!state.learningOpen || state.learningView !== "tour") return;
  const tutorial = buildTutorial(state, getTeam(state.teamSlug));
  const step = tutorial.steps[Math.min(tutorial.steps.length - 1, Math.max(0, state.learningStep))];
  const target = (step.targets || []).map(renderedElement).find(Boolean);
  const missingNote = document.querySelector("[data-guide-target-missing]");
  state.learningTargetMissing = !target;
  if (missingNote) missingNote.hidden = Boolean(target);
  if (!target) return;
  target.classList.add("guide-spotlight");
  const describedBy = new Set((target.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean));
  describedBy.add("active-guide-step");
  target.setAttribute("aria-describedby", Array.from(describedBy).join(" "));
  window.requestAnimationFrame(() => target.scrollIntoView({ block: "center", inline: "nearest", behavior: reducedMotion.matches ? "auto" : "smooth" }));
}

function openLearning(view = "tour", metric = null, focusReturn = "[data-learning-open]") {
  hideMetricTooltip();
  if (view === "metric") {
    state.learningReturnView = state.learningOpen && state.learningView !== "metric" ? state.learningView : "tour";
    state.learningMetric = metric;
    if (metric) {
      state.learningProgress.seenTopics[metric] = true;
      saveLearningProgress();
    }
  }
  state.learningView = view;
  state.learningOpen = true;
  state.learningFocusReturn = focusReturn;
  state.sidebarOpen = false;
  state.inspectorOpen = false;
  state.teamMenuOpen = false;
  state.toolsOpen = false;
  if (view === "tour") state.learningStep = 0;
  render();
  focusVisible(view === "glossary" ? "[data-glossary-search]" : view === "metric" ? "[data-learning-close]" : "[data-learning-next], [data-learning-finish]");
}

function closeLearning(focusReturn = state.learningFocusReturn || "[data-learning-open]") {
  hideMetricTooltip();
  state.learningOpen = false;
  state.learningMetric = null;
  state.learningTargetMissing = false;
  state.learningFocusReturn = null;
  render();
  focusVisible(focusReturn);
}

function finishTutorial() {
  const key = tutorialRouteKey(state);
  state.learningProgress.completedGuides[key] = new Date().toISOString();
  state.learningProgress.dismissedPrompts.workspaceIntro = true;
  saveLearningProgress();
  closeLearning();
}

function showToast(message) {
  window.clearTimeout(state.toastTimer);
  state.toast = message;
  render();
  state.toastTimer = window.setTimeout(() => { state.toast = ""; render(); }, 3200);
}

function openEvidence(title, body, focusReturn = "[data-evidence-open]") {
  hideMetricTooltip();
  state.inspector = { title: title || "Selected-team evidence", body: body || "Every visible value remains scoped to the current team, sport, season, method, and coverage state." };
  state.overlayFocusReturn = focusReturn;
  state.sidebarOpen = false;
  state.teamMenuOpen = false;
  state.toolsOpen = false;
  state.learningOpen = false;
  state.learningMetric = null;
  state.inspectorOpen = true;
  render();
  focusVisible("[data-inspector-close]");
}

function closeOverlays(focusReturn = state.overlayFocusReturn) {
  hideMetricTooltip();
  state.sidebarOpen = false;
  state.teamMenuOpen = false;
  state.toolsOpen = false;
  state.inspectorOpen = false;
  state.learningOpen = false;
  state.learningMetric = null;
  state.overlayFocusReturn = null;
  render();
  focusVisible(focusReturn);
}

function toggleTeamMenu() {
  if (state.teamMenuOpen) {
    closeOverlays("[data-team-toggle]");
    return;
  }
  state.overlayFocusReturn = "[data-team-toggle]";
  state.teamMenuOpen = true;
  state.toolsOpen = false;
  state.inspectorOpen = false;
  state.learningOpen = false;
  render();
  focusVisible('.team-popover [role="menuitemradio"]');
}

function toggleToolsMenu() {
  if (state.toolsOpen) {
    const keepSidebarOpen = mobileNav.matches && state.sidebarOpen;
    state.toolsOpen = false;
    state.overlayFocusReturn = keepSidebarOpen ? "[data-sidebar-open]" : null;
    render();
    focusVisible("[data-tools-toggle]");
    return;
  }
  if (mobileNav.matches) state.sidebarOpen = true;
  state.overlayFocusReturn = mobileNav.matches ? "[data-sidebar-open]" : "[data-tools-toggle]";
  state.toolsOpen = true;
  state.teamMenuOpen = false;
  state.inspectorOpen = false;
  state.learningOpen = false;
  render();
  focusVisible('.tools-popover [role="menuitem"]');
}

function openSidebar() {
  state.overlayFocusReturn = "[data-sidebar-open]";
  state.sidebarOpen = true;
  state.inspectorOpen = false;
  state.learningOpen = false;
  state.teamMenuOpen = false;
  state.toolsOpen = false;
  render();
  focusVisible("[data-sidebar-close]");
}

function toggleSidebarCollapse() {
  if (mobileNav.matches) return;
  state.sidebarCollapsed = !state.sidebarCollapsed;
  try {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(state.sidebarCollapsed));
  } catch {
    // The navigation remains collapsible for the current session when storage is unavailable.
  }
  state.toolsOpen = false;
  render();
  focusVisible("[data-sidebar-collapse]");
}

function routeFromDataset(element) {
  const page = element.dataset.routePage;
  const next = { page };
  if (element.dataset.tab) next.tab = element.dataset.tab;
  if (element.dataset.playerId) { next.playerId = element.dataset.playerId; next.tab = element.dataset.tab || "summary"; }
  if (element.dataset.prospectId) { next.prospectId = element.dataset.prospectId; next.tab = element.dataset.tab || "overview"; }
  if (element.dataset.gameId) { next.gameId = element.dataset.gameId; next.tab = element.dataset.tab || "summary"; }
  if (element.dataset.leftId) { next.leftId = element.dataset.leftId; next.compareMode = "player"; }
  navigate(next);
}

function eddieResponse(question, team) {
  const q = question.toLowerCase();
  const top = [...team.roster].sort((a,b) => b.mpg-a.mpg).slice(0,5);
  const anchor = [...team.roster].filter((player) => /F|C/.test(player.pos)).sort((a,b) => (b.rpg * 2 + b.fg * 0.1 + b.ppg * 0.4) - (a.rpg * 2 + a.fg * 0.1 + a.ppg * 0.4))[0];
  const perimeter = [...team.roster].filter((player) => player.id !== anchor?.id).sort((a,b) => (b.ppg * 1.5 + b.apg * 2.2 + b.three * 0.12 + b.shotQuality * 0.1) - (a.ppg * 1.5 + a.apg * 2.2 + a.three * 0.12 + a.shotQuality * 0.1)).slice(0,4);
  const estimatedLineup = anchor ? [...perimeter, anchor] : top;
  if (q.includes("half-court") || q.includes("five-player") || q.includes("lineup")) {
    return {
      text: `${estimatedLineup.length >= 5 ? "Best estimate" : `Best covered core (${estimatedLineup.length} roster rows available)`}: ${estimatedLineup.map((player) => player.name).join(", ")}. I would start there because ${perimeter.slice(0,3).map((player) => player.name).join(", ")} carry the strongest combined scoring-and-creation load, ${perimeter[3]?.name || "the next covered perimeter option"} preserves shooting and wing size, and ${anchor?.name || "the best available frontcourt option"} gives the group its best rebounding/finishing anchor at ${anchor?.rpg?.toFixed(1) || "—"} RPG and ${anchor?.fg?.toFixed(1) || "—"}% from the field. This is a bounded personnel estimate—not a verified lineup ranking—because five-player half-court possessions are not linked in the local fixture. My coaching decision is to test ${estimatedLineup.length >= 5 ? "this five" : "this core after the remaining roster rows are connected"}, then compare turnover rate, paint touches, shot quality, and opponent-adjusted points per possession over a 20-possession sample.`,
      sources: ["Scoring + creation blend", "Perimeter spacing", "Frontcourt rebounding + finishing", "Five-player possession coverage gap"]
    };
  }
  if (q.includes("weakness") || q.includes("last eight") || q.includes("offense")) {
    return {
      text: `${team.shortName}'s clearest current offensive warning is possession quality under late-season pressure, not season-long scoring ability. The full-season margin is ${signedNumber(team.seasonMargin)} per game, but the latest verified window is ${signedNumber(team.recentMargin)}. That swing says the first practice question should be what changed against stronger or more familiar opponents: live-ball turnovers, late-clock attempts, or reduced paint access. I would chart those three before changing the shot diet.`,
      sources: ["Season scoring margin", "Last-eight margin", "Completed-game ledger", "Shot event coverage"]
    };
  }
  if (q.includes("workload") || q.includes("risk")) {
    return {
      text: `${top[0].name} and ${top[1].name} carry the largest measured workloads at ${top[0].mpg.toFixed(1)} and ${top[1].mpg.toFixed(1)} minutes per game. That is workload exposure—not an injury claim. I would protect the overlap window where both are off the floor and review whether the second unit can preserve creation without forcing either player above the planned rotation load.`,
      sources: ["Player season minutes", "Rotation workload", "Availability boundary"]
    };
  }
  if (q.includes("roster") || q.includes("offseason") || q.includes("portal")) {
    const interiorAnchors = team.roster.filter((player) => /F|C/.test(player.pos) && player.rpg >= 6);
    return {
      text: `Prioritize a second interior anchor who can finish possessions defensively without shrinking the offense. ${team.shortName} has ${team.roster.filter((player) => /G/.test(player.pos) && player.apg >= 2).length} covered perimeter creators but only ${interiorAnchors.length} frontcourt player${interiorAnchors.length === 1 ? "" : "s"} at 6.0+ rebounds per game. That makes frontcourt redundancy the clearer roster risk than another high-usage guard. I would rank portal candidates by defensive rebounding, rim coverage, screen-and-finish efficiency, strength-of-schedule translation, then role acceptance. Price comes after the role test—not before it.`,
      sources: ["Selected-team position mix", "Rebounding threshold", "Current creation coverage", "Portal translation + NIL range"]
    };
  }
  return {
    text: `My current read: ${team.shortName} should preserve its multi-creator identity while attacking the gap between a ${signedNumber(team.seasonMargin)} season margin and a ${signedNumber(team.recentMargin)} recent window. The decision I would make first is to identify which possession family lost efficiency, then choose practice, rotation, or acquisition action based on that evidence. If you want, ask me to narrow this to one player, lineup, game, or portal target.`,
    sources: ["Selected-team season context", "Recent verified games", "Roster production"]
  };
}

function signedNumber(value) {
  return `${value > 0 ? "+" : ""}${Number(value).toFixed(1)}`;
}

const ADVANCED_METRIC_LABELS = {
  usage: "Usage rate",
  porpag: "PORPAG",
  ws: "Win shares",
  ts: "True shooting",
  ortg: "Offensive rating",
  comp: "Composite"
};

function median(values) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function updateAdvancedChart() {
  const xKey = document.querySelector('[data-advanced-axis="x"]')?.value || "usage";
  const yKey = document.querySelector('[data-advanced-axis="y"]')?.value || "ts";
  const dots = Array.from(document.querySelectorAll(".scatter-dot[data-usage]"));
  if (!dots.length) return;
  const numeric = (dot, key) => Number(dot.dataset[key]);
  const allValues = (key) => dots.map((dot) => numeric(dot, key)).filter(Number.isFinite);
  const visibleDots = dots.filter((dot) => !dot.hidden);
  const visibleValues = (key) => visibleDots.map((dot) => numeric(dot, key)).filter(Number.isFinite);
  const extent = (values) => [Math.min(...values), Math.max(...values)];
  const [xMin, xMax] = extent(allValues(xKey));
  const [yMin, yMax] = extent(allValues(yKey));
  const position = (value, min, max, start, span) => start + ((value - min) / Math.max(0.0001, max - min)) * span;
  dots.forEach((dot) => {
    dot.style.setProperty("--x", `${position(numeric(dot, xKey), xMin, xMax, 7, 86)}%`);
    dot.style.setProperty("--y", `${88 - position(numeric(dot, yKey), yMin, yMax, 0, 78)}%`);
  });
  const xMedian = median(visibleValues(xKey));
  const yMedian = median(visibleValues(yKey));
  const xLine = document.querySelector('[data-advanced-median-line="x"]');
  const yLine = document.querySelector('[data-advanced-median-line="y"]');
  if (xLine && xMedian !== null) xLine.style.left = `${position(xMedian, xMin, xMax, 7, 86)}%`;
  if (yLine && yMedian !== null) yLine.style.top = `${88 - position(yMedian, yMin, yMax, 0, 78)}%`;
  const xValue = document.querySelector('[data-advanced-median-value="x"]');
  const yValue = document.querySelector('[data-advanced-median-value="y"]');
  const xSummaryLabel = document.querySelector('[data-advanced-median-label="x"]');
  const ySummaryLabel = document.querySelector('[data-advanced-median-label="y"]');
  const count = document.querySelector("[data-advanced-visible-count]");
  if (xValue) xValue.textContent = xMedian === null ? "—" : `${xMedian.toFixed(1)}${xKey === "ts" ? "%" : ""}`;
  if (yValue) yValue.textContent = yMedian === null ? "—" : `${yMedian.toFixed(1)}${yKey === "ts" ? "%" : ""}`;
  if (xSummaryLabel) xSummaryLabel.textContent = `median ${ADVANCED_METRIC_LABELS[xKey]} in sample`;
  if (ySummaryLabel) ySummaryLabel.textContent = `median ${ADVANCED_METRIC_LABELS[yKey]} in sample`;
  if (count) count.textContent = String(visibleDots.length);
  const xLabel = document.querySelector('[data-axis-label="x"]');
  const yLabel = document.querySelector('[data-axis-label="y"]');
  if (xLabel) xLabel.textContent = `${ADVANCED_METRIC_LABELS[xKey]} →`;
  if (yLabel) yLabel.textContent = `${ADVANCED_METRIC_LABELS[yKey]} →`;
  hydrateMetricHelp();
}

app.addEventListener("click", (event) => {
  const learningOpen = event.target.closest("[data-learning-open]");
  if (learningOpen) {
    const view = learningOpen.dataset.learningOpen || "tour";
    const launch = learningOpen.dataset.learningLaunch;
    openLearning(view, null, launch ? `[data-learning-launch="${escapeSelectorValue(launch)}"]` : "[data-learning-open]");
    return;
  }

  if (event.target.closest("[data-learning-close]")) { closeLearning(); return; }

  const learningTab = event.target.closest("[data-learning-tab]");
  if (learningTab) {
    state.learningView = learningTab.dataset.learningTab;
    state.learningMetric = null;
    render();
    focusVisible(state.learningView === "glossary" ? "[data-glossary-search]" : "[data-learning-next], [data-learning-finish]");
    return;
  }

  if (event.target.closest("[data-learning-prev]")) {
    state.learningStep = Math.max(0, state.learningStep - 1);
    render();
    focusVisible("[data-learning-next], [data-learning-finish]");
    return;
  }
  if (event.target.closest("[data-learning-next]")) {
    const tutorial = buildTutorial(state, getTeam(state.teamSlug));
    state.learningStep = Math.min(tutorial.steps.length - 1, state.learningStep + 1);
    render();
    focusVisible("[data-learning-next], [data-learning-finish]");
    return;
  }
  if (event.target.closest("[data-learning-finish]")) { finishTutorial(); return; }

  const metricHelp = event.target.closest("[data-metric-help]");
  if (metricHelp) {
    const key = metricHelp.dataset.metricHelp;
    const returnSelector = metricHelp.closest("#learning-rail") ? (state.learningFocusReturn || "[data-learning-open]") : `[data-metric-help="${escapeSelectorValue(key)}"]`;
    openLearning("metric", key, returnSelector);
    return;
  }

  if (event.target.closest("[data-learning-dismiss]")) {
    state.learningProgress.dismissedPrompts.workspaceIntro = true;
    saveLearningProgress();
    render({ focus: true });
    return;
  }

  if (event.target.closest("[data-learning-evidence]")) {
    const item = METRIC_HELP[state.learningMetric];
    openEvidence(item?.title || "Analytics evidence boundary", item ? `${item.quick} ${item.caveat} Source: ${item.source}` : undefined, state.learningFocusReturn || "[data-learning-open]");
    return;
  }

  if (event.target.closest("[data-learning-ask-eddie]")) {
    const item = METRIC_HELP[state.learningMetric];
    const draft = item ? `Explain ${item.title} for ${getTeam(state.teamSlug).shortName}. How should our staff interpret it, what does it correlate with, and what decision should it not make alone?` : "Explain this metric in the selected-team context.";
    navigate({ page: "eddie", tab: "overview" });
    window.requestAnimationFrame(() => {
      const textarea = document.querySelector("[data-eddie-form] textarea");
      if (textarea) { textarea.value = draft; textarea.focus({ preventScroll: true }); }
    });
    return;
  }

  if (event.target.closest("[data-scrim]") && state.learningOpen) { closeLearning(); return; }

  const route = event.target.closest("[data-route-page]");
  if (route) { routeFromDataset(route); return; }

  const secondary = event.target.closest("[data-secondary-tab], [data-tab-link]");
  if (secondary && !secondary.disabled) { navigate({ tab: secondary.dataset.secondaryTab || secondary.dataset.tabLink }, { scroll: true }); return; }

  const mode = event.target.closest("[data-mode]");
  if (mode) { navigate({ page: "dashboard", mode: mode.dataset.mode, tab: "overview" }); return; }

  if (event.target.closest("[data-dashboard-next]")) {
    if (state.mode === "live") navigate({ page:"live", tab:"overview" });
    else navigate({ tab: state.mode === "game-week" ? "team-stats" : state.mode === "game-day" ? "checklist" : "roster" });
    return;
  }

  const scenario = event.target.closest("[data-scenario]");
  if (scenario) { navigate({ scenario: scenario.dataset.scenario }, { replace: true, scroll: false, focus: false }); return; }

  const metric = event.target.closest("[data-metric]");
  if (metric) { navigate({ metric: metric.dataset.metric }, { replace: true, scroll: false, focus: false }); return; }

  const compareMode = event.target.closest("[data-compare-mode]");
  if (compareMode) { navigate({ page:"compare", compareMode:compareMode.dataset.compareMode },{replace:true,scroll:false,focus:false}); return; }

  if (event.target.closest("[data-theme-toggle]")) {
    html.dataset.theme = html.dataset.theme === "dark" ? "light" : "dark";
    window.localStorage.setItem("zonex-future-theme", html.dataset.theme);
    render(); return;
  }
  if (event.target.closest("[data-team-toggle]")) { toggleTeamMenu(); return; }
  const teamOption = event.target.closest("[data-team-slug]");
  if (teamOption) { navigate({ teamSlug: teamOption.dataset.teamSlug, page: "dashboard", mode: "offseason", tab: "overview", prospectId: null, playerId: null, gameId: null, incumbentId: null, leftId: null, rightId: null, compareMode: "player" }); return; }
  if (event.target.closest("[data-tools-toggle]")) { toggleToolsMenu(); return; }
  if (event.target.closest("[data-sidebar-collapse]")) { toggleSidebarCollapse(); return; }
  if (event.target.closest("[data-sidebar-open]")) { openSidebar(); return; }
  if (event.target.closest("[data-sidebar-close], [data-scrim], [data-inspector-close]")) { closeOverlays(); return; }
  if (event.target.closest("[data-evidence-open]")) { openEvidence(); return; }
  const evidence = event.target.closest("[data-evidence-title]");
  if (evidence) { openEvidence(evidence.dataset.evidenceTitle,evidence.dataset.evidenceBody,`[data-evidence-title="${escapeSelectorValue(evidence.dataset.evidenceTitle)}"]`); return; }
  const toast = event.target.closest("[data-toast]");
  if (toast) { showToast(toast.dataset.toast); return; }

  const check = event.target.closest("[data-check]");
  if (check) {
    check.classList.toggle("is-complete");
    check.setAttribute("aria-pressed", String(check.classList.contains("is-complete")));
    check.querySelector("span").textContent = check.classList.contains("is-complete") ? "✓" : "";
    return;
  }

  const switchButton = event.target.closest("[data-switch]");
  if (switchButton) {
    const on = switchButton.getAttribute("aria-checked") !== "true";
    if (switchButton.dataset.settingKey === "reduce-motion") {
      window.localStorage.setItem("zonex-reduce-motion", String(on));
      html.classList.toggle("reduce-motion", on || reducedMotion.matches);
      render();
      return;
    }
    switchButton.setAttribute("aria-checked", String(on));
    switchButton.classList.toggle("is-on",on);
    switchButton.querySelector("span").textContent = on ? "On" : "Off";
    return;
  }

  const choice = event.target.closest(".choice-grid button, .onboarding-choice button");
  if (choice) {
    choice.parentElement.querySelectorAll("button").forEach((button) => {
      const selected = button === choice;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    return;
  }

  const boardView = event.target.closest("[data-board-view]");
  if (boardView) {
    boardView.parentElement.querySelectorAll("button").forEach((button) => {
      const selected = button === boardView;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-selected", String(selected));
    });
    const surface = document.querySelector("[data-board-surface]");
    if (boardView.dataset.boardView === "compare") navigate({ page:"compare" });
    else if (surface) surface.dataset.view = boardView.dataset.boardView;
    return;
  }

  const filterChip = event.target.closest(".filter-chips button");
  if (filterChip) {
    filterChip.parentElement.querySelectorAll("button").forEach((button) => {
      const selected = button === filterChip;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    const filter = filterChip.textContent.trim().toLowerCase();
    document.querySelectorAll(".portal-table tbody tr").forEach((row) => {
      const pos = row.dataset.pos || "";
      const show = filter.startsWith("all")
        || (filter === "guards" && /g/.test(pos))
        || (filter === "wings" && /(sg|sf|wing)/.test(pos))
        || (filter === "bigs" && /(pf|c|f)/.test(pos));
      row.hidden = !show;
    });
    document.querySelectorAll(".prospect-card").forEach((card) => {
      const show = filter === "all"
        || filter === "portal"
        || (filter === "priority" && card.dataset.tier === "priority")
        || (filter === "offers out" && card.dataset.stage === "offered");
      card.hidden = !show;
    });
    document.querySelectorAll(".scatter-dot").forEach((dot) => {
      const pos = dot.dataset.pos || "";
      const show = filter.startsWith("all")
        || (filter === "guards" && /g/.test(pos))
        || (filter === "wings" && /(sg|sf|wing)/.test(pos))
        || (filter === "bigs" && /(pf|c|f)/.test(pos));
      dot.hidden = !show;
    });
    updateAdvancedChart();
    return;
  }

  const pbpFilter = event.target.closest("[data-pbp-filter]");
  if (pbpFilter) {
    const filter = pbpFilter.dataset.pbpFilter || "all";
    pbpFilter.parentElement?.querySelectorAll("[data-pbp-filter]").forEach((button) => {
      const selected = button === pbpFilter;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    document.querySelectorAll("[data-pbp-ledger] [data-pbp-tags]").forEach((row) => {
      const tags = (row.dataset.pbpTags || "").split(/\s+/).filter(Boolean);
      row.hidden = filter !== "all" && !tags.includes(filter);
    });
    return;
  }

  const swap = event.target.closest("[data-swap]");
  if (swap) { navigate({ leftId:state.rightId || getTeam(state.teamSlug).roster[1]?.id, rightId:state.leftId || getTeam(state.teamSlug).roster[0]?.id },{replace:true,scroll:false,focus:false}); return; }

  const shotView = event.target.closest("[data-shot-view]");
  if (shotView) {
    shotView.parentElement.querySelectorAll("button").forEach((button) => {
      const selected = button === shotView;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-selected", String(selected));
    });
    const court = document.querySelector("[data-court]");
    if (court) court.dataset.view = shotView.dataset.shotView;
    return;
  }

  const suggestion = event.target.closest("[data-suggestion]");
  if (suggestion) { const textarea = document.querySelector("[data-eddie-form] textarea"); if (textarea) { textarea.value = suggestion.dataset.suggestion; textarea.focus(); } return; }

  if (event.target.closest("[data-new-chat]")) {
    const thread = messagesForTeam();
    thread.length = 0;
    state.messages = thread;
    render({ focus:true });
    return;
  }

  const authMode = event.target.closest("[data-auth-mode]");
  if (authMode) { navigate({ page:"login",authMode:authMode.dataset.authMode },{replace:true,scroll:false,focus:false}); return; }

  if (event.target.closest("[data-onboarding-next]")) {
    if (state.step >= 5) navigate({ page:"dashboard",mode:"offseason",tab:"overview" });
    else navigate({ step:state.step+1 },{replace:true,scroll:false,focus:false});
    return;
  }
  if (event.target.closest("[data-onboarding-back]")) { navigate({ step:Math.max(1,state.step-1) },{replace:true,scroll:false,focus:false}); return; }
});

app.addEventListener("pointerover", (event) => {
  const trigger = event.target.closest("[data-metric-help]");
  if (!trigger || trigger.contains(event.relatedTarget)) return;
  showMetricTooltip(trigger);
});

app.addEventListener("pointerout", (event) => {
  const trigger = event.target.closest("[data-metric-help]");
  if (!trigger || trigger.contains(event.relatedTarget) || trigger === document.activeElement) return;
  hideMetricTooltip();
});

app.addEventListener("focusin", (event) => {
  const trigger = event.target.closest("[data-metric-help]");
  if (trigger) showMetricTooltip(trigger);
});

app.addEventListener("focusout", (event) => {
  const trigger = event.target.closest("[data-metric-help]");
  if (trigger && !trigger.contains(event.relatedTarget)) hideMetricTooltip();
});

app.addEventListener("change", (event) => {
  if (event.target.matches("[data-roster-sort]")) { state.rosterSort = event.target.value; render(); }
  if (event.target.matches("[data-incumbent]")) navigate({ incumbentId:event.target.value },{replace:true,scroll:false,focus:false});
  if (event.target.matches("[data-compare-left]")) navigate({ leftId:event.target.value },{replace:true,scroll:false,focus:false});
  if (event.target.matches("[data-compare-right]")) navigate({ rightId:event.target.value },{replace:true,scroll:false,focus:false});
  if (event.target.matches("[data-live-state]")) navigate({ liveState:event.target.value,tab:"overview" },{replace:true,scroll:false,focus:false});
  if (event.target.matches("[data-advanced-axis]")) updateAdvancedChart();
});

app.addEventListener("input", (event) => {
  if (event.target.matches("[data-glossary-search]")) {
    state.glossaryQuery = event.target.value;
    const query = state.glossaryQuery.trim().toLowerCase();
    let visibleCount = 0;
    document.querySelectorAll(".glossary-list section").forEach((section) => {
      let sectionCount = 0;
      section.querySelectorAll("[data-metric-help]").forEach((button) => {
        const item = METRIC_HELP[button.dataset.metricHelp];
        const haystack = item ? [item.title, item.quick, item.category, item.status, ...item.aliases].join(" ").toLowerCase() : "";
        const visible = !query || haystack.includes(query);
        button.hidden = !visible;
        if (visible) { visibleCount += 1; sectionCount += 1; }
      });
      section.hidden = sectionCount === 0;
      const count = section.querySelector("header small");
      if (count) count.textContent = String(sectionCount);
    });
    const count = document.querySelector(".glossary-search > i");
    if (count) count.textContent = `${visibleCount} result${visibleCount === 1 ? "" : "s"}`;
    return;
  }
  if (!event.target.matches(".search-field input")) return;
  const query = event.target.value.trim().toLowerCase();
  document.querySelectorAll(".prospect-card, .portal-table tbody tr").forEach((row) => {
    row.hidden = query.length > 0 && !row.textContent.toLowerCase().includes(query);
  });
});

app.addEventListener("submit", (event) => {
  event.preventDefault();
  if (event.target.matches("[data-eddie-form]")) {
    const textarea = event.target.querySelector("textarea");
    const question = textarea.value.trim();
    if (!question) return;
    const team = getTeam(state.teamSlug);
    const thread = messagesForTeam(team);
    thread.push({ role:"user",text:question });
    thread.push({ role:"assistant",...eddieResponse(question,team) });
    state.messages = thread;
    render();
    window.requestAnimationFrame(() => { const log = document.querySelector(".chat-log"); if (log) log.scrollTop = log.scrollHeight; document.querySelector("[data-eddie-form] textarea")?.focus({ preventScroll:true }); });
    return;
  }
  if (event.target.matches("[data-auth-form]")) { navigate({ page:"onboarding",step:1 }); return; }
  showToast("Changes saved in this preview session.");
});

app.addEventListener("keydown", (event) => {
  const visibleTooltip = document.getElementById("analytics-tooltip");
  if (event.key === "Escape" && visibleTooltip && !visibleTooltip.hidden) { hideMetricTooltip(); return; }
  if (event.key === "Escape" && state.learningOpen) { closeLearning(); return; }
  if (event.key === "Escape" && state.toolsOpen) { toggleToolsMenu(); return; }
  if (event.key === "Escape" && (state.sidebarOpen || state.inspectorOpen || state.teamMenuOpen)) { closeOverlays(); return; }

  if (event.key === "Tab" && state.learningOpen && mobileNav.matches) {
    const rail = document.getElementById("learning-rail");
    const focusable = Array.from(rail?.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])') || []).filter((element) => !element.hidden && element.getClientRects().length);
    if (focusable.length) {
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); return; }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); return; }
    }
  }
  const row = event.target.closest("[data-row-route]");
  if (row && !event.target.closest("button, a, input, select, textarea") && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); routeFromDataset(row); return; }
  const menuItem = event.target.closest('[role="menuitem"], [role="menuitemradio"]');
  if (menuItem && ["ArrowUp","ArrowDown","Home","End"].includes(event.key)) {
    const menu = menuItem.closest('[role="menu"]');
    const items = Array.from(menu?.querySelectorAll('[role="menuitem"], [role="menuitemradio"]') || []).filter((item) => !item.disabled && !item.hidden);
    if (!items.length) return;
    const current = Math.max(0,items.indexOf(menuItem));
    let index = current;
    if (event.key === "ArrowDown") index = (current + 1) % items.length;
    if (event.key === "ArrowUp") index = (current - 1 + items.length) % items.length;
    if (event.key === "Home") index = 0;
    if (event.key === "End") index = items.length - 1;
    event.preventDefault();
    items[index].focus();
    return;
  }
  const tab = event.target.closest('[role="tab"]');
  if (tab && ["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) {
    const list = tab.closest('[role="tablist"]');
    const tabs = Array.from(list?.querySelectorAll('[role="tab"]') || []).filter((item) => !item.disabled && !item.hidden);
    if (!tabs.length) return;
    const current = tabs.indexOf(tab);
    let index = current;
    if (event.key === "ArrowRight") index = (current + 1) % tabs.length;
    if (event.key === "ArrowLeft") index = (current - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") index = 0;
    if (event.key === "End") index = tabs.length - 1;
    const target = tabs[index];
    const returnSelector = focusIdentity(target);
    event.preventDefault();
    target.click();
    focusVisible(returnSelector);
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); toggleToolsMenu(); }
});

window.addEventListener("popstate", () => { hideMetricTooltip(); state.learningOpen = false; state.inspectorOpen = false; readLocation(); render({ focus:true }); window.scrollTo({top:0,behavior:"auto"}); });
window.addEventListener("scroll", handleTooltipViewportChange, { passive: true });
window.addEventListener("resize", handleTooltipViewportChange);
mobileNav.addEventListener("change", () => {
  if (state.sidebarOpen || state.inspectorOpen || state.teamMenuOpen || state.toolsOpen || state.learningOpen) closeOverlays();
  else render();
});

readLocation();
html.dataset.theme = window.localStorage.getItem("zonex-future-theme") || "light";
navigate({}, { replace:true, scroll:false, focus:false });

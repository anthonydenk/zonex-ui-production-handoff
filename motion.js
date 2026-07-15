const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const entryEasing = "cubic-bezier(0.23, 1, 0.32, 1)";

let previousRouteKey = "";
let inputModality = "pointer";
let activeAnimations = [];
let activeCleanups = [];

export function shouldReduceExperienceMotion() {
  return reducedMotion.matches || window.localStorage.getItem("zonex-reduce-motion") === "true";
}

document.addEventListener("pointerdown", () => { inputModality = "pointer"; }, { capture: true, passive: true });
document.addEventListener("keydown", (event) => {
  if (["Tab", "Enter", " ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
    inputModality = "keyboard";
  }
}, { capture: true });

function routeKey(state) {
  const entity = state.page === "prospect" ? state.prospectId
    : state.page === "player" ? state.playerId
      : state.page === "game-detail" ? state.gameId
        : state.page === "compare" ? state.compareMode
          : state.page === "onboarding" ? state.step
            : state.page === "login" ? state.authMode
              : "";
  return [state.teamSlug, state.page, state.mode, state.tab, entity].join(":");
}

function track(animation) {
  activeAnimations.push(animation);
  animation.finished.catch(() => {}).finally(() => {
    activeAnimations = activeAnimations.filter((candidate) => candidate !== animation);
  });
  return animation;
}

function animateRouteEntry(container) {
  const candidates = Array.from(container.children)
    .filter((element) => !element.matches(".simulation-banner"))
    .slice(0, 7);

  candidates.forEach((element, index) => {
    track(element.animate([
      { opacity: 0, transform: "translateY(6px)" },
      { opacity: 1, transform: "translateY(0)" }
    ], {
      duration: 220,
      delay: Math.min(index * 34, 136),
      easing: entryEasing,
      fill: "backwards"
    }));
  });
}

function animateCharts(container) {
  const jobs = new Map();
  container.querySelectorAll("[data-motion-chart] .chart-line, .game-pulse-svg .pulse-line, .signal-sparkline .line, .signal-sparkline path:not(.area), .court-diagram .ball-path").forEach((line) => {
    if (typeof line.getTotalLength !== "function") return;
    const length = line.getTotalLength();
    if (!Number.isFinite(length) || length <= 0) return;
    line.style.strokeDasharray = `${length}`;
    line.style.strokeDashoffset = `${length}`;
    line.style.opacity = "0.45";
    jobs.set(line, () => track(line.animate([
        { strokeDashoffset: length, opacity: 0.45 },
        { strokeDashoffset: 0, opacity: 1 }
      ], { duration: 760, easing: entryEasing, fill: "forwards" })));
  });

  container.querySelectorAll(".stacked-bar").forEach((bar) => {
    bar.style.clipPath = "inset(0 100% 0 0)";
    bar.style.opacity = "0.7";
    jobs.set(bar, () => track(bar.animate([
        { clipPath: "inset(0 100% 0 0)", opacity: 0.7 },
        { clipPath: "inset(0 0 0 0)", opacity: 1 }
      ], { duration: 520, easing: entryEasing, fill: "forwards" })));
  });

  container.querySelectorAll(".market-dot").forEach((dot, index) => {
    dot.style.opacity = "0";
    jobs.set(dot, () => track(dot.animate([
        { opacity: 0, transform: "translate(-50%, -50%) scale(.92)" },
        { opacity: 1, transform: "translate(-50%, -50%) scale(1)" }
      ], { duration: 260, delay: Math.min(index * 38, 152), easing: entryEasing, fill: "forwards" })));
  });

  if (!jobs.size) return;
  if (typeof IntersectionObserver === "undefined") {
    jobs.forEach((animate) => animate());
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      jobs.get(entry.target)?.();
      jobs.delete(entry.target);
      observer.unobserve(entry.target);
    });
    if (!jobs.size) observer.disconnect();
  }, { rootMargin: "80px 0px" });
  jobs.forEach((_, element) => observer.observe(element));
  activeCleanups.push(() => observer.disconnect());
}

function hydrateHeroTilt(container) {
  if (!finePointer.matches || shouldReduceExperienceMotion()) return;
  const hero = container.querySelector("[data-motion-hero]");
  if (!hero) return;

  let frame = 0;
  const settle = (x, y) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      hero.style.setProperty("--hero-shift-x", `${x}px`);
      hero.style.setProperty("--hero-shift-y", `${y}px`);
    });
  };

  const onPointerMove = (event) => {
    const bounds = hero.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 7;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 5;
    settle(x, y);
  };
  const onPointerLeave = () => settle(0, 0);
  hero.addEventListener("pointermove", onPointerMove, { passive: true });
  hero.addEventListener("pointerleave", onPointerLeave, { passive: true });
  activeCleanups.push(() => {
    cancelAnimationFrame(frame);
    hero.removeEventListener("pointermove", onPointerMove);
    hero.removeEventListener("pointerleave", onPointerLeave);
  });
}

export function cancelExperienceMotion() {
  activeAnimations.forEach((animation) => animation.cancel());
  activeAnimations = [];
  activeCleanups.forEach((cleanup) => cleanup());
  activeCleanups = [];
}

export function hydrateExperienceMotion(state) {
  const container = document.querySelector("[data-route-content]");
  if (!container) return;

  const nextRouteKey = routeKey(state);
  const changed = nextRouteKey !== previousRouteKey;
  previousRouteKey = nextRouteKey;

  hydrateHeroTilt(container);
  if (!changed || shouldReduceExperienceMotion() || inputModality === "keyboard") return;
  animateRouteEntry(container);
  animateCharts(container);
}

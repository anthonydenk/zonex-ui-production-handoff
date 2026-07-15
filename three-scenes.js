const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const reducedTransparency = window.matchMedia("(prefers-reduced-transparency: reduce)");
const narrowLayout = window.matchMedia("(max-width: 720px)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const forcedColors = window.matchMedia("(forced-colors: active)");

let generation = 0;
let activeScenes = [];
let threeModulePromise = null;
let lastSceneSignature = "";

function canUseSpatialLayer() {
  if (reducedMotion.matches || reducedTransparency.matches || narrowLayout.matches || forcedColors.matches || window.localStorage.getItem("zonex-reduce-motion") === "true" || navigator.connection?.saveData) return false;
  if (typeof WebGLRenderingContext === "undefined") return false;
  if (Number.isFinite(navigator.deviceMemory) && navigator.deviceMemory < 4) return false;
  return true;
}

function loadThree() {
  if (!threeModulePromise) threeModulePromise = import("./vendor/three/three.module.min.js?v=0.185.1");
  return threeModulePromise;
}

function palette() {
  const dark = document.documentElement.dataset.theme === "dark";
  return {
    teal: dark ? 0x49c8b6 : 0x087f73,
    tealDeep: dark ? 0x2ca999 : 0x075f59,
    mint: dark ? 0x8ee8d6 : 0x75d8c4,
    mintLight: dark ? 0xc0f7ec : 0xa9eadc,
    line: dark ? 0x2e756e : 0x7bbdb2
  };
}

function disposeObject(root) {
  root.traverse((object) => {
    object.geometry?.dispose?.();
    if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose?.());
    else object.material?.dispose?.();
  });
}

function createRuntime(THREE, target, scene, camera) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = "spatial-canvas";
  renderer.domElement.setAttribute("aria-hidden", "true");
  renderer.domElement.tabIndex = -1;
  target.prepend(renderer.domElement);
  target.classList.add("has-spatial-scene");
  const onContextLost = (event) => {
    event.preventDefault();
    target.classList.remove("has-spatial-scene");
    renderer.domElement.hidden = true;
  };
  renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);

  let visible = true;
  let disposed = false;
  let width = 0;
  let height = 0;

  const render = () => {
    if (!disposed && visible && document.visibilityState !== "hidden") renderer.render(scene, camera);
  };

  const resize = () => {
    if (disposed) return;
    const nextWidth = Math.max(1, Math.round(target.clientWidth));
    const nextHeight = Math.max(1, Math.round(target.clientHeight));
    if (nextWidth === width && nextHeight === height) return;
    width = nextWidth;
    height = nextHeight;
    renderer.setSize(width, height, false);
    if (camera.isPerspectiveCamera) {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    render();
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(target);
  const intersectionObserver = new IntersectionObserver((entries) => {
    visible = Boolean(entries[0]?.isIntersecting);
    if (visible) render();
  }, { rootMargin: "120px" });
  intersectionObserver.observe(target);
  const onVisibility = () => { if (document.visibilityState === "visible") render(); };
  document.addEventListener("visibilitychange", onVisibility);
  resize();

  return {
    renderer,
    render,
    dispose() {
      disposed = true;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      disposeObject(scene);
      renderer.renderLists?.dispose?.();
      renderer.dispose();
      renderer.forceContextLoss?.();
      renderer.domElement.remove();
      target.classList.remove("has-spatial-scene");
    }
  };
}

function easeOutQuint(value) {
  return 1 - Math.pow(1 - value, 5);
}

function animateAssembly(runtime, duration, update, enabled = true) {
  if (!enabled) {
    update(1);
    runtime.render();
    return () => {};
  }
  const startedAt = performance.now();
  let frame = 0;
  const tick = (time) => {
    const progress = Math.min(1, (time - startedAt) / duration);
    update(easeOutQuint(progress));
    runtime.render();
    if (progress < 1) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}

function createPortraitTexture(THREE, image) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  context.beginPath();
  context.arc(128, 128, 124, 0, Math.PI * 2);
  context.clip();
  const imageWidth = image.naturalWidth || image.width;
  const imageHeight = image.naturalHeight || image.height;
  const sourceSize = Math.min(imageWidth, imageHeight) * 0.82;
  const sourceX = (imageWidth - sourceSize) / 2;
  context.drawImage(image, sourceX, 0, sourceSize, sourceSize, 0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createWorkloadConstellation(THREE, target, animate = true) {
  const nodeElements = Array.from(target.querySelectorAll("[data-three-node]"));
  const nodes = nodeElements.map((element) => ({
    mpg: Number(element.dataset.mpg),
    ppg: Number(element.dataset.ppg),
    quality: Number(element.dataset.shotQuality),
    photo: element.dataset.photo || ""
  })).filter((node) => [node.mpg, node.ppg, node.quality].every(Number.isFinite));
  if (nodes.length < 3 || nodes.length !== nodeElements.length) return null;

  const colors = palette();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 7.2);
  const group = new THREE.Group();
  group.rotation.set(0.08, -0.04, 0);
  scene.add(group);

  const materials = [];
  const portraitTextures = [];
  const imageLoader = new THREE.ImageLoader();
  let runtime = null;
  let disposed = false;
  const centerMaterial = new THREE.MeshBasicMaterial({ color: colors.tealDeep, transparent: true, opacity: 0.2, wireframe: true });
  centerMaterial.userData.finalOpacity = 0.2;
  materials.push(centerMaterial);
  const center = new THREE.Mesh(new THREE.IcosahedronGeometry(0.92, 2), centerMaterial);
  group.add(center);

  [1.25, 1.55].forEach((radius, index) => {
    const material = new THREE.MeshBasicMaterial({ color: index ? colors.mint : colors.teal, transparent: true, opacity: index ? 0.14 : 0.2 });
    material.userData.finalOpacity = material.opacity;
    materials.push(material);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.012, 6, 96), material);
    ring.rotation.set(index ? 0.72 : -0.58, index ? 0.26 : -0.38, index ? 0.22 : -0.16);
    group.add(ring);
  });

  const mpgValues = nodes.map((node) => node.mpg);
  const maxMpg = Math.max(...mpgValues);
  const minMpg = Math.min(...mpgValues);
  const maxPpg = Math.max(...nodes.map((node) => node.ppg), 1);

  nodes.forEach((node, index) => {
    const workload = (node.mpg - minMpg) / Math.max(1, maxMpg - minMpg);
    const radius = 2.45 - workload * 0.58;
    const angle = Math.PI / 2 - (index * Math.PI * 2) / nodes.length;
    const position = new THREE.Vector3(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius,
      0
    );

    const lineMaterial = new THREE.LineBasicMaterial({ color: colors.line, transparent: true, opacity: 0.22 });
    lineMaterial.userData.finalOpacity = 0.22;
    materials.push(lineMaterial);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), position]), lineMaterial);
    group.add(line);

    const nodeRadius = 0.12 + Math.sqrt(Math.max(0, node.ppg) / maxPpg) * 0.18;
    const nodeMaterial = new THREE.MeshBasicMaterial({ color: index % 2 ? colors.mint : colors.teal, transparent: true, opacity: 0.88 });
    nodeMaterial.userData.finalOpacity = 0.88;
    materials.push(nodeMaterial);
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(nodeRadius, 18, 12), nodeMaterial);
    sphere.position.copy(position);
    group.add(sphere);

    const haloOpacity = 0.12 + Math.max(0, Math.min(1, node.quality / 100)) * 0.26;
    const haloMaterial = new THREE.MeshBasicMaterial({ color: colors.mintLight, transparent: true, opacity: haloOpacity });
    haloMaterial.userData.finalOpacity = haloOpacity;
    materials.push(haloMaterial);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(nodeRadius * 1.62, 0.014, 6, 48), haloMaterial);
    halo.position.copy(position);
    halo.rotation.x = 0.32;
    group.add(halo);

    if (node.photo) {
      imageLoader.load(node.photo, (image) => {
        if (disposed) return;
        const texture = createPortraitTexture(THREE, image);
        if (disposed) {
          texture.dispose();
          return;
        }
        portraitTextures.push(texture);
        const portraitMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0.98, depthTest: false, depthWrite: false });
        portraitMaterial.userData.finalOpacity = 0.98;
        materials.push(portraitMaterial);
        const portrait = new THREE.Sprite(portraitMaterial);
        portrait.position.copy(position);
        portrait.position.z = 0.18;
        portrait.scale.setScalar(nodeRadius * 2.68);
        portrait.renderOrder = 4;
        group.add(portrait);
        runtime?.render();
      }, undefined, () => {
        // The governed teal node remains the complete fallback when an image fails.
      });
    }
  });

  runtime = createRuntime(THREE, target, scene, camera);
  const cancelAssembly = animateAssembly(runtime, 680, (progress) => {
    group.scale.setScalar(0.86 + progress * 0.14);
    group.rotation.z = (1 - progress) * -0.12;
    materials.forEach((material) => { material.opacity = material.userData.finalOpacity * progress; });
  }, animate);

  let pointerFrame = 0;
  let targetX = group.rotation.x;
  let targetY = group.rotation.y;
  let currentX = targetX;
  let currentY = targetY;
  const settle = () => {
    currentX += (targetX - currentX) * 0.14;
    currentY += (targetY - currentY) * 0.14;
    group.rotation.x = currentX;
    group.rotation.y = currentY;
    runtime.render();
    if (Math.abs(targetX - currentX) + Math.abs(targetY - currentY) > 0.001) pointerFrame = requestAnimationFrame(settle);
  };
  const requestSettle = () => { cancelAnimationFrame(pointerFrame); pointerFrame = requestAnimationFrame(settle); };
  const onPointerMove = (event) => {
    const bounds = target.getBoundingClientRect();
    targetY = -0.04 + (((event.clientX - bounds.left) / bounds.width) - 0.5) * 0.12;
    targetX = 0.08 - (((event.clientY - bounds.top) / bounds.height) - 0.5) * 0.1;
    requestSettle();
  };
  const onPointerLeave = () => { targetX = 0.08; targetY = -0.04; requestSettle(); };
  if (finePointer.matches) {
    target.addEventListener("pointermove", onPointerMove, { passive: true });
    target.addEventListener("pointerleave", onPointerLeave, { passive: true });
  }

  return {
    dispose() {
      disposed = true;
      cancelAssembly();
      cancelAnimationFrame(pointerFrame);
      target.removeEventListener("pointermove", onPointerMove);
      target.removeEventListener("pointerleave", onPointerLeave);
      portraitTextures.forEach((texture) => texture.dispose());
      runtime.dispose();
    }
  };
}

function arcPoints(THREE, radius, value, segments = 110) {
  const fraction = Math.max(0, Math.min(1, value / 100));
  const end = Math.PI * 2 * fraction;
  return Array.from({ length: segments + 1 }, (_, index) => {
    const angle = Math.PI / 2 - (end * index) / segments;
    return new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
  });
}

function createFitInstrument(THREE, target, animate = true) {
  const values = [Number(target.dataset.zx), Number(target.dataset.pureFit), Number(target.dataset.teamFit)];
  if (!values.every(Number.isFinite)) return null;
  const colors = palette();
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2.4, 2.4, 2.4, -2.4, 0.1, 20);
  camera.position.set(0, 0, 6);
  const group = new THREE.Group();
  group.rotation.set(0.22, -0.12, -0.02);
  scene.add(group);

  const ringConfig = [
    [1.88, values[0], colors.tealDeep],
    [1.5, values[1], colors.mint],
    [1.12, values[2], colors.mintLight]
  ];
  const lines = ringConfig.map(([radius, value, color]) => {
    const geometry = new THREE.BufferGeometry().setFromPoints(arcPoints(THREE, radius, value));
    geometry.setDrawRange(0, 1);
    const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.92 });
    const line = new THREE.Line(geometry, material);
    group.add(line);
    return { geometry, count: geometry.attributes.position.count, value };
  });

  ringConfig.forEach(([radius], index) => {
    const guideMaterial = new THREE.MeshBasicMaterial({ color: colors.line, transparent: true, opacity: 0.08 + index * 0.015 });
    const guide = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.012, 5, 96), guideMaterial);
    guide.position.z = -0.03;
    group.add(guide);
  });

  const runtime = createRuntime(THREE, target, scene, camera);
  const cancelAssembly = animateAssembly(runtime, 760, (progress) => {
    lines.forEach(({ geometry, count }) => geometry.setDrawRange(0, Math.max(2, Math.round(count * progress))));
    group.scale.setScalar(0.96 + progress * 0.04);
  }, animate);

  return { dispose() { cancelAssembly(); runtime.dispose(); } };
}

export function disposeThreeScenes() {
  generation += 1;
  activeScenes.forEach((scene) => scene.dispose());
  activeScenes = [];
}

export async function hydrateThreeScenes() {
  if (!canUseSpatialLayer()) {
    lastSceneSignature = "";
    return;
  }
  const targets = Array.from(document.querySelectorAll("[data-three-scene]"));
  if (!targets.length) {
    lastSceneSignature = "";
    return;
  }
  const signature = targets.map((target) => [
    target.dataset.threeScene,
    target.dataset.teamId,
    target.dataset.zx,
    target.dataset.pureFit,
    target.dataset.teamFit,
    ...Array.from(target.querySelectorAll("[data-three-node]")).flatMap((node) => [node.dataset.mpg, node.dataset.ppg, node.dataset.shotQuality, node.dataset.photo])
  ].filter(Boolean).join(":" )).join("|");
  const animate = signature !== lastSceneSignature;
  lastSceneSignature = signature;
  const currentGeneration = generation;

  try {
    const THREE = await loadThree();
    if (currentGeneration !== generation) return;
    targets.forEach((target) => {
      if (!target.isConnected) return;
      let scene = null;
      if (target.dataset.threeScene === "workload-constellation") scene = createWorkloadConstellation(THREE, target, animate);
      if (target.dataset.threeScene === "fit-instrument") scene = createFitInstrument(THREE, target, animate);
      if (scene) activeScenes.push(scene);
    });
  } catch (error) {
    console.warn("ZoneX spatial layer unavailable; preserving the HTML/CSS fallback.", error);
  }
}

const eligibilityMedia = [reducedMotion, reducedTransparency, narrowLayout, forcedColors];
const handleEligibilityChange = () => {
  disposeThreeScenes();
  if (canUseSpatialLayer()) hydrateThreeScenes();
};
eligibilityMedia.forEach((query) => query.addEventListener?.("change", handleEligibilityChange));
navigator.connection?.addEventListener?.("change", handleEligibilityChange);

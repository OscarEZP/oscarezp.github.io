// =============================================================================
// Main 3D Portfolio Game Entry Point — Three.js Scene, Controls & Game Loop
// =============================================================================

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PROFILE, UI_STRINGS } from '../data/profile.js';
import { GameAudio } from './audio.js';
import { GameAnalytics } from './analytics.js';
import { createOscarCharacter } from './character.js';
import { createStudioEnvironment } from './studio.js';
import { GameUI, STATION_IDS } from './ui.js';
import { createStoryWorld } from './story-world.js';
import { StoryUI } from './story-ui.js';
import { RecruiterUI } from './recruiter-ui.js';
import { CHAPTERS, STORY_UI } from '../data/story.js';

// -----------------------------------------------------------------------------
// 1. Renderer, Scene & Camera Setup
// -----------------------------------------------------------------------------
const canvas = document.getElementById('scene-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x131f38);
scene.fog = new THREE.FogExp2(0x131f38, 0.038);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 40);

// Default overview: Oscar, his desk and the whole career wall behind him
const HERO_CAM_POS = new THREE.Vector3(0.9, 2.0, window.innerWidth < 760 ? 5.4 : 4.0);
const HERO_CAM_TARGET = new THREE.Vector3(0.0, 1.56, -0.4);
camera.position.copy(HERO_CAM_POS);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.copy(HERO_CAM_TARGET);
controls.minDistance = 1.6;
controls.maxDistance = 7.2;
controls.maxPolarAngle = Math.PI / 2 - 0.06;
controls.minPolarAngle = 0.28;
controls.enablePan = false;

// -----------------------------------------------------------------------------
// 2. Build Studio Diorama & 3D Oscar Character Seated at Computer
// -----------------------------------------------------------------------------
// Canvas textures need the typeface before they are painted (never wait long for it)
await Promise.race([
  Promise.all(['800 64px Archivo', '700 64px Archivo'].map((f) => document.fonts.load(f))).catch(() => {}),
  new Promise((r) => setTimeout(r, 1800)),
]);

const studio = createStudioEnvironment(scene);

const oscar = createOscarCharacter({
  avatarUrl: PROFILE.avatarPath,
  facePhotoUrl: PROFILE.facePath,
});
// Seat Oscar comfortably behind the desk facing directly toward the workstation & player!
oscar.group.position.set(0, 0, -0.24);
scene.add(oscar.group);

// Add Oscar's clickable meshes to raycast hover targets
oscar.group.traverse((c) => {
  if (c.isMesh) studio.hoverTargets.push(c);
});

// -----------------------------------------------------------------------------
// 3. Audio, Camera Flight & Game UI State
// -----------------------------------------------------------------------------
const audio = new GameAudio();
const analytics = new GameAnalytics(PROFILE.gaMeasurementId);

let cameraFlight = null;
let mode = 'intro'; // intro | story | finale | studio
let busy = false; // a wipe between worlds is running
let factIndex = 0;

function flyCameraTo(pos, target) {
  cameraFlight = {
    pos: pos.clone(),
    target: target.clone(),
  };
}

// Cancel automatic flight when user manually drags/zooms
controls.addEventListener('start', () => {
  cameraFlight = null;
});

function handleClickOscar() {
  audio.playOscarWave();
  const emotes = ['glasses', 'wave', 'celebrate'];
  const chosenEmote = emotes[factIndex % emotes.length];
  oscar.triggerEmote(chosenEmote);
  analytics.trackInteraction('oscar_character', chosenEmote, ui.lang);
  const facts = PROFILE.funFacts[ui.lang];
  const msg = facts[factIndex % facts.length];
  factIndex += 1;
  ui.say(msg);
}

const ui = new GameUI({
  audio,
  analytics,
  onSelectStation: (stationId) => {
    const info = studio.interactables[stationId];
    if (info) {
      flyCameraTo(info.cameraPos, info.cameraTarget);
    }
    oscar.setAttention(true);
    oscar.triggerEmote('nod');
    studio.setMonitorLabel(stationId.toUpperCase());
    ui.openStation(stationId);
  },
  onResetCamera: () => {
    oscar.setAttention(false);
    studio.setMonitorLabel('CAREER · 11+ YRS');
    flyCameraTo(HERO_CAM_POS, HERO_CAM_TARGET);
  },
  onToggleFace: (mode) => {
    oscar.setFaceMode(mode);
  },
  onToggleTheme: (isNight) => {
    studio.setNightMode(isNight);
    scene.fog.color.setHex(isNight ? 0x060a16 : 0x0e172a);
  },
  onClickOscar: handleClickOscar,
});

// -----------------------------------------------------------------------------
// 3b. Story mode: intro → seven chapters → finale back in the studio
// -----------------------------------------------------------------------------
const WALL_CAM_TARGET = new THREE.Vector3(0, 1.72, -1.2);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const wipeEl = document.getElementById('wipe');

async function wipe(color, swap) {
  wipeEl.style.background = color;
  wipeEl.classList.add('on');
  await wait(580);
  swap();
  await wait(120);
  wipeEl.classList.remove('on');
}

const world = createStoryWorld({
  sfx: audio,
  getLang: () => ui.lang,
  getUi: () => STORY_UI[ui.lang],
  onProgress: (...a) => story.progress(...a),
  onNote: (key) => story.note(key),
  onHold: (on) => story.held(on),
  onDone: async (i) => {
    story.solved.add(i);
    studio.lightPlaque(i);
    ui.setJourney(story.solved.size, CHAPTERS.length, story.tech.size);
    analytics.trackChapterComplete(CHAPTERS[i], i, story.solved.size, ui.lang);
    await wait(1300); // Let the visitor enjoy the moment before the facts
    if (mode === 'story' && world.current === i && world.done) story.result(i);
  },
});

function setMode(next) {
  mode = next;
  document.body.dataset.mode = next;
  if (next !== 'studio') ui.hideStudio();
  ui.showTooltip(null);
  renderer.domElement.style.cursor = 'default';
}

async function openChapter(i, source = 'story') {
  if (busy) return;
  audio.playClick();
  analytics.trackChapterView(CHAPTERS[i], i, ui.lang, source);
  if (mode === 'story') {
    story.chapter(i);
    layout();
    world.enter(i);
    return;
  }
  busy = true;
  audio.playStartGame();
  ui.hideStudio();
  flyCameraTo(studio.orbPosition.clone().add(new THREE.Vector3(0.05, 0.03, 0.3)), studio.orbPosition);
  await wait(420);
  await wipe(CHAPTERS[i].color, () => {
    setMode('story');
    story.chapter(i);
    layout();
    world.enter(i, true);
  });
  busy = false;
}

async function openStudio(finale) {
  if (busy) return;
  audio.playClick();
  const swap = () => {
    if (finale === 'finale') {
      setMode('finale');
      story.finale();
      analytics.trackFinaleView(story.solved.size, ui.lang);
      cameraFlight = null;
      oscar.setAttention(true);
      oscar.triggerEmote('celebrate');
    } else {
      setMode('studio');
      story.hide();
      ui.showStudio();
      oscar.triggerEmote('wave');
      flyCameraTo(HERO_CAM_POS, HERO_CAM_TARGET);
    }
    layout();
  };
  if (mode !== 'story') return swap();
  busy = true;
  await wipe('#ffd66b', swap);
  busy = false;
}

const story = new StoryUI({
  analytics,
  onStart: () => { analytics.trackStart(ui.lang); openChapter(0, 'intro'); },
  onStudio: (where) => openStudio(where),
  onChapter: openChapter,
  onAct: () => world.act(),
  onHold: (on) => { if (mode === 'story') world.hold(on); },
  onRecruiter: (section, source) => recruiter.open(section, source || 'story'),
  onCompany: (name) => studio.setNextCompany(name),
  onContact: () => analytics.trackOutboundClick('chapter_8_email', 'mailto', ui.lang),
  isHoldGame: (i) => world.isHoldGame(i),
});

const recruiter = new RecruiterUI({
  analytics,
  onChapter: (i, source) => openChapter(i, source || 'recruiter'),
  onLang: () => document.getElementById('btn-lang-toggle').click(),
  onToggle: () => { world.pointerUp(); keysPressed.clear(); },
});
document.getElementById('btn-hud-recruiter').addEventListener('click', () => {
  audio.playClick();
  recruiter.open(undefined, 'hud');
});

// The 3D view is centred in the space the story panel leaves free
function layout() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const open = mode !== 'studio';
  const rect = story.el.getBoundingClientRect();
  const sheet = w <= 760;
  const px = open && !sheet ? rect.width : 0;
  const py = open && sheet ? rect.height : 0;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  if (open) camera.setViewOffset(w, h, -px / 2, py / 2, w, h);
  else camera.clearViewOffset();
  camera.fov = w / h < 0.8 ? 58 : 42;
  camera.updateProjectionMatrix();
  if (mode === 'finale') {
    // Far enough back for the whole career wall to fit beside or above the panel
    const freeW = (w - px) / h;
    const reach = 3.15 / (Math.tan((camera.fov * Math.PI) / 360) * freeW);
    controls.maxDistance = 30;
    controls.target.copy(WALL_CAM_TARGET);
    camera.position.set(0.2, 2.05, Math.max(3.4, reach - 2.5));
  } else controls.maxDistance = 7.2;
  world.resize(w, h, px, py, sheet ? 104 : 0); // On phones the year rail sits at the top
}

function applyLanguage(lang) {
  document.documentElement.lang = lang;
  if (mode === 'studio') ui.setLanguage(lang);
  else { ui.lang = lang; ui.updateHudLabels(); }
  story.setLang(lang);
  recruiter.setLang(lang);
  layout();
}

document.getElementById('btn-lang-toggle').addEventListener('click', () => {
  const prev = ui.lang;
  audio.playClick();
  applyLanguage(prev === 'es' ? 'en' : 'es');
  analytics.trackLanguageSwitch(prev, ui.lang, recruiter.isOpen ? 'recruiter' : mode);
});

// -----------------------------------------------------------------------------
// 4. Raycasting (Hover Highlights + Click 3D Objects)
// -----------------------------------------------------------------------------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(-99, -99);
let hoveredId = null;
let pointerDownPos = { x: 0, y: 0 };

function getInteractiveAt(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(studio.hoverTargets, false);
  for (const h of hits) {
    if (h.object.userData && h.object.userData.interactiveId) {
      return h.object.userData.interactiveId;
    }
  }
  return null;
}

renderer.domElement.addEventListener('pointermove', (e) => {
  if (mode === 'story') {
    renderer.domElement.style.cursor = world.pointerMove(e.clientX, e.clientY);
    return;
  }
  if (mode !== 'studio') return;
  const id = getInteractiveAt(e.clientX, e.clientY);
  if (id !== hoveredId) {
    hoveredId = id;
    if (id) audio.playHover();
  }
  renderer.domElement.style.cursor = id ? 'pointer' : 'grab';

  if (id) {
    const s = UI_STRINGS[ui.lang];
    let tip = '';
    if (id === 'oscar') {
      tip = ui.lang === 'es' ? '👋 Oscar Zambrano — Haz clic para hablar' : '👋 Oscar Zambrano — Click to talk';
    } else if (id === 'robot') {
      tip = ui.lang === 'es' ? '🤖 Robot Alisys — ¡Haz clic para activar!' : '🤖 Alisys Robot — Click to activate!';
    } else if (id === 'next') {
      tip = STORY_UI[ui.lang].finaleTitle;
    } else if (id === 'event') {
      tip = STORY_UI[ui.lang].back;
    } else if (id.startsWith('chapter-')) {
      const c = CHAPTERS[Number(id.slice(8))];
      tip = `${c.year} · ${c.company}. ${STORY_UI[ui.lang].wallTip}`;
    } else if (s.stations[id]) {
      tip = `${s.stations[id].icon} ${s.stations[id].tip}`;
    }
    ui.showTooltip(tip, e.clientX, e.clientY);
  } else {
    ui.showTooltip(null);
  }
});

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
  if (mode === 'story') {
    renderer.domElement.setPointerCapture(e.pointerId);
    world.pointerDown(e.clientX, e.clientY);
  }
});
renderer.domElement.addEventListener('contextmenu', (e) => { if (mode === 'story') e.preventDefault(); });
window.addEventListener('pointercancel', () => { if (mode === 'story') world.pointerUp(); });

renderer.domElement.addEventListener('pointerup', (e) => {
  if (mode === 'story') { world.pointerUp(); return; }
  if (mode !== 'studio') return;
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 6) return; // Ignore orbit drags

  const id = getInteractiveAt(e.clientX, e.clientY);
  if (!id) return;

  if (id === 'oscar') {
    handleClickOscar();
  } else if (id === 'robot') {
    audio.playRobotBeep();
    studio.triggerRobotDance();
    oscar.triggerEmote('celebrate');
    analytics.trackInteraction('alisys_robot', 'dance', ui.lang);
    ui.say(
      ui.lang === 'es'
        ? '🤖 ¡Beep boop! Ese es mi compañero de pruebas de Alisys Robotics. En producción proceso sus eventos en tiempo real con Node.js, RabbitMQ y Kubernetes.'
        : '🤖 Beep boop! That is my Alisys Robotics test buddy. In production I process real-time robot events with Node.js, RabbitMQ, and Kubernetes.'
    );
  } else if (id === 'next') {
    openStudio('finale');
  } else if (id === 'event') {
    openChapter(0, 'studio_orb');
  } else if (id.startsWith('chapter-')) {
    openChapter(Number(id.slice(8)), 'studio_plaque');
  } else if (STATION_IDS.includes(id)) {
    const info = studio.interactables[id];
    if (info) flyCameraTo(info.cameraPos, info.cameraTarget);
    oscar.setAttention(true);
    oscar.triggerEmote('nod');
    studio.setMonitorLabel(id.toUpperCase());
    ui.openStation(id);
  }
});

// -----------------------------------------------------------------------------
// 5. Keyboard Controls (1–6 Hotkeys, WASD / Arrows Orbit, SPACE Wave, ESC Back)
// -----------------------------------------------------------------------------
const keysPressed = new Set();

window.addEventListener('keydown', (e) => {
  if (mode !== 'studio' || e.target.closest?.('input, textarea')) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  keysPressed.add(e.key.toLowerCase());

  if (e.key === 'Escape') {
    audio.playClose();
    ui.closeModal();
    flyCameraTo(HERO_CAM_POS, HERO_CAM_TARGET);
    oscar.setAttention(false);
    return;
  }

  if (e.key === ' ' && !e.target.closest?.('button, a')) {
    e.preventDefault();
    handleClickOscar();
    return;
  }

  const num = parseInt(e.key, 10);
  if (num >= 1 && num <= STATION_IDS.length) {
    const id = STATION_IDS[num - 1];
    const info = studio.interactables[id];
    if (info) flyCameraTo(info.cameraPos, info.cameraTarget);
    oscar.setAttention(true);
    studio.setMonitorLabel(id.toUpperCase());
    ui.openStation(id);
  }
});

window.addEventListener('keyup', (e) => {
  keysPressed.delete(e.key.toLowerCase());
});

// -----------------------------------------------------------------------------
// 6. Responsive Resize & 60 FPS Render Loop
// -----------------------------------------------------------------------------
window.addEventListener('resize', layout);
new ResizeObserver(layout).observe(story.el);

const clock = new THREE.Clock();
const projVec = new THREE.Vector3();

// Slower machines get a lower render resolution instead of a choppy scene
const ratios = [1.5, 1.25].filter((r) => r < Math.min(window.devicePixelRatio, 2));
let frames = 0;
let slow = -2; // Loading the scene is always slow: ignore the first windows
let since = performance.now();
function adaptResolution() {
  frames += 1;
  const now = performance.now();
  const span = now - since;
  if (span < 2000) return;
  const fps = (frames * 1000) / span;
  frames = 0;
  since = now;
  // Very long gaps mean the tab was in the background
  if (fps > 45) slow = Math.min(slow, 0);
  else if (fps > 8 && !document.hidden) slow += 1;
  if (slow >= 2 && ratios.length) {
    slow = 0;
    renderer.setPixelRatio(ratios.shift());
  }
}

function animate() {
  requestAnimationFrame(animate);
  if (recruiter.isOpen) { // Nothing to draw behind the recruiter view
    clock.getDelta();
    frames = 0;
    since = performance.now();
    return;
  }
  adaptResolution();
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  if (mode === 'story') {
    world.update(dt);
    renderer.render(world.scene, world.camera);
    return;
  }

  controls.enabled = mode === 'studio' && !busy;
  // Gentle intro showcase camera orbit before the story starts
  if (mode === 'intro' && !cameraFlight) {
    camera.position.x = 0.95 + Math.sin(elapsed * 0.32) * 0.55;
    camera.position.y = 1.95 + Math.sin(elapsed * 0.5) * 0.1;
    camera.position.z = 3.85 + Math.cos(elapsed * 0.32) * 0.25;
    controls.target.set(0.1, 1.42, -0.3);
  } else {
    // WASD / Arrow smooth orbit controls
    const orbitSpeed = 1.45 * dt;
    const offset = camera.position.clone().sub(controls.target);
    const sph = new THREE.Spherical().setFromVector3(offset);
    let moved = false;

    if (keysPressed.has('a') || keysPressed.has('arrowleft')) { sph.theta -= orbitSpeed; moved = true; }
    if (keysPressed.has('d') || keysPressed.has('arrowright')) { sph.theta += orbitSpeed; moved = true; }
    if (keysPressed.has('w') || keysPressed.has('arrowup')) { sph.radius = Math.max(controls.minDistance, sph.radius - 2.2 * dt); moved = true; }
    if (keysPressed.has('s') || keysPressed.has('arrowdown')) { sph.radius = Math.min(controls.maxDistance, sph.radius + 2.2 * dt); moved = true; }

    if (moved) {
      cameraFlight = null;
      offset.setFromSpherical(sph);
      camera.position.copy(controls.target).add(offset);
    }

    // Smooth cinematic camera flight to clicked station
    if (cameraFlight) {
      camera.position.lerp(cameraFlight.pos, Math.min(1, dt * 4.5));
      controls.target.lerp(cameraFlight.target, Math.min(1, dt * 4.5));
      if (
        camera.position.distanceTo(cameraFlight.pos) < 0.03 &&
        controls.target.distanceTo(cameraFlight.target) < 0.03
      ) {
        cameraFlight = null;
      }
    }
  }

  controls.update();
  oscar.update(elapsed, dt, camera.position);
  studio.update(elapsed, dt);

  // Project 3D hotspot anchors into 2D viewport coordinates
  if (mode === 'studio') {
    const projected = {};
    STATION_IDS.forEach((id) => {
      const item = studio.interactables[id];
      if (!item) return;
      projVec.copy(item.anchor).project(camera);
      const visible = projVec.z < 1 && projVec.x >= -0.98 && projVec.x <= 0.98 && projVec.y >= -0.92 && projVec.y <= 0.92;
      projected[id] = {
        visible,
        x: (projVec.x * 0.5 + 0.5) * window.innerWidth,
        y: (-projVec.y * 0.5 + 0.5) * window.innerHeight,
      };
    });
    ui.updateHotspotPositions(projected);
  }

  renderer.render(scene, camera);
}

// Shareable links: ?lang=en picks the language, #recruiter and #cv open that view
const urlLang = new URLSearchParams(location.search).get('lang');
const asked = urlLang || navigator.language || 'es';
const initialLang = asked.toLowerCase().startsWith('es') ? 'es' : 'en';
applyLanguage(initialLang);
const initialEntry = location.hash === '#cv' ? 'cv' : location.hash === '#recruiter' ? 'recruiter' : 'intro';
analytics.trackEntry(initialLang, initialEntry, urlLang ? 'url' : 'browser');
story.intro();
layout();
animate();
function openFromHash(source = 'hash') {
  if (location.hash === '#recruiter') recruiter.open(undefined, source);
  if (location.hash === '#cv') recruiter.open('cv', source);
}
window.addEventListener('hashchange', () => openFromHash('hashchange'));
openFromHash('direct_link');

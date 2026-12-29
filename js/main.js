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

// Default Hero Overview: Closer flattering 3/4 view showcasing cel-shaded Oscar & desk!
const HERO_CAM_POS = new THREE.Vector3(1.12, 1.84, 3.05);
const HERO_CAM_TARGET = new THREE.Vector3(0.0, 1.08, -0.12);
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
let gameStarted = false;
let factIndex = 0;
let robotClickedOnce = false;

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
  if (factIndex === 1) {
    ui.addXp(50);
    ui.showToast(ui.lang === 'es' ? '👋 ¡Saludaste a Oscar! (+50 XP)' : '👋 You greeted Oscar! (+50 XP)');
  }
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
  onResetCamera: (isFirstStart = false) => {
    if (isFirstStart) {
      gameStarted = true;
      oscar.triggerEmote('glasses');
    }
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
  if (!gameStarted) return;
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
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (!gameStarted) return;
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
    if (!robotClickedOnce) {
      robotClickedOnce = true;
      ui.addXp(75);
      ui.showToast(ui.lang === 'es' ? '🤖 ¡Ingeniero de Robótica! (+75 XP)' : '🤖 Robotics Engineer! (+75 XP)');
    }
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
// 5. Keyboard Controls (1–7 Hotkeys, WASD / Arrows Orbit, SPACE Wave, ESC Back)
// -----------------------------------------------------------------------------
const keysPressed = new Set();

window.addEventListener('keydown', (e) => {
  if (!gameStarted) return;
  keysPressed.add(e.key.toLowerCase());

  if (e.key === 'Escape') {
    audio.playClose();
    ui.closeModal();
    flyCameraTo(HERO_CAM_POS, HERO_CAM_TARGET);
    oscar.setAttention(false);
    return;
  }

  if (e.key === ' ') {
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
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
const projVec = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  // Gentle intro showcase camera orbit before user clicks Start
  if (!gameStarted) {
    camera.position.x = 1.15 + Math.sin(elapsed * 0.32) * 0.55;
    camera.position.y = 1.82 + Math.sin(elapsed * 0.5) * 0.1;
    camera.position.z = 3.05 + Math.cos(elapsed * 0.32) * 0.25;
    controls.target.copy(HERO_CAM_TARGET);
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
  if (gameStarted) {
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

animate();

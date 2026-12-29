// =============================================================================
// 3D Málaga Developer Studio Diorama — Interactive Stations, Live Monitor & Robot
// =============================================================================

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CHAPTERS } from '../data/story.js';

function createWoodTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5c3f2b';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 8; i++) {
    const y = i * 64;
    ctx.fillStyle = i % 2 === 0 ? '#654630' : '#563a27';
    ctx.fillRect(0, y, 512, 62);
    ctx.fillStyle = 'rgba(20, 10, 5, 0.25)';
    ctx.fillRect(0, y + 62, 512, 2);

    // Wood grain streaks
    for (let g = 0; g < 22; g++) {
      ctx.fillStyle = g % 2 === 0 ? 'rgba(255,210,165,0.045)' : 'rgba(20,10,4,0.07)';
      ctx.fillRect(0, y + Math.random() * 60, 512, 1 + Math.random() * 2.5);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createWindowSkyTexture(isNight) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  if (isNight) {
    grad.addColorStop(0, '#070b1e');
    grad.addColorStop(0.55, '#111d3c');
    grad.addColorStop(0.82, '#1d3258');
    grad.addColorStop(1, '#0b132b');
  } else {
    // Málaga Mediterranean golden sunset!
    grad.addColorStop(0, '#1d3566');
    grad.addColorStop(0.38, '#7c3f6b');
    grad.addColorStop(0.68, '#ea7b52');
    grad.addColorStop(0.86, '#fbbf24');
    grad.addColorStop(1, '#1e3a5f');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);

  if (isNight) {
    // Twinkling stars
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 65; i++) {
      const r = Math.random() * 1.8 + 0.5;
      ctx.globalAlpha = 0.4 + Math.random() * 0.6;
      ctx.beginPath();
      ctx.arc(Math.random() * 512, Math.random() * 250, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Moon
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(385, 92, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0d1633';
    ctx.beginPath();
    ctx.arc(396, 86, 23, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Warm setting sun over Mediterranean sea
    const sunGrad = ctx.createRadialGradient(256, 260, 8, 256, 260, 110);
    sunGrad.addColorStop(0, '#fff7ed');
    sunGrad.addColorStop(0.35, '#fde047');
    sunGrad.addColorStop(1, 'rgba(251,146,60,0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(120, 140, 272, 220);
  }

  // Sea horizon
  ctx.fillStyle = isNight ? '#0a1630' : '#1b365d';
  ctx.fillRect(0, 298, 512, 86);

  // Palm tree silhouettes (Málaga vibe!)
  ctx.fillStyle = isNight ? '#060a14' : '#171226';
  ctx.beginPath();
  ctx.moveTo(64, 384);
  ctx.quadraticCurveTo(78, 290, 96, 220);
  ctx.lineTo(108, 222);
  ctx.quadraticCurveTo(92, 290, 84, 384);
  ctx.fill();

  const fronds = [-2.5, -1.9, -1.2, -0.5, 0.2, 0.7];
  fronds.forEach((a) => {
    ctx.save();
    ctx.translate(102, 222);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(38, 0, 44, 9, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Distant Málaga skyline silhouette
  ctx.fillStyle = isNight ? '#0b1020' : '#231b35';
  const buildings = [
    [160, 262, 34, 46], [200, 274, 28, 34], [240, 254, 42, 54],
    [292, 268, 32, 40], [340, 250, 38, 58], [392, 270, 44, 38],
  ];
  buildings.forEach(([bx, by, bw, bh]) => {
    ctx.fillRect(bx, by, bw, bh);
    if (isNight) {
      ctx.fillStyle = '#fde68a';
      for (let wy = by + 6; wy < by + bh - 6; wy += 9) {
        for (let wx = bx + 5; wx < bx + bw - 6; wx += 9) {
          if (Math.random() > 0.45) ctx.fillRect(wx, wy, 4, 5);
        }
      }
      ctx.fillStyle = '#0b1020';
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLiveMonitorCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const codeLines = [
    'const engineer = "Oscar Zambrano";',
    'const exp = { years: 11, remote: 7 };',
    'await robotics.streamEvents("RabbitMQ");',
    'const rag = new ClaudeBedrockRAG("pgvector");',
    'gcp.pubsub.publish("payments-sync", ok);',
    'lsp.validate(hexagonalArchitecture);',
    'k8s.deploy({ cluster: "openshift", ok: true });',
    '// Málaga, Spain · Ready for next quest!',
  ];

  function draw(elapsed, activeLabel = 'CAREER · 11+ YRS') {
    // Dark IDE background
    ctx.fillStyle = '#090f1e';
    ctx.fillRect(0, 0, 640, 360);

    // Top window bar
    ctx.fillStyle = '#131d33';
    ctx.fillRect(0, 0, 640, 34);
    ['#fb7185', '#fbbf24', '#34d399'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(20 + i * 18, 17, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(`oscar-studio:// ${activeLabel}`, 84, 22);

    // Left sidebar mini file tree
    ctx.fillStyle = '#0d1527';
    ctx.fillRect(0, 34, 138, 326);
    const files = ['career.ts', 'skills.json', 'github.md', 'CV_2026.pdf', 'hobbies.ts', 'reviews.ts'];
    files.forEach((f, idx) => {
      ctx.fillStyle = idx === 0 ? '#38bdf8' : '#64748b';
      ctx.font = '13px monospace';
      ctx.fillText(`▸ ${f}`, 14, 68 + idx * 28);
    });

    // Animated syntax-highlighted code lines
    const visibleChars = Math.floor(elapsed * 26) % 240;
    codeLines.forEach((line, idx) => {
      const y = 72 + idx * 30;
      ctx.fillStyle = '#475569';
      ctx.font = '13px monospace';
      ctx.fillText(String(idx + 1).padStart(2, '0'), 154, y);

      const colors = ['#38bdf8', '#a78bfa', '#34d399', '#f472b6', '#fbbf24', '#60a5fa', '#2dd4bf', '#94a3b8'];
      ctx.fillStyle = colors[idx % colors.length];
      ctx.font = '14px monospace';
      const cut = idx === 7 ? line.slice(0, Math.max(4, visibleChars % (line.length + 12))) : line;
      ctx.fillText(cut, 184, y);
    });

    // Blinking cursor
    if (Math.floor(elapsed * 2.6) % 2 === 0) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(184 + ((visibleChars % 42) * 8.4), 270, 9, 16);
    }

    // Bottom status bar
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 334, 640, 26);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('● MAIN  TS 5.x  GCP  K8S  CLAUDE CODE  |  MÁLAGA, ES', 14, 351);

    texture.needsUpdate = true;
  }

  draw(0);
  return { texture, draw };
}

function createVerticalMonitorTexture() {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#080e1d';
  ctx.fillRect(0, 0, 320, 512);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('STACK', 24, 46);

  // Each technology with the jobs where it was really used (source: CV)
  const rows = [
    ['Node.js / TS', 'KASTOR Chek Talan Alisys', '#8bd450'],
    ['Google Cloud', 'everis Chek Krell', '#7cc4ff'],
    ['MongoDB', 'Chek Talan', '#3ddc97'],
    ['MySQL', 'Chek Alisys', '#ffb454'],
    ['Angular', 'KASTOR everis Chek', '#ff7a7a'],
    ['Kafka / Java', 'Talan', '#ff6fa3'],
    ['K8s / RabbitMQ', 'Alisys', '#5cf2ff'],
    ['RAG / Bedrock', 'Alisys', '#ffd66b'],
  ];
  rows.forEach(([label, where, color], idx) => {
    const y = 88 + idx * 49;
    ctx.fillStyle = color;
    ctx.font = 'bold 19px monospace';
    ctx.fillText(label, 24, y);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '14px monospace';
    ctx.fillText(where, 24, y + 20);
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px monospace';
  ctx.fillText('GCP Associate Cloud Eng. 2022', 24, 492);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCvPaperTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 340;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 340);

  // Header accent
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 62);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 58, 256, 4);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('OSCAR ZAMBRANO', 18, 28);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px sans-serif';
  ctx.fillText('SENIOR SOFTWARE ENGINEER · CV', 18, 46);

  // Stylized text lines
  for (let i = 0; i < 11; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#0284c7' : '#94a3b8';
    ctx.fillRect(18, 82 + i * 21, i % 3 === 0 ? 110 : 185 + ((i * 19) % 35), i % 3 === 0 ? 7 : 5);
  }

  // PDF Badge
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(178, 294, 62, 28);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('PDF', 193, 314);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGithubSignTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 140);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 38px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('github/OscarEZP', 256, 93);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStudioEnvironment(scene) {
  const studio = new THREE.Group();
  scene.add(studio);

  const interactables = {};
  const hoverTargets = [];
  const beacons = [];

  function registerInteractive(id, object, anchorWorldPos, cameraFocusPos, cameraLookAt) {
    object.traverse((child) => {
      if (child.isMesh) {
        child.userData.interactiveId = id;
        hoverTargets.push(child);
      }
    });
    interactables[id] = {
      id,
      object,
      anchor: anchorWorldPos.clone(),
      cameraPos: cameraFocusPos.clone(),
      cameraTarget: cameraLookAt.clone(),
    };
  }

  function addBeaconRing(x, y, z, color = 0x38bdf8) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.06, 0.085, 24),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, y, z);
    studio.add(ring);
    beacons.push({ ring, baseScale: 1, phase: Math.random() * Math.PI * 2 });
    return ring;
  }

  // ---------------------------------------------------------------------------
  // 1. Diorama Floor, Rug & Architectural Walls
  // ---------------------------------------------------------------------------
  const woodTex = createWoodTexture();
  const floorMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72, metalness: 0.06 });
  const floor = new THREE.Mesh(new RoundedBoxGeometry(6.2, 0.22, 5.4, 3, 0.04), floorMat);
  floor.position.set(0, -0.11, 0);
  floor.receiveShadow = true;
  studio.add(floor);

  // Diorama base plinth border
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.2 });
  const plinth = new THREE.Mesh(new RoundedBoxGeometry(6.35, 0.14, 5.55, 3, 0.03), plinthMat);
  plinth.position.set(0, -0.24, 0);
  studio.add(plinth);

  // Cozy studio rug under desk & chair
  const rug = new THREE.Mesh(
    new RoundedBoxGeometry(3.4, 0.025, 2.7, 3, 0.01),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 })
  );
  rug.position.set(0, 0.012, 0.05);
  rug.receiveShadow = true;
  studio.add(rug);

  const rugTrim = new THREE.Mesh(
    new RoundedBoxGeometry(3.15, 0.028, 2.45, 2, 0.008),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.95 })
  );
  rugTrim.position.set(0, 0.013, 0.05);
  rugTrim.receiveShadow = true;
  studio.add(rugTrim);

  // Back wall (z = -2.65) and Left wall (x = -3.05)
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x24344d, roughness: 0.82, metalness: 0.05 });
  const backWall = new THREE.Mesh(new RoundedBoxGeometry(6.2, 3.2, 0.18, 2, 0.02), wallMat);
  backWall.position.set(0, 1.6, -2.65);
  backWall.receiveShadow = true;
  studio.add(backWall);

  // Decorative warm acoustic wood slats behind Oscar
  const slatMat = new THREE.MeshStandardMaterial({ color: 0x744d31, roughness: 0.62, metalness: 0.05 });
  for (let i = -4; i <= 4; i++) {
    const slat = new THREE.Mesh(new RoundedBoxGeometry(0.08, 2.35, 0.04, 2, 0.008), slatMat);
    slat.position.set(i * 0.16, 1.25, -2.54);
    slat.receiveShadow = true;
    studio.add(slat);
  }

  const leftWall = new THREE.Mesh(new RoundedBoxGeometry(0.18, 3.2, 5.4, 2, 0.02), wallMat);
  leftWall.position.set(-3.05, 1.6, 0);
  leftWall.receiveShadow = true;
  studio.add(leftWall);

  // Warm LED cove light strip along top back wall
  const ledStripMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.6,
  });
  const backLed = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.035, 0.035), ledStripMat);
  backLed.position.set(0, 2.95, -2.53);
  studio.add(backLed);

  // ---------------------------------------------------------------------------
  // 2. Málaga Mediterranean Window (Left Wall)
  // ---------------------------------------------------------------------------
  const windowFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.4 });
  const windowGroup = new THREE.Group();
  windowGroup.position.set(-2.95, 1.72, -0.45);
  windowGroup.rotation.y = Math.PI / 2;

  const winOuter = new THREE.Mesh(new RoundedBoxGeometry(2.05, 1.55, 0.09, 2, 0.02), windowFrameMat);
  windowGroup.add(winOuter);

  const skyMat = new THREE.MeshBasicMaterial({ map: createWindowSkyTexture(false) });
  const skyPane = new THREE.Mesh(new THREE.PlaneGeometry(1.88, 1.38), skyMat);
  skyPane.position.z = 0.05;
  windowGroup.add(skyPane);

  // Mullion bar
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.44, 0.06), windowFrameMat);
  mullionV.position.z = 0.06;
  windowGroup.add(mullionV);
  studio.add(windowGroup);

  // ---------------------------------------------------------------------------
  // 3. Developer Workstation Desk (Wide Open Hero Layout!)
  // Oscar sits at (0, 0, -0.45) facing +Z; Desk is in front of him at z = +0.42
  // Monitors sit angled on the LEFT & RIGHT of the desk so Oscar's face stays
  // 100% VISIBLE AND UNOBSTRUCTED right in the center!
  // ---------------------------------------------------------------------------
  const deskGroup = new THREE.Group();
  const deskWoodMat = new THREE.MeshStandardMaterial({ color: 0x8b5e3c, roughness: 0.55, metalness: 0.05 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.72 });

  // Main tabletop
  const deskTop = new THREE.Mesh(new RoundedBoxGeometry(2.75, 0.075, 0.92, 4, 0.02), deskWoodMat);
  deskTop.position.set(0, 0.74, 0.42);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  deskGroup.add(deskTop);

  // Desk LED underglow bar
  const deskGlow = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 0.02, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.8 })
  );
  deskGlow.position.set(0, 0.695, 0.86);
  deskGroup.add(deskGlow);

  // Standing-desk motorized steel legs
  [-1.18, 1.18].forEach((lx) => {
    const legCol = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.72, 0.08, 2, 0.01), metalMat);
    legCol.position.set(lx, 0.36, 0.42);
    legCol.castShadow = true;
    deskGroup.add(legCol);

    const foot = new THREE.Mesh(new RoundedBoxGeometry(0.10, 0.04, 0.78, 2, 0.01), metalMat);
    foot.position.set(lx, 0.02, 0.42);
    foot.castShadow = true;
    deskGroup.add(foot);
  });

  // Desk mat + Mechanical RGB Keyboard + Wireless Mouse right in front of Oscar
  const deskMat = new THREE.Mesh(
    new RoundedBoxGeometry(1.12, 0.012, 0.46, 2, 0.005),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 })
  );
  deskMat.position.set(0, 0.784, 0.25);
  deskMat.receiveShadow = true;
  deskGroup.add(deskMat);

  const keyboard = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.024, 0.16, 2, 0.006), metalMat);
  keyboard.position.set(-0.04, 0.80, 0.20);
  keyboard.castShadow = true;
  deskGroup.add(keyboard);

  // Glowing RGB keycap rows
  const keyGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.85,
  });
  for (let r = 0; r < 3; r++) {
    const row = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.008, 0.026), keyGlowMat);
    row.position.set(-0.04, 0.816, 0.15 + r * 0.045);
    deskGroup.add(row);
  }

  // Wireless ergonomic mouse
  const mouse = new THREE.Mesh(new RoundedBoxGeometry(0.068, 0.032, 0.105, 3, 0.015), metalMat);
  mouse.position.set(0.32, 0.802, 0.21);
  mouse.castShadow = true;
  deskGroup.add(mouse);

  // Coffee Mug (Málaga specialty coffee!)
  const mugGroup = new THREE.Group();
  const mugBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.042, 0.105, 18),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 })
  );
  mugBody.position.y = 0.052;
  mugBody.castShadow = true;
  mugGroup.add(mugBody);
  const coffeeTop = new THREE.Mesh(
    new THREE.CircleGeometry(0.041, 16),
    new THREE.MeshStandardMaterial({ color: 0x2a1810, roughness: 0.2 })
  );
  coffeeTop.rotation.x = -Math.PI / 2;
  coffeeTop.position.y = 0.098;
  mugGroup.add(coffeeTop);
  mugGroup.position.set(-0.46, 0.78, 0.16);
  deskGroup.add(mugGroup);

  studio.add(deskGroup);

  // ---------------------------------------------------------------------------
  // STATION 1: Main Ultrawide Monitor — MI CARRERA / MY CAREER
  // Placed left-front on the desk, angled gracefully toward Oscar & viewer!
  // ---------------------------------------------------------------------------
  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(-1.02, 0.78, 0.50);
  monitorGroup.rotation.y = 2.02; // Angled toward Oscar & slightly visible from hero orbit

  const monStand = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.025, 0.16, 2, 0.008), metalMat);
  monStand.position.y = 0.012;
  monitorGroup.add(monStand);

  const monNeck = new THREE.Mesh(new RoundedBoxGeometry(0.055, 0.32, 0.045, 2, 0.01), metalMat);
  monNeck.position.set(0, 0.17, -0.05);
  monitorGroup.add(monNeck);

  const monBezel = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.54, 0.045, 3, 0.012), metalMat);
  monBezel.position.set(0, 0.42, 0);
  monBezel.castShadow = true;
  monitorGroup.add(monBezel);

  const liveMonitor = createLiveMonitorCanvas();
  const monScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 0.48),
    new THREE.MeshStandardMaterial({
      map: liveMonitor.texture,
      emissiveMap: liveMonitor.texture,
      emissive: 0xffffff,
      emissiveIntensity: 0.78,
      roughness: 0.25,
    })
  );
  monScreen.position.set(0, 0.42, 0.025);
  monitorGroup.add(monScreen);

  // Back ambient light strip on monitor back so it looks cool from behind too!
  const monBackGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.03, 0.01),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.5 })
  );
  monBackGlow.position.set(0, 0.42, -0.026);
  monitorGroup.add(monBackGlow);

  studio.add(monitorGroup);
  addBeaconRing(-0.92, 0.79, 0.56, 0x38bdf8);
  registerInteractive(
    'career',
    monitorGroup,
    new THREE.Vector3(-0.92, 1.58, 0.56),
    new THREE.Vector3(-0.15, 1.68, 2.25),
    new THREE.Vector3(-0.82, 1.15, 0.45)
  );

  // ---------------------------------------------------------------------------
  // STATION 2: Vertical Coding & Skills Display — SKILLS & TECH
  // Mounted on right side of desk angled inward
  // ---------------------------------------------------------------------------
  const skillsMonGroup = new THREE.Group();
  skillsMonGroup.position.set(1.04, 0.78, 0.46);
  skillsMonGroup.rotation.y = -0.42; // Faces the visitor

  const sStand = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.025, 0.14, 2, 0.008), metalMat);
  sStand.position.y = 0.012;
  skillsMonGroup.add(sStand);

  const sNeck = new THREE.Mesh(new RoundedBoxGeometry(0.045, 0.34, 0.04, 2, 0.008), metalMat);
  sNeck.position.set(0, 0.18, -0.04);
  skillsMonGroup.add(sNeck);

  const sBezel = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.62, 0.04, 3, 0.01), metalMat);
  sBezel.position.set(0, 0.44, 0);
  sBezel.castShadow = true;
  skillsMonGroup.add(sBezel);

  const vertTex = createVerticalMonitorTexture();
  const sScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.37, 0.57),
    new THREE.MeshStandardMaterial({
      map: vertTex,
      emissiveMap: vertTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.72,
      roughness: 0.25,
    })
  );
  sScreen.position.set(0, 0.44, 0.022);
  skillsMonGroup.add(sScreen);

  const sBackGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.40, 0.01),
    new THREE.MeshStandardMaterial({ color: 0xa78bfa, emissive: 0x8b5cf6, emissiveIntensity: 1.5 })
  );
  sBackGlow.position.set(0, 0.44, -0.022);
  skillsMonGroup.add(sBackGlow);

  studio.add(skillsMonGroup);
  addBeaconRing(0.95, 0.79, 0.52, 0xa78bfa);
  registerInteractive(
    'skills',
    skillsMonGroup,
    new THREE.Vector3(0.95, 1.64, 0.52),
    new THREE.Vector3(0.45, 1.72, 2.2),
    new THREE.Vector3(0.88, 1.18, 0.45)
  );

  // ---------------------------------------------------------------------------
  // STATION 3: GitHub Neon Sign + Dev Server Rack — GITHUB & PROJECTS
  // ---------------------------------------------------------------------------
  const githubGroup = new THREE.Group();
  githubGroup.position.set(0.0, 1.98, -2.50);

  const ghPanel = new THREE.Mesh(
    new RoundedBoxGeometry(1.52, 0.48, 0.06, 3, 0.015),
    new THREE.MeshStandardMaterial({ color: 0x0b1120, roughness: 0.4, metalness: 0.5 })
  );
  ghPanel.castShadow = true;
  githubGroup.add(ghPanel);

  const ghTex = createGithubSignTexture();
  const ghFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.44, 0.42),
    new THREE.MeshStandardMaterial({
      map: ghTex,
      emissiveMap: ghTex,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.95,
    })
  );
  ghFace.position.z = 0.033;
  githubGroup.add(ghFace);
  studio.add(githubGroup);

  registerInteractive(
    'github',
    githubGroup,
    new THREE.Vector3(0.0, 1.5, -2.42),
    new THREE.Vector3(0.0, 1.98, 0.35),
    new THREE.Vector3(0.0, 1.96, -2.50)
  );

  // ---------------------------------------------------------------------------
  // STATION 4: Official Glowing CV PDF Folder on Desk — DESCARGAR CV
  // ---------------------------------------------------------------------------
  const cvGroup = new THREE.Group();
  cvGroup.position.set(0.55, 0.785, 0.58);
  cvGroup.rotation.y = -0.25;

  const folderBack = new THREE.Mesh(
    new RoundedBoxGeometry(0.28, 0.018, 0.36, 2, 0.006),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4, metalness: 0.2 })
  );
  folderBack.position.y = 0.009;
  folderBack.castShadow = true;
  cvGroup.add(folderBack);

  const cvPaper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.32),
    new THREE.MeshStandardMaterial({
      map: createCvPaperTexture(),
      roughness: 0.5,
      emissive: 0xffffff,
      emissiveIntensity: 0.14,
    })
  );
  cvPaper.rotation.x = -Math.PI / 2;
  cvPaper.position.y = 0.021;
  cvGroup.add(cvPaper);

  studio.add(cvGroup);
  addBeaconRing(0.55, 0.79, 0.58, 0x34d399);
  registerInteractive(
    'cv',
    cvGroup,
    new THREE.Vector3(0.55, 1.15, 0.58),
    new THREE.Vector3(0.95, 1.55, 1.78),
    new THREE.Vector3(0.55, 0.82, 0.58)
  );

  // ---------------------------------------------------------------------------
  // STATION 5: Hobby Corner Shelf (Gamepad, Coffee, Globe, Plant) — HOBBIES
  // ---------------------------------------------------------------------------
  const hobbiesGroup = new THREE.Group();
  hobbiesGroup.position.set(-1.82, 1.56, -2.38);

  // Floating oak shelf
  const shelf = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.06, 0.36, 2, 0.01), deskWoodMat);
  shelf.castShadow = true;
  shelf.receiveShadow = true;
  hobbiesGroup.add(shelf);

  // 3D Kettlebell (6+ years of CrossFit!)
  const kbGroup = new THREE.Group();
  kbGroup.position.set(-0.46, 0.03, 0.02);
  const kbMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.55 });
  const kbBody = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 16), kbMat);
  kbBody.scale.set(1, 0.92, 1);
  kbBody.position.y = 0.085;
  kbBody.castShadow = true;
  kbGroup.add(kbBody);
  const kbHandle = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.015, 10, 20, Math.PI), kbMat);
  kbHandle.position.y = 0.165;
  kbGroup.add(kbHandle);
  const kbBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.086, 0.008, 8, 20),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.65 })
  );
  kbBand.rotation.x = Math.PI / 2;
  kbBand.position.y = 0.095;
  kbGroup.add(kbBand);
  hobbiesGroup.add(kbGroup);

  // 3D Travel Globe (Venezuela -> Chile -> Spain!)
  const globeGroup = new THREE.Group();
  globeGroup.position.set(0.04, 0.03, 0);
  const globeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.03, 16), metalMat);
  globeBase.position.y = 0.015;
  globeGroup.add(globeBase);
  const globeSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.115, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4, metalness: 0.15 })
  );
  globeSphere.position.y = 0.155;
  globeSphere.castShadow = true;
  globeGroup.add(globeSphere);
  // Stylized green continent bands
  const continent = new THREE.Mesh(
    new THREE.TorusGeometry(0.112, 0.022, 8, 16, Math.PI * 1.1),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7 })
  );
  continent.position.y = 0.155;
  continent.rotation.set(0.6, 0.4, 0.3);
  globeGroup.add(continent);
  hobbiesGroup.add(globeGroup);

  // Headphones on stand
  const hpStand = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.24, 10), metalMat);
  hpStand.position.set(0.45, 0.14, 0);
  hobbiesGroup.add(hpStand);
  const hpArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.095, 0.016, 10, 20, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.35 })
  );
  hpArc.position.set(0.45, 0.21, 0);
  hobbiesGroup.add(hpArc);

  studio.add(hobbiesGroup);
  registerInteractive(
    'hobbies',
    hobbiesGroup,
    new THREE.Vector3(-1.82, 2.02, -2.35),
    new THREE.Vector3(-1.45, 1.95, 0.35),
    new THREE.Vector3(-1.82, 1.65, -2.38)
  );

  // ---------------------------------------------------------------------------
  // Decorative Right Back Wall Bookshelf (Clean Studio Decor)
  // ---------------------------------------------------------------------------
  const decorShelfGroup = new THREE.Group();
  decorShelfGroup.position.set(1.85, 1.56, -2.38);

  const decShelf = new THREE.Mesh(new RoundedBoxGeometry(1.32, 0.055, 0.34, 2, 0.01), deskWoodMat);
  decShelf.castShadow = true;
  decShelf.receiveShadow = true;
  decorShelfGroup.add(decShelf);

  // Decorative tech books stack + small succulent plant
  const bookColors = [0x0ea5e9, 0x6366f1, 0x10b981, 0xf59e0b];
  bookColors.forEach((col, i) => {
    const book = new THREE.Mesh(
      new RoundedBoxGeometry(0.055, 0.24 + (i % 2) * 0.04, 0.19, 2, 0.008),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 })
    );
    book.position.set(-0.42 + i * 0.068, 0.15 + (i % 2) * 0.02, 0);
    book.castShadow = true;
    decorShelfGroup.add(book);
  });

  const miniPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.058, 0.11, 14),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 })
  );
  miniPot.position.set(0.32, 0.08, 0);
  decorShelfGroup.add(miniPot);

  const miniPlant = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.08, 1),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7 })
  );
  miniPlant.position.set(0.32, 0.18, 0);
  decorShelfGroup.add(miniPlant);

  studio.add(decorShelfGroup);

  // ---------------------------------------------------------------------------
  // STATION 7: Comm Smartphone Stand on Desk — CONTACTO
  // ---------------------------------------------------------------------------
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(-0.56, 0.785, 0.62);
  phoneGroup.rotation.y = 0.42;

  const phoneStand = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.02, 0.09, 2, 0.005), metalMat);
  phoneStand.position.y = 0.01;
  phoneGroup.add(phoneStand);

  const phoneBody = new THREE.Mesh(new RoundedBoxGeometry(0.085, 0.16, 0.014, 2, 0.005), metalMat);
  phoneBody.position.set(0, 0.095, 0);
  phoneBody.rotation.x = -0.35;
  phoneBody.castShadow = true;
  phoneGroup.add(phoneBody);

  const phoneScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.072, 0.14),
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.9,
    })
  );
  phoneScreen.position.set(0, 0.098, 0.009);
  phoneScreen.rotation.x = -0.35;
  phoneGroup.add(phoneScreen);

  studio.add(phoneGroup);
  addBeaconRing(-0.56, 0.79, 0.62, 0xf472b6);
  registerInteractive(
    'contact',
    phoneGroup,
    new THREE.Vector3(-0.56, 1.12, 0.62),
    new THREE.Vector3(-0.95, 1.48, 1.75),
    new THREE.Vector3(-0.56, 0.88, 0.62)
  );

  // ---------------------------------------------------------------------------
  // BONUS INTERACTIVE: Cute Alisys Desk Robot Companion!
  // ---------------------------------------------------------------------------
  const robotGroup = new THREE.Group();
  robotGroup.position.set(1.12, 0.785, 0.14);
  robotGroup.rotation.y = -0.55;

  const roboWhite = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.3, metalness: 0.25 });
  const roboVisor = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.8 });
  const roboLedMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x34d399,
    emissiveIntensity: 1.8,
  });

  const roboBody = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.14, 0.15, 3, 0.03), roboWhite);
  roboBody.position.y = 0.10;
  roboBody.castShadow = true;
  robotGroup.add(roboBody);

  const roboHead = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.13, 0.14, 3, 0.035), roboWhite);
  roboHead.position.y = 0.24;
  roboHead.castShadow = true;
  robotGroup.add(roboHead);

  const visor = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.075, 0.02, 2, 0.01), roboVisor);
  visor.position.set(0, 0.245, 0.068);
  robotGroup.add(visor);

  [-0.035, 0.035].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 12), roboLedMat);
    eye.position.set(ex, 0.248, 0.078);
    robotGroup.add(eye);
  });

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.07, 8), metalMat);
  antenna.position.set(0, 0.33, 0);
  robotGroup.add(antenna);
  const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 12), roboLedMat);
  antennaTip.position.set(0, 0.37, 0);
  robotGroup.add(antennaTip);

  // Cute wheels
  [-0.09, 0.09].forEach((wx) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.025, 14), metalMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.035, 0);
    robotGroup.add(w);
  });

  studio.add(robotGroup);
  robotGroup.traverse((c) => {
    if (c.isMesh) {
      c.userData.interactiveId = 'robot';
      hoverTargets.push(c);
    }
  });

  // ---------------------------------------------------------------------------
  // CAREER WALL: one plaque per chapter; it lights up once the chapter is solved
  // ---------------------------------------------------------------------------
  const plaques = CHAPTERS.map((ch, i) => {
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 200;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const paint = (lit) => {
      const g = c.getContext('2d');
      g.fillStyle = lit ? ch.color : '#1b2338';
      g.fillRect(0, 0, 320, 200);
      g.fillStyle = lit ? '#10131f' : '#8b97b5';
      g.textAlign = 'center';
      g.font = '800 92px "Archivo", Arial, sans-serif';
      g.fillText(ch.year, 160, 104);
      g.font = '700 36px "Archivo", Arial, sans-serif';
      g.fillText(ch.id === 'earlier' ? 'Caracas' : ch.company, 160, 158);
      tex.needsUpdate = true;
    };
    paint(false);
    const m = new THREE.Mesh(
      new RoundedBoxGeometry(0.62, 0.39, 0.05, 2, 0.015),
      new THREE.MeshStandardMaterial({ color: 0x0b1020 })
    );
    m.position.set((i - 3.5) * 0.7, 2.56, -2.5);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.35), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    face.position.z = 0.027;
    m.add(face);
    studio.add(m);
    [m, face].forEach((o) => { o.userData.interactiveId = `chapter-${i}`; hoverTargets.push(o); });
    return paint;
  });

  // Chapter 8: blank until a visitor writes their company in the finale
  const nextCanvas = document.createElement('canvas');
  nextCanvas.width = 320;
  nextCanvas.height = 200;
  const nextTex = new THREE.CanvasTexture(nextCanvas);
  nextTex.colorSpace = THREE.SRGBColorSpace;
  function setNextCompany(name = '') {
    const g = nextCanvas.getContext('2d');
    g.fillStyle = name ? '#ffffff' : '#0b1020';
    g.fillRect(0, 0, 320, 200);
    g.strokeStyle = '#ffd66b';
    g.lineWidth = 10;
    g.setLineDash(name ? [] : [22, 16]);
    g.strokeRect(9, 9, 302, 182);
    g.fillStyle = name ? '#10131f' : '#ffd66b';
    g.textAlign = 'center';
    let size = name ? 64 : 110;
    do { g.font = `800 ${size}px "Archivo", Arial, sans-serif`; size -= 4; } while (size > 18 && g.measureText(name || '8').width > 274);
    g.textBaseline = 'middle';
    g.fillText(name || '8', 160, 106);
    nextTex.needsUpdate = true;
  }
  setNextCompany();
  const nextFace = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.37), new THREE.MeshBasicMaterial({ map: nextTex, toneMapped: false }));
  nextFace.position.set(3.5 * 0.7, 2.56, -2.47);
  nextFace.userData.interactiveId = 'next';
  hoverTargets.push(nextFace);
  studio.add(nextFace);

  // The event orb: the way into the story
  const orb = new THREE.Group();
  orb.position.set(-0.1, 1.0, 0.66);
  const orbCore = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 16), new THREE.MeshBasicMaterial({ color: 0xfff0b8, toneMapped: false }));
  const orbHalo = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 16), new THREE.MeshBasicMaterial({ color: 0xffd66b, transparent: true, opacity: 0.3, depthWrite: false }));
  const orbLight = new THREE.PointLight(0xffd66b, 0.7, 2.2);
  orb.add(orbCore, orbHalo, orbLight);
  studio.add(orb);
  [orbCore, orbHalo].forEach((o) => { o.userData.interactiveId = 'event'; hoverTargets.push(o); });

  let robotSpinTimer = 0;
  function triggerRobotDance() {
    robotSpinTimer = 1.6;
  }

  // ---------------------------------------------------------------------------
  // Decorative Cozy Details: Potted Mediterranean Plant + Warm Floor Lamp
  // ---------------------------------------------------------------------------
  const plantGroup = new THREE.Group();
  plantGroup.position.set(-2.35, 0, -1.95);
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.17, 0.34, 16),
    new THREE.MeshStandardMaterial({ color: 0xc26d47, roughness: 0.8 })
  );
  pot.position.y = 0.17;
  pot.castShadow = true;
  plantGroup.add(pot);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 });
  for (let l = 0; l < 7; l++) {
    const a = (l / 7) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), leafMat);
    leaf.scale.set(0.65, 1.5, 0.2);
    leaf.position.set(Math.cos(a) * 0.16, 0.56 + (l % 2) * 0.15, Math.sin(a) * 0.16);
    leaf.rotation.set(Math.sin(a) * 0.4, a, Math.cos(a) * 0.35);
    leaf.castShadow = true;
    plantGroup.add(leaf);
  }
  studio.add(plantGroup);

  // Corner warm floor lamp (right back corner)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(2.42, 0, -1.85);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.04, 18), metalMat);
  lampBase.position.y = 0.02;
  lampGroup.add(lampBase);
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.95, 10), metalMat);
  lampPole.position.y = 0.99;
  lampGroup.add(lampPole);
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.26, 0.32, 18, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.7,
      side: THREE.DoubleSide,
      roughness: 0.6,
    })
  );
  lampShade.position.y = 1.92;
  lampGroup.add(lampShade);
  studio.add(lampGroup);

  // ---------------------------------------------------------------------------
  // Ambient Floating Dust Motes / Fireflies
  // ---------------------------------------------------------------------------
  const particleCount = 55;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 5.6;
    pPos[i * 3 + 1] = 0.4 + Math.random() * 2.6;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 4.8;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x7dd3fc,
    size: 0.035,
    transparent: true,
    opacity: 0.55,
  });
  const particles = new THREE.Points(pGeo, pMat);
  studio.add(particles);

  // ---------------------------------------------------------------------------
  // Lighting System (Málaga Sunset <-> Cyber Night)
  // ---------------------------------------------------------------------------
  const hemiLight = new THREE.HemisphereLight(0xfef3c7, 0x334155, 1.25);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.75);
  keyLight.position.set(3.2, 5.0, 4.4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -4.5;
  keyLight.shadow.camera.right = 4.5;
  keyLight.shadow.camera.top = 4.5;
  keyLight.shadow.camera.bottom = -4.5;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  // Soft warm studio fill right in front of Oscar so his face is crystal clear!
  const faceFillLight = new THREE.PointLight(0xfff1e0, 1.35, 4.5);
  faceFillLight.position.set(0.15, 1.55, 1.25);
  scene.add(faceFillLight);

  const windowSunLight = new THREE.PointLight(0xfb923c, 3.0, 8.5);
  windowSunLight.position.set(-2.2, 1.9, -0.4);
  scene.add(windowSunLight);

  const monitorRimLight = new THREE.PointLight(0x38bdf8, 1.6, 5.5);
  monitorRimLight.position.set(0.0, 1.25, 0.65);
  scene.add(monitorRimLight);

  const lampLight = new THREE.PointLight(0xfbbf24, 1.8, 6.5);
  lampLight.position.set(2.3, 1.85, -1.7);
  scene.add(lampLight);

  let isNightMode = false;
  function setNightMode(night) {
    isNightMode = night;
    skyMat.map = createWindowSkyTexture(night);
    skyMat.needsUpdate = true;

    if (night) {
      scene.background = new THREE.Color(0x091022);
      hemiLight.color.setHex(0x93c5fd);
      hemiLight.intensity = 0.85;
      keyLight.color.setHex(0xbfdbfe);
      keyLight.intensity = 1.15;
      faceFillLight.intensity = 1.15;
      windowSunLight.color.setHex(0x3b82f6);
      windowSunLight.intensity = 1.9;
      monitorRimLight.intensity = 2.4;
      lampLight.intensity = 2.4;
      pMat.color.setHex(0x38bdf8);
    } else {
      scene.background = new THREE.Color(0x131f38);
      hemiLight.color.setHex(0xfef3c7);
      hemiLight.intensity = 1.25;
      keyLight.color.setHex(0xfff5e4);
      keyLight.intensity = 1.75;
      faceFillLight.intensity = 1.35;
      windowSunLight.color.setHex(0xfb923c);
      windowSunLight.intensity = 3.0;
      monitorRimLight.intensity = 1.6;
      lampLight.intensity = 1.8;
      pMat.color.setHex(0xfde68a);
    }
    return isNightMode;
  }

  let activeMonitorLabel = 'CAREER · 11+ YRS';
  let lastMonitorUpdate = 0;

  function setMonitorLabel(text) {
    activeMonitorLabel = text;
    liveMonitor.draw(performance.now() * 0.001, activeMonitorLabel);
  }

  function update(elapsed, dt) {
    // Animate beacons
    beacons.forEach((b) => {
      const s = 1 + Math.sin(elapsed * 3.2 + b.phase) * 0.22;
      b.ring.scale.set(s, s, 1);
      b.ring.material.opacity = 0.45 + Math.sin(elapsed * 3.2 + b.phase) * 0.3;
    });

    orb.position.y = 1.0 + Math.sin(elapsed * 2) * 0.03;
    orbHalo.scale.setScalar(1.1 + Math.sin(elapsed * 4) * 0.2);

    // Spin travel globe gently
    globeSphere.rotation.y = elapsed * 0.35;
    continent.rotation.y = elapsed * 0.35;

    // Robot idle bob + excited spin when clicked!
    if (robotSpinTimer > 0) {
      robotSpinTimer -= dt;
      robotGroup.rotation.y += dt * 7.5;
      robotGroup.position.y = 0.785 + Math.abs(Math.sin(elapsed * 14)) * 0.06;
      roboLedMat.color.setHex(0x38bdf8);
      roboLedMat.emissive.setHex(0x38bdf8);
    } else {
      robotGroup.rotation.y = THREE.MathUtils.lerp(robotGroup.rotation.y, -0.55 + Math.sin(elapsed * 1.4) * 0.14, dt * 4);
      robotGroup.position.y = THREE.MathUtils.lerp(robotGroup.position.y, 0.785, dt * 8);
      roboHead.position.y = 0.24 + Math.sin(elapsed * 2.6) * 0.008;
      roboLedMat.color.setHex(0x34d399);
      roboLedMat.emissive.setHex(0x34d399);
    }

    // Drift dust motes
    particles.rotation.y = elapsed * 0.03;

    // Refresh live monitor canvas ~8 fps to keep GPU ultra smooth
    if (elapsed - lastMonitorUpdate > 0.12) {
      lastMonitorUpdate = elapsed;
      liveMonitor.draw(elapsed, activeMonitorLabel);
    }
  }

  return {
    studio,
    interactables,
    hoverTargets,
    setNightMode,
    setMonitorLabel,
    triggerRobotDance,
    lightPlaque: (i) => plaques[i](true),
    setNextCompany,
    orbPosition: orb.position,
    update,
  };
}

// =============================================================================
// 3D Character Builder: Cel-Shaded / Ink-Outlined Stylized Oscar Zambrano
// Semi-stylized anatomical proportions, normal-extruded ink outlines, soft toon
// shading, sculpted jawline & nose, expressive blinking eyes, 3D gold hexagonal
// glasses, layered curly hair locks, draped hoodie, and 5-fingered hands.
// =============================================================================

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// -----------------------------------------------------------------------------
// Soft Painterly Toon Gradient Map (prevents harsh muddy shadows)
// -----------------------------------------------------------------------------
function createSoftToonGradient() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 1;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0.0, '#7c869c');
  grad.addColorStop(0.30, '#a4afc2');
  grad.addColorStop(0.42, '#cfd6e2');
  grad.addColorStop(0.76, '#e8ecf2');
  grad.addColorStop(0.92, '#f7f9fc');
  grad.addColorStop(1.0, '#ffffff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 1);

  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

// -----------------------------------------------------------------------------
// Normal-Extruded Inverted-Hull Ink Outline Material (uniform manga/anime ink!)
// -----------------------------------------------------------------------------
function createOutlineMaterial(thickness = 0.0045, colorHex = 0x141724) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uThickness: { value: thickness },
      uColor: { value: new THREE.Color(colorHex) },
    },
    vertexShader: `
      uniform float uThickness;
      void main() {
        vec3 displaced = position + normalize(normal) * uThickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
    side: THREE.BackSide,
  });
}

function addInkOutline(mesh, thickness = 0.0045, colorHex = 0x141724) {
  const outline = new THREE.Mesh(mesh.geometry, createOutlineMaterial(thickness, colorHex));
  outline.name = 'ink-outline';
  mesh.add(outline);
  return outline;
}

// -----------------------------------------------------------------------------
// Sculpted Anatomical Head Geometry (Cranium + Cheekbones + Tapered Jaw + Chin)
// -----------------------------------------------------------------------------
function createSculptedHeadGeometry() {
  const geo = new THREE.SphereGeometry(0.165, 52, 42);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x / 0.165;
    const ny = v.y / 0.165;
    const nz = v.z / 0.165;

    // Slight vertical elongation for natural semi-stylized hero head
    v.y *= 1.13;
    v.x *= 0.92;
    v.z *= 0.97;

    // Cranium fullness at back-top
    if (ny > 0.15 && nz < 0) {
      v.z -= 0.012 * Math.sin(ny * Math.PI * 0.5);
    }

    // Gentle temple narrowing above eyes
    if (ny > 0.05 && ny < 0.55 && Math.abs(nx) > 0.55 && nz > -0.1) {
      v.x *= 0.955;
    }

    // Cheekbone warmth
    if (ny > -0.25 && ny < 0.12 && nz > 0.25) {
      const cheek = Math.exp(-Math.pow((Math.abs(nx) - 0.58) / 0.26, 2)) * Math.exp(-Math.pow((ny + 0.05) / 0.22, 2));
      v.z += cheek * 0.008;
      v.x += Math.sign(nx) * cheek * 0.004;
    }

    // Subtle eye socket recess so 3D eyes nestle naturally
    if (ny > -0.02 && ny < 0.24 && nz > 0.55) {
      const socket = Math.exp(-Math.pow((Math.abs(nx) - 0.34) / 0.2, 2)) * Math.exp(-Math.pow((ny - 0.1) / 0.15, 2));
      v.z -= socket * 0.013;
    }

    // Tapered jawline & defined friendly chin
    if (ny < -0.1) {
      const t = Math.min(1, (-ny - 0.1) / 0.9);
      const jawTaper = 1.0 - t * t * 0.28;
      v.x *= jawTaper;
      // Forward chin contour
      if (nz > 0.15) {
        const chinCurve = Math.exp(-Math.pow(nx / 0.45, 2)) * Math.pow(t, 1.3);
        v.z += chinCurve * 0.022;
        v.y -= chinCurve * 0.018;
      }
      // Subtle under-jaw tuck at back
      if (nz < 0) {
        v.z += t * 0.014;
      }
    }

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

// -----------------------------------------------------------------------------
// Sculpted Anatomical Torso Geometry (Heroic Shoulders + Hoodie Silhouette)
// -----------------------------------------------------------------------------
function createHoodieTorsoGeometry() {
  const geo = new THREE.CylinderGeometry(0.185, 0.165, 0.46, 36, 20);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const yn = v.y / 0.23; // -1..+1

    // Flatten slightly front-to-back like a real human chest
    v.z *= 0.66;
    v.x *= 1.18;

    // Broad natural shoulders near top, rounding smoothly into neck
    if (yn > 0.55) {
      const topT = (yn - 0.55) / 0.45;
      const dome = Math.cos(topT * Math.PI * 0.46);
      v.x *= 0.55 + 0.45 * dome;
      v.z *= 0.65 + 0.35 * dome;
    }

    // Subtle chest fullness + natural hoodie fabric folds near waist
    if (v.z > 0 && yn > -0.2 && yn < 0.6) {
      v.z += 0.014 * Math.cos((yn - 0.2) * Math.PI * 0.8);
    }
    if (yn < -0.35) {
      const fold = Math.sin(v.x * 26) * 0.005 * ((-yn - 0.35) / 0.65);
      v.z += fold;
    }

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

// -----------------------------------------------------------------------------
// Painterly Face Texture (Skin + Oscar's Trimmed Beard/Mustache + Hairline)
// Also supports swapping seamlessly to Real Photo mode!
// -----------------------------------------------------------------------------
function createSkinAndBeardCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  function drawToonSkinAndBeard() {
    // Rich warm Latino bronze/olive skin tone matching Oscar's complexion!
    const baseGrad = ctx.createLinearGradient(0, 0, 0, 512);
    baseGrad.addColorStop(0.0, '#16141c');   // top scalp strictly under hair
    baseGrad.addColorStop(0.15, '#1d1a24');
    baseGrad.addColorStop(0.19, '#b5744e');  // warm Latino bronze forehead
    baseGrad.addColorStop(0.65, '#a86743');  // rich golden-brown cheeks
    baseGrad.addColorStop(1.0, '#8f5232');   // under chin warm shadow
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 1024, 512);

    // Back haircut ONLY (kept strictly behind ears: x < 285 and x > 739)
    ctx.fillStyle = '#16141c';
    ctx.fillRect(0, 0, 282, 365);
    ctx.fillRect(742, 0, 282, 365);

    // Soft natural skin-fade on nape
    const napeFade = ctx.createLinearGradient(0, 340, 0, 412);
    napeFade.addColorStop(0, '#16141c');
    napeFade.addColorStop(1, 'rgba(168, 103, 67, 0)');
    ctx.fillStyle = napeFade;
    ctx.fillRect(0, 340, 290, 72);
    ctx.fillRect(734, 340, 290, 72);

    // Soft feathered temple/sideburn taper behind the cheeks
    const leftFade = ctx.createLinearGradient(274, 0, 345, 0);
    leftFade.addColorStop(0, '#16141c');
    leftFade.addColorStop(0.55, 'rgba(22, 20, 28, 0.45)');
    leftFade.addColorStop(1, 'rgba(168, 103, 67, 0)');
    ctx.fillStyle = leftFade;
    ctx.fillRect(274, 90, 72, 230);

    const rightFade = ctx.createLinearGradient(750, 0, 679, 0);
    rightFade.addColorStop(0, '#16141c');
    rightFade.addColorStop(0.55, 'rgba(22, 20, 28, 0.45)');
    rightFade.addColorStop(1, 'rgba(168, 103, 67, 0)');
    ctx.fillStyle = rightFade;
    ctx.fillRect(679, 90, 72, 230);

    // Warm terracotta cheek glow (centered at u=0.5 -> x=512)
    const blushL = ctx.createRadialGradient(452, 275, 4, 452, 275, 38);
    blushL.addColorStop(0, 'rgba(186, 82, 58, 0.28)');
    blushL.addColorStop(1, 'rgba(186, 82, 58, 0)');
    ctx.fillStyle = blushL;
    ctx.fillRect(410, 235, 90, 85);

    const blushR = ctx.createRadialGradient(572, 275, 4, 572, 275, 38);
    blushR.addColorStop(0, 'rgba(186, 82, 58, 0.28)');
    blushR.addColorStop(1, 'rgba(186, 82, 58, 0)');
    ctx.fillStyle = blushR;
    ctx.fillRect(530, 235, 90, 85);

    // Oscar's distinctive tiny forehead beauty marks!
    ctx.fillStyle = '#472818';
    ctx.beginPath();
    ctx.arc(496, 188, 2.3, 0, Math.PI * 2);
    ctx.arc(480, 198, 1.6, 0, Math.PI * 2);
    ctx.fill();

    // -------------------------------------------------------------------------
    // Oscar's Trimmed Dark Beard & Mustache (Softly feathered jawline wrap!)
    // -------------------------------------------------------------------------
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(318, 278);
    ctx.quadraticCurveTo(356, 300, 412, 326);
    ctx.quadraticCurveTo(462, 344, 512, 345);
    ctx.quadraticCurveTo(562, 344, 612, 326);
    ctx.quadraticCurveTo(668, 300, 706, 278);
    ctx.quadraticCurveTo(724, 345, 696, 412);
    ctx.quadraticCurveTo(610, 488, 512, 492);
    ctx.quadraticCurveTo(414, 488, 328, 412);
    ctx.quadraticCurveTo(300, 345, 318, 278);
    ctx.closePath();

    const beardGrad = ctx.createRadialGradient(512, 388, 45, 512, 388, 215);
    beardGrad.addColorStop(0.0, 'rgba(24, 20, 24, 0.94)');
    beardGrad.addColorStop(0.68, 'rgba(24, 20, 24, 0.88)');
    beardGrad.addColorStop(0.88, 'rgba(30, 24, 28, 0.48)');
    beardGrad.addColorStop(1.0, 'rgba(30, 24, 28, 0.0)');
    ctx.fillStyle = beardGrad;
    ctx.fill();

    // Clear skin pocket right around the smiling mouth
    ctx.fillStyle = '#a86743';
    ctx.beginPath();
    ctx.ellipse(512, 342, 44, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soul patch / chin tuft under lower lip
    ctx.fillStyle = '#1e191e';
    ctx.beginPath();
    ctx.ellipse(512, 366, 17, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mustache arch above upper lip connecting cleanly to beard sides
    ctx.strokeStyle = '#1b171d';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(458, 336);
    ctx.quadraticCurveTo(484, 314, 512, 319);
    ctx.quadraticCurveTo(540, 314, 566, 336);
    ctx.stroke();

    // Fine directional hair strokes for authentic hand-painted cel-shaded beard
    ctx.strokeStyle = 'rgba(14, 12, 16, 0.65)';
    ctx.lineWidth = 1.6;
    for (let s = 0; s < 360; s++) {
      const ang = (s / 360) * Math.PI; // 0..PI across jawline
      const bx = 512 + Math.cos(ang - Math.PI / 2) * (145 * Math.sin(ang * 0.8 + 0.25)) + (Math.random() - 0.5) * 45;
      const by = 325 + Math.sin(ang) * 95 + (Math.random() - 0.5) * 34;
      if (Math.hypot((bx - 512) / 48, (by - 342) / 22) < 1) continue;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + (bx - 512) * 0.03, by + 7 + Math.random() * 5);
      ctx.stroke();
    }
    ctx.restore();

    // Warm friendly toothy smile (matches Oscar's signature smile!)
    ctx.save();
    // Mouth interior dark outline
    ctx.fillStyle = '#3b1c22';
    ctx.beginPath();
    ctx.moveTo(476, 336);
    ctx.quadraticCurveTo(512, 344, 548, 336);
    ctx.quadraticCurveTo(540, 358, 512, 359);
    ctx.quadraticCurveTo(484, 358, 476, 336);
    ctx.closePath();
    ctx.fill();

    // Bright clean white teeth smile
    ctx.fillStyle = '#fcfaf7';
    ctx.beginPath();
    ctx.moveTo(481, 338);
    ctx.quadraticCurveTo(512, 344, 543, 338);
    ctx.quadraticCurveTo(537, 351, 512, 352);
    ctx.quadraticCurveTo(487, 351, 481, 338);
    ctx.closePath();
    ctx.fill();

    // Crisp comic ink outline around smile & subtle lower lip line
    ctx.strokeStyle = '#23161a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(474, 335);
    ctx.quadraticCurveTo(512, 343, 550, 335);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(135, 65, 58, 0.75)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(488, 360);
    ctx.quadraticCurveTo(512, 365, 536, 360);
    ctx.stroke();
    ctx.restore();

    tex.needsUpdate = true;
  }

  function drawPhotoMode(img) {
    drawToonSkinAndBeard();
    if (!img) return;
    const stampSize = 440;
    const stamp = document.createElement('canvas');
    stamp.width = stampSize;
    stamp.height = stampSize;
    const sctx = stamp.getContext('2d');
    sctx.save();
    sctx.translate(stampSize / 2, stampSize / 2);
    sctx.rotate(-0.18);
    const scale = 1.4;
    sctx.drawImage(img, (-stampSize * scale) / 2 + 22, (-stampSize * scale) / 2 - 18, stampSize * scale, stampSize * scale);
    sctx.restore();

    sctx.globalCompositeOperation = 'destination-in';
    const maskGrad = sctx.createRadialGradient(stampSize * 0.5, stampSize * 0.5, stampSize * 0.22, stampSize * 0.5, stampSize * 0.5, stampSize * 0.45);
    maskGrad.addColorStop(0, 'rgba(0,0,0,1)');
    maskGrad.addColorStop(0.75, 'rgba(0,0,0,0.95)');
    maskGrad.addColorStop(1, 'rgba(0,0,0,0)');
    sctx.fillStyle = maskGrad;
    sctx.fillRect(0, 0, stampSize, stampSize);

    ctx.drawImage(stamp, 512 - 200, 62, 400, 400);
    tex.needsUpdate = true;
  }

  drawToonSkinAndBeard();
  return { texture: tex, drawToonSkinAndBeard, drawPhotoMode };
}

// -----------------------------------------------------------------------------
// Expressive Semi-Anime Eye Texture (Warm Brown Iris + Crisp Specular Catchlights)
// -----------------------------------------------------------------------------
function createEyeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Clean sclera with soft top shadow from eyelid
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 256);
  const topShade = ctx.createLinearGradient(0, 0, 0, 95);
  topShade.addColorStop(0, 'rgba(148, 163, 184, 0.45)');
  topShade.addColorStop(1, 'rgba(248, 250, 252, 0)');
  ctx.fillStyle = topShade;
  ctx.fillRect(0, 0, 256, 95);

  // Dark outer iris ring
  ctx.fillStyle = '#1f120b';
  ctx.beginPath();
  ctx.arc(128, 134, 68, 0, Math.PI * 2);
  ctx.fill();

  // Warm brown gradient iris
  const irisGrad = ctx.createRadialGradient(128, 146, 12, 128, 134, 62);
  irisGrad.addColorStop(0, '#854d27');
  irisGrad.addColorStop(0.55, '#4e2a16');
  irisGrad.addColorStop(1, '#26140c');
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(128, 134, 61, 0, Math.PI * 2);
  ctx.fill();

  // Deep pupil
  ctx.fillStyle = '#09070a';
  ctx.beginPath();
  ctx.arc(128, 134, 29, 0, Math.PI * 2);
  ctx.fill();

  // Crisp anime specular catchlights!
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(104, 108, 15, 13, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(151, 156, 6.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// -----------------------------------------------------------------------------
// 3D Gold Hexagonal Wire-Frame Glasses (Oscar's Iconic Glasses!)
// -----------------------------------------------------------------------------
function createGoldHexagonalGlasses(goldMat) {
  const glasses = new THREE.Group();

  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.14,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1.0,
    depthWrite: false,
  });

  // Rounded hexagonal rim profile matching Oscar's exact frames
  function buildLensFrame(side) {
    const g = new THREE.Group();
    const rx = 0.044;
    const ry = 0.036;
    const pts = [
      new THREE.Vector3(-rx * 0.68, ry * 0.96, 0),
      new THREE.Vector3(rx * 0.68, ry * 0.96, 0),
      new THREE.Vector3(rx * 1.02, ry * 0.18, 0),
      new THREE.Vector3(rx * 0.78, -ry * 0.86, 0),
      new THREE.Vector3(-rx * 0.78, -ry * 0.86, 0),
      new THREE.Vector3(-rx * 1.02, ry * 0.18, 0),
    ];
    const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.22);
    const rimGeo = new THREE.TubeGeometry(curve, 44, 0.0029, 10, true);
    const rim = new THREE.Mesh(rimGeo, goldMat);
    addInkOutline(rim, 0.0014, 0x2a1f10);
    g.add(rim);

    // Clear glass lens
    const shape = new THREE.Shape(pts.map((p) => new THREE.Vector2(p.x, p.y)));
    const lens = new THREE.Mesh(new THREE.ShapeGeometry(shape), lensMat);
    lens.position.z = -0.001;
    g.add(lens);

    g.position.set(side * 0.056, 0, 0);
    g.rotation.y = -side * 0.1;
    return g;
  }

  glasses.add(buildLensFrame(-1));
  glasses.add(buildLensFrame(1));

  // Arched gold nose bridge
  const bridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.015, 0.006, 0.001),
    new THREE.Vector3(0, 0.014, 0.006),
    new THREE.Vector3(0.015, 0.006, 0.001),
  ]);
  const bridge = new THREE.Mesh(new THREE.TubeGeometry(bridgeCurve, 12, 0.0026, 8, false), goldMat);
  addInkOutline(bridge, 0.0012, 0x2a1f10);
  glasses.add(bridge);

  // Thin gold temple arms curving cleanly over the 3D ears
  [-1, 1].forEach((side) => {
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.102, 0.006, -0.004),
      new THREE.Vector3(side * 0.148, 0.006, -0.06),
      new THREE.Vector3(side * 0.156, 0.004, -0.15),
      new THREE.Vector3(side * 0.152, -0.022, -0.185),
    ]);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 18, 0.0024, 8, false), goldMat);
    addInkOutline(arm, 0.0012, 0x2a1f10);
    glasses.add(arm);
  });

  return glasses;
}

// -----------------------------------------------------------------------------
// Articulated 5-Fingered Sculpted Hand (Stylized Naturalistic Proportions!)
// -----------------------------------------------------------------------------
function createFiveFingerHand(side, skinMat) {
  const hand = new THREE.Group();

  // Contoured palm
  const palm = new THREE.Mesh(new RoundedBoxGeometry(0.064, 0.026, 0.074, 3, 0.011), skinMat);
  palm.castShadow = true;
  addInkOutline(palm, 0.0032);
  hand.add(palm);

  const fingers = [];
  // 4 fingers (index, middle, ring, pinky)
  const fingerSpecs = [
    { x: -side * 0.023, len: 0.056, r: 0.0072, z: 0.036 }, // index
    { x: -side * 0.008, len: 0.062, r: 0.0074, z: 0.038 }, // middle
    { x: side * 0.008, len: 0.057, r: 0.0070, z: 0.036 },  // ring
    { x: side * 0.022, len: 0.045, r: 0.0062, z: 0.032 },  // pinky
  ];

  fingerSpecs.forEach((f, idx) => {
    const fPivot = new THREE.Group();
    fPivot.position.set(f.x, 0.002, f.z);

    // Proximal segment
    const seg1 = new THREE.Mesh(new THREE.CapsuleGeometry(f.r, f.len * 0.45, 6, 10), skinMat);
    seg1.rotation.x = Math.PI / 2 + 0.18;
    seg1.position.set(0, -0.003, f.len * 0.25);
    addInkOutline(seg1, 0.0022);
    fPivot.add(seg1);

    // Distal gently curved tip
    const seg2 = new THREE.Mesh(new THREE.CapsuleGeometry(f.r * 0.85, f.len * 0.35, 6, 10), skinMat);
    seg2.rotation.x = Math.PI / 2 + 0.48;
    seg2.position.set(0, -0.014, f.len * 0.66);
    addInkOutline(seg2, 0.002);
    fPivot.add(seg2);

    hand.add(fPivot);
    fingers.push({ pivot: fPivot, idx });
  });

  // Articulated thumb on inner side
  const thumbPivot = new THREE.Group();
  thumbPivot.position.set(-side * 0.032, -0.004, 0.008);
  thumbPivot.rotation.y = -side * 0.55;
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0082, 0.036, 6, 10), skinMat);
  thumb.rotation.x = Math.PI / 2 + 0.22;
  thumb.position.set(0, -0.004, 0.022);
  addInkOutline(thumb, 0.0023);
  thumbPivot.add(thumb);
  hand.add(thumbPivot);

  return { hand, fingers, thumbPivot };
}

// -----------------------------------------------------------------------------
// Main Character Export
// -----------------------------------------------------------------------------
export function createOscarCharacter({ avatarUrl, facePhotoUrl }) {
  const root = new THREE.Group();
  root.name = 'oscar-character';

  const toonGrad = createSoftToonGradient();

  // Cel-shaded stylized materials (rich warm Latino skin, cobalt studio hoodie, white inner tee!)
  const skinMat = new THREE.MeshToonMaterial({ color: 0xb0704b, gradientMap: toonGrad });
  const hairMat = new THREE.MeshToonMaterial({ color: 0x1a1822, gradientMap: toonGrad });
  const hoodieMat = new THREE.MeshToonMaterial({ color: 0x2b6cb0, gradientMap: toonGrad });
  const hoodieInnerMat = new THREE.MeshToonMaterial({ color: 0x1e4e8c, gradientMap: toonGrad });
  const teeMat = new THREE.MeshToonMaterial({ color: 0xf8fafc, gradientMap: toonGrad });
  const jeansMat = new THREE.MeshToonMaterial({ color: 0x25324a, gradientMap: toonGrad });
  const shoeMat = new THREE.MeshToonMaterial({ color: 0xf1f5f9, gradientMap: toonGrad });
  const shoeSoleMat = new THREE.MeshToonMaterial({ color: 0x1e293b, gradientMap: toonGrad });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe2bc6b, roughness: 0.24, metalness: 0.85 });

  // ---------------------------------------------------------------------------
  // 1. Sleek Stylized Ergonomic Chair (Clean White Frame + Translucent Cyan Back + Ink Outlines!)
  // ---------------------------------------------------------------------------
  const chair = new THREE.Group();
  const chairFrameMat = new THREE.MeshToonMaterial({ color: 0xf1f5f9, gradientMap: toonGrad });
  const chairDarkMat = new THREE.MeshToonMaterial({ color: 0x334155, gradientMap: toonGrad });
  const chairMeshMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.58,
    roughness: 0.22,
    metalness: 0.08,
  });

  // 5-star caster base
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.052, 0.032, 0.34, 2, 0.01), chairFrameMat);
    leg.position.set(Math.sin(angle) * 0.16, 0.06, Math.cos(angle) * 0.16);
    leg.rotation.y = angle;
    leg.castShadow = true;
    addInkOutline(leg, 0.003);
    chair.add(leg);

    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.028, 12), chairDarkMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(angle) * 0.31, 0.028, Math.cos(angle) * 0.31);
    chair.add(wheel);
  }

  const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.042, 0.38, 16), chairDarkMat);
  piston.position.y = 0.25;
  addInkOutline(piston, 0.003);
  chair.add(piston);

  const seat = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.085, 0.52, 4, 0.035), chairFrameMat);
  seat.position.set(0, 0.46, 0.02);
  seat.castShadow = true;
  seat.receiveShadow = true;
  addInkOutline(seat, 0.004);
  chair.add(seat);

  // Curved white hoop backrest frame with translucent blue mesh center!
  const backFramePts = [
    new THREE.Vector3(-0.23, 0.50, -0.22),
    new THREE.Vector3(-0.25, 0.88, -0.25),
    new THREE.Vector3(-0.18, 1.15, -0.27),
    new THREE.Vector3(0.0, 1.20, -0.28),
    new THREE.Vector3(0.18, 1.15, -0.27),
    new THREE.Vector3(0.25, 0.88, -0.25),
    new THREE.Vector3(0.23, 0.50, -0.22),
  ];
  const backCurve = new THREE.CatmullRomCurve3(backFramePts);
  const backRim = new THREE.Mesh(new THREE.TubeGeometry(backCurve, 36, 0.032, 12, false), chairFrameMat);
  backRim.castShadow = true;
  addInkOutline(backRim, 0.0045);
  chair.add(backRim);

  const backMeshPane = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.62, 0.02, 3, 0.01), chairMeshMat);
  backMeshPane.position.set(0, 0.86, -0.255);
  backMeshPane.rotation.x = -0.08;
  chair.add(backMeshPane);

  // Armrests
  [-1, 1].forEach((side) => {
    const post = new THREE.Mesh(new RoundedBoxGeometry(0.036, 0.22, 0.044, 2, 0.01), chairFrameMat);
    post.position.set(side * 0.285, 0.57, -0.02);
    addInkOutline(post, 0.003);
    chair.add(post);

    const pad = new THREE.Mesh(new RoundedBoxGeometry(0.072, 0.032, 0.28, 3, 0.012), chairFrameMat);
    pad.position.set(side * 0.285, 0.69, 0.03);
    pad.castShadow = true;
    addInkOutline(pad, 0.0032);
    chair.add(pad);
  });

  root.add(chair);

  // ---------------------------------------------------------------------------
  // 2. Seated Legs & Stylized Sneakers
  // ---------------------------------------------------------------------------
  const body = new THREE.Group();
  root.add(body);

  const hips = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.14, 0.28, 4, 0.055), jeansMat);
  hips.position.set(0, 0.55, 0.02);
  addInkOutline(hips, 0.004);
  body.add(hips);

  [-1, 1].forEach((side) => {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.074, 0.27, 8, 16), jeansMat);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(side * 0.118, 0.55, 0.23);
    thigh.castShadow = true;
    addInkOutline(thigh, 0.004);
    body.add(thigh);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.30, 8, 16), jeansMat);
    shin.position.set(side * 0.122, 0.32, 0.41);
    shin.rotation.x = 0.08;
    shin.castShadow = true;
    addInkOutline(shin, 0.0038);
    body.add(shin);

    const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.08, 0.21, 3, 0.03), shoeMat);
    shoe.position.set(side * 0.122, 0.10, 0.46);
    shoe.castShadow = true;
    addInkOutline(shoe, 0.0035);
    body.add(shoe);

    const sole = new THREE.Mesh(new RoundedBoxGeometry(0.116, 0.024, 0.218, 2, 0.009), shoeSoleMat);
    sole.position.set(side * 0.122, 0.055, 0.46);
    body.add(sole);
  });

  // ---------------------------------------------------------------------------
  // 3. Sculpted Upper Body & Cobalt Developer Hoodie (with draped hood & white tee collar!)
  // ---------------------------------------------------------------------------
  const upperBody = new THREE.Group();
  upperBody.position.set(0, 0.61, -0.02);
  // Subtle natural engaged forward lean toward workstation
  upperBody.rotation.x = 0.055;
  body.add(upperBody);

  const torso = new THREE.Mesh(createHoodieTorsoGeometry(), hoodieMat);
  torso.position.set(0, 0.25, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  addInkOutline(torso, 0.0055);
  upperBody.add(torso);

  // Ribbed hoodie bottom hem
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.024, 10, 28), hoodieInnerMat);
  hem.scale.set(1.16, 0.72, 1.0);
  hem.rotation.x = Math.PI / 2;
  hem.position.set(0, 0.03, 0);
  addInkOutline(hem, 0.0038);
  upperBody.add(hem);

  // Front kangaroo pocket
  const pocket = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.12, 0.026, 3, 0.012), hoodieInnerMat);
  pocket.position.set(0, 0.12, 0.116);
  addInkOutline(pocket, 0.003);
  upperBody.add(pocket);

  // Crisp white crewneck t-shirt collar tucked cleanly around neck opening
  const teeCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.076, 0.045, 22), teeMat);
  teeCollar.position.set(0, 0.468, 0.008);
  addInkOutline(teeCollar, 0.0022);
  upperBody.add(teeCollar);

  // Thick sculpted hoodie collar rim wrapping smoothly around neck
  const hoodCollarCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.074, 0.452, 0.068),
    new THREE.Vector3(-0.112, 0.472, 0.0),
    new THREE.Vector3(-0.088, 0.495, -0.09),
    new THREE.Vector3(0.0, 0.505, -0.115),
    new THREE.Vector3(0.088, 0.495, -0.09),
    new THREE.Vector3(0.112, 0.472, 0.0),
    new THREE.Vector3(0.074, 0.452, 0.068),
  ]);
  const hoodCollar = new THREE.Mesh(new THREE.TubeGeometry(hoodCollarCurve, 32, 0.030, 12, false), hoodieMat);
  hoodCollar.castShadow = true;
  addInkOutline(hoodCollar, 0.0044);
  upperBody.add(hoodCollar);

  // Sculpted draped hood resting behind shoulders (iconic silhouette!)
  const drapedHood = new THREE.Mesh(new THREE.SphereGeometry(0.135, 24, 18), hoodieMat);
  drapedHood.scale.set(1.18, 0.78, 0.72);
  drapedHood.position.set(0, 0.415, -0.135);
  drapedHood.rotation.x = 0.25;
  drapedHood.castShadow = true;
  addInkOutline(drapedHood, 0.005);
  upperBody.add(drapedHood);

  // Hoodie drawstrings on chest
  [-1, 1].forEach((side) => {
    const stringCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.042, 0.445, 0.092),
      new THREE.Vector3(side * 0.048, 0.37, 0.125),
      new THREE.Vector3(side * 0.044, 0.295, 0.128),
    ]);
    const str = new THREE.Mesh(new THREE.TubeGeometry(stringCurve, 12, 0.0045, 6, false), teeMat);
    addInkOutline(str, 0.0018);
    upperBody.add(str);
  });

  // Sculpted Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.135, 20), skinMat);
  neck.position.set(0, 0.505, 0.008);
  neck.castShadow = true;
  addInkOutline(neck, 0.0038);
  upperBody.add(neck);

  // ---------------------------------------------------------------------------
  // 4. Articulated Hoodie Sleeves & 5-Fingered Hands
  // ---------------------------------------------------------------------------
  function buildArm(side) {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.212, 0.40, -0.005);

    // Smooth blended shoulder sleeve (no protruding ball seam!)
    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.064, 18, 14), hoodieMat);
    shoulderCap.scale.set(0.92, 1.02, 0.96);
    shoulderCap.castShadow = true;
    addInkOutline(shoulderCap, 0.0036);
    shoulderPivot.add(shoulderCap);

    // Upper sleeve
    const upperSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.165, 8, 16), hoodieMat);
    upperSleeve.position.set(side * 0.022, -0.11, 0.055);
    upperSleeve.rotation.x = -0.48;
    upperSleeve.rotation.z = side * 0.12;
    upperSleeve.castShadow = true;
    addInkOutline(upperSleeve, 0.0038);
    shoulderPivot.add(upperSleeve);

    // Elbow pivot (cleanly positioned so forearm & 5-fingered hand rest ON keyboard!)
    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(side * 0.042, -0.195, 0.145);
    shoulderPivot.add(elbowPivot);

    // Tapered forearm sleeve
    const forearmSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.175, 8, 16), hoodieMat);
    forearmSleeve.rotation.x = Math.PI / 2 - 0.08;
    forearmSleeve.rotation.z = -side * 0.22;
    forearmSleeve.position.set(-side * 0.028, 0.0, 0.115);
    forearmSleeve.castShadow = true;
    addInkOutline(forearmSleeve, 0.0038);
    elbowPivot.add(forearmSleeve);

    // Snug ribbed cuff directly joining wrist
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.044, 0.038, 16), hoodieInnerMat);
    cuff.rotation.x = Math.PI / 2 - 0.08;
    cuff.rotation.z = -side * 0.22;
    cuff.position.set(-side * 0.056, -0.004, 0.215);
    addInkOutline(cuff, 0.0028);
    elbowPivot.add(cuff);

    // Wrist & 5-fingered sculpted hand resting right ON TOP of keyboard keys!
    const wristPivot = new THREE.Group();
    wristPivot.position.set(-side * 0.068, -0.006, 0.248);
    const handRig = createFiveFingerHand(side, skinMat);
    wristPivot.add(handRig.hand);
    elbowPivot.add(wristPivot);

    upperBody.add(shoulderPivot);
    return { shoulderPivot, elbowPivot, wristPivot, handRig };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // ---------------------------------------------------------------------------
  // 5. Sculpted Cel-Shaded Head with Oscar's Exact Likeness
  // ---------------------------------------------------------------------------
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.565, 0.015);
  upperBody.add(headPivot);

  const skinCanvas = createSkinAndBeardCanvas();
  const headMat = new THREE.MeshToonMaterial({
    map: skinCanvas.texture,
    gradientMap: toonGrad,
  });

  const headMesh = new THREE.Mesh(createSculptedHeadGeometry(), headMat);
  headMesh.position.set(0, 0.145, 0);
  // Rotate so UV u=0.5 (beard, smile, forehead marks) aligns directly with +Z!
  headMesh.rotation.y = -Math.PI / 2;
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  addInkOutline(headMesh, 0.0052);
  headPivot.add(headMesh);

  // Group holding all 3D facial features (toggled cleanly if user switches to Photo mode)
  const toonFeaturesGroup = new THREE.Group();
  toonFeaturesGroup.position.set(0, 0.145, 0);
  headPivot.add(toonFeaturesGroup);

  // Sculpted 3D Nose (proper bridge + rounded tip + subtle ink contour!)
  const noseBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.036, 8, 12), skinMat);
  noseBridge.position.set(0, -0.008, 0.158);
  noseBridge.rotation.x = -0.26;
  addInkOutline(noseBridge, 0.0022);
  toonFeaturesGroup.add(noseBridge);

  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.0185, 14, 12), skinMat);
  noseTip.scale.set(1.12, 0.86, 0.96);
  noseTip.position.set(0, -0.028, 0.169);
  addInkOutline(noseTip, 0.0022);
  toonFeaturesGroup.add(noseTip);

  // Expressive Semi-Anime Eyes + Blinking Eyelids + Curved Dark Lashes
  const eyeTex = createEyeTexture();
  const eyeMat = new THREE.MeshBasicMaterial({ map: eyeTex });
  const lashMat = new THREE.MeshBasicMaterial({ color: 0x14121a });
  const eyelids = [];

  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.054, 0.022, 0.136);
    eyeGroup.rotation.y = side * 0.14;

    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.026, 20, 16), eyeMat);
    eyeball.scale.set(1.06, 0.94, 0.52);
    // Sphere UV center is +X, rotate -PI/2 so pupil looks straight +Z
    eyeball.rotation.y = -Math.PI / 2;
    eyeGroup.add(eyeball);

    // Crisp curved upper eyelash / lid line
    const lashCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.028, -0.002, 0.011),
      new THREE.Vector3(-0.012, 0.018, 0.016),
      new THREE.Vector3(0.012, 0.018, 0.016),
      new THREE.Vector3(0.028, -0.001, 0.011),
    ]);
    const lash = new THREE.Mesh(new THREE.TubeGeometry(lashCurve, 14, 0.0034, 6, false), lashMat);
    eyeGroup.add(lash);

    // Animated upper blinking eyelid
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      skinMat
    );
    lid.scale.set(1.08, 0.98, 0.58);
    lid.position.z = 0.002;
    lid.rotation.x = -1.25; // Open by default; rotates to 0 when blinking!
    eyeGroup.add(lid);
    eyelids.push(lid);

    toonFeaturesGroup.add(eyeGroup);

    // Thick arched dark eyebrows (matches Oscar's expressive brows!)
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.022, 0.058, 0.149),
      new THREE.Vector3(side * 0.054, 0.068, 0.146),
      new THREE.Vector3(side * 0.088, 0.058, 0.132),
    ]);
    const brow = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 12, 0.0068, 8, false), hairMat);
    addInkOutline(brow, 0.0015);
    toonFeaturesGroup.add(brow);
  });

  // 3D Gold Hexagonal Wire-Frame Glasses (Oscar's signature!)
  const glasses = createGoldHexagonalGlasses(goldMat);
  glasses.position.set(0, 0.02, 0.162);
  toonFeaturesGroup.add(glasses);

  // Sculpted 3D Ears on left & right sides (always visible!)
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), skinMat);
    ear.scale.set(0.42, 1.25, 0.72);
    ear.position.set(side * 0.156, 0.14, -0.015);
    ear.rotation.y = -side * 0.22;
    ear.castShadow = true;
    addInkOutline(ear, 0.0032);
    headPivot.add(ear);
  });

  // ---------------------------------------------------------------------------
  // 6. Sculpted Layered Curly Black Hair (Organic Hair Cap + Swept Curly Locks!)
  // ---------------------------------------------------------------------------
  const hairGroup = new THREE.Group();
  hairGroup.position.set(0, 0.145, 0);
  headPivot.add(hairGroup);

  // Smooth cohesive inner hair volume covering ONLY top crown & back (never drops over forehead/eyes!)
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.168, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.44),
    hairMat
  );
  hairCap.scale.set(0.95, 1.06, 0.99);
  hairCap.position.set(0, 0.028, -0.024);
  // Negative X rotation tilts +Y pole cleanly BACKWARD (-Z) so the forehead stays 100% open & bright!
  hairCap.rotation.x = -0.56;
  hairCap.castShadow = true;
  addInkOutline(hairCap, 0.0045);
  hairGroup.add(hairCap);

  // Back skull hair cover (strictly behind Z = -0.03 so zero chance of overlapping face/eyes)
  const backHairDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.164, 24, 18, Math.PI * 0.18, Math.PI * 0.64, Math.PI * 0.22, Math.PI * 0.56),
    hairMat
  );
  backHairDome.scale.set(0.96, 1.05, 0.98);
  backHairDome.position.set(0, 0.012, -0.012);
  backHairDome.rotation.y = Math.PI; // Faces -Z (back of head)
  addInkOutline(backHairDome, 0.0042);
  hairGroup.add(backHairDome);

  // Layered tousled curly locks (TubeGeometry strands along organic curves!)
  function addHairLock(points, radius = 0.024) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const geo = new THREE.TubeGeometry(curve, 14, radius, 8, false);
    // Taper ends of each lock smoothly like sculpted anime/Blender hair!
    const pos = geo.attributes.position;
    const center = new THREE.Vector3();
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const segIdx = Math.floor(i / 9);
      const t = segIdx / 14;
      const taper = Math.sin(t * Math.PI); // 0 at tips, 1 at middle
      const scale = 0.35 + 0.72 * Math.pow(taper, 0.55);
      curve.getPointAt(Math.min(1, Math.max(0, t)), center);
      v.fromBufferAttribute(pos, i);
      v.sub(center).multiplyScalar(scale).add(center);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const lock = new THREE.Mesh(geo, hairMat);
    lock.castShadow = true;
    addInkOutline(lock, 0.0038);
    hairGroup.add(lock);
  }

  // Tousled curly bangs sweeping naturally across Oscar's forehead
  addHairLock([[0.0, 0.195, 0.02], [-0.03, 0.185, 0.115], [-0.055, 0.125, 0.152]], 0.025);
  addHairLock([[0.02, 0.20, 0.02], [0.035, 0.18, 0.12], [0.015, 0.118, 0.158]], 0.026);
  addHairLock([[0.05, 0.19, 0.01], [0.088, 0.165, 0.105], [0.085, 0.112, 0.145]], 0.024);
  addHairLock([[-0.055, 0.19, 0.01], [-0.095, 0.162, 0.098], [-0.102, 0.108, 0.132]], 0.023);
  addHairLock([[0.085, 0.165, -0.01], [0.13, 0.135, 0.06], [0.138, 0.082, 0.098]], 0.022);
  addHairLock([[-0.085, 0.165, -0.01], [-0.13, 0.135, 0.06], [-0.138, 0.082, 0.098]], 0.022);

  // Crown curly volume tufts
  addHairLock([[-0.02, 0.17, -0.06], [-0.01, 0.222, 0.02], [0.03, 0.205, 0.09]], 0.028);
  addHairLock([[0.04, 0.17, -0.07], [0.075, 0.21, 0.0], [0.09, 0.185, 0.07]], 0.026);
  addHairLock([[-0.06, 0.17, -0.07], [-0.09, 0.205, 0.0], [-0.095, 0.18, 0.06]], 0.026);
  addHairLock([[0.0, 0.18, -0.10], [0.0, 0.215, -0.03], [-0.03, 0.208, 0.05]], 0.027);

  // Back layered locks (looks awesome from 3/4 and rear angles too!)
  addHairLock([[0.0, 0.17, -0.11], [0.0, 0.11, -0.168], [0.0, 0.02, -0.162]], 0.032);
  addHairLock([[-0.06, 0.16, -0.10], [-0.078, 0.095, -0.155], [-0.072, 0.01, -0.148]], 0.030);
  addHairLock([[0.06, 0.16, -0.10], [0.078, 0.095, -0.155], [0.072, 0.01, -0.148]], 0.030);
  addHairLock([[-0.11, 0.135, -0.07], [-0.138, 0.075, -0.115], [-0.128, 0.005, -0.115]], 0.026);
  addHairLock([[0.11, 0.135, -0.07], [0.138, 0.075, -0.115], [0.128, 0.005, -0.115]], 0.026);

  // ---------------------------------------------------------------------------
  // 7. Face Mode Toggle (Default: Sculpted 3D Toon Oscar; Optional: Photo Overlay)
  // ---------------------------------------------------------------------------
  let loadedPhoto = null;
  let currentFaceMode = 'avatar';

  if (facePhotoUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedPhoto = img;
      if (currentFaceMode === 'photo') {
        skinCanvas.drawPhotoMode(loadedPhoto);
      }
    };
    img.src = facePhotoUrl;
  }

  function setFaceMode(mode) {
    currentFaceMode = mode;
    if (mode === 'photo' && loadedPhoto) {
      toonFeaturesGroup.visible = false;
      skinCanvas.drawPhotoMode(loadedPhoto);
    } else {
      toonFeaturesGroup.visible = true;
      skinCanvas.drawToonSkinAndBeard();
    }
    return currentFaceMode;
  }

  // Generous invisible hitbox + tag all meshes so clicking Oscar works smoothly
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.48, 0.75),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.set(0, 0.85, 0.05);
  hitMesh.userData = { interactiveId: 'oscar' };
  root.add(hitMesh);

  root.traverse((obj) => {
    if (obj.isMesh && obj.name !== 'ink-outline' && !obj.userData.interactiveId) {
      obj.userData.interactiveId = 'oscar';
    }
  });

  // ---------------------------------------------------------------------------
  // 8. Expressive Animation State Machine (Typing, Blinking, Glasses-Push, Wave!)
  // ---------------------------------------------------------------------------
  let emote = null;
  let emoteTimer = 0;
  let lookAtCameraWeight = 0.55;
  let blinkTimer = 2.4;
  let blinkProgress = 0;
  const targetHeadRot = new THREE.Euler(0, 0, 0);

  function triggerEmote(name = 'glasses') {
    emote = name;
    emoteTimer = name === 'celebrate' ? 1.9 : 2.3;
  }

  function setAttention(focusOnViewer) {
    lookAtCameraWeight = focusOnViewer ? 0.92 : 0.42;
  }

  function update(elapsed, dt, cameraPos) {
    // Subtle natural breathing
    upperBody.position.y = 0.61 + Math.sin(elapsed * 2.0) * 0.007;

    // Natural eye blinking every ~3-5 seconds
    blinkTimer -= dt;
    if (blinkTimer <= 0) {
      blinkProgress += dt * 11;
      const lidAngle = blinkProgress < 1 ? THREE.MathUtils.lerp(-1.25, -0.05, blinkProgress) : THREE.MathUtils.lerp(-0.05, -1.25, blinkProgress - 1);
      eyelids.forEach((l) => { l.rotation.x = lidAngle; });
      if (blinkProgress >= 2) {
        blinkProgress = 0;
        blinkTimer = 2.8 + Math.random() * 2.4;
        eyelids.forEach((l) => { l.rotation.x = -1.25; });
      }
    }

    // Smooth head gaze tracking toward player vs coding monitors
    const headWorld = new THREE.Vector3();
    headPivot.getWorldPosition(headWorld);
    const toCam = new THREE.Vector3().subVectors(cameraPos, headWorld);
    const desiredYaw = THREE.MathUtils.clamp(Math.atan2(toCam.x, toCam.z), -0.62, 0.62);
    const desiredPitch = THREE.MathUtils.clamp(-Math.atan2(toCam.y - 0.08, Math.hypot(toCam.x, toCam.z)) * 0.45, -0.2, 0.2);

    const codingYaw = Math.sin(elapsed * 0.52) * 0.26 - 0.1;
    const codingPitch = 0.08 + Math.sin(elapsed * 1.1) * 0.025;

    targetHeadRot.y = THREE.MathUtils.lerp(codingYaw, desiredYaw, lookAtCameraWeight);
    targetHeadRot.x = THREE.MathUtils.lerp(codingPitch, desiredPitch, lookAtCameraWeight);
    targetHeadRot.z = Math.sin(elapsed * 0.85) * 0.03;

    if (emoteTimer > 0) {
      emoteTimer -= dt;
      if (emote === 'glasses') {
        // Iconic anime-developer glasses adjustment gesture!
        targetHeadRot.y = desiredYaw * 0.96;
        targetHeadRot.x = desiredPitch - 0.03;
        targetHeadRot.z = -0.05;
        rightArm.shoulderPivot.rotation.x = THREE.MathUtils.lerp(rightArm.shoulderPivot.rotation.x, -1.18, dt * 7);
        rightArm.shoulderPivot.rotation.z = THREE.MathUtils.lerp(rightArm.shoulderPivot.rotation.z, -0.22, dt * 7);
        rightArm.elbowPivot.rotation.x = THREE.MathUtils.lerp(rightArm.elbowPivot.rotation.x, -1.15, dt * 7);
        rightArm.elbowPivot.rotation.y = THREE.MathUtils.lerp(rightArm.elbowPivot.rotation.y, -0.45, dt * 7);
      } else if (emote === 'wave') {
        targetHeadRot.y = desiredYaw * 0.96;
        targetHeadRot.z = 0.06 + Math.sin(elapsed * 10) * 0.035;
        rightArm.shoulderPivot.rotation.x = THREE.MathUtils.lerp(rightArm.shoulderPivot.rotation.x, -1.62, dt * 8);
        rightArm.shoulderPivot.rotation.z = THREE.MathUtils.lerp(rightArm.shoulderPivot.rotation.z, 0.55 + Math.sin(elapsed * 13) * 0.28, dt * 12);
        rightArm.elbowPivot.rotation.x = THREE.MathUtils.lerp(rightArm.elbowPivot.rotation.x, -0.78, dt * 8);
        rightArm.elbowPivot.rotation.y = THREE.MathUtils.lerp(rightArm.elbowPivot.rotation.y, 0, dt * 8);
      } else if (emote === 'celebrate') {
        targetHeadRot.y = desiredYaw;
        upperBody.position.y += Math.abs(Math.sin(elapsed * 9)) * 0.02;
        leftArm.shoulderPivot.rotation.x = THREE.MathUtils.lerp(leftArm.shoulderPivot.rotation.x, -1.78, dt * 8);
        rightArm.shoulderPivot.rotation.x = THREE.MathUtils.lerp(rightArm.shoulderPivot.rotation.x, -1.78, dt * 8);
        leftArm.shoulderPivot.rotation.z = THREE.MathUtils.lerp(leftArm.shoulderPivot.rotation.z, -0.42, dt * 8);
        rightArm.shoulderPivot.rotation.z = THREE.MathUtils.lerp(rightArm.shoulderPivot.rotation.z, 0.42, dt * 8);
      } else if (emote === 'nod') {
        targetHeadRot.x = desiredPitch + Math.sin(elapsed * 12) * 0.12;
      }
      if (emoteTimer <= 0) {
        emote = null;
      }
    } else {
      // Natural rhythmic typing on the mechanical keyboard with individual finger taps!
      const typeL = Math.sin(elapsed * 11.2) * 0.038;
      const typeR = Math.cos(elapsed * 12.8 + 0.7) * 0.038;

      leftArm.shoulderPivot.rotation.x = THREE.MathUtils.lerp(leftArm.shoulderPivot.rotation.x, 0.05 + typeL * 0.35, dt * 7);
      leftArm.shoulderPivot.rotation.z = THREE.MathUtils.lerp(leftArm.shoulderPivot.rotation.z, 0, dt * 7);
      leftArm.elbowPivot.rotation.x = THREE.MathUtils.lerp(leftArm.elbowPivot.rotation.x, typeL, dt * 10);
      leftArm.elbowPivot.rotation.y = THREE.MathUtils.lerp(leftArm.elbowPivot.rotation.y, 0, dt * 8);

      rightArm.shoulderPivot.rotation.x = THREE.MathUtils.lerp(rightArm.shoulderPivot.rotation.x, 0.05 + typeR * 0.35, dt * 7);
      rightArm.shoulderPivot.rotation.z = THREE.MathUtils.lerp(rightArm.shoulderPivot.rotation.z, 0, dt * 7);
      rightArm.elbowPivot.rotation.x = THREE.MathUtils.lerp(rightArm.elbowPivot.rotation.x, typeR, dt * 10);
      rightArm.elbowPivot.rotation.y = THREE.MathUtils.lerp(rightArm.elbowPivot.rotation.y, 0, dt * 8);

      // Animate individual fingers tapping keys!
      leftArm.handRig.fingers.forEach(({ pivot, idx }) => {
        pivot.rotation.x = Math.sin(elapsed * 14 + idx * 1.4) * 0.16;
      });
      rightArm.handRig.fingers.forEach(({ pivot, idx }) => {
        pivot.rotation.x = Math.cos(elapsed * 15 + idx * 1.6) * 0.16;
      });
    }

    headPivot.rotation.x = THREE.MathUtils.lerp(headPivot.rotation.x, targetHeadRot.x, dt * 5.5);
    headPivot.rotation.y = THREE.MathUtils.lerp(headPivot.rotation.y, targetHeadRot.y, dt * 5.5);
    headPivot.rotation.z = THREE.MathUtils.lerp(headPivot.rotation.z, targetHeadRot.z, dt * 5.5);
  }

  return {
    group: root,
    headPivot,
    triggerEmote,
    setFaceMode,
    setAttention,
    update,
  };
}

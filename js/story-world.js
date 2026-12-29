// =============================================================================
// Story world — seven islands on one sea, one playable problem on each.
// The visitor follows a glowing event from Caracas (dawn) to Málaga (night).
// =============================================================================

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CHAPTERS } from '../data/story.js';

const GAP = 34;
const INK = 0x1b2036;
const PITCH = [0.27, 0.27, 0.33, 0.29, 0.45, 0.3, 0.3]; // Camera height per chapter
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const { lerp, clamp } = THREE.MathUtils;

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const bounce = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

// ---------------------------------------------------------------- primitives --
const matCache = new Map();
function mat(color, glow = 0) {
  const key = `${color}|${glow}`;
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({
      color, roughness: 0.78, metalness: 0.02, emissive: glow ? color : 0x000000, emissiveIntensity: glow,
    }));
  }
  return matCache.get(key);
}

function mesh(geo, color, x = 0, y = 0, z = 0, glow = 0) {
  const m = new THREE.Mesh(geo, mat(color, glow));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
const box = (w, h, d, c, x, y, z, g) => mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.12), c, x, y, z, g);
const cyl = (rt, rb, h, c, x, y, z, s = 24, g) => mesh(new THREE.CylinderGeometry(rt, rb, h, s), c, x, y, z, g);
const ball = (r, c, x, y, z, g) => mesh(new THREE.SphereGeometry(r, 20, 16), c, x, y, z, g);

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.redraw = (...a) => { draw(ctx, w, h, ...a); tex.needsUpdate = true; };
  tex.redraw();
  return tex;
}

const FONT = '"Archivo", "Helvetica Neue", Arial, sans-serif';

function label(text, height = 0.55, bg = '#141829', fg = '#ffffff') {
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = `700 64px ${FONT}`;
  const w = Math.ceil(probe.measureText(text).width) + 72;
  const tex = canvasTexture(w, 112, (g) => {
    g.fillStyle = bg;
    g.beginPath();
    g.roundRect(2, 2, w - 4, 108, 26);
    g.fill();
    g.fillStyle = fg;
    g.font = `700 64px ${FONT}`;
    g.textBaseline = 'middle';
    g.fillText(text, 36, 60);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, fog: false, toneMapped: false }));
  s.scale.set((height * w) / 112, height, 1);
  s.renderOrder = 5;
  return s;
}

let glowTex;
function glow(color, size) {
  glowTex ||= canvasTexture(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.25, 'rgba(255,255,255,.45)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  }));
  s.scale.setScalar(size);
  return s;
}

function tag(obj, act) {
  obj.traverse((o) => { if (o.isMesh) o.userData.act = act; });
  return obj;
}

function arc(a, b, lift = 2) {
  const mid = a.clone().lerp(b, 0.5);
  mid.y += lift;
  return new THREE.QuadraticBezierCurve3(a, mid, b);
}

function tube(curve, color, r = 0.06, g = 0.5) {
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, r, 8), mat(color, g));
  m.castShadow = true;
  return m;
}

function palm(x, z, h = 2.4) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.add(cyl(0.09, 0.15, h, 0x9a6b45, 0, h / 2, 0, 8));
  for (let i = 0; i < 7; i++) {
    const leaf = mesh(new THREE.SphereGeometry(0.62, 10, 6), i % 2 ? 0x2f9a62 : 0x247a50);
    leaf.scale.set(1, 0.1, 0.28);
    const a = (i / 7) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.5, h - 0.08, Math.sin(a) * 0.5);
    leaf.rotation.set(0, -a, -0.35);
    g.add(leaf);
  }
  return g;
}

function pine(x, z, s = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  g.add(cyl(0.1, 0.12, 0.5, 0x7b5236, 0, 0.25, 0, 8));
  g.add(mesh(new THREE.ConeGeometry(0.6, 1.2, 8), 0x2c7d5b, 0, 1, 0));
  g.add(mesh(new THREE.ConeGeometry(0.44, 1, 8), 0x37936b, 0, 1.6, 0));
  return g;
}

function house(w, h, d, color) {
  const g = new THREE.Group();
  g.add(box(w, h, d, color, 0, h / 2, 0));
  g.add(box(w + 0.16, 0.14, d + 0.16, 0xfff3df, 0, h + 0.05, 0));
  const wins = [];
  for (let y = 0.55; y < h - 0.2; y += 0.62) {
    for (let x = -w / 2 + 0.36; x < w / 2 - 0.2; x += 0.5) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.05), mat(0x39405e));
      p.position.set(x, y, d / 2 + 0.01);
      wins.push(p);
      g.add(p);
    }
  }
  g.light = (on) => wins.forEach((p) => { p.material = on ? mat(0xffe08a, 0.9) : mat(0x39405e); });
  return g;
}

// ================================================================= chapters ==
// Each builder gets (group, ctx) and returns { act, update, tap, ... }.
// ctx: tween, packet, burst, sfx, progress(n, total, text), note(key), done(), hint(x, z, r)

// 1 · Bring three branches back up -------------------------------------------
function buildSupport(g, ctx) {
  const hq = house(2.2, 3.4, 1.8, 0xf08a5d);
  hq.position.set(0, 0, -1.8);
  hq.light(true);
  g.add(hq);
  const hqL = label('HQ', 0.6);
  hqL.position.set(0, 4.15, -1.8);
  g.add(hqL, palm(-4.4, -1.6), palm(4.5, -0.9, 2.9), palm(-2.6, -3.6, 2));

  const top = new THREE.Vector3(0, 3.5, -1.8);
  const branches = [[-3.1, 1.2, 0x9ad0c2], [0, 2.6, 0xf6d186], [3.1, 1.2, 0xc3aed6]].map(([x, z, c], i) => {
    const b = house(1.6, 1.5, 1.3, c);
    b.position.set(x, 0, z);
    const lamp = ball(0.2, 0xff3b4e, 0, 1.95, 0, 1.6);
    const halo = glow(0xff3b4e, 1.9);
    halo.position.copy(lamp.position);
    b.add(lamp, halo);
    g.add(tag(b, i));
    const curve = arc(top, new THREE.Vector3(x, 1.7, z), 1.2);
    const wire = tube(curve, 0x5a6080, 0.035, 0);
    g.add(wire);
    return { b, lamp, halo, curve, wire, up: false, ring: ctx.hint(x, z, 1.25) };
  });

  function fix(i) {
    const s = branches[i];
    if (!s || s.up) return;
    s.up = true;
    s.ring.visible = false;
    ctx.packet(s.curve, 0xffe08a, 0.55, () => {
      s.lamp.material = mat(0x3ddc97, 1.4);
      s.halo.material.color.set(0x3ddc97);
      s.wire.material = mat(0x3ddc97, 0.7);
      s.b.light(true);
      ctx.sfx.good();
      ctx.tween(0.5, (t) => { s.b.scale.y = 1 + Math.sin(t * Math.PI) * 0.25; });
      const n = branches.filter((k) => k.up).length;
      ctx.progress(n, 3);
      if (n === 3) ctx.done();
    });
  }
  return {
    total: 3,
    tap: fix,
    act: () => fix(branches.findIndex((s) => !s.up)),
    update(t) {
      branches.forEach((s, i) => {
        s.halo.scale.setScalar(s.up ? 1.3 : 1.7 + Math.sin(t * 7 + i) * 0.6);
        s.b.rotation.z = s.up ? 0 : Math.sin(t * 22 + i) * 0.008;
      });
    },
  };
}

// 2 · Stack the floors with a crane ------------------------------------------
function buildTower(g, ctx) {
  const H = 1.15;
  const floors = [['Node.js', 0x4fae7c], ['REST API', 0xf3c969], ['Angular', 0xe4576b]];
  g.add(box(3, 0.3, 2.4, 0xb9b3a7, 0, 0.15, 0));
  g.add(pine(-4, -1.8, 1.2), pine(4.2, -2.2, 1.5), pine(3.6, 1.9, 0.9), pine(-4.4, 1.3, 0.9));
  // crane
  g.add(box(0.36, 7.4, 0.36, 0xf5a623, -3.4, 3.7, -1.6));
  const jib = box(8.2, 0.28, 0.32, 0xf5a623, 0.1, 7.2, -0.8);
  g.add(jib, box(0.9, 0.7, 0.8, INK, -3.4, 6.7, -1.5));
  const cable = cyl(0.025, 0.025, 1, INK, 0, 6, 0, 6);
  g.add(cable);

  let n = 0;
  let topX = 0;
  let busy = false;
  let phase = 0;
  let cur = null;
  let baseY = 0.3;
  let reach = 0.85; // Grows after each miss, so nobody gets stuck

  function floor(i) {
    const f = new THREE.Group();
    f.add(box(2.5, H - 0.06, 1.9, floors[i][1], 0, H / 2, 0));
    [-0.85, 0, 0.85].forEach((x) => f.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.06), mat(0xffe9a8, 0.5)).translateX(x).translateY(0.42).translateZ(0.95)));
    const l = label(floors[i][0], 0.44);
    l.position.set(0, 0.95, 1.2);
    f.add(l);
    return tag(f, 0);
  }
  function next() {
    cur = floor(n);
    g.add(cur);
    phase = -1.5;
    busy = false;
  }
  next();

  function drop() {
    if (busy || !cur || n >= 3) return;
    busy = true;
    const f = cur;
    const y0 = f.position.y;
    const off = f.position.x - topX;
    ctx.sfx.tick();
    if (Math.abs(off) < reach) {
      const y1 = baseY;
      ctx.tween(0.42, (t) => { f.position.y = lerp(y0, y1, t * t); }, () => {
        f.position.x = topX + off * 0.35;
        topX = f.position.x;
        ctx.sfx.thud();
        ctx.burst(new THREE.Vector3(topX, y1 + 0.1, 0.9), 0xfff1d0, 14);
        ctx.tween(0.35, (t) => { f.scale.set(1 + Math.sin(t * Math.PI) * 0.08, 1 - Math.sin(t * Math.PI) * 0.16, 1); });
        baseY += H;
        n += 1;
        ctx.progress(n, 3);
        if (n === 3) {
          cur = null;
          cable.visible = false;
          const sign = label('KASTOR', 0.8, '#ff7a59', '#1b1020');
          sign.position.set(topX, baseY + 0.7, 0);
          g.add(sign);
          ctx.tween(0.6, (t) => { sign.position.y = baseY + 0.7 + (1 - bounce(t)) * 3; });
          ctx.done();
        } else next();
      });
    } else {
      const dir = Math.sign(off);
      const x0 = f.position.x;
      ctx.tween(0.8, (t) => {
        f.position.set(x0 + dir * t * 1.2, lerp(y0, -2.5, t * t), t * 1.5);
        f.rotation.z = -dir * t * 1.7;
      }, () => { g.remove(f); ctx.sfx.bad(); ctx.note('dropMiss'); reach += 0.3; next(); });
    }
  }
  return {
    total: 3,
    act: drop,
    tapAnywhere: drop,
    update(t, dt) {
      if (cur && !busy) {
        phase += dt * (1.35 + n * 0.2);
        cur.position.set(topX + Math.sin(phase) * 2.1, baseY + 1.7, 0);
      }
      if (cur && !busy) {
        const y = cur.position.y + H;
        cable.scale.y = 7.1 - y;
        cable.position.set(cur.position.x, (7.1 + y) / 2, 0);
      }
    },
  };
}

// 3 · Connect the data pipeline in order -------------------------------------
function buildPipeline(g, ctx) {
  const src = new THREE.Group();
  for (let i = 0; i < 3; i++) src.add(cyl(0.7, 0.7, 0.42, [0xef6f6c, 0xf7b267, 0xf4e285][i], 0, 0.25 + i * 0.48, 0));
  src.position.set(-3.9, 0, 1);
  // Beam: hopper machine
  const beam = new THREE.Group();
  beam.add(box(1.5, 1, 1.2, 0xf08a5d, 0, 0.5, 0), cyl(0.8, 0.3, 0.8, 0xffc49b, 0, 1.4, 0));
  beam.position.set(0.7, 0, 2.5);
  // BigQuery: warehouse
  const bq = new THREE.Group();
  bq.add(cyl(0.95, 0.95, 1.6, 0x3f7fe0, 0, 0.8, 0, 6), cyl(0.5, 0.5, 0.3, 0xffffff, 0, 1.72, 0, 6));
  bq.position.set(-1.5, 0, -1.7);
  // Angular: dashboard
  const ng = new THREE.Group();
  ng.add(box(2.2, 1.6, 0.18, INK, 0, 1.3, 0), box(0.25, 0.6, 0.25, INK, 0, 0.3, 0));
  const bars = [0.5, 0.8, 0.6, 1.1, 0.9].map((h, i) => {
    const b = box(0.24, 1, 0.08, [0xff6b6b, 0xffd23f, 0x2ee6a6, 0x5cc8ff, 0xc792ea][i], -0.76 + i * 0.38, 0.65, 0.12, 0.5);
    b.userData.h = h;
    b.scale.y = 0.04;
    ng.add(b);
    return b;
  });
  ng.position.set(3.5, 0, -0.9);

  const fan = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const blade = box(1.1, 0.34, 0.08, [0xff6b6b, 0x2ee6a6, 0x5cc8ff, 0xffd23f][i], Math.cos((i * Math.PI) / 2) * 0.65, Math.sin((i * Math.PI) / 2) * 0.65, 0);
    blade.rotation.z = (i * Math.PI) / 2;
    fan.add(blade);
  }
  fan.position.set(1, 4.6, -2.9);
  g.add(cyl(0.1, 0.16, 4.6, 0xffffff, 1, 2.3, -3.1, 10), fan);
  const fl = label('Airflow', 0.46);
  fl.position.set(1, 6.1, -2.9);
  g.add(fl, src, beam, bq, ng);

  const nodes = [[src, 'LATAM', 1.95, 1.3], [beam, 'Apache Beam', 2.25, 1.6], [bq, 'BigQuery', 2.35, 1.2], [ng, 'Angular', 2.55, 1.6]];
  nodes.forEach(([o, name, y], i) => {
    const l = label(name, 0.46);
    l.position.set(o.position.x, y + 0.2, o.position.z);
    g.add(l);
    tag(o, i);
  });
  const rings = nodes.slice(1).map(([o]) => ctx.hint(o.position.x, o.position.z, 1.35));
  const curves = [];
  let at = 0;
  let acc = 0;

  function connect(i) {
    if (at >= 3 || i <= at) return;
    const o = nodes[i][0];
    if (i !== at + 1) {
      ctx.sfx.bad();
      ctx.note('wrong');
      const x = o.position.x;
      ctx.tween(0.4, (t) => { o.position.x = x + Math.sin(t * 25) * 0.12 * (1 - t); });
      return;
    }
    const a = nodes[at][0].position.clone().setY(1);
    const c = arc(a, o.position.clone().setY(1), 1.6);
    curves.push(c);
    const pipe = tube(c, 0xffd23f, 0.09, 0.5);
    const count = pipe.geometry.index.count;
    g.add(pipe);
    ctx.tween(0.45, (t) => pipe.geometry.setDrawRange(0, Math.floor(count * t)));
    ctx.sfx.good();
    rings[i - 1].visible = false;
    at = i;
    ctx.progress(at, 3);
    if (at === 3) {
      bars.forEach((b, k) => ctx.tween(0.7 + k * 0.12, (t) => {
        b.scale.y = Math.max(0.04, b.userData.h * bounce(t));
        b.position.y = 0.62 + b.scale.y / 2;
      }));
      ctx.done();
    }
  }
  return {
    total: 3,
    tap: connect,
    act: () => connect(at + 1),
    update(t, dt) {
      fan.rotation.z -= dt * (0.5 + at * 1.6);
      acc += dt;
      if (at && acc > 0.28) {
        acc = 0;
        curves.forEach((c, i) => ctx.packet(c, [0xef6f6c, 0xffffff, 0x5cc8ff][i], 0.9));
      }
    },
  };
}

// 4 · Hold to grow to two million users --------------------------------------
function buildPayments(g, ctx) {
  const TARGET = 2000000;
  const screen = canvasTexture(320, 600, (c, w, h, n = 0) => {
    c.fillStyle = '#07382b';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#2ee6a6';
    c.beginPath();
    c.arc(w / 2, 190, 74, 0, 7);
    c.fill();
    c.fillStyle = '#07382b';
    c.textAlign = 'center';
    c.font = `800 96px ${FONT}`;
    c.fillText('$', w / 2, 224);
    c.fillStyle = '#ffffff';
    c.font = `800 ${n >= 1e6 ? 58 : 66}px ${FONT}`;
    c.fillText(Math.floor(n).toLocaleString('es-ES'), w / 2, 370);
    c.fillStyle = 'rgba(255,255,255,.18)';
    c.fillRect(40, 420, w - 80, 16);
    c.fillStyle = '#2ee6a6';
    c.fillRect(40, 420, (w - 80) * Math.min(1, n / TARGET), 16);
  });
  const phone = new THREE.Group();
  phone.add(box(2.3, 4.2, 0.3, INK, 0, 2.3, 0));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.06, 3.86), new THREE.MeshBasicMaterial({ map: screen, toneMapped: false }));
  face.position.set(0, 2.3, 0.16);
  phone.add(face);
  phone.position.set(0, 0, 0.3);
  phone.rotation.x = -0.06;
  g.add(tag(phone, 0));
  const ring = ctx.hint(0, 0.4, 1.8);

  const hub = new THREE.Vector3(0, 5.6, -0.6);
  const hubMesh = mesh(new THREE.TorusGeometry(0.55, 0.16, 12, 28), 0x2ee6a6, hub.x, hub.y, hub.z, 0.6);
  g.add(hubMesh);
  const hl = label('Pub/Sub', 0.5);
  hl.position.set(0, 6.6, -0.6);
  g.add(hl);
  const up = arc(new THREE.Vector3(0, 4.4, 0.3), hub, 0.1);
  const services = [['NestJS', -3.7, 0.7, 0xe4576b], ['Go', -2.9, -2.3, 0x5cc8ff], ['Firestore', 2.9, -2.3, 0xffb454], ['MySQL', 3.7, 0.7, 0x5b8def]].map(([name, x, z, c]) => {
    const s = box(1.2, 1.2, 1.2, c, x, 0.62, z);
    const l = label(name, 0.44);
    l.position.set(x, 1.65, z);
    g.add(s, l);
    return { s, curve: arc(hub, new THREE.Vector3(x, 1.2, z), 0.9) };
  });

  // The crowd: every figure stands for ~1,667 users
  const N = 1200;
  const people = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.1, 0.2, 3, 7), new THREE.MeshStandardMaterial({ roughness: 0.8 }), N);
  const m4 = new THREE.Matrix4();
  const off = new THREE.Color(0x2c4a63);
  const pal = [0xffd23f, 0xff7a59, 0x2ee6a6, 0xffffff, 0xff6fa3].map((c) => new THREE.Color(c));
  const spots = [];
  for (let i = 0; i < N; i++) {
    const r = 6.4 + Math.sqrt(i / N) * 7;
    const a = i * 2.39996;
    spots.push([Math.cos(a) * r, Math.sin(a) * r * 0.8, i * 1.7]);
    people.setMatrixAt(i, m4.makeTranslation(spots[i][0], -0.22, spots[i][1]));
    people.setColorAt(i, off);
  }
  people.frustumCulled = false;
  g.add(people);
  const plaza = cyl(14, 14, 0.2, 0x1d5a78, 0, -0.52, 0, 64);
  plaza.scale.z = 0.82;
  plaza.castShadow = false;
  g.add(plaza);

  let users = 0;
  let painted = -1;
  let k = 0;
  let holding = false;
  let acc = 0;
  let shown = 0;
  let finished = false;
  return {
    total: 1,
    hold: (on) => { if (!finished) { holding = on; ring.visible = !on; } },
    // Keyboard and assistive tech: one activation gives a solid push
    act: () => { if (!finished) { k = Math.min(1, k + 0.12); acc = 1; } },
    update(t, dt) {
      if (holding) k = Math.min(1, k + dt / 5.5);
      users = finished ? TARGET : Math.floor(Math.pow(TARGET, k) - 1);
      if (k >= 1 && !finished) {
        finished = true;
        holding = false;
        users = TARGET;
        ring.visible = false;
        ctx.progress(1, 1, `${TARGET.toLocaleString(ctx.lang() === 'es' ? 'es-ES' : 'en-GB')} ${ctx.ui().users}`);
        ctx.done();
        for (let i = 0; i < 5; i++) ctx.burst(new THREE.Vector3((i - 2) * 1.8, 5, 0), [0xffd23f, 0x2ee6a6, 0xff6fa3][i % 3], 26);
      }
      if (users !== painted) { painted = users; screen.redraw(users); }
      const lit = Math.floor((users / TARGET) * N);
      if (lit > shown) {
        for (let i = shown; i < lit; i++) people.setColorAt(i, pal[i % 5]);
        shown = lit;
        people.instanceColor.needsUpdate = true;
      }
      if (shown) {
        for (let i = 0; i < shown; i++) people.setMatrixAt(i, m4.makeTranslation(spots[i][0], -0.22 + Math.abs(Math.sin(t * 5 + spots[i][2])) * 0.22, spots[i][1]));
        people.instanceMatrix.needsUpdate = true;
      }
      hubMesh.rotation.y = t * 1.5;
      acc += dt * (holding ? 1 + k * 3 : finished ? 1 : 0);
      if (acc > 0.3) {
        acc = 0;
        if (holding) ctx.sfx.rise(k);
        ctx.packet(up, 0xffd23f, 0.35, () => services.forEach(({ s, curve }) => ctx.packet(curve, 0x2ee6a6, 0.6, () => {
          ctx.tween(0.2, (q) => s.scale.setScalar(1 + Math.sin(q * Math.PI) * 0.12));
        })));
      }
      phone.position.x = holding ? Math.sin(t * 50) * 0.02 * k : 0;
      ctx.progress(k, 1, `${users.toLocaleString(ctx.lang() === 'es' ? 'es-ES' : 'en-GB')} ${ctx.ui().users}`);
    },
  };
}

// 5 · Drag the loose modules into the hexagon --------------------------------
function buildHexagon(g, ctx) {
  const R = 1.12;
  const hexGeo = new THREE.CylinderGeometry(R * 0.95, R * 0.95, 0.6, 6);
  const D = R * Math.sqrt(3);
  const cz = 0.5;
  const code = canvasTexture(720, 330, (c, w, h, ok = 0) => {
    c.fillStyle = '#161a2c';
    c.fillRect(0, 0, w, h);
    const lines = [['domain.save(order)', 0], ['import { db } from "mongodb"', 1], ['ports.payments.send()', 0], ['fetch("/graphql")', 2], ['new Server().listen()', 3]];
    c.font = '600 32px ui-monospace, Menlo, monospace';
    lines.forEach(([txt, err], i) => {
      const y = 62 + i * 56;
      const bad = err && err > ok;
      c.fillStyle = '#59607f';
      c.fillText(String(i + 1), 26, y);
      c.fillStyle = bad ? '#ffb3bd' : '#d6f5e6';
      c.fillText(txt, 72, y);
      if (bad) {
        c.strokeStyle = '#ff3b4e';
        c.lineWidth = 4;
        c.beginPath();
        for (let x = 72; x < 72 + c.measureText(txt).width; x += 8) c.lineTo(x, y + 12 + ((x / 8) % 2 < 1 ? 0 : 6));
        c.stroke();
      } else if (err) {
        c.fillStyle = '#3ddc97';
        c.fillText('✓', w - 52, y);
      }
    });
  });
  g.add(box(6.3, 3.05, 0.2, INK, 0, 3.4, -3.3), box(0.3, 2, 0.3, INK, 0, 1, -3.4));
  const editor = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.75), new THREE.MeshBasicMaterial({ map: code, toneMapped: false }));
  editor.position.set(0, 3.4, -3.18);
  g.add(editor);
  const el = label('VS Code + LSP', 0.46);
  el.position.set(0, 5.3, -3.2);
  g.add(el);

  function hex(name, color, x, z) {
    const h = new THREE.Group();
    const body = new THREE.Mesh(hexGeo, mat(color));
    body.castShadow = body.receiveShadow = true;
    h.add(body);
    const l = label(name, 0.36);
    l.position.y = 0.75;
    h.add(l);
    h.position.set(x, 0.32, z);
    g.add(h);
    return h;
  }
  hex('Domain', 0xffd9e6, 0, cz);
  const slot = (i) => [Math.sin((i * Math.PI) / 3 + Math.PI / 2) * D, cz + Math.cos((i * Math.PI) / 3 + Math.PI / 2) * D];
  [['TypeScript', 0x5b8def, 0], ['Kafka', 0x6a5acd, 2], ['Java', 0xf08a5d, 4]].forEach(([n, c, i]) => hex(n, c, ...slot(i)));
  const gaps = [1, 3, 5].map((i) => {
    const [x, z] = slot(i);
    const m = new THREE.Mesh(new THREE.TorusGeometry(R * 0.86, 0.06, 6, 6), mat(0xff6fa3, 0.8));
    m.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
    m.position.set(x, 0.1, z);
    g.add(m);
    return { x, z, m, full: false };
  });
  const loose = [['MongoDB', 0x3ddc97, -4.1, -1.3], ['GraphQL', 0xff6fa3, 4.1, -1.3], ['Node.js', 0x8bd450, 4.1, 2.9]].map(([n, c, x, z], i) => {
    const h = hex(n, c, x, z);
    h.rotation.z = 0.14;
    tag(h, i);
    return { h, x, z, set: false };
  });
  let n = 0;
  let drag = null;

  function snap(p, gap) {
    p.set = gap.full = true;
    gap.m.visible = false;
    const a = p.h.position.clone();
    ctx.tween(0.32, (t) => {
      p.h.position.set(lerp(a.x, gap.x, t), lerp(a.y, 0.32, t) + Math.sin(t * Math.PI) * 0.7, lerp(a.z, gap.z, t));
      p.h.rotation.z = 0.14 * (1 - t);
    }, () => {
      ctx.sfx.thud();
      ctx.burst(new THREE.Vector3(gap.x, 0.6, gap.z), 0xffb3d0, 12);
      n += 1;
      code.redraw(n);
      ctx.progress(n, 3);
      if (n === 3) ctx.done();
    });
  }
  return {
    total: 3,
    act() {
      const p = loose.find((q) => !q.set);
      const gap = gaps.find((q) => !q.full);
      if (p && gap) snap(p, gap);
    },
    grab(i) {
      if (!loose[i] || loose[i].set) return false;
      drag = loose[i];
      ctx.sfx.tick();
      return true;
    },
    dragTo(p) { if (drag) drag.h.position.set(clamp(p.x, -5.2, 5.2), 1.05, clamp(p.z, -3, 4.6)); },
    release() {
      if (!drag) return;
      const p = drag;
      drag = null;
      const near = gaps.filter((q) => !q.full)
        .map((q) => [Math.hypot(q.x - p.h.position.x, q.z - p.h.position.z), q]).sort((a, b) => a[0] - b[0])[0];
      if (near && near[0] < 1.5) return snap(p, near[1]);
      const a = p.h.position.clone();
      ctx.tween(0.35, (t) => p.h.position.set(lerp(a.x, p.x, t), lerp(a.y, 0.32, t), lerp(a.z, p.z, t)));
    },
    update(t) {
      loose.forEach((p, i) => { if (!p.set && p !== drag) p.h.children[0].position.y = 0.12 + Math.sin(t * 2.6 + i) * 0.1; else p.h.children[0].position.y = 0; });
      gaps.forEach((q, i) => q.m.scale.setScalar(1 + Math.sin(t * 4 + i) * 0.05));
    },
  };
}

// 6 · Keep the load under 80 % through a traffic storm -----------------------
function buildStorm(g, ctx) {
  const pods = [];
  for (let i = 0; i < 9; i++) {
    const x = ((i % 3) - 1) * 1.75;
    const z = (Math.floor(i / 3) - 1) * 1.6 + 0.4;
    const base = box(1.45, 0.12, 1.3, 0x3a4668, x, 0.08, z);
    const p = new THREE.Group();
    p.add(box(1.15, 1.3, 1, 0xe9eef8, 0, 0.65, 0));
    const led = [0, 1, 2].map((k) => { const l = box(0.8, 0.1, 0.05, 0x3ddc97, 0, 0.35 + k * 0.32, 0.51, 1); p.add(l); return l; });
    p.position.set(x, 0.12, z);
    p.visible = false;
    g.add(tag(base, 0), tag(p, 0));
    pods.push({ p, led });
  }
  const cloud = new THREE.Group();
  [[-1.6, 0, 1.1], [0, 0.35, 1.5], [1.7, 0.05, 1.2], [0.6, -0.2, 1.1], [-0.7, -0.15, 1.05]].forEach(([x, y, r]) => cloud.add(ball(r, 0x8d9ac0, x, y, 0)));
  cloud.position.set(0, 6.1, -0.3);
  g.add(cloud);
  const cl = label('Google Cloud', 0.5);
  cl.position.set(0, 6, 1.5);
  g.add(cl);

  const N = 220;
  const drops = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), new THREE.MeshBasicMaterial({ color: 0x9fd8ff }), N);
  const ds = Array.from({ length: N }, () => [(Math.random() - 0.5) * 6, Math.random() * 5, (Math.random() - 0.5) * 4.4 + 0.4]);
  drops.frustumCulled = false;
  g.add(drops);
  // gauge
  g.add(box(0.7, 4.6, 0.5, INK, 4.1, 2.4, -0.4));
  const fill = box(0.46, 1, 0.1, 0x3ddc97, 4.1, 0.3, -0.1, 0.8);
  g.add(fill, box(0.95, 0.07, 0.6, 0xffffff, 4.1, 0.25 + 4.2 * 0.8, -0.4));
  const gl = label('80 %', 0.42);
  gl.position.set(5.05, 0.25 + 4.2 * 0.8, 0);
  g.add(gl);
  const flash = new THREE.PointLight(0xcfe4ff, 0, 30);
  flash.position.set(0, 6, 3);
  g.add(flash);

  let n = 0;
  let time = 0;
  let safe = 0;
  let load = 0.6;
  let finished = false;
  let strike = 2;
  const m4 = new THREE.Matrix4();
  function add(silent) {
    if (n >= 9 || finished) return;
    const { p } = pods[n++];
    p.visible = true;
    if (!silent) ctx.sfx.good();
    ctx.tween(0.4, (t) => p.scale.set(1, Math.max(0.01, bounce(t)), 1));
  }
  add(true);
  add(true);
  return {
    total: 1,
    act: () => add(),
    tapAnywhere: () => add(),
    update(t, dt, active) {
      if (active && !finished) time += dt;
      const traffic = finished ? 1.2 : Math.min(6.3, 1.5 + time * 0.62);
      load = lerp(load, Math.min(1, traffic / n), Math.min(1, dt * 5));
      const over = load >= 0.8;
      if (active && !finished) {
        if (!over && time > 1.5) safe += dt;
        ctx.progress(safe / 7, 1, `${ctx.ui().load}: ${Math.round(load * 100)} %`, over);
        if (safe >= 7) {
          finished = true;
          ctx.done();
        }
        strike -= dt;
        if (strike < 0) { strike = 2 + Math.random() * 2; ctx.tween(0.35, (q) => { flash.intensity = REDUCED ? 0 : (1 - q) * 90; }); }
      }
      fill.scale.y = Math.max(0.05, load * 4.2);
      fill.position.y = 0.25 + (load * 4.2) / 2;
      fill.material = over ? mat(0xff3b4e, 1) : mat(0x3ddc97, 0.8);
      pods.forEach(({ p, led }, i) => {
        led.forEach((l, k) => { l.material = over ? mat(0xff3b4e, 1.2) : mat(0x3ddc97, Math.sin(t * 8 + i + k) > 0 ? 1.2 : 0.4); });
        p.position.x = ((i % 3) - 1) * 1.75 + (over && i < n ? Math.sin(t * 60 + i) * 0.025 : 0);
      });
      const count = Math.floor(clamp(traffic / 6.3, 0, 1) * N);
      drops.count = count;
      for (let i = 0; i < count; i++) {
        ds[i][1] -= dt * 9;
        if (ds[i][1] < 0.4) ds[i][1] = 5.2;
        drops.setMatrixAt(i, m4.makeTranslation(...ds[i]));
      }
      drops.instanceMatrix.needsUpdate = true;
      cloud.position.x = Math.sin(t * 0.6) * 0.2;
      cloud.children.forEach((c) => { c.material = finished ? mat(0xffffff) : mat(0x8d9ac0); });
    },
  };
}

// 7 · Drive the robot through three beacons ----------------------------------
function buildRobot(g, ctx) {
  const bot = new THREE.Group();
  const W = 0xf4f7ff;
  bot.add(box(1, 0.9, 0.75, W, 0, 1.15, 0), box(1.15, 0.8, 0.85, W, 0, 2.05, 0));
  bot.add(box(0.92, 0.46, 0.1, 0x10142a, 0, 2.05, 0.41));
  [-0.22, 0.22].forEach((x) => bot.add(ball(0.1, 0x5cf2ff, x, 2.07, 0.47, 1.6)));
  bot.add(cyl(0.03, 0.03, 0.35, INK, 0, 2.6, 0, 8), ball(0.1, 0x5cf2ff, 0, 2.82, 0, 1.6));
  const legs = [-0.27, 0.27].map((x) => { const l = box(0.28, 0.75, 0.32, 0x8fa3cf, x, 0.4, 0); bot.add(l); return l; });
  const arms = [-0.68, 0.68].map((x) => { const l = box(0.2, 0.85, 0.26, 0x8fa3cf, x, 1.15, 0); bot.add(l); return l; });
  bot.position.set(0, 0, 2.4);
  g.add(bot);

  // cluster at the back
  const queue = box(2.5, 0.7, 0.9, 0xff7a3d, -1.9, 0.4, -2.7);
  const ql = label('RabbitMQ', 0.44);
  ql.position.set(-1.9, 1.3, -2.6);
  const cluster = new THREE.Group();
  const cubes = [];
  for (let i = 0; i < 6; i++) {
    const c = box(0.62, 0.62, 0.62, 0x5b8def, (i % 3) * 0.74 - 0.74, 0.36 + Math.floor(i / 3) * 0.72, 0);
    cubes.push(c);
    cluster.add(c);
  }
  cluster.position.set(2.1, 0, -2.7);
  const kl = label('Kubernetes', 0.44);
  kl.position.set(2.1, 2.05, -2.6);
  g.add(queue, ql, cluster, kl);
  const hop = arc(new THREE.Vector3(-0.8, 0.7, -2.7), new THREE.Vector3(1.3, 0.8, -2.7), 1);
  g.add(tube(hop, 0x5cf2ff, 0.04, 0.6));

  const spots = [[-3.4, 0.4], [0, -0.7], [3.5, 0.8]].map(([x, z], i) => {
    const b = new THREE.Group();
    b.position.set(x, 0, z);
    b.add(cyl(0.6, 0.7, 0.14, 0x2b3c78, 0, 0.07, 0));
    const lamp = ball(0.24, 0xffd23f, 0, 0.75, 0, 1.4);
    const halo = glow(0xffd23f, 1.8);
    halo.position.y = 0.75;
    b.add(lamp, halo);
    g.add(b);
    return { b, lamp, halo, x, z, hit: false, ring: ctx.hint(x, z, 1) };
  });
  let goal = null;
  let n = 0;
  let party = false;
  return {
    total: 3,
    ground(p) {
      const r = Math.hypot(p.x, p.z);
      const s = r > 4.7 ? 4.7 / r : 1;
      goal = new THREE.Vector3(p.x * s, 0, Math.max(-1.6, p.z * s));
      ctx.sfx.tick();
    },
    act() {
      const s = spots.find((q) => !q.hit);
      if (s) goal = new THREE.Vector3(s.x, 0, s.z);
    },
    update(t, dt) {
      let walking = false;
      if (goal) {
        const d = goal.clone().sub(bot.position);
        const dist = d.length();
        if (dist < 0.06) goal = null;
        else {
          walking = true;
          bot.position.addScaledVector(d.normalize(), Math.min(dist, dt * 3.6));
          let da = Math.atan2(d.x, d.z) - bot.rotation.y;
          da = Math.atan2(Math.sin(da), Math.cos(da));
          bot.rotation.y += da * Math.min(1, dt * 9);
        }
      } else if (!party) bot.rotation.y *= 1 - Math.min(1, dt * 3);
      const sw = walking ? Math.sin(t * 13) * 0.6 : 0;
      legs[0].rotation.x = sw;
      legs[1].rotation.x = -sw;
      arms[0].rotation.x = -sw;
      arms[1].rotation.x = sw;
      if (party) {
        bot.position.y = Math.abs(Math.sin(t * 6)) * 0.35;
        arms[0].rotation.x = arms[1].rotation.x = Math.PI + Math.sin(t * 12) * 0.3;
      }
      spots.forEach((s, i) => {
        s.halo.scale.setScalar(1.6 + Math.sin(t * 4 + i) * 0.3);
        if (s.hit || Math.hypot(bot.position.x - s.x, bot.position.z - s.z) > 0.8) return;
        s.hit = true;
        s.ring.visible = false;
        s.lamp.material = mat(0x3ddc97, 1.4);
        s.halo.material.color.set(0x3ddc97);
        ctx.sfx.robot();
        const from = arc(new THREE.Vector3(s.x, 1, s.z), new THREE.Vector3(-1.9, 0.8, -2.7), 2.4);
        ctx.packet(from, 0xffd23f, 0.6, () => ctx.packet(hop, 0x5cf2ff, 0.45, () => {
          ctx.tween(0.4, (q) => cubes.forEach((c, k) => c.scale.setScalar(1 + Math.sin(clamp(q * 1.6 - k * 0.1, 0, 1) * Math.PI) * 0.25)));
          n += 1;
          ctx.progress(n, 3);
          if (n === 3) { party = true; goal = null; ctx.done(); }
        }));
      });
    },
  };
}

const BUILDERS = [buildSupport, buildTower, buildPipeline, buildPayments, buildHexagon, buildStorm, buildRobot];

// ==================================================================== world ==
export function createStoryWorld({ sfx, getLang, getUi, onProgress, onNote, onDone, onHold }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 400);
  scene.fog = new THREE.Fog(0xffffff, 24, 95);

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 a; uniform vec3 b; varying vec3 p;
      void main(){ float h = smoothstep(-.02, .42, normalize(p).y); gl_FragColor = vec4(mix(b, a, h), 1.);
#include <colorspace_fragment>
}`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 24, 16), skyMat);
  scene.add(sky);

  const stars = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 500 }, () => {
      const a = Math.random() * Math.PI * 2;
      const e = 0.12 + Math.random() * 1.2;
      return [Math.cos(a) * Math.cos(e) * 160, Math.sin(e) * 160, Math.sin(a) * Math.cos(e) * 160];
    }).flat(), 3)),
    new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0, fog: false })
  );
  scene.add(stars);

  const seaMat = new THREE.MeshStandardMaterial({ color: 0x2f6f96, roughness: 0.45, metalness: 0.1 });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 400), seaMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -0.75;
  sea.receiveShadow = true;
  scene.add(sea);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x6a6f90, 1.7);
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(hemi, sun, sun.target);

  // Backdrop: El Ávila, then the Andes, then Málaga's coast
  function range(x0, x1, base, amp, color, z, snow) {
    const pts = [];
    const n = Math.round((x1 - x0) / 7);
    for (let i = 0; i <= n; i++) pts.push([x0 + ((x1 - x0) * i) / n, base + amp * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.93 + x0)))]);
    pts[0][1] = pts[n][1] = 0;
    const s = new THREE.Shape();
    s.moveTo(x0, -3);
    pts.forEach(([x, y]) => s.lineTo(x, y));
    s.lineTo(x1, -3);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color }));
    m.position.z = z;
    scene.add(m);
    if (snow) pts.slice(1, -1).forEach(([x, y], i) => {
      const l = pts[i];
      const r = pts[i + 2];
      if (y < l[1] || y < r[1]) return;
      const k = 0.3;
      const cap = new THREE.Shape();
      cap.moveTo(x, y);
      cap.lineTo(lerp(x, l[0], k), lerp(y, l[1], k));
      cap.lineTo(x - 0.5, y - 2.2);
      cap.lineTo(x + 0.6, y - 1.4);
      cap.lineTo(lerp(x, r[0], k), lerp(y, r[1], k));
      const c = new THREE.Mesh(new THREE.ShapeGeometry(cap), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      c.position.z = z + 0.1;
      scene.add(c);
    });
  }
  range(-60, 20, 6, 5, 0x3f6f64, -44);
  range(-45, 14, 4, 3, 0x4d8a70, -36);
  range(12, 122, 5, 11, 0x6c7fae, -48, true);
  range(20, 116, 4, 5, 0x5a7a9c, -38);
  range(118, 265, 3, 5, 0x7a5a86, -48);
  // Málaga lighthouse
  const far = new THREE.Group();
  far.add(cyl(1, 1.5, 9, 0xfff6e8, 0, 4.5, 0), cyl(1.25, 1.25, 0.5, 0xff6b5e, 0, 9.2, 0), cyl(0.7, 0.7, 1.3, 0xffe08a, 0, 10, 0, 16, 1.4), mesh(new THREE.ConeGeometry(1, 1.1, 16), 0xff6b5e, 0, 11.2, 0));
  far.add(cyl(4, 5, 1.6, 0xd8b48a, 0, -0.4, 0));
  far.position.set(GAP * 4.5, 0, -21);
  const lampGlow = glow(0xffe08a, 7);
  lampGlow.position.y = 10;
  far.add(lampGlow);
  scene.add(far);

  // The event: a bright orb that travels the whole career
  const orb = new THREE.Group();
  orb.add(ball(0.26, 0xfff3c4, 0, 0, 0, 2));
  const halo = glow(0xffd66b, 3.4);
  orb.add(halo);
  scene.add(orb);
  const trailDots = [];
  for (let i = 0; i < (CHAPTERS.length - 1) * 9; i++) {
    const seg = Math.floor(i / 9);
    const u = ((i % 9) + 0.5) / 9;
    const d = ball(0.13, 0xffffff, seg * GAP + 6.6 + u * (GAP - 13.2), -0.55, Math.sin(u * Math.PI) * 2.2, 0.35);
    d.castShadow = false;
    d.userData.seg = seg;
    scene.add(d);
    trailDots.push(d);
  }

  // ---- shared effects
  let tweens = [];
  const packets = [];
  const pGeo = new THREE.SphereGeometry(0.13, 10, 8);
  const bits = [];
  const bitGeo = new THREE.BoxGeometry(0.13, 0.13, 0.13);

  const stages = [];
  let current = -1;
  let active = false; // interaction enabled
  let travel = null;
  let panel = { x: 0, y: 0, t: 0 }; // Pixels covered at the left, bottom and top
  let size = { w: 1, h: 1 };
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const mouse = new THREE.Vector2();
  const sway = new THREE.Vector2();
  const seaBlue = new THREE.Color(0x3f9bbd);
  const skyNow = { a: new THREE.Color(), b: new THREE.Color() };

  function build(i) {
    const old = stages[i];
    if (old) {
      scene.remove(old.group);
      tweens = tweens.filter((t) => t.owner !== old);
      for (let k = packets.length - 1; k >= 0; k--) if (packets[k].owner === old) packets.splice(k, 1);
      for (let k = bits.length - 1; k >= 0; k--) if (bits[k].owner === old) bits.splice(k, 1);
      old.group.traverse((o) => {
        if (o.isMesh && o.geometry !== pGeo && o.geometry !== bitGeo) o.geometry.dispose();
        if (o.isSprite && o.material.map !== glowTex) o.material.map?.dispose();
      });
    }
    const group = new THREE.Group();
    group.position.x = i * GAP;
    scene.add(group);
    const stage = { group, hints: [], done: false };
    stages[i] = stage;
    const land = ['#d9c48f', '#8dbf7a', '#a5cf86', '#7cc79a', '#d9a98c', '#7f93b8', '#4a63a8'][i];
    const top = cyl(5.9, 5.9, 0.4, land, 0, -0.2, 0, 56);
    top.castShadow = false;
    top.userData.ground = true;
    const lip = cyl(6.25, 6.6, 0.5, i > 4 ? '#5b6d9c' : '#f3dfb4', 0, -0.52, 0, 56);
    lip.castShadow = false;
    group.add(top, lip);

    const ctx = {
      tween: (d, f, e) => tweens.push({ t: 0, dur: d, fn: f, end: e, owner: stage }),
      packet(curve, color, dur, end) {
        const m = new THREE.Mesh(pGeo, mat(color, 1.2));
        group.add(m);
        packets.push({ m, curve, t: 0, dur, end, owner: stage, group });
      },
      burst(at, color, n) {
        for (let k = 0; k < n; k++) {
          const m = new THREE.Mesh(bitGeo, mat(color, 0.4));
          m.position.copy(at);
          group.add(m);
          bits.push({ m, group, owner: stage, life: 1.3, v: new THREE.Vector3((Math.random() - 0.5) * 6, 2 + Math.random() * 5, (Math.random() - 0.5) * 6) });
        }
      },
      hint(x, z, r) {
        const m = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.13, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, toneMapped: false }));
        m.rotation.x = -Math.PI / 2;
        m.position.set(x, 0.03, z);
        group.add(m);
        stage.hints.push(m);
        return m;
      },
      sfx,
      lang: getLang,
      ui: getUi,
      progress: (n, total, text, warn) => { if (i === current && !stage.done) onProgress(n, total, text, warn); },
      note: (key) => { if (i === current) onNote(key); },
      done() {
        if (stage.done) return;
        stage.done = true;
        sfx.win();
        ctx.burst(new THREE.Vector3(0, 4.4, 0), new THREE.Color(CHAPTERS[i].color).getHex(), 34);
        if (i === current) onDone(i);
      },
    };
    stage.game = BUILDERS[i](group, ctx);
    return stage;
  }
  CHAPTERS.forEach((_, i) => build(i));

  // ---- camera framing (keeps the island clear of the story panel)
  function frame(i, pos, look) {
    const freeW = Math.max(1, size.w - panel.x);
    const freeH = Math.max(1, size.h - panel.y - panel.t);
    const need = Math.max(1, 0.98 / (freeW / freeH));
    // Same island size whatever space is left beside or above the panel
    const d = 20.5 * need * (size.h / freeH) * (panel.y ? 0.72 : 1);
    look.set(i * GAP, 2.3, 0);
    pos.set(i * GAP, 2.3 + d * PITCH[i], d * (1.03 - PITCH[i] * 0.27));
  }
  function applyOffset() {
    camera.aspect = size.w / size.h;
    camera.setViewOffset(size.w, size.h, -panel.x / 2, (panel.y - panel.t) / 2, size.w, size.h);
  }

  function paint(i) {
    skyNow.a.set(CHAPTERS[i].sky[0]);
    skyNow.b.set(CHAPTERS[i].sky[1]);
  }

  function enter(i, instant) {
    if (stages[i].done || i !== current) build(i);
    const from = current;
    current = i;
    active = false;
    stages.forEach((s, k) => { s.group.visible = Math.abs(k - i) <= 1 || k === from; });
    trailDots.forEach((d) => { d.material = d.userData.seg < i ? mat(0xffd66b, 1) : mat(0xffffff, 0.2); });
    const p = new THREE.Vector3();
    const l = new THREE.Vector3();
    frame(i, p, l);
    if (instant || from < 0 || REDUCED) {
      camPos.copy(p);
      camLook.copy(l);
      orb.position.set(i * GAP - 4.3, 1.5, 3.9);
      paint(i);
      skyMat.uniforms.a.value.copy(skyNow.a);
      skyMat.uniforms.b.value.copy(skyNow.b);
      travel = null;
      active = true;
      return Promise.resolve();
    }
    sfx.travel();
    return new Promise((res) => {
      travel?.res();
      travel = {
        t: 0, dur: Math.min(3.4, 2.1 + Math.abs(i - from) * 0.25), p0: camPos.clone(), l0: camLook.clone(), o0: orb.position.clone(),
        a0: skyMat.uniforms.a.value.clone(), b0: skyMat.uniforms.b.value.clone(), i, res,
      };
      paint(i);
    });
  }

  // ---- pointer
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.6);
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let dragging = false;
  let holding = false;

  function cast(x, y) {
    ndc.set((x / size.w) * 2 - 1, -(y / size.h) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  }
  function pick(x, y) {
    cast(x, y);
    const hits = ray.intersectObject(stages[current].group, true);
    return hits.find((h) => h.object.isMesh && h.object.userData.act !== undefined);
  }
  function planePoint(pl) {
    const v = new THREE.Vector3();
    if (!ray.ray.intersectPlane(pl, v)) return null;
    v.x -= current * GAP;
    return v;
  }
  const playable = () => active && current >= 0 && !stages[current].done;

  function pointerDown(x, y) {
    if (!playable()) return;
    const g = stages[current].game;
    const hit = pick(x, y);
    if (g.hold) {
      holding = true;
      g.hold(true);
      onHold?.(true);
    } else if (g.grab) {
      if (hit && g.grab(hit.object.userData.act)) dragging = true;
    } else if (g.tap && hit) g.tap(hit.object.userData.act);
    else if (g.tapAnywhere) g.tapAnywhere();
    else if (g.ground) {
      const p = planePoint(groundPlane);
      if (p) g.ground(p);
    }
  }
  function pointerMove(x, y) {
    mouse.set((x / size.w) * 2 - 1, (y / size.h) * 2 - 1);
    if (dragging) {
      cast(x, y);
      const p = planePoint(plane);
      if (p) stages[current].game.dragTo(p);
      return 'grabbing';
    }
    if (!playable()) return 'default';
    const g = stages[current].game;
    if (g.hold || g.tapAnywhere || g.ground) return 'pointer';
    return pick(x, y) ? (g.grab ? 'grab' : 'pointer') : 'default';
  }
  function pointerUp() {
    if (dragging) {
      dragging = false;
      stages[current].game.release();
    }
    if (holding) hold(false);
  }
  function hold(on) {
    const g = stages[current]?.game;
    if (!g?.hold || (on && !playable())) return;
    holding = on;
    g.hold(on);
    onHold?.(on);
  }

  // ---- loop
  let clockT = 0;
  function update(dt) {
    clockT += dt;
    const t = clockT;
    if (current < 0) return;
    if (travel) {
      travel.t = Math.min(1, travel.t + dt / travel.dur);
      const k = ease(travel.t);
      const p = new THREE.Vector3();
      const l = new THREE.Vector3();
      frame(travel.i, p, l);
      camPos.lerpVectors(travel.p0, p, k);
      camPos.y += Math.sin(k * Math.PI) * -2.6;
      camPos.z += Math.sin(k * Math.PI) * 3;
      camLook.lerpVectors(travel.l0, l, k);
      const ok = ease(Math.min(1, travel.t * 1.12));
      orb.position.lerpVectors(travel.o0, new THREE.Vector3(travel.i * GAP - 4.3, 1.5, 3.9), ok);
      orb.position.y += Math.sin(ok * Math.PI) * 2.4;
      skyMat.uniforms.a.value.lerpColors(travel.a0, skyNow.a, k);
      skyMat.uniforms.b.value.lerpColors(travel.b0, skyNow.b, k);
      if (travel.t >= 1) {
        const { res } = travel;
        travel = null;
        active = true;
        res();
      }
    } else {
      frame(current, camPos, camLook);
      orb.position.y = 1.5 + Math.sin(t * 2) * 0.2;
    }
    if (!REDUCED) sway.lerp(mouse, Math.min(1, dt * 3));
    camera.position.set(camPos.x + sway.x * 1.1, camPos.y - sway.y * 0.5, camPos.z);
    applyOffset();
    camera.lookAt(camLook);
    camera.updateMatrixWorld();

    const dist = camera.position.distanceTo(camLook);
    const b = skyMat.uniforms.b.value;
    scene.fog.color.copy(b);
    scene.fog.near = dist + 8;
    scene.fog.far = dist + 74;
    sky.position.x = stars.position.x = camLook.x;
    sea.position.x = camLook.x;
    const lum = b.r * 0.3 + b.g * 0.59 + b.b * 0.11;
    seaMat.color.copy(skyMat.uniforms.a.value).lerp(seaBlue, 0.55).multiplyScalar(Math.min(0.85, 0.35 + lum * 1.6));
    hemi.intensity = 1.05 + lum * 1.1;
    sun.intensity = 1.5 + lum * 1.7;
    stars.material.opacity = clamp(1 - lum * 7, 0, 0.9);
    sun.target.position.set(camLook.x, 0, 0);
    sun.position.set(camLook.x - 9, 15, 11);
    halo.scale.setScalar(1.9 + Math.sin(t * 5) * 0.25);
    lampGlow.scale.setScalar(6 + Math.sin(t * 1.4) * 3);

    tweens = tweens.filter((tw) => {
      tw.t = Math.min(1, tw.t + dt / tw.dur);
      tw.fn(tw.t);
      if (tw.t < 1) return true;
      if (tw.end) (pending ||= []).push(tw.end);
      return false;
    });
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      p.t = Math.min(1, p.t + dt / p.dur);
      p.curve.getPoint(p.t, p.m.position);
      if (p.t >= 1) {
        p.group.remove(p.m);
        packets.splice(i, 1);
        if (p.end) (pending ||= []).push(p.end);
      }
    }
    // Callbacks run after both loops, so they can safely queue new effects
    const run = pending;
    pending = null;
    run?.forEach((fn) => fn());

    for (let i = bits.length - 1; i >= 0; i--) {
      const q = bits[i];
      q.life -= dt;
      q.v.y -= dt * 11;
      q.m.position.addScaledVector(q.v, dt);
      q.m.rotation.x += dt * 7;
      q.m.rotation.y += dt * 5;
      q.m.scale.setScalar(Math.max(0.01, Math.min(1, q.life)));
      if (q.life <= 0) { q.group.remove(q.m); bits.splice(i, 1); }
    }
    stages.forEach((s, i) => {
      if (!s.group.visible) return;
      if (i === current) s.game.update(t, dt, active);
      s.hints.forEach((h, k) => {
        const u = (t * 0.8 + k * 0.2) % 1;
        h.scale.setScalar(1 + u * 0.3);
        h.material.opacity = i === current && !s.done ? 1 - u : 0;
      });
    });
  }
  let pending = null;

  return {
    scene, camera, enter, update, pointerDown, pointerMove, pointerUp, hold,
    act: () => { if (playable()) stages[current].game.act(); },
    isHoldGame: (i) => Boolean(stages[i].game.hold),
    resize(w, h, px, py, top) { size = { w, h }; panel = { x: px, y: py, t: top }; },
    get current() { return current; },
    get done() { return current >= 0 && stages[current].done; },
  };
}

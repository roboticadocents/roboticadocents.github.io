'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const mpdText = fs.readFileSync(path.join(root, 'sim/models/spike-muntatges.mpd'), 'utf8');
const wheelMpdText = fs.readFileSync(path.join(root, 'sim/models/sinia-spike.mpd'), 'utf8');

function parseMPD(text) {
  const files = new Map();
  let current = null;
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith('0 FILE ')) {
      current = line.slice(7).trim();
      files.set(current, []);
    } else if (current !== null) {
      files.get(current).push(line);
    }
  }
  return files;
}

const files = parseMPD(mpdText);
const ci = new Map([...files.keys()].map(k => [k.toLowerCase(), k]));
const resolve = name => {
  const k = name.toLowerCase().replace(/\\/g, '/');
  return ci.get(k) || ci.get('parts/' + k) || ci.get('p/' + k) || null;
};

const requiredGroups = [
  'hub.ldr', 'palet.ldr',
  'bench.ldr', 'bench-rotor.ldr', 'bench-object.ldr',
  'dial.ldr', 'dial-needle.ldr',
  'claw.ldr', 'jaw-left.ldr', 'jaw-right.ldr', 'claw-object.ldr',
  'cart.ldr', 'cart-caster.ldr', 'cart-wheel-e.ldr', 'cart-wheel-a.ldr', 'cart-destination.ldr',
  'sorter.ldr', 'sorter-tower.ldr', 'sorter-turntable.ldr', 'sorter-arm.ldr', 'tray-yellow.ldr', 'tray-pink.ldr',
];
for (const name of requiredGroups) {
  assert.ok(files.has(name), `Falta el submodel ${name} a spike-muntatges.mpd`);
}

const wheelFiles = parseMPD(wheelMpdText);
for (const name of ['base.ldr', 'disc.ldr', 'cabina-1.ldr', 'cabina-2.ldr', 'cabina-3.ldr', 'cabina-4.ldr', 'cabina-5.ldr', 'cabina-6.ldr']) {
  assert.ok(wheelFiles.has(name), `Falta el submodel ${name} a sinia-spike.mpd`);
}

function transform(pt, m) {
  const [x, y, z] = pt;
  const [tx, ty, tz, a, b, c, d, e, f, g, h, i] = m;
  return [tx + a * x + b * y + c * z, ty + d * x + e * y + f * z, tz + g * x + h * y + i * z];
}

function det3(m) {
  const [, , , a, b, c, d, e, f, g, h, i] = m;
  return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
}

const cache = new Map();
function getPts(name, depth = 0) {
  const rk = resolve(name);
  if (depth > 14 || !rk) return [];
  if (cache.has(rk)) return cache.get(rk);
  const pts = [];
  for (const line of files.get(rk)) {
    const s = line.trim().split(/\s+/);
    if (!s.length) continue;
    if (s[0] === '1' && s.length >= 15) {
      const m = s.slice(2, 14).map(Number);
      for (const p of getPts(s.slice(14).join(' '), depth + 1)) pts.push(transform(p, m));
    } else if ((s[0] === '3' || s[0] === '4') && s.length >= 11) {
      const n = s[0] === '3' ? 3 : 4;
      for (let k = 0; k < n; k++) pts.push([Number(s[2 + 3 * k]), Number(s[3 + 3 * k]), Number(s[4 + 3 * k])]);
    }
  }
  if (!pts.length) { cache.set(rk, []); return []; }
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), zs = pts.map(p => p[2]);
  const corners = [];
  for (const x of [Math.min(...xs), Math.max(...xs)])
    for (const y of [Math.min(...ys), Math.max(...ys)])
      for (const z of [Math.min(...zs), Math.max(...zs)]) corners.push([x, y, z]);
  cache.set(rk, corners);
  return corners;
}

const bbox = pts => {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), zs = pts.map(p => p[2]);
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys), minZ: Math.min(...zs), maxZ: Math.max(...zs) };
};

const overlaps = (a, b, tol = -0.1) =>
  a.minX < b.maxX + tol && a.maxX > b.minX - tol &&
  a.minY < b.maxY + tol && a.maxY > b.minY - tol &&
  a.minZ < b.maxZ + tol && a.maxZ > b.minZ - tol;

// 1. Cap matriu amb determinant negatiu (evita cares invertides) en tots els submodels .ldr.
for (const name of requiredGroups) {
  for (const line of files.get(name)) {
    const s = line.trim().split(/\s+/);
    if (s[0] === '1' && s.length >= 15) {
      const m = s.slice(2, 14).map(Number);
      assert.ok(det3(m) > 0, `${name} (${s.slice(14).join(' ')}): determinant positiu obligatori`);
    }
  }
}

// 2. Tots els muntatges han de tocar exactament el terra (y = 0) i no tindre col·lisions amb el Hub.
for (const model of ['bench.ldr', 'dial.ldr', 'claw.ldr', 'cart.ldr', 'sorter.ldr', 'cart-destination.ldr', 'palet.ldr']) {
  const boxes = [];
  for (const line of files.get(model)) {
    const s = line.trim().split(/\s+/);
    if (s[0] !== '1' || s.length < 15) continue;
    const m = s.slice(2, 14).map(Number);
    const ref = s.slice(14).join(' ');
    const b = bbox(getPts(ref).map(p => transform(p, m)));
    boxes.push({ ref, b });
  }
  const maxY = Math.max(...boxes.map(x => x.b.maxY));
  assert.ok(Math.abs(maxY) <= 0.5, `${model}: ha de recolzar a terra (maxY=${maxY})`);

  const hub = boxes.find(x => x.ref === 'hub.ldr');
  if (hub) {
    for (const item of boxes) {
      if (['54696p01.dat', '37316.dat', '37308.dat', 'sorter-tower.ldr', 'tray-yellow.ldr', 'tray-pink.ldr'].includes(item.ref)) {
        assert.equal(overlaps(hub.b, item.b), false, `${model}: hub.ldr solapa amb ${item.ref}`);
      }
    }
  }
  if (model === 'dial.ldr') {
    const markers = boxes.filter(x => x.ref === '39789.dat');
    const motor = boxes.find(x => x.ref === '54696p01.dat');
    assert.equal(markers.length, 3, 'dial: 3 blocs marcadors de color (39789)');
    for (let i = 0; i < markers.length; i++) {
      assert.equal(overlaps(markers[i].b, motor.b), false, `dial: marcador ${i} solapa amb motor`);
      for (let j = i + 1; j < markers.length; j++) {
        assert.equal(overlaps(markers[i].b, markers[j].b), false, `dial: marcadors ${i} i ${j} solapen`);
      }
    }
    for (const line of files.get('dial.ldr')) {
      const s = line.trim().split(/\s+/);
      if (s[0] !== '1' || s.length < 15) continue;
      const ref = s.slice(14).join(' ');
      if (['39789.dat', '39793.dat', '54696p01.dat', 'hub.ldr', '2780.dat'].includes(ref)) {
        for (const v of [Number(s[2]), Number(s[4])]) {
          assert.equal(Math.abs(v % 8), 0, `dial: coordenada fora de quadrícula (${ref}: ${s[2]}, ${s[4]})`);
        }
      }
    }
  }
  if (model === 'cart.ldr') {
    const rails = boxes.filter(x => x.ref === '32278.dat');
    const motors = boxes.filter(x => x.ref === '54696p01.dat');
    for (const rail of rails) {
      assert.equal(overlaps(hub.b, rail.b), false, 'cart: hub.ldr solapa amb barana lateral');
    }
    assert.equal(motors.length, 2, 'cart: 2 motors de tracció');
    assert.equal(overlaps(motors[0].b, motors[1].b), false, 'cart: motors E i A solapen');
  }
  if (model === 'sorter.ldr') {
    const frames = boxes.filter(x => x.ref === '39794.dat');
    const trays = boxes.filter(x => x.ref.startsWith('tray-'));
    for (const tray of trays) {
      for (const frame of frames) {
        assert.equal(overlaps(tray.b, frame.b), false, `sorter: ${tray.ref} solapa amb marc base`);
      }
    }
  }
}

// 2a. recompte mínim de passadors reals 2780.dat i verificació d'encaix en dos forats reals.
const mulM = (a, b) => {
  const [atx, aty, atz, a0, a1, a2, a3, a4, a5, a6, a7, a8] = a;
  const [btx, bty, btz, b0, b1, b2, b3, b4, b5, b6, b7, b8] = b;
  return [
    atx + a0 * btx + a1 * bty + a2 * btz,
    aty + a3 * btx + a4 * bty + a5 * btz,
    atz + a6 * btx + a7 * bty + a8 * btz,
    a0 * b0 + a1 * b3 + a2 * b6, a0 * b1 + a1 * b4 + a2 * b7, a0 * b2 + a1 * b5 + a2 * b8,
    a3 * b0 + a4 * b3 + a5 * b6, a3 * b1 + a4 * b4 + a5 * b7, a3 * b2 + a4 * b5 + a5 * b8,
    a6 * b0 + a7 * b3 + a8 * b6, a6 * b1 + a7 * b4 + a8 * b7, a6 * b2 + a7 * b5 + a8 * b8,
  ];
};
function collectPartsAndPins(name, mat = [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1], out = { parts: [], pins: [] }) {
  for (const line of files.get(name)) {
    const s = line.trim().split(/\s+/);
    if (s[0] !== '1' || s.length < 15) continue;
    const m = mulM(mat, s.slice(2, 14).map(Number));
    const ref = s.slice(14).join(' ');
    if (ref === '2780.dat') {
      const len = Math.hypot(m[3], m[6], m[9]);
      out.pins.push({ pos: [m[0], m[1], m[2]], dir: [m[3] / len, m[6] / len, m[9] / len] });
    } else if (ref.endsWith('.ldr') && files.has(ref)) {
      collectPartsAndPins(ref, m, out);
    } else {
      out.parts.push({ ref, mat: m });
    }
  }
  return out;
}
function findHoles(name, mat, out = [], depth = 0) {
  const rk = resolve(name);
  if (!rk || depth > 12) return out;
  for (const line of files.get(rk)) {
    const s = line.trim().split(/\s+/);
    if (s[0] !== '1' || s.length < 15) continue;
    const ref = s.slice(14).join(' ').toLowerCase();
    const m = mulM(mat, s.slice(2, 14).map(Number));
    if (/peghol|connhol|axlehol/.test(ref)) {
      const ax = [m[4], m[7], m[10]];
      const len = Math.hypot(...ax) || 1;
      out.push({ pos: [m[0], m[1], m[2]], dir: ax.map(v => Math.abs(v / len)) });
    } else {
      findHoles(ref, m, out, depth + 1);
    }
  }
  return out;
}
const minPins = { 'bench.ldr': 15, 'dial.ldr': 15, 'claw.ldr': 20, 'cart.ldr': 20, 'sorter.ldr': 20 };
for (const [model, expectedMin] of Object.entries(minPins)) {
  const { parts, pins } = collectPartsAndPins(model);
  assert.ok(pins.length >= expectedMin, `${model}: mínim ${expectedMin} passadors reals (${pins.length})`);
  const partHoles = parts.map((p, idx) => ({ idx, holes: findHoles(p.ref, p.mat) }));
  for (const pin of pins) {
    const absDir = pin.dir.map(Math.abs);
    const hitsForSide = side => {
      const target = [pin.pos[0] + side * 4 * pin.dir[0], pin.pos[1] + side * 4 * pin.dir[1], pin.pos[2] + side * 4 * pin.dir[2]];
      const matched = [];
      for (const ph of partHoles) {
        for (const h of ph.holes) {
          if (h.dir[0] * absDir[0] + h.dir[1] * absDir[1] + h.dir[2] * absDir[2] < 0.9) continue;
          const d = [target[0] - h.pos[0], target[1] - h.pos[1], target[2] - h.pos[2]];
          const axDist = Math.abs(d[0] * absDir[0] + d[1] * absDir[1] + d[2] * absDir[2]);
          const perpDist = Math.hypot(d[0] * (1 - absDir[0]), d[1] * (1 - absDir[1]), d[2] * (1 - absDir[2]));
          if (perpDist < 0.8 && axDist <= 5.5) { matched.push(ph.idx); break; }
        }
      }
      return matched;
    };
    const hA = hitsForSide(-1), hB = hitsForSide(1);
    assert.ok(hA.length && hB.length && new Set([...hA, ...hB]).size >= 2,
      `${model}: passador a (${pin.pos.map(v => v.toFixed(1)).join(',')}) sense dos forats coincidents`);
  }
}

// 2b. Passos 0 STEP en tots els muntatges i a la sínia.
const stepCounts = { 'bench.ldr': 5, 'dial.ldr': 7, 'claw.ldr': 8, 'cart.ldr': 7, 'sorter.ldr': 8 };
const countSteps = lines => {
  let n = 0, cur = 0;
  for (const l of lines) {
    if (l.trim() === '0 STEP') { if (cur) { n++; cur = 0; } }
    else if (l.trim().startsWith('1 ')) cur++;
  }
  return n + (cur ? 1 : 0);
};
for (const [model, expected] of Object.entries(stepCounts)) {
  assert.equal(countSteps(files.get(model)), expected, `${model}: passos 0 STEP esperats (${expected})`);
}
assert.equal(countSteps(wheelFiles.get('base.ldr')), 5, 'sinia base.ldr: 5 passos');
assert.equal(countSteps(wheelFiles.get('disc.ldr')), 3, 'sinia disc.ldr: 3 passos');

// 2c. Validació geomètrica de sinia-spike.mpd (referències, determinants, terra i col·lisions Hub/Motor/Sensor).
const wheelCi = new Map([...wheelFiles.keys()].map(k => [k.toLowerCase().replace(/\\/g, '/'), k]));
const resolveWheel = name => {
  const k = name.toLowerCase().replace(/\\/g, '/');
  return wheelCi.get(k) || wheelCi.get('parts/' + k) || wheelCi.get('p/' + k) || null;
};
const wheelSubmodels = ['sinia.ldr', 'base.ldr', 'disc.ldr', 'cabina-1.ldr', 'cabina-2.ldr', 'cabina-3.ldr', 'cabina-4.ldr', 'cabina-5.ldr', 'cabina-6.ldr'];
for (const name of wheelSubmodels) {
  for (const line of wheelFiles.get(name)) {
    const s = line.trim().split(/\s+/);
    if (s[0] === '1' && s.length >= 15) {
      const m = s.slice(2, 14).map(Number);
      assert.ok(det3(m) > 0, `sinia ${name} (${s.slice(14).join(' ')}): determinant positiu obligatori`);
    }
  }
}
for (const [fname, flines] of wheelFiles) {
  for (const line of flines) {
    const s = line.trim().split(/\s+/);
    if (s[0] === '1' && s.length >= 15) {
      const ref = s.slice(14).join(' ');
      assert.ok(resolveWheel(ref), `sinia-spike.mpd: referència no resolta ${ref} dins ${fname}`);
    }
  }
}
const wheelPtsCache = new Map();
function getWheelPts(name, depth = 0) {
  const rk = resolveWheel(name);
  if (depth > 14 || !rk) return [];
  if (wheelPtsCache.has(rk)) return wheelPtsCache.get(rk);
  const pts = [];
  for (const line of wheelFiles.get(rk)) {
    const s = line.trim().split(/\s+/);
    if (s[0] === '1' && s.length >= 15) {
      const m = s.slice(2, 14).map(Number);
      for (const p of getWheelPts(s.slice(14).join(' '), depth + 1)) pts.push(transform(p, m));
    } else if ((s[0] === '3' || s[0] === '4') && s.length >= 11) {
      const n = s[0] === '3' ? 3 : 4;
      for (let k = 0; k < n; k++) pts.push([Number(s[2 + 3 * k]), Number(s[3 + 3 * k]), Number(s[4 + 3 * k])]);
    }
  }
  if (!pts.length) { wheelPtsCache.set(rk, []); return []; }
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), zs = pts.map(p => p[2]);
  const corners = [];
  for (const x of [Math.min(...xs), Math.max(...xs)])
    for (const y of [Math.min(...ys), Math.max(...ys)])
      for (const z of [Math.min(...zs), Math.max(...zs)]) corners.push([x, y, z]);
  wheelPtsCache.set(rk, corners);
  return corners;
}
function exactWheelMaxY(name, m = [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1], depth = 0) {
  const rk = resolveWheel(name);
  if (!rk || depth > 14) return -Infinity;
  let mx = -Infinity;
  for (const line of wheelFiles.get(rk)) {
    const s = line.trim().split(/\s+/);
    if (s[0] === '1' && s.length >= 15) {
      mx = Math.max(mx, exactWheelMaxY(s.slice(14).join(' '), mulM(m, s.slice(2, 14).map(Number)), depth + 1));
    } else if ((s[0] === '3' || s[0] === '4') && s.length >= 11) {
      const n = s[0] === '3' ? 3 : 4;
      for (let k = 0; k < n; k++) {
        mx = Math.max(mx, transform([Number(s[2 + 3 * k]), Number(s[3 + 3 * k]), Number(s[4 + 3 * k])], m)[1]);
      }
    }
  }
  return mx;
}
const wheelBaseMaxY = exactWheelMaxY('base.ldr');
assert.ok(Math.abs(wheelBaseMaxY) <= 0.5, `sinia base.ldr: ha de recolzar a terra (maxY=${wheelBaseMaxY})`);
const wheelKeyBoxes = new Map();
for (const line of wheelFiles.get('base.ldr')) {
  const s = line.trim().split(/\s+/);
  if (s[0] !== '1' || s.length < 15) continue;
  const ref = s.slice(14).join(' ');
  if (['45601c01.dat', '54696p01.dat', '37316.dat'].includes(ref)) {
    const m = s.slice(2, 14).map(Number);
    wheelKeyBoxes.set(ref, bbox(getWheelPts(ref).map(p => transform(p, m))));
  }
}
const [wHub, wMotor, wSensor] = ['45601c01.dat', '54696p01.dat', '37316.dat'].map(r => wheelKeyBoxes.get(r));
assert.ok(wHub && wMotor && wSensor, 'sinia base.ldr: falten Hub, Motor mitjà o Sensor de distància');
assert.equal(overlaps(wHub, wMotor), false, 'sinia base.ldr: Hub solapa amb Motor');
assert.equal(overlaps(wHub, wSensor), false, 'sinia base.ldr: Hub solapa amb Sensor');
assert.equal(overlaps(wMotor, wSensor), false, 'sinia base.ldr: Motor solapa amb Sensor');

const synthBounds = {
  '32526.dat':  { src: 'wheel', minX: -9.1, maxX: 49.1, minY: -10.1, maxY: 10.1, minZ: -9.1, maxZ: 89.1 },
  '39789.dat':  { src: 'wheel', minX: -40.1, maxX: 40.1, minY: -4.1, maxY: 24.1, minZ: -20.1, maxZ: 20.1 },
  '44375b.dat': { src: 'wheel', minX: -60.1, maxX: 60.1, minY: -4.1, maxY: 24.1, minZ: -60.1, maxZ: 60.1 },
  '48989.dat':  { src: 'wheel', minX: -29.1, maxX: 29.1, minY: -10.1, maxY: 10.1, minZ: -10.1, maxZ: 10.1 },
  '18651.dat':  { src: 'wheel', minX: -20.1, maxX: 40.1, minY: -11.0, maxY: 11.0, minZ: -11.0, maxZ: 11.0 },
  '3749.dat':   { src: 'wheel', minX: -20.1, maxX: 20.1, minY: -8.1, maxY: 8.1, minZ: -8.1, maxZ: 8.1 },
  '4032.dat':   { src: 'wheel', minX: -20.1, maxX: 20.1, minY: -4.1, maxY: 8.1, minZ: -20.1, maxZ: 20.1 },
  '3941.dat':   { src: 'main',  minX: -20.1, maxX: 20.1, minY: -4.1, maxY: 24.1, minZ: -20.1, maxZ: 20.1 },
};
for (const [partName, lim] of Object.entries(synthBounds)) {
  const b = bbox(lim.src === 'wheel' ? getWheelPts(partName) : getPts(partName));
  assert.ok(b.minX >= lim.minX && b.maxX <= lim.maxX, `${partName}: X fora de límits (${b.minX}..${b.maxX})`);
  assert.ok(b.minY >= lim.minY && b.maxY <= lim.maxY, `${partName}: Y fora de límits (${b.minY}..${b.maxY})`);
  assert.ok(b.minZ >= lim.minZ && b.maxZ <= lim.maxZ, `${partName}: Z fora de límits (${b.minZ}..${b.maxZ})`);
}

// 3. Tots els símbols importats des de viewer-r177.js han d'estar exportats pel bundle.
const threeBundle = fs.readFileSync(path.join(root, 'sim/vendor/three/viewer-r177.js'), 'utf8');
const exportMatch = threeBundle.match(/export\s*\{([^}]+)\}\s*;/);
assert.ok(exportMatch, 'viewer-r177.js ha de tindre bloc export');
const exported = new Set(exportMatch[1].split(',').map(item => item.trim().split(/\s+as\s+/).pop().trim()));
for (const file of ['sim/scene-view.js', 'sim/spike-models.js', 'sim/wheel-view.js', 'sim/codey-model.js', 'sim/spike-guide.js']) {
  const src = fs.readFileSync(path.join(root, file), 'utf8');
  const imp = src.match(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]*viewer-r177\.js[^'"]*['"]/);
  assert.ok(imp, `${file}: ha d’importar des de viewer-r177.js`);
  for (const sym of imp[1].split(',').map(s => s.trim()).filter(Boolean)) {
    assert.ok(exported.has(sym), `${file}: ${sym} no està exportat per viewer-r177.js`);
  }
}

// 4. Auditoria estricta d'inventari oficial SPIKE Prime 45678-1 per a tots 6 muntatges.
const SPIKE_45678_INVENTORY = {
  '37308': { total: 1 }, '37316': { total: 1 }, '37312': { total: 1 },
  '45601c01': { total: 1 }, '54675': { total: 1 }, '54696p01': { total: 2 },
  '39367p01': { total: 4 },
  '39369': { 14: 2 }, '39794': { 22: 2 }, '39793': { 0: 6, 22: 8 },
  '32278': { 0: 6 }, '41239': { 322: 4 }, '32525': { 22: 5 }, '40490': { 0: 5 },
  '32524': { 322: 7 }, '32316': { 22: 5 }, '32523': { 14: 8 }, '32271': { 14: 4 }, '32526': { 322: 5 },
  '32270': { 0: 3 }, '32498': { 0: 3 }, '32269': { 19: 3 }, '46372': { 71: 3 },
  '4185a': { 0: 2 }, '2815': { 0: 2 }, '44375b': { 47: 2 }, '14769p0e': { 15: 2 },
  '32062': { 4: 12 }, '4519': { 14: 10 }, '3705': { 0: 4 }, '3707': { 0: 6 }, '3713': { 71: 10 },
  '2780': { 0: 92 }, '6558': { 1: 14 }, '18651': { 0: 15 }, '3749': { 19: 30 },
  '48989': { 71: 12 }, '32184': { 15: 4 }, '32013': { 71: 5 },
  '39789': { 1: 3, 2: 3, 4: 3, 14: 3, 22: 3 }, '4032': { 322: 6 }, '3941': { 15: 6 }, '4282': { 22: 2 },
};

function auditModel45678(subMap, rootNames, label) {
  const counts = new Map();
  const walk = (name, parentCol) => {
    const lines = subMap.get(name);
    assert.ok(lines, `${label}: falta el submodel ${name}`);
    for (const raw of lines) {
      const s = raw.trim().split(/\s+/);
      if (s[0] !== '1' || s.length < 15) continue;
      const col = s[1] === '16' ? parentCol : s[1];
      const ref = s.slice(14).join(' ').toLowerCase();
      if (ref.endsWith('.ldr') && subMap.has(ref)) {
        walk(ref, col);
      } else {
        const id = ref.replace(/\.dat$/, '');
        if (!counts.has(id)) counts.set(id, {});
        const byCol = counts.get(id);
        byCol[col] = (byCol[col] || 0) + 1;
      }
    }
  };
  for (const r of rootNames) walk(r, '16');
  for (const [id, byCol] of counts) {
    const spec = SPIKE_45678_INVENTORY[id];
    assert.ok(spec, `${label}: peça fora del kit 45678-1 (${id})`);
    if (spec.total !== undefined) {
      const totalUsed = Object.values(byCol).reduce((a, b) => a + b, 0);
      assert.ok(totalUsed <= spec.total, `${label}: ${id} excedeix quantitat (${totalUsed} > ${spec.total})`);
    } else {
      for (const [c, q] of Object.entries(byCol)) {
        if (id === '39789' && c === '16' && q <= 1) continue; // palet.ldr amb color dinàmic del simulador
        const maxQ = spec[c] || 0;
        assert.ok(q <= maxQ, `${label}: ${id} color ${c} excedeix quantitat (${q} > ${maxQ})`);
      }
    }
  }
}

auditModel45678(wheelFiles, ['sinia.ldr'], 'sinia');
auditModel45678(files, ['bench.ldr'], 'bench');
auditModel45678(files, ['dial.ldr'], 'dial');
auditModel45678(files, ['claw.ldr'], 'claw');
auditModel45678(files, ['cart.ldr', 'cart-destination.ldr'], 'cart');
auditModel45678(files, ['sorter.ldr', 'palet.ldr'], 'sorter');

console.log('Models 3D SPIKE Prime: submodels, determinants, contacte a terra, absència de col·lisions, inventari 45678-1 i imports 3D verificats.');

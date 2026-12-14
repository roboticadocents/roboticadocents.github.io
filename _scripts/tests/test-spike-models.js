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
  'bench.ldr', 'bench-rotor.ldr', 'bench-object.ldr', 'bench-button.ldr',
  'centrifuge.ldr', 'centrifuge-arm.ldr', 'centrifuge-beam.ldr', 'centrifuge-capsule.ldr',
  'cart.ldr', 'cart-caster.ldr', 'cart-wheel-c.ldr', 'cart-wheel-d.ldr', 'cart-destination.ldr',
  'sorter.ldr', 'sorter-guardian.ldr',
  'airlock.ldr', 'airlock-door.ldr',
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
for (const model of ['bench.ldr', 'centrifuge.ldr', 'cart.ldr', 'sorter.ldr', 'cart-destination.ldr', 'palet.ldr']) {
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
      if (['54696p01.dat', '54675.dat', '37316.dat', '37308.dat', '37312.dat'].includes(item.ref)) {
        assert.equal(overlaps(hub.b, item.b), false, `${model}: hub.ldr solapa amb ${item.ref}`);
      }
    }
  }
  if (model === 'centrifuge.ldr') {
    const arm = boxes.find(x => x.ref === 'centrifuge-arm.ldr');
    const motor = boxes.find(x => x.ref === '54675.dat');
    const frame = boxes.find(x => x.ref === '39790.dat');
    const wheels = boxes.filter(x => x.ref === '39367p01.dat');
    assert.ok(arm && motor && frame, 'centrifuge: falten braç, motor 54675 o marc 39790');
    assert.equal(wheels.length, 4, 'centrifuge: 4 rodes horitzontals 39367p01');
    assert.equal(overlaps(frame.b, hub.b), false, 'centrifuge: marc 39790 solapa amb hub.ldr');
    for (let i = 0; i < wheels.length; i++) {
      assert.equal(overlaps(wheels[i].b, frame.b), false, `centrifuge: roda ${i} solapa amb marc 39790`);
      for (let j = i + 1; j < wheels.length; j++) {
        assert.equal(overlaps(wheels[i].b, wheels[j].b), false, `centrifuge: rodes ${i} i ${j} solapen`);
      }
    }
  }
  if (model === 'cart.ldr') {
    const frame7x11 = boxes.find(x => x.ref === '39794.dat');
    const rails = boxes.filter(x => x.ref === '32278.dat');
    const motors = boxes.filter(x => x.ref === '54696p01.dat');
    const sensorF = boxes.find(x => x.ref === '37316.dat');
    assert.ok(frame7x11 && sensorF, 'cart: falten marc 39794 o sensor distància 37316');
    for (const rail of rails) {
      assert.equal(overlaps(hub.b, rail.b), false, 'cart: hub.ldr solapa amb biga lateral 15M');
    }
    assert.equal(motors.length, 2, 'cart: 2 motors de tracció C i D');
    assert.equal(overlaps(motors[0].b, motors[1].b), false, 'cart: motors C i D solapen');
  }
  if (model === 'sorter.ldr') {
    const basePlate = boxes.find(x => x.ref === '39369.dat');
    const sideFrames = boxes.filter(x => x.ref === '39790.dat');
    const guardian = boxes.find(x => x.ref === 'sorter-guardian.ldr');
    assert.equal(sideFrames.length, 2, 'sorter: 2 marcs laterals blau cel (39790)');
    for (const frame of sideFrames) {
      assert.equal(overlaps(basePlate.b, frame.b), false, 'sorter: marc lateral 39790 solapa amb placa base 39369');
    }
    assert.ok(guardian, 'sorter: falta sorter-guardian.ldr');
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
const minPins = { 'bench.ldr': 17, 'centrifuge.ldr': 16, 'cart.ldr': 20, 'sorter.ldr': 20, 'airlock.ldr': 20 };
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
const stepCounts = { 'bench.ldr': 6, 'centrifuge.ldr': 5, 'cart.ldr': 6, 'sorter.ldr': 5, 'airlock.ldr': 7 };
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
assert.equal(countSteps(wheelFiles.get('disc.ldr')), 4, 'sinia disc.ldr: 4 passos');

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

// 2d. Regression checks against real 3D part-to-part clipping across all 6 models.
function flattenBoxes(subMap, ptFn, name, mat = [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1], owner = name, out = []) {
  for (const line of subMap.get(name)) {
    const s = line.trim().split(/\s+/);
    if (s[0] !== '1' || s.length < 15) continue;
    const ref = s.slice(14).join(' ');
    const m = mulM(mat, s.slice(2, 14).map(Number));
    if (ref.endsWith('.ldr') && subMap.has(ref)) {
      flattenBoxes(subMap, ptFn, ref, m, ref, out);
    } else {
      const pts = ptFn(ref).map(p => transform(p, m));
      if (pts.length) out.push({ owner, ref, m, b: bbox(pts) });
    }
  }
  return out;
}

const siniaFlat = flattenBoxes(wheelFiles, getWheelPts, 'sinia.ldr');
const siniaSpokes = siniaFlat.filter(x => x.owner === 'disc.ldr' && x.ref === '32524.dat');
const siniaCabBricks = siniaFlat.filter(x => x.owner.startsWith('cabina-') && x.ref === '39789.dat');
const siniaDish = siniaFlat.find(x => x.owner === 'disc.ldr' && x.ref === '44375b.dat');
const siniaStars = siniaFlat.filter(x => x.owner === 'disc.ldr' && x.ref === '32523.dat');
const siniaTile = siniaFlat.find(x => x.owner === 'disc.ldr' && x.ref === '14769p0e.dat');
for (const br of siniaCabBricks) {
  for (const sp of siniaSpokes) assert.equal(overlaps(br.b, sp.b), false, `sinia: ${br.owner} 39789 solapa amb radi 32524`);
  const cabPivot = siniaFlat.find(x => x.owner === br.owner && x.ref === '48989.dat');
  assert.equal(overlaps(br.b, cabPivot.b), false, `sinia: ${br.owner} 39789 solapa amb 48989`);
}
for (const st of siniaStars) assert.equal(overlaps(siniaDish.b, st.b), false, 'sinia: disc 44375b solapa amb anell groc 32523');
assert.ok(siniaTile.b.minZ >= siniaDish.m[2] - 0.1, 'sinia: rajola 14769p0e ha de seure damunt 44375b');
function getExactVerts(subMap, resolveFn, name, m, depth = 0, out = []) {
  const rk = resolveFn(name);
  if (depth > 14 || !rk) return out;
  for (const line of subMap.get(rk)) {
    const s = line.trim().split(/\s+/);
    if (s[0] === '1' && s.length >= 15) {
      getExactVerts(subMap, resolveFn, s.slice(14).join(' '), mulM(m, s.slice(2, 14).map(Number)), depth + 1, out);
    } else if ((s[0] === '3' || s[0] === '4') && s.length >= 11) {
      const n = s[0] === '3' ? 3 : 4;
      for (let k = 0; k < n; k++) out.push(transform([Number(s[2 + 3 * k]), Number(s[3 + 3 * k]), Number(s[4 + 3 * k])], m));
    }
  }
  return out;
}

const siniaTower = siniaFlat.find(x => x.owner === 'base.ldr' && x.ref === '32278.dat');
const siniaHubTopL = siniaFlat.find(x => x.owner === 'base.ldr' && x.ref === '32526.dat' && x.m[1] < -70);
assert.equal(overlaps(siniaHubTopL.b, wMotor), false, 'sinia: 32526 superior solapa amb motor');
const hubTopVertsInTower = getExactVerts(wheelFiles, resolveWheel, '32526.dat', siniaHubTopL.m).filter(p =>
  p[0] > siniaTower.b.minX + 0.2 && p[0] < siniaTower.b.maxX - 0.2 &&
  p[1] > siniaTower.b.minY + 0.2 && p[1] < siniaTower.b.maxY - 0.2 &&
  p[2] > siniaTower.b.minZ + 0.2 && p[2] < siniaTower.b.maxZ - 0.2
);
assert.equal(hubTopVertsInTower.length, 0, 'sinia: 32526 superior solapa amb torre 32278');

const benchFlat = flattenBoxes(files, getPts, 'bench.ldr');
const benchMotor = benchFlat.find(x => x.owner === 'bench.ldr' && x.ref === '54696p01.dat');
const benchBush = benchFlat.find(x => x.owner === 'bench-rotor.ldr' && x.ref === '3713.dat');
const benchArm = benchFlat.find(x => x.owner === 'bench-rotor.ldr' && x.ref === '40490.dat');
assert.equal(overlaps(benchMotor.b, benchArm.b), false, 'bench: 40490 solapa amb motor A');
assert.equal(overlaps(benchBush.b, benchArm.b), false, 'bench: casquet 3713 solapa amb 40490');

const centFlat = flattenBoxes(files, getPts, 'centrifuge.ldr');
const centMotor = centFlat.find(x => x.owner === 'centrifuge.ldr' && x.ref === '54675.dat');
const centAstro = centFlat.find(x => x.owner === 'centrifuge-capsule.ldr' && x.ref === 'astronaut.dat');
assert.ok(centMotor && centAstro, 'centrifuge: falten motor 54675 o minifigura astronaut.dat a la càpsula');
for (const part of centFlat.filter(x => (x.owner === 'centrifuge-beam.ldr' || x.owner === 'centrifuge-capsule.ldr') && !['2780.dat', '6558.dat', '3705.dat', '3749.dat'].includes(x.ref))) {
  assert.equal(overlaps(centMotor.b, part.b), false, `centrifuge: ${part.owner}:${part.ref} solapa amb motor 54675`);
}
for (const part of centFlat.filter(x => x.owner === 'centrifuge-capsule.ldr' && x.ref !== 'astronaut.dat')) {
  assert.equal(overlaps(centAstro.b, part.b), false, `centrifuge-capsule: astronaut.dat solapa amb ${part.ref}`);
}

const cartFlat = flattenBoxes(files, getPts, 'cart.ldr');
const cartFrame = cartFlat.find(x => x.owner === 'cart.ldr' && x.ref === '39794.dat');
const cartRails = cartFlat.filter(x => x.owner === 'cart.ldr' && x.ref === '32278.dat');
for (const wh of cartFlat.filter(x => x.ref === '39367p01.dat')) {
  assert.equal(overlaps(wh.b, cartFrame.b), false, `cart: roda ${wh.owner} solapa amb marc 39794`);
  for (const r of cartRails) assert.equal(overlaps(wh.b, r.b), false, `cart: roda ${wh.owner} solapa amb biga 32278`);
}
const casterHolder = cartFlat.find(x => x.owner === 'cart-caster.ldr' && x.ref === '39370.dat');
const casterBall = cartFlat.find(x => x.owner === 'cart-caster.ldr' && x.ref === '52629.dat');
assert.ok(casterHolder && casterBall, 'cart-caster: falten 39370.dat o 52629.dat');
assert.ok(Math.abs(casterBall.b.maxY) <= 0.5, `cart-caster: bola 52629 ha de tocar terra (maxY=${casterBall.b.maxY})`);

const sorterFlat = flattenBoxes(files, getPts, 'sorter.ldr');
const sorterMotorE = sorterFlat.find(x => x.owner === 'sorter.ldr' && x.ref === '54696p01.dat');
const sorterGear36 = sorterFlat.find(x => x.owner === 'sorter.ldr' && x.ref === '32498.dat');
const sorterForce = sorterFlat.find(x => x.owner === 'sorter.ldr' && x.ref === '37312.dat');
assert.equal(overlaps(sorterMotorE.b, sorterGear36.b), false, 'sorter: corona 32498 solapa amb motor E');
assert.equal(overlaps(sorterMotorE.b, sorterForce.b), false, 'sorter: sensor força B solapa amb motor E');
const sorterHub = sorterFlat.find(x => x.owner === 'hub.ldr' && x.ref === '45601c01.dat');
const sorterColor = sorterFlat.find(x => x.owner === 'sorter-guardian.ldr' && x.ref === '37308.dat');
assert.ok(sorterHub && sorterColor, 'sorter: falten Hub o Sensor de color A al guardià');
assert.equal(overlaps(sorterHub.b, sorterColor.b), false, 'sorter: sensor 37308 solapa amb Hub vertical');
assert.ok(sorterColor.b.minY < sorterHub.b.minY, 'sorter: sensor de color 37308 ha de coronar el guardià');

// 2e. Auditories globals estrictes de col·lisions (sòlid-sòlid i passador/eix-passador/eix) en tots els 8 models.
const CONN_PARTS = new Set(['2780.dat', '6558.dat', '3705.dat', '3707.dat', '32062.dat', '18651.dat', '3749.dat', '4519.dat']);
function assertNoGlobalCollisions(subMap, ptFn, resolveFn, rootName) {
  const flat = flattenBoxes(subMap, ptFn, rootName);
  const vsCache = new Map();
  const vertsOf = item => {
    if (!vsCache.has(item)) vsCache.set(item, getExactVerts(subMap, resolveFn, item.ref, item.m));
    return vsCache.get(item);
  };
  for (let i = 0; i < flat.length; i++) {
    for (let j = i + 1; j < flat.length; j++) {
      const a = flat[i], b = flat[j];
      const ca = CONN_PARTS.has(a.ref), cb = CONN_PARTS.has(b.ref);
      if (ca !== cb) continue;
      if (!overlaps(a.b, b.b, -0.4)) continue;
      if (!ca && !cb) {
        const dy = Math.min(a.b.maxY, b.b.maxY) - Math.max(a.b.minY, b.b.minY);
        const dz = Math.min(a.b.maxZ, b.b.maxZ) - Math.max(a.b.minZ, b.b.minZ);
        const studCompatible = new Set(['39789.dat', '3941.dat', '4282.dat']);
        if (studCompatible.has(a.ref) && studCompatible.has(b.ref) && Math.min(dy, dz) <= 1.7) continue;
        if (((a.ref === '44375b.dat' && b.ref === '3941.dat') || (b.ref === '44375b.dat' && a.ref === '3941.dat')) && dz <= 9.0) continue;
        if ((a.ref === '44375b.dat' && b.ref === '14769p0e.dat') || (b.ref === '44375b.dat' && a.ref === '14769p0e.dat')) continue;
        if ((a.ref === '4032.dat' && b.ref === '14769p0e.dat') || (b.ref === '4032.dat' && a.ref === '14769p0e.dat')) continue;
        if (((a.ref === '37312.dat' && b.ref === '4032.dat') || (b.ref === '37312.dat' && a.ref === '4032.dat'))
          && (Math.min(a.b.maxZ, b.b.maxZ) - Math.max(a.b.minZ, b.b.minZ)) <= 4.2) continue;
        if ((a.ref === '32270.dat' || a.ref === '32498.dat') && (b.ref === '32270.dat' || b.ref === '32498.dat')) continue;
        if ((a.ref === '4185a.dat' && b.ref === '2815.dat') || (b.ref === '4185a.dat' && a.ref === '2815.dat')) continue;
        if ((a.ref === '39370.dat' && b.ref === '52629.dat') || (b.ref === '39370.dat' && a.ref === '52629.dat')) continue;
        const isRound2x2 = r => r === '3941.dat' || r === '4032.dat';
        if (isRound2x2(a.ref) || isRound2x2(b.ref)) {
          const round = isRound2x2(a.ref) ? a : b;
          const other = round === a ? b : a;
          if (Math.abs(round.m[10]) > 0.35) {
            const cx = (round.b.minX + round.b.maxX) / 2, cy = (round.b.minY + round.b.maxY) / 2;
            if (!vertsOf(other).some(p => Math.hypot(p[0] - cx, p[1] - cy) < 7.8 && p[2] > round.b.minZ + 0.2 && p[2] < round.b.maxZ - 0.2)) continue;
          }
        }
        const isAngledOrConcave = r => r === '32271.dat' || r === '32526.dat' || r === '32524.dat' || r === '32523.dat' || r === '39790.dat' || r === '39370.dat';
        const aExact = isAngledOrConcave(a.ref) ? bbox(vertsOf(a)) : a.b;
        const bExact = isAngledOrConcave(b.ref) ? bbox(vertsOf(b)) : b.b;
        if (!overlaps(aExact, bExact, -0.4)) continue;
        const inBox = (vs, box) => vs.filter(p => p[0] > box.minX + 0.2 && p[0] < box.maxX - 0.2 && p[1] > box.minY + 0.2 && p[1] < box.maxY - 0.2 && p[2] > box.minZ + 0.2 && p[2] < box.maxZ - 0.2).length;
        if (isAngledOrConcave(a.ref) && inBox(vertsOf(a), bExact) === 0) continue;
        if (isAngledOrConcave(b.ref) && inBox(vertsOf(b), aExact) === 0) continue;
        assert.fail(`${rootName}: col·lisió sòlida entre ${a.owner}:${a.ref} i ${b.owner}:${b.ref}`);
      } else {
        const axA = [a.m[3], a.m[6], a.m[9]], axB = [b.m[3], b.m[6], b.m[9]];
        const lenA = Math.hypot(...axA) || 1, lenB = Math.hypot(...axB) || 1;
        const uA = axA.map(v => v / lenA), uB = axB.map(v => v / lenB);
        const parallel = Math.abs(uA[0] * uB[0] + uA[1] * uB[1] + uA[2] * uB[2]) > 0.99;
        if (parallel) {
          const d = [b.m[0] - a.m[0], b.m[1] - a.m[1], b.m[2] - a.m[2]];
          const proj = d[0] * uA[0] + d[1] * uA[1] + d[2] * uA[2];
          const perpDist = Math.hypot(d[0] - proj * uA[0], d[1] - proj * uA[1], d[2] - proj * uA[2]);
          if (perpDist >= 6.4) continue; // adjacent parallel pins/axles on 1M grid don't touch diagonally
        }
        assert.fail(`${rootName}: col·lisió de connectors/eixos entre ${a.owner}:${a.ref} i ${b.owner}:${b.ref}`);
      }
    }
  }
}
assertNoGlobalCollisions(wheelFiles, getWheelPts, resolveWheel, 'sinia.ldr');
for (const m of ['bench.ldr', 'centrifuge.ldr', 'cart.ldr', 'cart-destination.ldr', 'sorter.ldr', 'palet.ldr', 'airlock.ldr']) {
  assertNoGlobalCollisions(files, getPts, resolve, m);
}

const synthBounds = {
  '32526.dat':  { src: 'wheel', minX: -9.1, maxX: 49.1, minY: -10.1, maxY: 10.1, minZ: -9.1, maxZ: 89.1 },
  '39789.dat':  { src: 'wheel', minX: -40.1, maxX: 40.1, minY: -4.1, maxY: 24.1, minZ: -20.1, maxZ: 20.1 },
  '44375b.dat': { src: 'wheel', minX: -60.1, maxX: 60.1, minY: -4.1, maxY: 24.1, minZ: -60.1, maxZ: 60.1 },
  '48989.dat':  { src: 'wheel', minX: -29.1, maxX: 29.1, minY: -10.1, maxY: 10.1, minZ: -10.1, maxZ: 10.1 },
  '18651.dat':  { src: 'wheel', minX: -20.1, maxX: 40.1, minY: -11.0, maxY: 11.0, minZ: -11.0, maxZ: 11.0 },
  '3749.dat':   { src: 'wheel', minX: -20.1, maxX: 20.1, minY: -8.1, maxY: 8.1, minZ: -8.1, maxZ: 8.1 },
  '3941.dat':   { src: 'main',  minX: -20.1, maxX: 20.1, minY: -4.1, maxY: 24.1, minZ: -20.1, maxZ: 20.1 },
  '37312.dat':  { src: 'main',  minX: -30.1, maxX: 30.1, minY: -29.1, maxY: 29.1, minZ: -56.1, maxZ: 10.1 },
  '4032.dat':   { src: 'main',  minX: -20.1, maxX: 20.1, minY: -4.1, maxY: 8.1, minZ: -20.1, maxZ: 20.1 },
  '39790.dat':  { src: 'main',  minX: -110.1, maxX: 110.1, minY: -10.1, maxY: 10.1, minZ: -150.1, maxZ: 150.1 },
  '64179.dat':  { src: 'main',  minX: -50.1, maxX: 50.1, minY: -10.1, maxY: 10.1, minZ: -70.1, maxZ: 70.1 },
  '15458.dat':  { src: 'main',  minX: -110.1, maxX: 110.1, minY: -10.1, maxY: 10.1, minZ: -30.1, maxZ: 30.1 },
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
for (const file of ['sim/scene-view.js', 'sim/spike-models.js', 'sim/wheel-view.js', 'sim/codey-model.js', 'sim/spike-guide.js', 'sim/spike-cables.js']) {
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
  '39369': { 14: 2 }, '39790': { 322: 2 }, '39794': { 22: 2 }, '64179': { 0: 2 }, '15458': { 0: 2 }, '39793': { 0: 6, 22: 8 },
  '32278': { 0: 6 }, '41239': { 322: 4 }, '32525': { 22: 5 }, '40490': { 0: 5 },
  '32524': { 322: 7 }, '32316': { 22: 5 }, '32523': { 14: 8 }, '32271': { 14: 4 }, '32526': { 322: 5 },
  '32270': { 0: 3 }, '32498': { 0: 3 }, '32269': { 19: 3 }, '46372': { 71: 3 },
  '4185a': { 0: 2 }, '2815': { 0: 2 }, '44375b': { 47: 2 }, '14769p0e': { 15: 2 },
  '32062': { 4: 12 }, '4519': { 14: 10 }, '3705': { 0: 4 }, '3707': { 0: 6 }, '3713': { 71: 10 },
  '2780': { 0: 92 }, '6558': { 1: 14 }, '18651': { 0: 15 }, '3749': { 19: 30 },
  '48989': { 71: 12 }, '32184': { 15: 4 }, '32013': { 71: 5 }, '39370': { 322: 1 }, '52629': { 15: 1 },
  '39789': { 1: 3, 2: 3, 4: 3, 14: 3, 22: 3 }, '4032': { 322: 6 }, '3941': { 15: 6 }, '4282': { 22: 2 },
  'astronaut': { total: 2 },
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
auditModel45678(files, ['centrifuge.ldr'], 'centrifuge');
auditModel45678(files, ['cart.ldr', 'cart-destination.ldr'], 'cart');
auditModel45678(files, ['sorter.ldr', 'palet.ldr'], 'sorter');
auditModel45678(files, ['airlock.ldr'], 'airlock');

console.log('Models 3D SPIKE Prime: submodels, determinants, contacte a terra, absència de col·lisions, inventari 45678-1 i imports 3D verificats.');

import {
  BufferGeometry, Float32BufferAttribute, BoxGeometry, CanvasTexture,
  Group, Mesh, MeshStandardMaterial, SRGBColorSpace, Vector3,
} from './vendor/three/viewer-r177.js?v=3';

const SEGMENTS = 38;
const RIBBON_HALF_W = 1.65;
const RIBBON_HALF_T = 0.44;
const DOUBLE_SIDE = 2;

let cachedWireTexture = null;
function getWireTexture() {
  if (cachedWireTexture) return cachedWireTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e5ebf1';
  ctx.fillRect(0, 0, 64, 16);
  // 6 conductors separated by crisp subtle grooves across U (width)
  for (let i = 1; i < 6; i++) {
    const x = Math.round((i * 64) / 6);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x - 1, 0, 2, 16);
  }
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 2, 16);
  ctx.fillRect(62, 0, 2, 16);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  cachedWireTexture = tex;
  return tex;
}

function makeStyleMaterials(style) {
  const wireTex = getWireTexture();
  if (style === 'highlight') {
    return {
      ribbon: new MeshStandardMaterial({
        map: wireTex,
        color: '#bae6fd',
        emissive: '#0284c7',
        emissiveIntensity: 0.22,
        roughness: 0.42,
        metalness: 0.05,
        side: DOUBLE_SIDE,
      }),
      plugBody: new MeshStandardMaterial({
        color: '#f8fafc',
        emissive: '#0ea5e9',
        emissiveIntensity: 0.14,
        roughness: 0.32,
        metalness: 0.05,
      }),
      plugBoot: new MeshStandardMaterial({
        color: '#0891b2',
        emissive: '#06b6d4',
        emissiveIntensity: 0.22,
        roughness: 0.35,
        metalness: 0.08,
      }),
    };
  }
  if (style === 'dimmed') {
    return {
      ribbon: new MeshStandardMaterial({
        map: wireTex,
        color: '#cbd5e1',
        roughness: 0.85,
        metalness: 0,
        side: DOUBLE_SIDE,
      }),
      plugBody: new MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.85, metalness: 0 }),
      plugBoot: new MeshStandardMaterial({ color: '#94a3b8', roughness: 0.85, metalness: 0 }),
    };
  }
  return {
    ribbon: new MeshStandardMaterial({
      map: wireTex,
      color: '#edf2f7',
      roughness: 0.48,
      metalness: 0.04,
      side: DOUBLE_SIDE,
    }),
    plugBody: new MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35, metalness: 0.05 }),
    plugBoot: new MeshStandardMaterial({ color: '#475569', roughness: 0.45, metalness: 0.08 }),
  };
}

function catmullRomPoint(p0, p1, p2, p3, t, out) {
  const t2 = t * t;
  const t3 = t2 * t;
  out.set(
    0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
    0.5 * ((2 * p1.z) + (-p0.z + p2.z) * t + (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 + (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3),
  );
  return out;
}

function sampleSpline(rawPoints, segments = SEGMENTS) {
  const pts = rawPoints.map(p => (p instanceof Vector3 ? p : new Vector3(p[0], p[1], p[2])));
  const totalSegs = pts.length - 1;
  const result = [];
  for (let i = 0; i <= segments; i++) {
    const u = (i / segments) * totalSegs;
    const idx = Math.min(totalSegs - 1, Math.floor(u));
    const localT = u - idx;
    const p0 = pts[Math.max(0, idx - 1)];
    const p1 = pts[idx];
    const p2 = pts[idx + 1];
    const p3 = pts[Math.min(totalSegs, idx + 2)];
    result.push(catmullRomPoint(p0, p1, p2, p3, localT, new Vector3()));
  }
  return result;
}

function buildRibbonBuffers(samples, geometry = null) {
  const n = samples.length;
  const tangents = samples.map((_, i) => {
    const prev = samples[Math.max(0, i - 1)];
    const next = samples[Math.min(n - 1, i + 1)];
    const d = new Vector3().subVectors(next, prev);
    return d.lengthSq() > 1e-8 ? d.normalize() : new Vector3(0, 0, 1);
  });

  // Initial up normal orthogonal to first tangent, preferring LDraw -Y (world up)
  const upRef = Math.abs(tangents[0].y) < 0.85 ? new Vector3(0, -1, 0) : new Vector3(1, 0, 0);
  let binormal = new Vector3().crossVectors(tangents[0], upRef).normalize();
  let normal = new Vector3().crossVectors(binormal, tangents[0]).normalize();

  const rings = [];
  for (let i = 0; i < n; i++) {
    const t = tangents[i];
    if (i > 0) {
      // Parallel transport step to prevent twisting
      normal = normal.clone().sub(t.clone().multiplyScalar(normal.dot(t)));
      if (normal.lengthSq() < 1e-6) {
        const alt = Math.abs(t.y) < 0.85 ? new Vector3(0, -1, 0) : new Vector3(1, 0, 0);
        normal.crossVectors(alt, t);
      }
      normal.normalize();
      binormal = new Vector3().crossVectors(t, normal).normalize();
    }
    const c = samples[i];
    const wx = binormal.x * RIBBON_HALF_W, wy = binormal.y * RIBBON_HALF_W, wz = binormal.z * RIBBON_HALF_W;
    const tx = normal.x * RIBBON_HALF_T, ty = normal.y * RIBBON_HALF_T, tz = normal.z * RIBBON_HALF_T;
    rings.push({
      p: [
        [c.x - wx + tx, c.y - wy + ty, c.z - wz + tz], // top-left
        [c.x + wx + tx, c.y + wy + ty, c.z + wz + tz], // top-right
        [c.x + wx - tx, c.y + wy - ty, c.z + wz - tz], // bottom-right
        [c.x - wx - tx, c.y - wy - ty, c.z - wz - tz], // bottom-left
      ],
      u: [0, 1, 1, 0],
      n: [
        [normal.x, normal.y, normal.z],
        [binormal.x, binormal.y, binormal.z],
        [-normal.x, -normal.y, -normal.z],
        [-binormal.x, -binormal.y, -binormal.z],
      ],
    });
  }

  // 4 ribbon faces * 2 tris * 3 verts per segment + 2 end caps (2 tris * 3 each)
  const positions = [];
  const normals = [];
  const uvs = [];
  const pushVert = (v, nrm, u, w) => {
    positions.push(v[0], v[1], v[2]);
    normals.push(nrm[0], nrm[1], nrm[2]);
    uvs.push(u, w);
  };

  for (let i = 0; i < n - 1; i++) {
    const r0 = rings[i], r1 = rings[i + 1];
    const w0 = i / (n - 1), w1 = (i + 1) / (n - 1);
    for (let f = 0; f < 4; f++) {
      const fNext = (f + 1) & 3;
      const a = r0.p[f], b = r0.p[fNext], c = r1.p[fNext], d = r1.p[f];
      const uA = f === 0 || f === 2 ? r0.u[f] : 0;
      const uB = f === 0 || f === 2 ? r0.u[fNext] : 1;
      const nrm = r0.n[f];
      pushVert(a, nrm, uA, w0);
      pushVert(b, nrm, uB, w0);
      pushVert(c, nrm, uB, w1);
      pushVert(a, nrm, uA, w0);
      pushVert(c, nrm, uB, w1);
      pushVert(d, nrm, uA, w1);
    }
  }
  // End caps
  for (const [ring, tDir] of [[rings[0], tangents[0].clone().negate()], [rings[n - 1], tangents[n - 1]]]) {
    const nrm = [tDir.x, tDir.y, tDir.z];
    pushVert(ring.p[0], nrm, 0, 0);
    pushVert(ring.p[1], nrm, 1, 0);
    pushVert(ring.p[2], nrm, 1, 1);
    pushVert(ring.p[0], nrm, 0, 0);
    pushVert(ring.p[2], nrm, 1, 1);
    pushVert(ring.p[3], nrm, 0, 1);
  }

  const geo = geometry || new BufferGeometry();
  const posAttr = geo.getAttribute('position');
  if (posAttr && posAttr.count * 3 === positions.length) {
    posAttr.array.set(positions);
    posAttr.needsUpdate = true;
    const normAttr = geo.getAttribute('normal');
    normAttr.array.set(normals);
    normAttr.needsUpdate = true;
  } else {
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  }
  geo.computeBoundingSphere();
  return geo;
}

function orientPlug(plug, port, portDir) {
  const pos = port instanceof Vector3 ? port : new Vector3(port[0], port[1], port[2]);
  const dir = portDir instanceof Vector3 ? portDir : new Vector3(portDir[0], portDir[1], portDir[2]);
  plug.position.copy(pos);
  if (Math.abs(dir.y) > 0.9) plug.up.set(0, 0, 1);
  else plug.up.set(0, 1, 0);
  plug.lookAt(pos.clone().add(dir));
}

function createPlugMesh(port, portDir, mats) {
  const plug = new Group();
  const body = new Mesh(new BoxGeometry(5.2, 4.2, 5.2), mats.plugBody);
  body.position.set(0, 0, 0.8); // extends [-1.8..+3.4] along portDir: seated nicely into socket
  const boot = new Mesh(new BoxGeometry(4.2, 2.4, 2.8), mats.plugBoot);
  boot.position.set(0, 0, 4.4);
  const latch = new Mesh(new BoxGeometry(3.0, 0.8, 2.2), mats.plugBoot);
  latch.position.set(0, -2.2, 1.4);
  plug.add(body, boot, latch);
  orientPlug(plug, port, portDir);
  return plug;
}

function buildCablePoints(spec, stub = spec.stub, stubDir = spec.stubDir, port = spec.port, portDir = spec.portDir) {
  const s = new Vector3(stub[0], stub[1], stub[2]);
  const sd = new Vector3(stubDir[0], stubDir[1], stubDir[2]).normalize();
  const p = new Vector3(port[0], port[1], port[2]);
  const pd = new Vector3(portDir[0], portDir[1], portDir[2]).normalize();
  const pts = [
    s,
    s.clone().addScaledVector(sd, 6.5),
    ...spec.mids.map(m => new Vector3(m[0], m[1], m[2])),
    p.clone().addScaledVector(pd, 9.5),
    p.clone().addScaledVector(pd, 4.2),
  ];
  return pts;
}

// LDraw coordinates (scale 0.4) before scene flip/mirror.
// stepIdx matches GUIDE_STEPS indices (0-based).
const CABLE_SPECS = {
  bench: [
    {
      id: 'bench-A', portLabel: 'Port A', stepIdx: 2,
      stub: [24, -20, 41.2], stubDir: [0, 0, 1],
      mids: [[24, -20, 52], [-26, -24, 54], [-84, -30, 44], [-86, -35.2, 18]],
      port: [-75.6, -35.2, 16], portDir: [-1, 0, 0],
    },
    {
      id: 'bench-D', portLabel: 'Port D', stepIdx: 5,
      stub: [54.8, -14.4, 0], stubDir: [-1, 0, 0],
      mids: [[42, -14.4, 2], [28, -18, 16], [2, -28, 14], [-10, -35.2, 0]],
      port: [-20.4, -35.2, 0], portDir: [1, 0, 0],
    },
    {
      id: 'bench-B', portLabel: 'Port B', stepIdx: 6,
      stub: [-8, -20, -28], stubDir: [0, 0, 1],
      mids: [[-8, -20, -14], [-8, -24, 6], [-8, -35.2, 16]],
      port: [-20.4, -35.2, 16], portDir: [1, 0, 0],
    },
  ],
  centrifuge: [
    {
      id: 'centrifuge-D', portLabel: 'Port D', stepIdx: 3,
      stub: [0, -60.4, 56.8], stubDir: [0, 0, 1],
      mids: [[0, -60.4, 67], [38, -58, 56], [46, -52, 24], [40, -49.2, 0]],
      port: [27.6, -49.2, 0], portDir: [1, 0, 0],
    },
  ],
  cart: [
    {
      id: 'cart-C', portLabel: 'Port C', stepIdx: 1, attach: 'cart',
      stub: [-41.2, -28, 16], stubDir: [-1, 0, 0],
      mids: [[-54, -28, 22], [-58, -36, 42], [-34, -64, 44], [-18, -67.2, 40]],
      port: [-16, -67.2, 27.6], portDir: [0, 0, 1],
    },
    {
      id: 'cart-D', portLabel: 'Port D', stepIdx: 1, attach: 'cart',
      stub: [-41.2, -28, -16], stubDir: [-1, 0, 0],
      mids: [[-54, -28, -22], [-58, -36, -42], [-34, -64, -44], [-18, -67.2, -40]],
      port: [-16, -67.2, -27.6], portDir: [0, 0, -1],
    },
    {
      id: 'cart-F', portLabel: 'Port F', stepIdx: 6, attach: 'cart',
      stub: [22.8, -108, 5.6], stubDir: [-1, 0, 0],
      mids: [[8, -108, 2], [-18, -96, -24], [-34, -76, -40], [-32, -67.2, -38]],
      port: [-32, -67.2, -27.6], portDir: [0, 0, -1],
    },
  ],
  sorter: [
    {
      id: 'sorter-A', portLabel: 'Port A', stepIdx: 3, attach: 'sorter-guardian', inGuardianSub: true,
      // Local to sorter-guardian.ldr (world inside sorter.ldr adds [0, -48, 8])
      stub: [0, -116, 1.2], stubDir: [0, 0, 1],
      mids: [[0, -116, 12], [-24, -108, 12], [-38, -86, 4], [-37, -68, -11.2]],
      port: [-27.6, -68, -11.2], portDir: [-1, 0, 0],
    },
    {
      id: 'sorter-E', portLabel: 'Port E', stepIdx: 4, dynamic: 'sorter-port',
      stub: [0, -20, 65.2], stubDir: [0, 0, 1],
      mids: [[0, -20, 76], [-44, -46, 56], [-40, -80, 16]],
      port: [-27.6, -84, -3.2], portDir: [-1, 0, 0],
      localPort: [-27.6, -36, -11.2], localPortDir: [-1, 0, 0],
      pivot: [0, -48, 8],
    },
    {
      id: 'sorter-B', portLabel: 'Port B', stepIdx: 5, dynamic: 'sorter-port',
      stub: [0, -20, -52], stubDir: [0, 0, 1],
      mids: [[0, -20, -42], [44, -32, -36], [46, -88, -18]],
      port: [27.6, -116, -3.2], portDir: [1, 0, 0],
      localPort: [27.6, -68, -11.2], localPortDir: [1, 0, 0],
      pivot: [0, -48, 8],
    },
  ],
  airlock: [
    {
      id: 'airlock-A', portLabel: 'Port A', stepIdx: 3,
      stub: [-64, -108, 1.2], stubDir: [0, 0, 1],
      mids: [[-64, -108, 18], [-56, -114, 64], [-22, -116, 94], [16, -115.2, 94]],
      port: [16, -115.2, 83.6], portDir: [0, 0, 1],
    },
    {
      id: 'airlock-F', portLabel: 'Port F', stepIdx: 3,
      stub: [64, -108, 1.2], stubDir: [0, 0, 1],
      mids: [[64, -108, 14], [36, -114, 16], [-16, -115.2, 18]],
      port: [-16, -115.2, 28.4], portDir: [0, 0, -1],
    },
    {
      id: 'airlock-D', portLabel: 'Port D', stepIdx: 5, dynamic: 'airlock-stub',
      stub: [0, -30.4, -78.8], stubDir: [0, 0, 1],
      localStub: [0, 77.6, -22.8], localStubDir: [0, 0, 1],
      pivot: [0, -108, -56],
      mids: [[0, -54, -84], [0, -118, -40], [0, -118, 16]],
      port: [0, -115.2, 28.4], portDir: [0, 0, -1],
    },
    {
      id: 'airlock-B', portLabel: 'Port B', stepIdx: 6,
      stub: [-80, -20, -20], stubDir: [0, 0, 1],
      mids: [[-80, -20, -4], [-98, -58, 12], [-60, -118, 14], [16, -115.2, 16]],
      port: [16, -115.2, 28.4], portDir: [0, 0, -1],
    },
    {
      id: 'airlock-C', portLabel: 'Port C', stepIdx: 7,
      stub: [80, -20, -22.8], stubDir: [0, 0, 1],
      mids: [[80, -20, -4], [98, -58, 42], [56, -118, 92], [0, -115.2, 92]],
      port: [0, -115.2, 83.6], portDir: [0, 0, 1],
    },
  ],
  wheel: [
    {
      id: 'wheel-F', portLabel: 'Port F', stepIdx: 2,
      stub: [0, -74.8, -68], stubDir: [0, 1, 0],
      mids: [[0, -64, -76], [18, -78, -72], [16, -74, -59.2]],
      port: [16, -63.6, -59.2], portDir: [0, -1, 0],
    },
    {
      id: 'wheel-D', portLabel: 'Port D', stepIdx: 4,
      stub: [-54.8, -46.4, -40], stubDir: [1, 0, 0],
      mids: [[-42, -46.4, -40], [-32, -76, -56], [-6, -78, -59.2], [0, -74, -59.2]],
      port: [0, -63.6, -59.2], portDir: [0, -1, 0],
    },
  ],
};

function offsetSpec(spec, [dx, dy, dz]) {
  const shift = v => [v[0] + dx, v[1] + dy, v[2] + dz];
  return {
    ...spec,
    stub: shift(spec.stub),
    mids: spec.mids.map(shift),
    port: shift(spec.port),
  };
}

function createCableMesh(spec, style = 'normal') {
  const mats = makeStyleMaterials(style);
  const pts = buildCablePoints(spec);
  const geo = buildRibbonBuffers(sampleSpline(pts));
  const ribbon = new Mesh(geo, mats.ribbon);
  const plug = createPlugMesh(spec.port, spec.portDir, mats);
  const group = new Group();
  group.name = `cable-${spec.id}`;
  group.add(ribbon, plug);
  return {
    group,
    updateDynamic(stub, stubDir, port, portDir, midsOverride = null) {
      const nextPts = buildCablePoints(
        midsOverride ? { ...spec, mids: midsOverride } : spec,
        stub, stubDir, port, portDir,
      );
      buildRibbonBuffers(sampleSpline(nextPts), geo);
      orientPlug(plug, port, portDir);
    },
  };
}

function rotateY(p, pivot, angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const dx = p[0] - pivot[0], dz = p[2] - pivot[2];
  return [pivot[0] + dx * c + dz * s, p[1], pivot[2] - dx * s + dz * c];
}

function rotateX(p, pivot, angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const dy = p[1] - pivot[1], dz = p[2] - pivot[2];
  return [p[0], pivot[1] + dy * c - dz * s, pivot[2] + dy * s + dz * c];
}

export function buildSimulatorCables(modelKey, parts = {}) {
  const specs = CABLE_SPECS[modelKey] || [];
  const rootGroup = new Group();
  rootGroup.name = 'spike-cables';
  const updaters = [];

  for (const spec of specs) {
    const item = createCableMesh(spec, 'normal');
    if (spec.attach === 'cart' && parts.platform) {
      parts.platform.add(item.group);
    } else if (spec.attach === 'sorter-guardian' && parts.guardian) {
      parts.guardian.add(item.group);
    } else {
      rootGroup.add(item.group);
    }

    if (spec.dynamic === 'sorter-port' && parts.guardian) {
      updaters.push(() => {
        const ang = parts.guardian.rotation.y;
        const lp = spec.localPort, lpd = spec.localPortDir;
        const port = rotateY([spec.pivot[0] + lp[0], spec.pivot[1] + lp[1], spec.pivot[2] + lp[2]], spec.pivot, ang);
        const portDir = rotateY(lpd, [0, 0, 0], ang);
        item.updateDynamic(spec.stub, spec.stubDir, port, portDir);
      });
    } else if (spec.dynamic === 'airlock-stub' && parts.door) {
      updaters.push(() => {
        const ang = parts.door.rotation.x;
        const ls = spec.localStub, lsd = spec.localStubDir;
        const stub = rotateX([spec.pivot[0] + ls[0], spec.pivot[1] + ls[1], spec.pivot[2] + ls[2]], spec.pivot, ang);
        const stubDir = rotateX(lsd, [0, 0, 0], ang);
        const flexMid = rotateX([0, -54, -84], spec.pivot, ang);
        item.updateDynamic(stub, stubDir, spec.port, spec.portDir, [flexMid, ...spec.mids.slice(1)]);
      });
    }
  }

  if (parts.model) parts.model.add(rootGroup);
  return {
    group: rootGroup,
    update() {
      for (const fn of updaters) fn();
    },
  };
}

export function buildGuideCables(modelKey, stepIndex, { isWheel = false, isSub = false, subFile = '' } = {}) {
  const specs = CABLE_SPECS[modelKey] || [];
  const prevRaw = new Group();
  const newRaw = new Group();
  const portBadges = [];

  for (const rawSpec of specs) {
    if (isSub) {
      if (!rawSpec.inGuardianSub || subFile !== 'sorter-guardian.ldr') continue;
    } else if (rawSpec.stepIdx > stepIndex) {
      continue;
    }

    const spec = (!isSub && rawSpec.inGuardianSub)
      ? offsetSpec(rawSpec, [0, -48, 8])
      : rawSpec;

    const isCurrentStep = isSub ? Boolean(rawSpec.inGuardianSub) : rawSpec.stepIdx === stepIndex;
    const style = isCurrentStep ? 'highlight' : 'normal';
    const built = createCableMesh(spec, style);

    if (isCurrentStep) {
      newRaw.add(built.group);
      const ax = spec.port[0] + spec.portDir[0] * 10;
      const ay = spec.port[1] + spec.portDir[1] * 10;
      const az = spec.port[2] + spec.portDir[2] * 10;
      // Convert LDraw coords to world coords used by wrapper in spike-guide.js
      const worldPos = isWheel
        ? new Vector3(ax, -ay + 12, az)
        : new Vector3(ax, -ay + 12, -az);
      portBadges.push({ label: spec.portLabel, pos: worldPos });
    } else {
      prevRaw.add(built.group);
    }
  }

  const orient = g => {
    if (!g.children.length) return null;
    const w = new Group();
    if (isWheel) g.scale.y = -1;
    else g.rotation.x = Math.PI;
    w.add(g);
    return w;
  };

  return { prevGroup: orient(prevRaw), newGroup: orient(newRaw), portBadges };
}

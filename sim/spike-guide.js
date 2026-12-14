import {
  Scene, Color, AmbientLight, DirectionalLight, OrthographicCamera, OrbitControls,
  WebGLRenderer, Spherical, Vector3, Group, Mesh, BoxGeometry, MeshBasicMaterial,
  GridHelper, CanvasTexture, Sprite, SpriteMaterial, LDrawLoader, LDrawConditionalLineMaterial
} from './vendor/three/viewer-r177.js?v=3';
import { buildGuideCables } from './spike-cables.js?v=3';

const isEs = document.documentElement.lang === 'es';
const T = (ca, es) => (isEs ? es : ca);

const MODELS = [
  {
    key: 'centrifuge', anchor: 'entrenament-astronautes', project: 'centrifuge', source: 'main', root: 'centrifuge.ldr',
    label: T('Entrenament d’astronautes', 'Entrenamiento de astronautas'),
    pdfUrl: 'https://portal.edu.gva.es/escola40/wp-content/uploads/sites/2024/2026/12/0072_E40_SPIKE_PRI_Entrenamiento_de_astronautas.pdf',
    pdfLabel: T('Guia original (PDF · Escola 4.0)', 'Guía original (PDF · Escola 4.0)'),
  },
  {
    key: 'wheel', anchor: 'sinia', project: 'wheel', source: 'wheel', root: 'sinia.ldr',
    label: T('Sínia de sis cabines', 'Noria de seis cabinas'),
    pdfUrl: 'https://blog.naver.com/subeen40/223212140282',
    pdfLabel: T('Guia original (subeen40)', 'Guía original (subeen40)'),
  },
  {
    key: 'cart', anchor: 'carreto', project: 'cart', source: 'main', root: 'cart.ldr',
    label: T('Base motriu SPIKE Prime', 'Base motriz SPIKE Prime'),
    pdfUrl: 'https://assets.education.lego.com/v3/assets/blt293eea581807678a/blt06873e1b438a0d7e/5ec8e66f033ad5045f4c79a6/driving-base-bi-pdf-book1of1.pdf',
    pdfLabel: T('Guia original (PDF · LEGO Education)', 'Guía original (PDF · LEGO Education)'),
  },
  {
    key: 'sorter', anchor: 'classificador', project: 'sorter', source: 'main', root: 'sorter.ldr',
    label: T('El guardià del magatzem de peces', 'El guardián del almacén de piezas'),
    pdfUrl: 'https://portal.edu.gva.es/escola40/wp-content/uploads/sites/2024/2026/12/0124_E40_SPIKE_El_guardian_del_almacen_de_piezas.pdf',
    pdfLabel: T('Guia original (PDF · Escola 4.0)', 'Guía original (PDF · Escola 4.0)'),
  },
  {
    key: 'airlock', anchor: 'comporta-espacial', project: 'airlock', source: 'main', root: 'airlock.ldr',
    label: T('Comporta espacial', 'Compuerta espacial'),
    pdfUrl: 'https://portal.edu.gva.es/escola40/wp-content/uploads/sites/2024/2026/12/0079_E40_SPIKE_PRI_Compuertas_espaciales.pdf',
    pdfLabel: T('Guia original (PDF · Escola 4.0)', 'Guía original (PDF · Escola 4.0)'),
  },
  {
    key: 'bench', anchor: 'banc', project: '', source: 'main', root: 'bench.ldr',
    label: T('Banc de proves', 'Banco de pruebas'),
    pdfUrl: 'https://education.lego.com/v3/assets/blt293eea581807678a/blt28cad37f1f002fd3/5f8801b982eaa522ca601c89/le_spike_prime_element_overview.pdf',
    pdfLabel: T('Inventari de peces (PDF · LEGO)', 'Inventario de piezas (PDF · LEGO)'),
  },
];

// Passos 1 a 1 amb les llistes HTML de _templates/pages/spike-build-page.js
const GUIDE_STEPS = {
  centrifuge: [
    { kind: 'main', idx: 0, cam: 'top-angle', drop: [0, 34, 0] },
    { kind: 'main', idx: 1, cam: 'front-right', drop: [0, 34, 0] },
    { kind: 'main', idx: 2, cam: 'front-right', drop: [0, 34, 0] },
    { kind: 'main', idx: 3, cam: 'front-close', drop: [0, 34, 0], ports: ['Port D'] },
    { kind: 'sub', subs: ['centrifuge-beam.ldr'], subQty: 1, cam: 'sub-iso', ca: 'Submuntatge · Braç giratori doble', es: 'Submontaje · Brazo giratorio doble' },
    { kind: 'sub', subs: ['centrifuge-capsule.ldr'], subQty: 1, cam: 'sub-iso', ca: 'Submuntatge · Càpsula de l’astronauta', es: 'Submontaje · Cápsula del astronauta' },
    { kind: 'main', idx: 4, cam: 'top-front', drop: [0, 34, 0], attachSub: { refs: ['centrifuge-arm.ldr'], qty: 1, ca: 'Braç giratori i càpsula muntats al rotor D', es: 'Brazo giratorio y cápsula montados en el rotor D' } },
  ],
  wheel: [
    { kind: 'wheel-base', idx: 0, cam: 'wheel-front', drop: [0, 34, 0] },
    { kind: 'wheel-base', idx: 1, cam: 'wheel-rear', drop: [0, 34, 0] },
    { kind: 'wheel-base', idx: 2, cam: 'wheel-rear', drop: [28, 0, 0], ports: ['Port F'] },
    { kind: 'wheel-base', idx: 3, cam: 'wheel-side', drop: [0, 34, 0] },
    { kind: 'wheel-base', idx: 4, cam: 'wheel-front', drop: [-28, 0, 0], ports: ['Port D'] },
    { kind: 'wheel-disc', idx: 0, cam: 'wheel-front', drop: [0, 0, 26] },
    { kind: 'wheel-disc', idx: 1, cam: 'wheel-front', drop: [0, 0, 26] },
    { kind: 'wheel-disc', idx: 2, cam: 'wheel-front', drop: [0, 0, 26] },
    { kind: 'sub', subs: ['cabina-1.ldr'], subQty: 6, cam: 'sub-iso', ca: 'Submuntatge · Cabina (×6)', es: 'Submontaje · Cabina (×6)' },
    { kind: 'wheel-cabins', cam: 'wheel-front', drop: [0, 0, 26], attachSub: { refs: ['cabina-1.ldr', 'cabina-2.ldr', 'cabina-3.ldr', 'cabina-4.ldr', 'cabina-5.ldr', 'cabina-6.ldr'], qty: 6, ca: 'Sis cabines penjades', es: 'Seis cabinas colgadas' } },
  ],
  cart: [
    { kind: 'main', idx: 0, cam: 'front-right', drop: [0, 24, 0], ports: ['Port C', 'Port D'] },
    { kind: 'main', idx: 1, cam: 'top-front', drop: [0, 34, 0], ports: ['Port C', 'Port D'] },
    { kind: 'sub', subs: ['cart-caster.ldr'], subQty: 1, cam: 'sub-iso', ca: 'Submuntatge · Roda boja esfèrica posterior', es: 'Submontaje · Rueda loca esférica trasera' },
    { kind: 'main', idx: 2, cam: 'rear-low', drop: [0, -24, 0], attachSub: { refs: ['cart-caster.ldr'], qty: 1, ca: 'Roda boja esfèrica muntada', es: 'Rueda loca esférica montada' } },
    { kind: 'main', idx: 3, cam: 'front-right', drop: [0, 0, 24] },
    { kind: 'main', idx: 4, cam: 'front-right', drop: [0, 0, 24] },
    { kind: 'main', idx: 5, cam: 'front-close', drop: [0, 34, 0], ports: ['Port F'] },
    { kind: 'sub', subs: ['cart-destination.ldr'], subQty: 1, standalone: true, cam: 'front-right', ca: 'Element independent · Suport d’obstacle', es: 'Elemento independiente · Soporte de obstáculo' },
  ],
  sorter: [
    { kind: 'main', idx: 0, cam: 'top-angle', drop: [0, 34, 0] },
    { kind: 'main', idx: 1, cam: 'front-right', drop: [0, 34, 0] },
    { kind: 'main', idx: 2, cam: 'front-close', drop: [0, 34, 0], ports: ['Port E'] },
    { kind: 'sub', subs: ['sorter-guardian.ldr'], subQty: 1, cam: 'sub-iso', ports: ['Port A'], ca: 'Submuntatge · Cos del guardià', es: 'Submontaje · Cuerpo del guardián' },
    { kind: 'main', idx: 3, cam: 'front-right', drop: [0, 34, 0], ports: ['Port E'], attachSub: { refs: ['sorter-guardian.ldr'], qty: 1, ca: 'Cos del guardià muntat', es: 'Cuerpo del guardián montado' } },
    { kind: 'main', idx: 4, cam: 'front-close', drop: [0, 34, 0], ports: ['Port B'] },
  ],
  bench: [
    { kind: 'main', idx: 0, cam: 'top-angle', drop: [0, 34, 0] },
    { kind: 'main', idx: 1, cam: 'front-right', drop: [0, 34, 0] },
    { kind: 'main', idx: 2, cam: 'front-close', drop: [0, 34, 0], ports: ['Port A'] },
    { kind: 'sub', subs: ['bench-rotor.ldr'], subQty: 1, cam: 'sub-iso', ca: 'Submuntatge · Braç indicador', es: 'Submontaje · Brazo indicador' },
    { kind: 'main', idx: 3, cam: 'top-front', drop: [0, 34, 0], attachSub: { refs: ['bench-rotor.ldr'], qty: 1, ca: 'Braç indicador muntat', es: 'Brazo indicador montado' } },
    { kind: 'main', idx: 4, cam: 'front-right', drop: [0, 34, 0], ports: ['Port D'] },
    { kind: 'main', idx: 5, cam: 'front-close', drop: [0, 34, 0], ports: ['Port B'] },
  ],
  airlock: [
    { kind: 'main', idx: 0, cam: 'top-angle', drop: [0, 34, 0] },
    { kind: 'main', idx: 1, cam: 'front-right', drop: [0, 34, 0] },
    { kind: 'main', idx: 2, cam: 'top-front', drop: [0, 34, 0] },
    { kind: 'main', idx: 3, cam: 'front-right', drop: [0, 34, 0], ports: ['Port A', 'Port F'] },
    { kind: 'sub', subs: ['airlock-door.ldr'], subQty: 1, cam: 'sub-iso', ports: ['Port D'], ca: 'Submuntatge · Fulla de la comporta', es: 'Submontaje · Hoja de la compuerta' },
    { kind: 'main', idx: 4, cam: 'front-right', drop: [0, 34, 0], ports: ['Port D'], attachSub: { refs: ['airlock-door.ldr'], qty: 1, ca: 'Fulla de la comporta muntada', es: 'Hoja de la compuerta montada' } },
    { kind: 'main', idx: 5, cam: 'front-close', drop: [0, 34, 0], ports: ['Port B'] },
    { kind: 'main', idx: 6, cam: 'front-right', drop: [0, 34, 0], ports: ['Port C'] },
  ],
};

const CAM_PRESETS = {
  'front-right': { dir: [0.52, 0.48, 0.85], zoom: 1.05 },
  'front-close': { dir: [0.46, 0.44, 0.88], zoom: 1.32 },
  'top-angle': { dir: [0.35, 0.88, 0.58], zoom: 1.1 },
  'top-front': { dir: [0.22, 0.78, 0.72], zoom: 1.15 },
  'rear-right': { dir: [0.58, 0.44, -0.82], zoom: 1.12 },
  'rear-close': { dir: [0.48, 0.42, -0.86], zoom: 1.32 },
  'rear-low': { dir: [-0.72, 0.22, 0.68], zoom: 1.24 },
  'sub-iso': { dir: [0.64, 0.48, 0.72], zoom: 1.05 },
  'wheel-front': { dir: [0.45, 0.24, 0.92], zoom: 1.05 },
  'wheel-rear': { dir: [-0.55, 0.32, -0.85], zoom: 1.16 },
  'wheel-side': { dir: [0.88, 0.32, -0.42], zoom: 1.16 },
  front: { dir: [0.32, 0.34, 0.94], zoom: 1.1 },
  back: { dir: [-0.32, 0.34, -0.94], zoom: 1.1 },
  side: { dir: [0.94, 0.34, 0.22], zoom: 1.1 },
};

const PART_SPECS = {
  '45601c01.dat': { name: T('Hub gran SPIKE Prime', 'Hub grande SPIKE Prime'), dim: 'Hub 6 ports' },
  '54696p01.dat': { name: T('Motor angular mitjà', 'Motor angular mediano'), dim: T('Motor M', 'Motor M') },
  '54675.dat': { name: T('Motor angular gran', 'Motor angular grande'), dim: T('Motor L', 'Motor L') },
  '37316.dat': { name: T('Sensor de distància', 'Sensor de distancia'), dim: T('Distància', 'Distancia') },
  '37312.dat': { name: T('Sensor de força', 'Sensor de fuerza'), dim: T('Força', 'Fuerza') },
  '37308.dat': { name: T('Sensor de color', 'Sensor de color'), dim: 'Color' },
  '39369.dat': { name: T('Placa base Technic', 'Placa base Technic'), dim: '11×19' },
  '39790.dat': { name: T('Marc Technic', 'Marco Technic'), dim: '11×15' },
  '39794.dat': { name: T('Marc Technic', 'Marco Technic'), dim: '7×11' },
  '64179.dat': { name: T('Marc Technic', 'Marco Technic'), dim: '5×7' },
  '15458.dat': { name: T('Panell Technic', 'Panel Technic'), dim: '3×11' },
  '39793.dat': { name: T('Connector Technic', 'Conector Technic'), dim: '3×3' },
  '32278.dat': { name: T('Biga Technic', 'Viga Technic'), dim: '15M' },
  '41239.dat': { name: T('Biga Technic', 'Viga Technic'), dim: '13M' },
  '32525.dat': { name: T('Biga Technic', 'Viga Technic'), dim: '11M' },
  '40490.dat': { name: T('Biga Technic', 'Viga Technic'), dim: '9M' },
  '32524.dat': { name: T('Biga Technic', 'Viga Technic'), dim: '7M' },
  '32316.dat': { name: T('Biga Technic', 'Viga Technic'), dim: '5M' },
  '32523.dat': { name: T('Biga Technic', 'Viga Technic'), dim: '3M' },
  '32271.dat': { name: T('Biga corba Technic', 'Viga curva Technic'), dim: '3×7' },
  '32526.dat': { name: T('Biga en L Technic', 'Viga en L Technic'), dim: '3×5' },
  '2905.dat': { name: T('Triangle Technic', 'Triángulo Technic'), dim: '3×5' },
  '32498.dat': { name: T('Corona dentada', 'Corona dentada'), dim: '36T' },
  '3648b.dat': { name: T('Engranatge recte', 'Engranaje recto'), dim: '24T' },
  '32270.dat': { name: T('Engranatge doble cònic', 'Engranaje doble cónico'), dim: '12T' },
  '6589.dat': { name: T('Engranatge cònic', 'Engranaje cónico'), dim: '12T' },
  '4716.dat': { name: T('Vis sense fi', 'Tornillo sin fin'), dim: 'Worm' },
  '39367p01.dat': { name: T('Roda gran', 'Rueda grande'), dim: '56 mm' },
  '39370.dat': { name: T('Suport de roda boja esfèrica', 'Soporte de rueda loca esférica'), dim: '5×3' },
  '52629.dat': { name: T('Bola de roda boja', 'Bola de rueda loca'), dim: '19 mm' },
  '4185a.dat': { name: T('Polia petita', 'Polea pequeña'), dim: '22 mm' },
  '2815.dat': { name: T('Pneumàtic petit', 'Neumático pequeño'), dim: '24 mm' },
  '44375b.dat': { name: T('Disc giratori transparent', 'Disco giratorio transparente'), dim: '6×6' },
  '3960.dat': { name: T('Disc giratori', 'Disco giratorio'), dim: '4×4' },
  '3737.dat': { name: T('Eix Technic', 'Eje Technic'), dim: '10M' },
  '3707.dat': { name: T('Eix Technic', 'Eje Technic'), dim: '8M' },
  '3706.dat': { name: T('Eix Technic', 'Eje Technic'), dim: '6M' },
  '3705.dat': { name: T('Eix Technic', 'Eje Technic'), dim: '4M' },
  '4519.dat': { name: T('Eix Technic', 'Eje Technic'), dim: '3M' },
  '32062.dat': { name: T('Eix Technic', 'Eje Technic'), dim: '2M' },
  '3713.dat': { name: T('Casquet Technic', 'Casquillo Technic'), dim: '1M' },
  '4265c.dat': { name: T('Mig casquet Technic', 'Medio casquillo Technic'), dim: '0,5M' },
  '2780.dat': { name: T('Passador amb fricció', 'Pasador con fricción'), dim: '2M' },
  '6558.dat': { name: T('Passador llarg', 'Pasador largo'), dim: '3M' },
  '18651.dat': { name: T('Eix 2M amb passador fricció', 'Eje 2M con pasador fricción'), dim: '2M + 1M' },
  '3749.dat': { name: T('Passador-eix sense fricció', 'Pasador-eje sin fricción'), dim: '1M + 1M' },
  '48989.dat': { name: T('Connector perpendicular 3M', 'Conector perpendicular 3M'), dim: '3M' },
  '32184.dat': { name: T('Connector perpendicular', 'Conector perpendicular'), dim: '3M' },
  '32013.dat': { name: T('Connector d’angle', 'Conector de ángulo'), dim: '#1' },
  '39789.dat': { name: T('Maó Technic amb forats d’eix', 'Ladrillo Technic con agujeros de eje'), dim: '2×4' },
  '4032.dat': { name: T('Placa rodona amb forat d’eix', 'Placa redonda con agujero de eje'), dim: '2×2' },
  '3941.dat': { name: T('Maó rodó amb forat d’eix', 'Ladrillo redondo con agujero de eje'), dim: '2×2' },
  '3701.dat': { name: T('Maó Technic', 'Ladrillo Technic'), dim: '1×4' },
  '14769p0e.dat': { name: T('Rajola rodona', 'Baldosa redonda'), dim: '2×2' },
  '3001.dat': { name: T('Maó clàssic', 'Ladrillo clásico'), dim: '2×4' },
  '3003.dat': { name: T('Maó clàssic', 'Ladrillo clásico'), dim: '2×2' },
  '3010.dat': { name: T('Maó clàssic', 'Ladrillo clásico'), dim: '1×4' },
  '3020.dat': { name: T('Placa', 'Placa'), dim: '2×4' },
  '3022.dat': { name: T('Placa', 'Placa'), dim: '2×2' },
  '4282.dat': { name: T('Placa llarga', 'Placa larga'), dim: '2×16' },
  'astronaut.dat': { name: T('Minifigura SPIKE Prime', 'Minifigura SPIKE Prime'), dim: 'Astronauta' },
};

const COLOR_SWATCH = {
  0: ['#1B2A34', T('Negre', 'Negro')],
  1: ['#1E5AA8', T('Blau', 'Azul')],
  2: ['#00852B', T('Verd', 'Verde')],
  4: ['#B40000', T('Roig', 'Rojo')],
  14: ['#FAC80A', T('Groc', 'Amarillo')],
  15: ['#F4F4F4', T('Blanc', 'Blanco')],
  16: ['#E2E8F0', T('Estàndard', 'Estándar')],
  19: ['#E4CD9E', T('Beix', 'Beige')],
  22: ['#671F81', T('Magenta', 'Magenta')],
  25: ['#D67923', T('Taronja', 'Naranja')],
  47: ['#E2E8F0', T('Transparent', 'Transparente')],
  71: ['#969696', T('Gris clar', 'Gris claro')],
  72: ['#646464', T('Gris fosc', 'Gris oscuro')],
  322: ['#68C3E2', T('Blau cel', 'Azul celeste')],
};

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

function buildCaseIndex(files) {
  const map = new Map();
  for (const key of files.keys()) {
    map.set(key.toLowerCase().replace(/\\/g, '/'), key);
  }
  return map;
}

function resolveRef(ci, ref) {
  const clean = ref.toLowerCase().replace(/\\/g, '/');
  return ci.get(clean) || ci.get(`parts/${clean}`) || ci.get(`p/${clean}`) || ci.get(`parts/s/${clean}`) || ci.get(`s/${clean}`) || null;
}

function collectDepsMPD(files, ci, startRef, out = new Map(), depth = 0) {
  if (depth > 16) return out;
  const key = resolveRef(ci, startRef);
  if (!key || out.has(key)) return out;
  const lines = files.get(key) || [];
  out.set(key, lines);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('1 ')) continue;
    const s = trimmed.split(/\s+/);
    if (s.length >= 15) collectDepsMPD(files, ci, s.slice(14).join(' '), out, depth + 1);
  }
  return out;
}

function splitSteps(lines) {
  const steps = [];
  let current = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === '0 STEP') {
      if (current.length) { steps.push(current); current = []; }
    } else if (trimmed.startsWith('1 ')) {
      current.push(line);
    }
  }
  if (current.length) steps.push(current);
  return steps.length ? steps : [lines.filter(l => l.trim().startsWith('1 '))];
}

function collectParts(files, lines, parentColor = 16, out = new Map(), excludeSubs = null, scale = 1) {
  for (const line of lines) {
    const s = line.trim().split(/\s+/);
    if (s[0] !== '1' || s.length < 15) continue;
    let color = Number(s[1]);
    if (color === 16) color = parentColor;
    const ref = s.slice(14).join(' ');
    const lower = ref.toLowerCase();
    if (excludeSubs && excludeSubs.has(ref)) continue;
    if (lower.endsWith('.ldr') && files.has(ref)) {
      collectParts(files, files.get(ref), color, out, excludeSubs, scale);
    } else {
      const key = `${lower}|${color}`;
      const existing = out.get(key) || { part: lower, color, count: 0 };
      existing.count += scale;
      out.set(key, existing);
    }
  }
  return out;
}

function makeSubSource(subLines, files, rawText, fallbackMarker) {
  const placement = subLines.length === 2
    ? [`1 16 -12 0 0 1 0 0 0 1 0 0 0 1 ${subLines[0]}`, `1 16 12 0 0 1 0 0 0 1 0 0 0 1 ${subLines[1]}`]
    : [`1 16 0 0 0 1 0 0 0 1 0 0 0 1 ${subLines[0]}`];
  const allSubs = [];
  const seen = new Set();
  const addSub = name => {
    if (seen.has(name) || !files.has(name)) return;
    seen.add(name);
    allSubs.push(name);
    for (const line of files.get(name)) {
      const s = line.trim().split(/\s+/);
      const ref = s[0] === '1' && s.length >= 15 ? s.slice(14).join(' ') : '';
      if (ref.toLowerCase().endsWith('.ldr')) addSub(ref);
    }
  };
  subLines.forEach(addSub);
  const defs = allSubs.map(name => `0 FILE ${name}\n${files.get(name).join('\n')}`).join('\n');
  return `0 FILE sub-scene.ldr\n${placement.join('\n')}\n${defs}\n${rawText.slice(rawText.indexOf(fallbackMarker))}`;
}

function buildStepsForModel(spec, mainFiles, wheelFiles) {
  const plan = GUIDE_STEPS[spec.key] || [];
  if (spec.source === 'wheel') {
    const baseSteps = splitSteps(wheelFiles.get('base.ldr') || []);
    const discSteps = splitSteps(wheelFiles.get('disc.ldr') || []);
    const siniaLines = (wheelFiles.get('sinia.ldr') || []).filter(l => l.trim().startsWith('1 '));
    const discPlacement = siniaLines.find(l => l.includes('disc.ldr'));
    const cabinPlacements = siniaLines.filter(l => /cabina-\d\.ldr/.test(l));
    const wheelMarker = '0 FILE cabina-1.ldr';

    const assembleWheel = (baseL, discL, cabinL) => rawWheel => {
      const hasAny = baseL.length || discL.length || cabinL.length;
      if (!hasAny) return '';
      const lines = ['0 FILE sinia-step.ldr'];
      if (baseL.length) lines.push('1 16 0 0 0 1 0 0 0 1 0 0 0 1 step-base.ldr');
      if (discL.length && discPlacement) lines.push(discPlacement.replace('disc.ldr', 'step-disc.ldr'));
      for (const c of cabinL) lines.push(c);
      lines.push('0 FILE step-base.ldr', ...baseL, '0 FILE step-disc.ldr', ...discL);
      return `${lines.join('\n')}\n${rawWheel.slice(rawWheel.indexOf(wheelMarker))}`;
    };

    return plan.map((def, index) => {
      if (def.kind === 'sub') {
        const subMap = collectParts(wheelFiles, wheelFiles.get(def.subs[0]) || [], 16, new Map(), null, def.subQty || 1);
        return {
          index,
          mode: 'sub',
          subQty: def.subQty || 1,
          subLabel: T(def.ca, def.es),
          standalone: Boolean(def.standalone),
          cam: def.cam,
          drop: [0, 0, 0],
          ports: [],
          attachSub: null,
          parts: [...subMap.values()],
          bomParts: [],
          buildPrevSource: () => '',
          buildNewSource: rawWheel => makeSubSource(def.subs, wheelFiles, rawWheel, '0 FILE 45601c01.dat'),
        };
      }

      let prevBase = [], prevDisc = [], newBase = [], newDisc = [], newCabins = [];
      let rawPartLines = [];
      if (def.kind === 'wheel-base') {
        prevBase = baseSteps.slice(0, def.idx).flat();
        newBase = baseSteps[def.idx] || [];
        rawPartLines = newBase;
      } else if (def.kind === 'wheel-disc') {
        prevBase = baseSteps.flat();
        prevDisc = discSteps.slice(0, def.idx).flat();
        newDisc = discSteps[def.idx] || [];
        rawPartLines = newDisc;
      } else if (def.kind === 'wheel-cabins') {
        prevBase = baseSteps.flat();
        prevDisc = discSteps.slice(0, 3).flat();
        newDisc = discSteps[3] || [];
        newCabins = cabinPlacements;
        rawPartLines = [...cabinPlacements, ...newDisc];
      }

      const bomParts = [...collectParts(wheelFiles, rawPartLines).values()];
      const exclude = def.attachSub ? new Set(def.attachSub.refs) : null;
      const parts = [...collectParts(wheelFiles, rawPartLines, 16, new Map(), exclude).values()];

      return {
        index,
        mode: 'main',
        subQty: 0,
        subLabel: '',
        standalone: false,
        cam: def.cam,
        drop: def.drop || [0, 34, 0],
        ports: def.ports || [],
        attachSub: def.attachSub || null,
        parts,
        bomParts,
        buildPrevSource: assembleWheel(prevBase, prevDisc, []),
        buildNewSource: assembleWheel(newBase, newDisc, newCabins),
      };
    });
  }

  const rawSteps = splitSteps(mainFiles.get(spec.root) || []);
  const mainMarker = '0 FILE 45601c01.dat';
  const wrapMain = rootLines => rawMain => {
    if (!rootLines.length) return '';
    const submodels = [];
    for (const [name, content] of mainFiles.entries()) {
      if (!name.endsWith('.ldr')) continue;
      if (name === spec.root) submodels.push(`0 FILE ${spec.root}`, ...rootLines);
      else submodels.push(`0 FILE ${name}`, ...content);
    }
    return `0 FILE step-scene.ldr\n1 16 0 0 0 1 0 0 0 1 0 0 0 1 ${spec.root}\n${submodels.join('\n')}\n${rawMain.slice(rawMain.indexOf(mainMarker))}`;
  };

  return plan.map((def, index) => {
    if (def.kind === 'sub') {
      const combined = new Map();
      const qtyScale = def.subs.length === 1 ? (def.subQty || 1) : 1;
      for (const s of def.subs) collectParts(mainFiles, mainFiles.get(s) || [], 16, combined, null, qtyScale);
      const list = [...combined.values()];
      return {
        index,
        mode: 'sub',
        subFile: def.subs[0] || '',
        subQty: def.subQty || 1,
        subLabel: T(def.ca, def.es),
        standalone: Boolean(def.standalone),
        cam: def.cam,
        drop: [0, 0, 0],
        ports: def.ports || [],
        attachSub: null,
        parts: list,
        bomParts: def.standalone ? list : [],
        buildPrevSource: () => '',
        buildNewSource: rawMain => makeSubSource(def.subs, mainFiles, rawMain, mainMarker),
      };
    }

    const prevLines = rawSteps.slice(0, def.idx).flat();
    const newLines = rawSteps[def.idx] || [];
    const bomParts = [...collectParts(mainFiles, newLines).values()];
    const exclude = def.attachSub ? new Set(def.attachSub.refs) : null;
    const parts = [...collectParts(mainFiles, newLines, 16, new Map(), exclude).values()];

    return {
      index,
      mode: 'main',
      subQty: 0,
      subLabel: '',
      standalone: false,
      cam: def.cam,
      drop: def.drop || [0, 34, 0],
      ports: def.ports || [],
      attachSub: def.attachSub || null,
      parts,
      bomParts,
      buildPrevSource: wrapMain(prevLines),
      buildNewSource: wrapMain(newLines),
    };
  });
}

function getBoundsData(group) {
  group.updateMatrixWorld(true);
  const pts = [];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  group.traverse(node => {
    if (!node.geometry) return;
    node.geometry.computeBoundingBox();
    const { min, max } = node.geometry.boundingBox;
    for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) {
      const p = new Vector3(x, y, z).applyMatrix4(node.matrixWorld);
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
      minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
    }
  });
  if (!Number.isFinite(minX)) return { bounds: [], target: new Vector3(0, 30, 0), floorY: 0, minX: 0, maxX: 0, minY: 0, maxY: 60, minZ: 0, maxZ: 0 };
  for (const x of [minX, maxX]) for (const y of [minY, maxY]) for (const z of [minZ, maxZ]) pts.push(new Vector3(x, y, z));
  return {
    bounds: pts,
    target: new Vector3((minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2),
    floorY: minY,
    minX, maxX, minY, maxY, minZ, maxZ,
  };
}

function dimObject(group, muted) {
  const ghostFill = new Color(0xe4edf7);
  const ghostEdge = new Color(0x94a3b8);
  group.traverse(node => {
    if (!node.material) return;
    if (!node.userData._origMat) node.userData._origMat = node.material;
    if (!muted) {
      node.material = node.userData._origMat;
      return;
    }
    const base = node.userData._origMat;
    if (Array.isArray(base)) {
      node.material = base.map(m => {
        const clone = m.clone();
        if (clone.color) clone.color.lerp(node.isMesh ? ghostFill : ghostEdge, 0.58);
        if (typeof clone.roughness === 'number') clone.roughness = 0.9;
        return clone;
      });
    } else {
      const clone = base.clone();
      if (clone.color) clone.color.lerp(node.isMesh ? ghostFill : ghostEdge, 0.58);
      if (typeof clone.roughness === 'number') clone.roughness = 0.9;
      node.material = clone;
    }
  });
}

function createPortBadge(label) {
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 68;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0891b2';
  ctx.beginPath();
  ctx.roundRect(6, 6, 188, 56, 28);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 100, 35);
  const texture = new CanvasTexture(canvas);
  const sprite = new Sprite(new SpriteMaterial({ map: texture, depthTest: false }));
  sprite.scale.set(42, 14.3, 1);
  sprite.renderOrder = 10;
  return sprite;
}

function createThumbRenderer(loader, mainFiles, wheelFiles) {
  const mainCI = buildCaseIndex(mainFiles);
  const wheelCI = buildCaseIndex(wheelFiles);
  let renderer = null;
  let scene = null;
  let camera = null;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 96;
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true });
    if (gl) {
      renderer = new WebGLRenderer({ canvas, context: gl, alpha: true });
      renderer.setClearColor(0x000000, 0);
      renderer.setSize(96, 96, false);
      scene = new Scene();
      const key = new DirectionalLight(0xffffff, 2.0);
      key.position.set(120, 200, 160);
      const fill = new DirectionalLight(0xeef6ff, 0.9);
      fill.position.set(-140, 100, -120);
      scene.add(key, fill, new AmbientLight(0xffffff, 1.25));
      camera = new OrthographicCamera(-1, 1, 1, -1, 1, 1000);
    }
  } catch {
    renderer = null;
  }

  const cache = new Map();
  let queue = Promise.resolve();

  async function renderOne(part, color, source) {
    const key = `${source}|${part}|${color}`;
    if (cache.has(key)) return cache.get(key);
    if (!renderer) return '';
    const files = source === 'wheel' ? wheelFiles : mainFiles;
    const ci = source === 'wheel' ? wheelCI : mainCI;
    const deps = collectDepsMPD(files, ci, part);
    if (!deps.size) return '';
    const defText = [...deps.entries()].map(([name, lines]) => `0 FILE ${name}\n${lines.join('\n')}`).join('\n');
    const src = `0 FILE thumb.ldr\n1 ${color} 0 0 0 0.4 0 0 0 0.4 0 0 0 0.4 ${part}\n${defText}`;
    const parsed = await new Promise((resolve, reject) => loader.parse(src, resolve, reject));
    const holder = new Group();
    parsed.rotation.x = Math.PI;
    holder.add(parsed);
    const b = getBoundsData(holder);
    holder.position.sub(b.target);
    scene.add(holder);

    camera.position.set(160, 125, 175);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld(true);
    const inv = camera.quaternion.clone().invert();
    let extent = 6;
    const pt = new Vector3();
    for (const p of b.bounds) {
      pt.copy(p).sub(b.target).applyQuaternion(inv);
      extent = Math.max(extent, Math.abs(pt.x), Math.abs(pt.y));
    }
    camera.top = extent * 1.28;
    camera.bottom = -camera.top;
    camera.right = camera.top;
    camera.left = -camera.top;
    camera.updateProjectionMatrix();

    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/png');
    scene.remove(holder);
    cache.set(key, url);
    return url;
  }

  return {
    request(part, color, source, onDone) {
      const key = `${source}|${part}|${color}`;
      if (cache.has(key)) { onDone(cache.get(key)); return; }
      queue = queue.then(async () => {
        try {
          const url = await renderOne(part, color, source);
          if (url) onDone(url);
        } catch {
          // Mantenim el quadre de color si alguna peça falla
        }
      });
    },
  };
}

function initGuide() {
  const root = document.querySelector('[data-sp-guide-app]');
  if (!root) return;
  const canvas = root.querySelector('[data-sp-guide-canvas]');
  const context = canvas.getContext('webgl2', { antialias: true }) || canvas.getContext('webgl2', { antialias: false });
  if (!context) {
    root.querySelector('[data-sp-guide-status]').textContent = T(
      'El navegador no ha pogut iniciar WebGL 2. Pots seguir els passos escrits avall.',
      'El navegador no pudo iniciar WebGL 2. Puedes seguir los pasos escritos abajo.'
    );
    return;
  }

  const scene = new Scene();
  scene.background = new Color(0xebf5fd);
  const light = new DirectionalLight(0xffffff, 1.9);
  light.position.set(-160, 320, 240);
  const fill = new DirectionalLight(0xeef6ff, 0.8);
  fill.position.set(220, 160, -200);
  scene.add(light, fill, new AmbientLight(0xffffff, 1.15));

  const renderer = new WebGLRenderer({ canvas, context });
  renderer.localClippingEnabled = true;
  renderer.setSize(canvas.width, canvas.height, false);
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 3000);
  const orbit = new OrbitControls(camera, canvas);
  orbit.minZoom = 0.65;
  orbit.maxZoom = 2.8;
  orbit.maxPolarAngle = Math.PI * 0.49;

  let dirty = true;
  let activeModel = null;
  let activeNewGroup = null;
  let activeDrop = [0, 0, 0];
  let dropAnimStart = 0;
  let activeBounds = [];
  let activeTarget = new Vector3(0, 30, 0);
  let activePreset = 'front-right';
  let activeIsWheel = false;
  let activeIsSub = false;
  let highlightEnabled = true;
  let autoCamEnabled = true;

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function frameModel() {
    if (!activeBounds.length) return;
    const inverse = camera.quaternion.clone().invert();
    const aspect = canvas.width / canvas.height;
    let extent = 36;
    const point = new Vector3();
    for (const bound of activeBounds) {
      point.copy(bound).sub(activeTarget).applyQuaternion(inverse);
      extent = Math.max(extent, Math.abs(point.y), Math.abs(point.x) / aspect);
    }
    camera.top = extent * (activeIsSub ? 1.24 : 1.18);
    camera.bottom = -camera.top;
    camera.right = camera.top * aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
  }

  function applyCameraPreset(presetName) {
    const preset = CAM_PRESETS[presetName] || CAM_PRESETS['front-right'];
    const baseDist = activeIsSub ? 280 : activeIsWheel ? 480 : 420;
    const [dx, dy, dz] = preset.dir;
    orbit.target.copy(activeTarget);
    camera.position.copy(activeTarget).add(new Vector3(dx * baseDist, dy * baseDist, dz * baseDist));
    camera.zoom = preset.zoom || 1;
    orbit.update();
    frameModel();
    orbit.saveState();
    dirty = true;
  }

  orbit.addEventListener('change', () => { frameModel(); dirty = true; });
  function rotate(yaw, pitch) {
    const offset = camera.position.clone().sub(orbit.target);
    const spherical = new Spherical().setFromVector3(offset);
    spherical.theta += yaw;
    spherical.phi += pitch;
    spherical.makeSafe();
    camera.position.copy(orbit.target).add(offset.setFromSpherical(spherical));
    orbit.update();
  }

  function replayDrop() {
    if (!activeNewGroup || reducedMotion) return;
    const [dx, dy, dz] = activeDrop;
    if (!dx && !dy && !dz) return;
    activeNewGroup.position.set(dx, dy, dz);
    dropAnimStart = performance.now();
    dirty = true;
  }

  root.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.dataset.viewTurn) rotate(Number(btn.dataset.viewTurn) * Math.PI / 4, 0);
    if (btn.hasAttribute('data-view-top')) rotate(0, -orbit.getPolarAngle() + 0.03);
    if (btn.dataset.viewPreset) applyCameraPreset(btn.dataset.viewPreset);
    if (btn.hasAttribute('data-view-step')) applyCameraPreset(activePreset);
    if (btn.dataset.viewZoom) {
      camera.zoom = Math.max(orbit.minZoom, Math.min(orbit.maxZoom, camera.zoom * 1.2 ** Number(btn.dataset.viewZoom)));
      camera.updateProjectionMatrix();
      dirty = true;
    }
    if (btn.hasAttribute('data-view-replay')) replayDrop();
  });

  function renderLoop(now) {
    if (dropAnimStart && activeNewGroup) {
      const elapsed = Math.min(1, (now - dropAnimStart) / 420);
      const ease = 1 - (1 - elapsed) ** 3;
      const inv = 1 - ease;
      activeNewGroup.position.set(activeDrop[0] * inv, activeDrop[1] * inv, activeDrop[2] * inv);
      dirty = true;
      if (elapsed >= 1) dropAnimStart = 0;
    }
    if (dirty) {
      renderer.render(scene, camera);
      dirty = false;
    }
    requestAnimationFrame(renderLoop);
  }
  requestAnimationFrame(renderLoop);

  const mainUrl = new URL('./models/spike-muntatges.mpd?v=19', import.meta.url).href;
  const wheelUrl = new URL('./models/sinia-spike.mpd?v=13', import.meta.url).href;
  const colorsUrl = new URL('./models/spike-colors.ldr?v=3', import.meta.url).href;

  async function createLoader() {
    const instance = new LDrawLoader();
    instance.smoothNormals = false;
    instance.setConditionalLineMaterial(LDrawConditionalLineMaterial);
    await instance.preloadMaterials(colorsUrl);
    return instance;
  }

  Promise.all([
    fetch(mainUrl).then(r => r.text()),
    fetch(wheelUrl).then(r => r.text()),
    createLoader(),
  ]).then(([rawMain, rawWheel, thumbLoader]) => {
    const mainFiles = parseMPD(rawMain);
    const wheelFiles = parseMPD(rawWheel);
    const thumbs = createThumbRenderer(thumbLoader, mainFiles, wheelFiles);
    const guideData = new Map();
    for (const spec of MODELS) {
      guideData.set(spec.key, buildStepsForModel(spec, mainFiles, wheelFiles));
    }

    let currentSpec = MODELS[0];
    let currentStep = 0;
    let loadSerial = 0;
    let currentPrevGroup = null;
    const parseCache = new Map();

    const modelTabs = root.querySelector('[data-sp-guide-tabs]');
    const stepPills = root.querySelector('[data-sp-step-pills]');
    const stepMeta = root.querySelector('[data-sp-step-meta]');
    const stepTitle = root.querySelector('[data-sp-step-title]');
    const stepDesc = root.querySelector('[data-sp-step-desc]');
    const stepCheck = root.querySelector('[data-sp-step-check]');
    const stepParts = root.querySelector('[data-sp-step-parts]');
    const bomSummary = root.querySelector('[data-sp-bom-summary]');
    const bomList = root.querySelector('[data-sp-bom-list]');
    const simLink = root.querySelector('[data-sp-guide-sim-link]');
    const subBadge = root.querySelector('[data-sp-sub-badge]');
    const progressEl = root.querySelector('[data-sp-progress]');
    const statusEl = root.querySelector('[data-sp-guide-status]');
    const highlightToggle = root.querySelector('[data-sp-toggle-highlight]');
    const autoCamToggle = root.querySelector('[data-sp-toggle-autocam]');

    modelTabs.innerHTML = MODELS.map(m =>
      `<button type="button" class="sp-guide-tab" data-sp-guide-model="${m.key}">${m.label}</button>`
    ).join('');

    if (highlightToggle) {
      highlightToggle.addEventListener('change', () => {
        highlightEnabled = highlightToggle.checked;
        if (currentPrevGroup) { dimObject(currentPrevGroup, highlightEnabled); dirty = true; }
      });
    }
    if (autoCamToggle) {
      autoCamToggle.addEventListener('change', () => {
        autoCamEnabled = autoCamToggle.checked;
      });
    }

    function getStepCopy(spec, stepIndex) {
      const section = document.getElementById(spec.anchor);
      const items = section ? [...section.querySelectorAll('.sp-build-steps > li')] : [];
      const item = items[stepIndex];
      if (!item) {
        return { items, head: T(`Pas ${stepIndex + 1}`, `Paso ${stepIndex + 1}`), body: '', check: '' };
      }
      const head = item.querySelector('.sp-step-head')?.textContent.trim() || T(`Pas ${stepIndex + 1}`, `Paso ${stepIndex + 1}`);
      const body = item.querySelector('.sp-step-body')?.textContent.trim() || item.textContent.trim();
      const check = item.querySelector('.sp-step-check')?.textContent.trim() || '';
      return { items, head, body, check };
    }

    function renderPartsList(container, items, source, attachSub = null) {
      const html = [];
      if (attachSub) {
        const subText = T(attachSub.ca, attachSub.es);
        html.push(`<li class="sp-part-sub"><span class="sp-part-sub-tag">${T('Submuntatge preparat', 'Submontaje listo')}</span><span class="sp-part-name">${subText}</span><strong class="sp-part-qty">×${attachSub.qty}</strong></li>`);
      }
      const sorted = [...items].sort((a, b) => b.count - a.count || a.part.localeCompare(b.part));
      for (const { part, color, count } of sorted) {
        const [hex, cname] = COLOR_SWATCH[color] || ['#cbd5e1', `#${color}`];
        const info = PART_SPECS[part] || { name: part, dim: '' };
        html.push(
          `<li data-part-key="${source}|${part}|${color}">` +
          `<div class="sp-part-thumb-box"><img class="sp-part-thumb" alt="" hidden><span class="sp-part-fallback" style="background:${hex}" title="${cname}"></span></div>` +
          `<div class="sp-part-info"><span class="sp-part-name">${info.name}</span><span class="sp-part-submeta">${info.dim ? `${info.dim} · ` : ''}<i class="sp-part-dot" style="background:${hex}" aria-hidden="true"></i>${cname}</span></div>` +
          `<strong class="sp-part-qty">×${count}</strong>` +
          `</li>`
        );
      }
      container.innerHTML = html.length
        ? html.join('')
        : `<li class="sp-part-empty">${T('Sense peces soltes noves.', 'Sin piezas sueltas nuevas.')}</li>`;

      for (const li of container.querySelectorAll('li[data-part-key]')) {
        const [src, part, col] = li.dataset.partKey.split('|');
        thumbs.request(part, Number(col), src, url => {
          const img = li.querySelector('.sp-part-thumb');
          const fb = li.querySelector('.sp-part-fallback');
          if (!img) return;
          img.src = url;
          img.hidden = false;
          if (fb) fb.hidden = true;
        });
      }
    }

    async function parseOriented(key, mpdSource, isWheel) {
      if (!mpdSource) return null;
      if (parseCache.has(key)) return parseCache.get(key);
      const stepLoader = await createLoader();
      const parsed = await new Promise((resolve, reject) => stepLoader.parse(mpdSource, resolve, reject));
      const wrap = new Group();
      if (isWheel) parsed.scale.y = -1;
      else parsed.rotation.x = Math.PI;
      wrap.add(parsed);
      parseCache.set(key, wrap);
      return wrap;
    }

    function computeFullModelKey(spec, steps) {
      const mainSteps = steps.filter(s => s.mode === 'main');
      return mainSteps[mainSteps.length - 1];
    }

    async function show(specKey, stepIndex, forceResetCamera = false) {
      const spec = MODELS.find(m => m.key === specKey) || MODELS[0];
      const steps = guideData.get(spec.key);
      const clampedStep = Math.max(0, Math.min(steps.length - 1, stepIndex));
      const step = steps[clampedStep];
      const modelChanged = currentSpec.key !== spec.key || forceResetCamera;
      currentSpec = spec;
      currentStep = clampedStep;

      for (const tab of modelTabs.querySelectorAll('[data-sp-guide-model]')) {
        tab.setAttribute('aria-pressed', String(tab.dataset.spGuideModel === spec.key));
      }

      stepPills.innerHTML = steps.map((s, idx) =>
        `<button type="button" data-sp-step-jump="${idx}" class="${s.mode === 'sub' ? 'is-sub-pill' : ''}" aria-pressed="${idx === clampedStep}">${idx + 1}</button>`
      ).join('');

      root.querySelector('[data-sp-step-prev]').disabled = clampedStep === 0;
      root.querySelector('[data-sp-step-next]').disabled = clampedStep === steps.length - 1;
      root.querySelector('[data-sp-step-all]').disabled = clampedStep === steps.length - 1;

      if (progressEl) {
        progressEl.style.width = `${Math.round(((clampedStep + 1) / steps.length) * 100)}%`;
      }

      const { items, head, body, check } = getStepCopy(spec, clampedStep);
      items.forEach((li, idx) => li.classList.toggle('is-active-step', idx === clampedStep));

      const pills = [`<span>${T('Pas', 'Paso')} ${clampedStep + 1} / ${steps.length}</span>`];
      if (step.mode === 'sub') {
        pills.push(`<span class="sp-meta-sub">${step.standalone ? T('Element a part', 'Elemento aparte') : `${T('Submuntatge', 'Submontaje')} ×${step.subQty}`}</span>`);
      }
      for (const p of step.ports) pills.push(`<span class="sp-meta-port">${p}</span>`);
      stepMeta.innerHTML = pills.join('');

      stepTitle.textContent = head;
      stepDesc.textContent = body;
      if (stepCheck) {
        stepCheck.textContent = check;
        stepCheck.hidden = !check;
      }
      if (subBadge) {
        subBadge.textContent = step.mode === 'sub' ? step.subLabel : '';
        subBadge.hidden = step.mode !== 'sub';
      }

      renderPartsList(stepParts, step.parts, spec.source, step.attachSub);

      // BOM acumulat complet del model (sense duplicar submuntatges)
      const fullBom = new Map();
      let totalPieces = 0;
      for (const s of steps) {
        for (const p of s.bomParts) {
          const key = `${p.part}|${p.color}`;
          const prev = fullBom.get(key) || { ...p, count: 0 };
          prev.count += p.count;
          totalPieces += p.count;
          fullBom.set(key, prev);
        }
      }
      if (bomSummary) {
        bomSummary.textContent = T(`Inventari complet (${totalPieces} peces)`, `Inventario completo (${totalPieces} piezas)`);
      }
      renderPartsList(bomList, [...fullBom.values()], spec.source);

      simLink.href = spec.project ? `../?robot=spike&project=${spec.project}` : '../?robot=spike';
      simLink.textContent = T(`Obri «${spec.label}» al simulador`, `Abre «${spec.label}» en el simulador`);
      const pdfLink = root.querySelector('[data-sp-guide-pdf-link]');
      if (pdfLink) {
        pdfLink.hidden = !spec.pdfUrl;
        if (spec.pdfUrl) {
          pdfLink.href = spec.pdfUrl;
          pdfLink.textContent = spec.pdfLabel;
        }
      }

      const serial = ++loadSerial;
      statusEl.hidden = false;
      statusEl.textContent = T('Carregant pas 3D…', 'Cargando paso 3D…');

      const raw = spec.source === 'wheel' ? rawWheel : rawMain;
      const isWheel = spec.source === 'wheel';
      const lastMain = computeFullModelKey(spec, steps);

      const prevSrc = step.buildPrevSource(raw);
      const newSrc = step.buildNewSource(raw);
      const fullSrc = isWheel
        ? `${lastMain.buildPrevSource(raw)}\n`
        : lastMain.buildPrevSource(raw);

      // Per a l'enquadrament estable del model complet en pasos 'main', carreguem la darrera vista completa.
      const fullCombinedSrc = isWheel
        ? (() => {
            const baseL = splitSteps(wheelFiles.get('base.ldr') || []).flat();
            const discL = splitSteps(wheelFiles.get('disc.ldr') || []).flat();
            const siniaLines = (wheelFiles.get('sinia.ldr') || []).filter(l => l.trim().startsWith('1 '));
            const discP = siniaLines.find(l => l.includes('disc.ldr'));
            const cabP = siniaLines.filter(l => /cabina-\d\.ldr/.test(l));
            return `0 FILE sinia-full.ldr\n1 16 0 0 0 1 0 0 0 1 0 0 0 1 base.ldr\n${discP}\n${cabP.join('\n')}\n0 FILE base.ldr\n${baseL.join('\n')}\n0 FILE disc.ldr\n${discL.join('\n')}\n${rawWheel.slice(rawWheel.indexOf('0 FILE cabina-1.ldr'))}`;
          })()
        : (() => {
            const allL = splitSteps(mainFiles.get(spec.root) || []).flat();
            const subs = [];
            for (const [name, content] of mainFiles.entries()) {
              if (!name.endsWith('.ldr')) continue;
              subs.push(`0 FILE ${name}`, ...(name === spec.root ? allL : content));
            }
            return `0 FILE full-scene.ldr\n1 16 0 0 0 1 0 0 0 1 0 0 0 1 ${spec.root}\n${subs.join('\n')}\n${rawMain.slice(rawMain.indexOf('0 FILE 45601c01.dat'))}`;
          })();

      const [prevGroup, newGroup, fullGroup] = await Promise.all([
        parseOriented(`${spec.key}:prev:${clampedStep}`, prevSrc, isWheel),
        parseOriented(`${spec.key}:new:${clampedStep}`, newSrc, isWheel),
        step.mode === 'sub' ? Promise.resolve(null) : parseOriented(`${spec.key}:full`, fullCombinedSrc, isWheel),
      ]);
      if (serial !== loadSerial) return;

      if (activeModel) scene.remove(activeModel);
      const wrapper = new Group();

      const cables = buildGuideCables(spec.key, clampedStep, {
        isWheel,
        isSub: step.mode === 'sub',
        subFile: step.subFile || '',
      });

      let prevContainer = prevGroup;
      if (cables.prevGroup) {
        if (!prevContainer) prevContainer = new Group();
        prevContainer.add(cables.prevGroup);
      }
      if (prevContainer) {
        dimObject(prevContainer, highlightEnabled);
        wrapper.add(prevContainer);
      }
      currentPrevGroup = prevContainer;

      if (newGroup) {
        dimObject(newGroup, false);
        newGroup.position.set(0, 0, 0);
        wrapper.add(newGroup);
      }
      if (cables.newGroup) {
        wrapper.add(cables.newGroup);
      }
      activeNewGroup = newGroup;
      activeDrop = step.drop || [0, 0, 0];

      if (step.mode === 'sub' && newGroup) {
        const subBounds = getBoundsData(newGroup);
        activeBounds = subBounds.bounds;
        activeTarget.copy(subBounds.target);
        activeIsWheel = false;
        activeIsSub = true;
      } else {
        const fullBounds = getBoundsData(fullGroup || wrapper);
        const floor = new Mesh(new BoxGeometry(360, 2, 320), new MeshBasicMaterial({ color: '#e0ebf5' }));
        floor.position.set(fullBounds.target.x, fullBounds.floorY - 1, fullBounds.target.z);
        const grid = new GridHelper(320, 20, 0xb6d4ea, 0xd8e8f5);
        grid.position.set(fullBounds.target.x, fullBounds.floorY + 0.15, fullBounds.target.z);
        wrapper.add(floor, grid);
        activeBounds = fullBounds.bounds;
        activeTarget.copy(fullBounds.target);
        activeIsWheel = isWheel;
        activeIsSub = false;
      }

      // Badges 3D de ports ancorats al connector del Hub quan hi ha cable al pas
      if (cables.portBadges.length) {
        for (const pb of cables.portBadges) {
          const badge = createPortBadge(pb.label);
          badge.position.copy(pb.pos);
          wrapper.add(badge);
        }
      } else if (step.ports.length && newGroup) {
        const nb = getBoundsData(newGroup);
        if (step.ports.length === 2) {
          const left = createPortBadge(step.ports[0]);
          left.position.set((nb.minX + nb.maxX) / 2, nb.maxY + 14, nb.minZ + 12);
          const right = createPortBadge(step.ports[1]);
          right.position.set((nb.minX + nb.maxX) / 2, nb.maxY + 14, nb.maxZ - 12);
          wrapper.add(left, right);
        } else {
          const badge = createPortBadge(step.ports[0]);
          badge.position.set((nb.minX + nb.maxX) / 2, nb.maxY + 14, (nb.minZ + nb.maxZ) / 2);
          wrapper.add(badge);
        }
      }

      activeModel = wrapper;
      scene.add(wrapper);

      activePreset = step.cam || 'front-right';
      if (modelChanged || autoCamEnabled || step.mode === 'sub') {
        applyCameraPreset(activePreset);
      } else {
        frameModel();
      }
      replayDrop();

      statusEl.hidden = true;
      dirty = true;
    }

    root.addEventListener('click', event => {
      const btn = event.target.closest('button');
      if (!btn) return;
      if (btn.dataset.spGuideModel) {
        const spec = MODELS.find(m => m.key === btn.dataset.spGuideModel);
        if (spec) history.replaceState(null, '', `#${spec.anchor}`);
        show(btn.dataset.spGuideModel, 0, true);
      } else if (btn.hasAttribute('data-sp-step-prev')) {
        show(currentSpec.key, currentStep - 1);
      } else if (btn.hasAttribute('data-sp-step-next')) {
        show(currentSpec.key, currentStep + 1);
      } else if (btn.hasAttribute('data-sp-step-all')) {
        show(currentSpec.key, guideData.get(currentSpec.key).length - 1);
      } else if (btn.dataset.spStepJump !== undefined) {
        show(currentSpec.key, Number(btn.dataset.spStepJump));
      }
    });

    document.addEventListener('click', event => {
      const anchorLink = event.target.closest('.sp-build-index a[href^="#"], [data-sp-select-guide]');
      if (anchorLink) {
        const hash = (anchorLink.getAttribute('href') || anchorLink.dataset.spSelectGuide || '').replace('#', '');
        const match = MODELS.find(m => m.anchor === hash);
        if (match) {
          show(match.key, 0, true);
          root.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }
      const stepLi = event.target.closest('.sp-build-steps > li[data-step]');
      if (stepLi) {
        const section = stepLi.closest('section[id]');
        const match = MODELS.find(m => m.anchor === section?.id);
        if (match) {
          show(match.key, Number(stepLi.dataset.step) - 1, currentSpec.key !== match.key);
          root.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    });

    document.addEventListener('keydown', event => {
      if (event.target && /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
      if (event.key === 'ArrowRight') {
        const steps = guideData.get(currentSpec.key);
        if (currentStep < steps.length - 1) { event.preventDefault(); show(currentSpec.key, currentStep + 1); }
      } else if (event.key === 'ArrowLeft') {
        if (currentStep > 0) { event.preventDefault(); show(currentSpec.key, currentStep - 1); }
      } else if (event.code === 'KeyR' && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        replayDrop();
      }
    });

    const initialHash = location.hash.replace('#', '');
    const initialModel = MODELS.find(m => m.anchor === initialHash) || MODELS[0];
    show(initialModel.key, 0, true);
  }).catch(error => {
    console.warn('Error carregant el visor de muntatge 3D', error);
    root.querySelector('[data-sp-guide-status]').textContent = T(
      'No s’han pogut carregar els models 3D. Pots seguir els passos escrits avall.',
      'No se pudieron cargar los modelos 3D. Puedes seguir los pasos escritos abajo.'
    );
  });
}

initGuide();

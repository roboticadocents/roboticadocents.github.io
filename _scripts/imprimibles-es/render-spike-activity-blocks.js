#!/usr/bin/env node
'use strict';
/**
 * Renderitza els diagrames de blocs de les activitats de SPIKE Prime en SVG pur
 * usant _scripts/lib/blocks.js (renderScratchBlocks en estil scratch3) i la paleta
 * oficial de sim/spike-native-blocks.js.
 */
const fs = require('node:fs');
const path = require('node:path');
const { renderScratchBlocks } = require('../lib/blocks');
const { activities } = require('./spike-activities.json');

const root = path.resolve(__dirname, '..', '..');
const outDir = path.join(root, '_assets/activitats/spike');
fs.mkdirSync(outDir, { recursive: true });

const C = {
  event: '#F5C402',
  motor: '#0090F5',
  movement: '#FF5B95',
  lights: '#9B6AF6',
  sound: '#C061F1',
  graph: '#0FBD8C',
  control: '#FFB515',
  sensor: '#34CCF1',
  operators: '#00B94D',
};

const DIR_LABELS = {
  shortest: 'por el camino más corto',
  clockwise: 'en sentido horario',
  counterclockwise: 'en sentido antihorario',
  forward: 'hacia delante',
  backward: 'hacia atrás',
};

const UNIT_LABELS = {
  rotations: 'vueltas',
  degrees: 'grados',
  seconds: 'segundos',
  cm: 'cm',
  inches: 'pulgadas',
  '%': '%',
  N: 'newtons',
};

const COMPARE_LABELS = {
  '<': 'más cerca de',
  '=': 'exactamente a',
  '>': 'más lejos de',
};

const COLOR_LABELS = {
  red: 'rojo',
  green: 'verde',
  blue: 'azul',
  yellow: 'amarillo',
  white: 'blanco',
  black: 'negro',
  azure: 'azul celeste',
  violet: 'violeta',
  magenta: 'rosa',
  none: 'apagado',
};

const FORCE_LABELS = {
  pressed: 'pulsado',
  hard: 'pulsado con fuerza',
  released: 'liberado',
};

const BUTTON_LABELS = {
  left: 'izquierdo',
  right: 'derecho',
};

const MATRIX_NAMES = {
  '0101011111111110111000100': 'corazón',
  '0000000001000101010001000': 'marca',
  '0100001100011100110001000': 'flecha',
  '0010000100001000000000100': 'exclamación',
  '1000101010001000101010001': 'cruz',
  '0010001000111110100000100': 'flecha izquierda',
  '0010000010111110001000100': 'flecha derecha',
  '1111111111111111111111111': 'todo encendido',
};

const dd = v => `[${v} v]`;
const num = v => `(${v})`;

function matrixLabel(pattern) {
  return dd(MATRIX_NAMES[pattern] || 'matriz');
}

function renderExpr(p) {
  if (typeof p === 'number') return num(p);
  switch (p.type) {
    case 'distance':
      return `<${dd(p.port || 'D')} · está ${dd(COMPARE_LABELS[p.compare] || p.compare)} ${num(p.threshold)} ${dd(UNIT_LABELS[p.unit] || p.unit)}? :: ${C.sensor}>`;
    case 'color':
      return `<${dd(p.port || 'C')} · es de color ${dd(COLOR_LABELS[p.color] || p.color)}? :: ${C.sensor}>`;
    case 'force':
      return `<B · está ${dd(FORCE_LABELS[p.state] || p.state)}? :: ${C.sensor}>`;
    case 'button':
      return `<el botón ${dd(BUTTON_LABELS[p.button] || p.button)} está ${dd(FORCE_LABELS[p.state] || p.state)}? :: ${C.sensor}>`;
    case 'and':
      return `<${renderExpr(p.left)} i ${renderExpr(p.right)} :: ${C.operators}>`;
    case 'or':
      return `<${renderExpr(p.left)} o ${renderExpr(p.right)} :: ${C.operators}>`;
    case 'not':
      return `<no ${renderExpr(p.left)} :: ${C.operators}>`;
    case 'less':
      return `<${renderExpr(p.left)} \\< ${renderExpr(p.right)} :: ${C.operators}>`;
    case 'greater':
      return `<${renderExpr(p.left)} \\> ${renderExpr(p.right)} :: ${C.operators}>`;
    case 'equals':
      return `<${renderExpr(p.left)} = ${renderExpr(p.right)} :: ${C.operators}>`;
    case 'distanceNumber':
      return `(${dd(p.port || 'D')} · distancia en ${dd(UNIT_LABELS[p.unit] || p.unit)} :: ${C.sensor})`;
    case 'position':
      return `(${dd(p.port || 'A')} · posición :: ${C.motor})`;
    case 'speed':
      return `(${dd(p.port || 'A')} · velocidad :: ${C.motor})`;
    case 'pressure':
      return `(B · presión en ${dd(UNIT_LABELS[p.unit] || p.unit)} :: ${C.sensor})`;
    case 'barValue':
      return `(valor de la barra ${dd(COLOR_LABELS[p.color] || p.color)} :: ${C.graph})`;
    case 'timer':
      return `(cronómetro :: ${C.sensor})`;
    default:
      throw new Error(`Expressió no suportada: ${p.type}`);
  }
}

function renderCondition(b) {
  if (b.predicate) return renderExpr(b.predicate);
  return renderExpr({
    type: 'distance',
    port: b.distancePort || 'D',
    compare: b.compare || '<',
    threshold: b.threshold ?? 15,
    unit: b.unit || 'cm',
  });
}

function renderList(list, indent = '') {
  const lines = [];
  for (const b of list) {
    switch (b.type) {
      case 'setSpeed':
        lines.push(`${indent}${dd(b.port || 'A')} · fija la velocidad al ${num(b.speed)} % :: ${C.motor}`);
        break;
      case 'motor':
        lines.push(`${indent}${dd(b.port || 'A')} · ve ${dd(DIR_LABELS[b.direction || 'shortest'])} a la posición ${num(b.angle)} ° :: ${C.motor}`);
        break;
      case 'motorFor':
        lines.push(`${indent}${dd(b.port || 'A')} · gira ${dd(DIR_LABELS[b.direction || 'clockwise'])} durante ${num(b.amount)} ${dd(UNIT_LABELS[b.motionUnit || 'degrees'])} :: ${C.motor}`);
        break;
      case 'motorStart':
        lines.push(`${indent}${dd(b.port || 'A')} · inicia el motor ${dd(DIR_LABELS[b.direction || 'clockwise'])} :: ${C.motor}`);
        break;
      case 'motorStop':
        lines.push(`${indent}${dd(b.port || 'A')} · detiene el motor :: ${C.motor}`);
        break;
      case 'setMovementMotors':
        lines.push(`${indent}fija los motores de movimiento a ${dd(b.leftPort)} + ${dd(b.rightPort)} :: ${C.movement}`);
        break;
      case 'setMovementSpeed':
        lines.push(`${indent}fija la velocidad de movimiento al ${num(b.movementSpeed)} % :: ${C.movement}`);
        break;
      case 'moveFor':
        lines.push(`${indent}mueve ${dd(DIR_LABELS[b.direction])} durante ${num(b.amount)} ${dd(UNIT_LABELS[b.motionUnit])} :: ${C.movement}`);
        break;
      case 'matrixOn':
        lines.push(`${indent}enciende ${matrixLabel(b.matrix)} :: ${C.lights}`);
        break;
      case 'matrixFor':
        lines.push(`${indent}enciende ${matrixLabel(b.matrix)} durante ${num(b.seconds)} segundos :: ${C.lights}`);
        break;
      case 'matrixOff':
        lines.push(`${indent}apaga los píxeles :: ${C.lights}`);
        break;
      case 'hubLight':
        lines.push(`${indent}fija la luz del botón central a ${dd(COLOR_LABELS[b.color] || b.color)} :: ${C.lights}`);
        break;
      case 'beep':
        lines.push(`${indent}empieza a tocar la nota ${num(b.note)} :: ${C.sound}`);
        break;
      case 'beepFor':
        lines.push(`${indent}toca la nota ${num(b.note)} durante ${num(b.seconds)} segundos :: ${C.sound}`);
        break;
      case 'soundStop':
        lines.push(`${indent}detén todos los sonidos :: ${C.sound}`);
        break;
      case 'volume':
        lines.push(`${indent}fija el volumen al ${num(b.volume)} % :: ${C.sound}`);
        break;
      case 'barChange':
        lines.push(`${indent}cambia la barra ${dd(COLOR_LABELS[b.color] || b.color)} en ${num(b.delta)} :: ${C.graph}`);
        break;
      case 'barSet':
        lines.push(`${indent}fija la barra ${dd(COLOR_LABELS[b.color] || b.color)} a ${num(b.value)} :: ${C.graph}`);
        break;
      case 'barClear':
        lines.push(`${indent}borra el gráfico de barras :: ${C.graph}`);
        break;
      case 'resetTimer':
        lines.push(`${indent}reinicia el cronómetro :: ${C.sensor}`);
        break;
      case 'wait':
        lines.push(`${indent}espera ${num(b.seconds)} segundos :: ${C.control}`);
        break;
      case 'waitUntil':
        lines.push(`${indent}espera hasta que ${renderCondition(b)} :: ${C.control}`);
        break;
      case 'ifThen':
        lines.push(`${indent}si ${renderCondition(b)} entonces {`);
        lines.push(...renderList(b.then || [], indent + '  '));
        lines.push(`${indent}} :: ${C.control}`);
        break;
      case 'if':
        lines.push(`${indent}si ${renderCondition(b)} entonces {`);
        lines.push(...renderList(b.then || [], indent + '  '));
        lines.push(`${indent}} si no {`);
        lines.push(...renderList(b.else || [], indent + '  '));
        lines.push(`${indent}} :: ${C.control}`);
        break;
      case 'repeat':
        lines.push(`${indent}repite ${num(b.count)} veces {`);
        lines.push(...renderList(b.body || [], indent + '  '));
        lines.push(`${indent}} :: ${C.control}`);
        break;
      case 'until':
        lines.push(`${indent}repite hasta que ${renderCondition(b)} {`);
        lines.push(...renderList(b.body || [], indent + '  '));
        lines.push(`${indent}} :: ${C.control}`);
        break;
      case 'forever':
        lines.push(`${indent}por siempre {`);
        lines.push(...renderList(b.body || [], indent + '  '));
        lines.push(`${indent}} @loopArrow :: cap ${C.control}`);
        break;
      default:
        throw new Error(`Bloc no suportat: ${b.type}`);
    }
  }
  return lines;
}

function programToCode(program) {
  return [
    `cuando se inicia el programa :: hat ${C.event}`,
    ...renderList(program),
  ].join('\n');
}

function postProcessSVG(svg) {
  let out = svg.replace(/(<svg\b[^>]*>)/, '$1<rect width="100%" height="100%" fill="white"/>');
  // Inkscape i alguns visors no apliquen selectors descendents dins <![CDATA[...]]> de <style>.
  // Inlinem els estils bàsics perquè navegador i PDF es vegen idèntics.
  out = out.replace(/<rect\b([^>]*class="[^"]*\bsb3-input-(?:number|string)\b[^"]*"[^>]*)\/>/g,
    (_, attrs) => `<rect${attrs} fill="#ffffff" stroke="rgba(0,0,0,0.2)"/>`);
  out = out.replace(/<polygon\b([^>]*class="[^"]*\bsb3-dropdown-arrow\b[^"]*"[^>]*)\/>/g,
    (_, attrs) => `<polygon${attrs} fill="#ffffff"/>`);
  out = out.replace(/<text\b([^>]*class="[^"]*\bsb3-label\b[^"]*"[^>]*)>/g, (full, attrs) => {
    const isNum = /\bsb3-literal-(?:number|string)\b/.test(attrs);
    const hasFill = /\bstyle="[^"]*fill:/.test(attrs);
    const fill = isNum ? '#575e75' : '#ffffff';
    const font = 'font-family:Liberation Sans,Helvetica Neue,Helvetica,Arial,sans-serif;font-size:16px;font-weight:500';
    if (hasFill) {
      return `<text${attrs.replace(/style="([^"]*)"/, `style="$1;${font}"`)}>`;
    }
    return `<text${attrs} style="fill:${fill};${font}">`;
  });
  return out;
}

let count = 0;
for (const activity of activities) {
  for (const exercise of activity.exercises) {
    for (const [kind, program] of [['inici', exercise.starter], ['solucio', exercise.solution]]) {
      const code = programToCode(program);
      const svg = postProcessSVG(renderScratchBlocks(code, { style: 'scratch3', scale: 1 }));
      fs.writeFileSync(path.join(outDir, `${exercise.id}-${kind}.svg`), svg, 'utf8');
      count++;
    }
  }
}

console.log(`${count} diagrames SVG de SPIKE Prime renderitzats a ${path.relative(root, outDir)}.`);

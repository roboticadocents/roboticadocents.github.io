'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const dist = path.resolve(__dirname, '../../dist');
const read = file => fs.readFileSync(path.join(dist, file), 'utf8');
const valencian = read('sim/index.html');
const spanish = read('es/sim/index.html');
assert.match(valencian, /<html lang="ca">/);
assert.match(spanish, /<html lang="es">/);
assert.match(spanish, /Programa nuevo/);
assert.match(spanish, /Noria de seis cabinas/);
assert.match(spanish, /messages-es\.js/);
for (const html of [valencian, spanish]) {
  assert.equal(/data-sp-bench(?![-\w])/.test(html), false, 'No hi ha d’haver selector separat d’exemples al banc');
  assert.equal(html.includes('data-sp-load-bench'), false, 'No hi ha d’haver botó separat d’exemples al banc');
  assert.ok(html.includes('data-sp-activity'), 'Ha d’incloure selector unificat d’activitats');
  assert.ok(html.includes('data-sp-load-example'), 'Ha d’incloure botó unificat d’exemple');
}
assert.ok(spanish.includes('Actividades y ejemplos'), 'Traducció de Activitats i exemples');
assert.ok(spanish.includes('Ejemplos interactivos'), 'Traducció de Exemples interactius');
assert.ok(spanish.includes('Botón B · Barrera manual (motor y luz)'), 'Traducció de exemple amb botó B');
for (const robot of ['tale-bot', 'coding-set', 'codey-rocky', 'spike']) {
  assert.ok(spanish.includes(`data-robot-tab="${robot}"`));
}
for (const file of ['sim.js', 'codey.js', 'codey-native-blocks.js', 'spike.js',
  'spike-native-blocks.js', 'scene-view.js', 'spike-guide.js', 'spike-cables.js', 'models/spike-muntatges.mpd']) {
  assert.equal(read(`es/sim/${file}`), read(`sim/${file}`), `${file} té una única font`);
}
const movement = 'cr-movimiento-discreto-continuo';
const exercises = JSON.parse(read('es/sim/codey-activities.json')).activities.find(activity => activity.slug === movement).exercises;
assert.equal(exercises.length, 3);
const activity = read(`es/actividad/${movement}/index.html`);
assert.match(activity, /hreflang="ca" href="\/activitat\/cr-moviment-discret-continu\//);
assert.ok(read('es/robot/codey-rocky/index.html').includes(`/actividad/${movement}/index.html`));
for (const [index, exercise] of exercises.entries()) {
  assert.ok(activity.replace(/&amp;/g, "&").includes(`activity=${movement}&exercise=${index + 1}`));
  const project = JSON.parse(read(`es/_assets/activitats/codey/projectes/${exercise.id}.json`));
  assert.deepEqual(project.program, exercise.starter);
}
// Prova amb dades mínimes també quan la branca castellana encara no ha
// incorporat les fitxes: només els textos poden substituir-se.
{
  const os = require('node:os');
  const { localizeSpikeActivities } = require('../lib/localize-simulator');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'robotica-spike-es-'));
  try {
    const source = path.join(tmp, 'source'), target = path.join(tmp, 'target'), spanishRoot = path.join(tmp, 'es');
    for (const dir of [source, target, path.join(spanishRoot, '_scripts/imprimibles-es')]) fs.mkdirSync(dir, { recursive: true });
    const original = { activities: [{ slug: 'sp-test', title: 'Original', exercises: [{ id: 'sp-test-1', prompt: 'Original', starter: [{ type: 'wait', seconds: 3 }], expected: { angle: 90 } }] }] };
    const translation = { activities: [{ slug: 'sp-test', title: 'Traducción', exercises: [{ id: 'sp-test-1', prompt: 'Traducido', starter: [{ type: 'wait', seconds: 999 }], expected: { angle: 0 } }] }] };
    fs.writeFileSync(path.join(source, 'spike-activities.json'), JSON.stringify(original));
    localizeSpikeActivities(source, target, spanishRoot);
    assert.equal(fs.existsSync(path.join(target, 'spike-activities.json')), false, 'Sense traducció no modifica el destí');
    fs.writeFileSync(path.join(spanishRoot, '_scripts/imprimibles-es/spike-activities.json'), JSON.stringify(translation));
    localizeSpikeActivities(source, target, spanishRoot);
    const result = JSON.parse(fs.readFileSync(path.join(target, 'spike-activities.json')));
    assert.equal(result.activities[0].title, 'Traducción');
    assert.equal(result.activities[0].exercises[0].prompt, 'Traducido');
    assert.deepEqual(result.activities[0].exercises[0].starter, original.activities[0].exercises[0].starter);
    assert.deepEqual(result.activities[0].exercises[0].expected, original.activities[0].exercises[0].expected);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
// Quan la branca castellana aporta les fitxes, el simulador ha d'usar-ne
// els textos sense substituir els programes executables de la branca principal.
const localizedFile = path.resolve(__dirname, '../../.es-src/_scripts/imprimibles-es/spike-activities.json');
if (fs.existsSync(localizedFile)) {
  const local = JSON.parse(fs.readFileSync(localizedFile, 'utf8'));
  const original = JSON.parse(read('sim/spike-activities.json'));
  const translated = JSON.parse(read('es/sim/spike-activities.json'));
  for (const activity of original.activities) {
    const result = translated.activities.find(item => item.slug === activity.slug);
    const text = local.activities.find(item => item.slug === activity.slug);
    assert.ok(result && text, `Falta activitat SPIKE ${activity.slug}`);
    assert.equal(result.title, text.title);
    for (const exercise of activity.exercises) {
      const target = result.exercises.find(item => item.id === exercise.id);
      const textExercise = text.exercises.find(item => item.id === exercise.id);
      assert.equal(target.prompt, textExercise.prompt);
      assert.equal(target.answer, textExercise.answer);
      assert.deepEqual(target.starter, exercise.starter);
      assert.deepEqual(target.solution, exercise.solution);
      assert.deepEqual(target.expected, exercise.expected);
    }
  }
  assert.ok(activity.includes('cr-moviment-discret-continu.pdf'), 'La pàgina castellana conserva la fitxa imprimible');
}
const guides = read('es/sim/montajes-spike/index.html');
const guidesVa = read('sim/muntatges-spike/index.html');
const expectedGuideSteps = { 'entrenament-astronautes': 7, sinia: 10, carreto: 8, classificador: 6, 'comporta-espacial': 8, banc: 7 };
for (const { guide } of Object.values(require('../../sim/spike-projects'))) {
  assert.ok(guides.includes(`id="${guide}"`), `Guia castellana de ${guide}`);
}
for (const [id, expected] of Object.entries(expectedGuideSteps)) {
  for (const [label, html] of [['VA', guidesVa], ['ES', guides]]) {
    const secMatch = html.match(new RegExp(`<section id="${id}">[\\s\\S]*?<\\/section>`));
    assert.ok(secMatch, `${label}: falta secció #${id}`);
    const count = (secMatch[0].match(/<li data-step="/g) || []).length;
    assert.equal(count, expected, `${label} #${id}: ${count} passos != ${expected}`);
  }
}
for (const leaked of ['Comprova:', 'Submuntatge', 'Ressalta peces noves', '>Vista del pas<', '"Vista del pas"', 'Guies de muntatge 3D', 'Guia original (', 'Inventari de peces (PDF']) {
  assert.equal(guides.includes(leaked), false, `Cadena catalana sense traduir a ES: ${leaked}`);
}
for (const [label, html] of [['VA', guidesVa], ['ES', guides]]) {
  assert.ok(html.includes('data-sp-guide-pdf-link'), `${label}: enllaç PDF al visor 3D`);
  for (const url of [
    '0072_E40_SPIKE_PRI_Entrenamiento_de_astronautas.pdf',
    'driving-base-bi-pdf-book1of1.pdf',
    '0124_E40_SPIKE_El_guardian_del_almacen_de_piezas.pdf',
    '0079_E40_SPIKE_PRI_Compuertas_espaciales.pdf',
    'subeen40/223212140282',
  ]) {
    assert.ok(html.includes(url), `${label}: falta enllaç original ${url}`);
  }
}
console.log('Simulador compartit, traduccions i enllaços d’activitat i muntatge verificats.');

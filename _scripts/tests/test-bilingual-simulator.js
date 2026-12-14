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
  assert.equal(html.includes('data-sp-bench'), false, 'No hi ha d’haver selector separat d’exemples al banc');
  assert.equal(html.includes('data-sp-load-bench'), false, 'No hi ha d’haver botó separat d’exemples al banc');
  assert.ok(html.includes('data-sp-activity'), 'Ha d’incloure selector unificat d’activitats');
  assert.ok(html.includes('data-sp-load-example'), 'Ha d’incloure botó unificat d’exemple');
}
assert.ok(spanish.includes('Actividades y ejemplos'), 'Traducció de Activitats i exemples');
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
  assert.ok(activity.includes(`activity=${movement}&amp;exercise=${index + 1}`));
  const project = JSON.parse(read(`es/_assets/activitats/codey/projectes/${exercise.id}.json`));
  assert.deepEqual(project.program, exercise.starter);
}
const guides = read('es/sim/montajes-spike/index.html');
const guidesVa = read('sim/muntatges-spike/index.html');
const expectedGuideSteps = { 'entrenament-astronautes': 7, sinia: 10, carreto: 8, classificador: 6, 'comporta-espacial': 8, banc: 6 };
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
for (const leaked of ['Comprova:', 'Submuntatge', 'Ressalta peces noves', '>Vista del pas<', '"Vista del pas"', 'Guies de muntatge 3D']) {
  assert.equal(guides.includes(leaked), false, `Cadena catalana sense traduir a ES: ${leaked}`);
}
console.log('Simulador compartit, traduccions i enllaços d’activitat i muntatge verificats.');

'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const originals = read('sim/codey-activities.json').activities;
const codey = read('_scripts/imprimibles-es/codey-activities.json').activities;
const spike = read('_scripts/imprimibles-es/spike-activities.json').activities;
assert.equal(codey.length, 9);
assert.equal(spike.length, 8);
// Les huit activitats ja publicades en castellà són la font del simulador.
for (let index = 0; index < originals.length; index++) {
  const source = originals[index], printable = codey[index];
  assert.equal(printable.exercises.length, source.exercises.length);
  source.exercises.forEach((exercise, i) => {
    const target = printable.exercises[i];
    assert.equal(target.id, exercise.id);
    for (const field of ['starter', 'solution', 'expected', 'environment', 'startPose']) {
      assert.deepEqual(target[field], exercise[field], `${exercise.id}: ${field}`);
    }
  });
}
assert.match(JSON.stringify(codey[8].exercises[1]), /FIN/);
for (const [family, activities] of [['codey', codey], ['spike', spike]]) {
  for (const activity of activities) {
    assert.ok(fs.existsSync(path.join(root, '_assets/activitats/kits', `${activity.slug}.pdf`)), activity.slug);
    for (const exercise of activity.exercises) for (const variant of ['inici', 'solucio']) {
      const file = path.join(root, '_assets/activitats', family, `${exercise.id}-${variant}.svg`);
      assert.ok(fs.existsSync(file), exercise.id);
      const svg = fs.readFileSync(file, 'utf8');
      assert.doesNotMatch(svg, /(?:xlink:)?href=["'](?:https?:|\/)/, `${exercise.id}: referencia externa en SVG`);
      assert.doesNotMatch(svg, /https?:[^"']*data:image\//, `${exercise.id}: URI de imagen inválida`);
    }
  }
}
console.log('Fichas castellanas: programas Codey, 17 PDF y 102 diagramas verificados.');

'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Engine, cleanProgram } = require('../../sim/spike-engine');
const projects = require('../../sim/spike-projects');
const { activities } = require('../../sim/spike-activities.json');

const root = path.resolve(__dirname, '../..');
assert.equal(activities.length, 8);

let count = 0;
for (const activity of activities) {
  assert.equal(activity.exercises.length, 3, `${activity.slug}: ha de tindre 3 exercicis`);
  assert.ok(activity.robot.length > 40, `${activity.slug}: descripció de robot suficient`);
  assert.ok(['Segon cicle', 'Tercer cicle'].includes(activity.cycle), `${activity.slug}: cicle oficial de Primària`);

  const mdFile = path.join(root, '_content/activitats', `${activity.slug}.md`);
  const pdfFile = path.join(root, '_assets/activitats/kits', `${activity.slug}.pdf`);
  assert.ok(fs.existsSync(mdFile), `Falta Markdown: ${mdFile}`);
  assert.ok(fs.existsSync(pdfFile), `Falta fitxa PDF: ${pdfFile}`);

  for (const ex of activity.exercises) {
    cleanProgram(ex.starter);
    const jsonFile = path.join(root, '_assets/activitats/spike/projectes', `${ex.id}.json`);
    const svgInici = path.join(root, '_assets/activitats/spike', `${ex.id}-inici.svg`);
    const svgSol = path.join(root, '_assets/activitats/spike', `${ex.id}-solucio.svg`);
    assert.ok(fs.existsSync(jsonFile), `Falta JSON: ${jsonFile}`);
    assert.ok(fs.existsSync(svgInici), `Falta SVG inici: ${svgInici}`);
    assert.ok(fs.existsSync(svgSol), `Falta SVG solucio: ${svgSol}`);

    const setup = projects[ex.project];
    const e = new Engine(cleanProgram(ex.solution));
    e.project = ex.project || '';
    e.motorPort = ex.ports?.motor || setup?.motor || 'A';
    e.colorPort = ex.ports?.color || setup?.color || 'C';
    e.distancePort = ex.ports?.distance || setup?.distance || 'D';
    e.extraMotors = setup?.extraMotors || [];
    e.environment = structuredClone(ex.environment);
    e.start();

    const actions = [...(ex.actions || [])].sort((a, b) => a.at - b.at);
    let ai = 0;
    for (let t = 0; t < ex.seconds; t += 0.02) {
      while (ai < actions.length && t >= actions[ai].at) {
        Object.assign(e.environment, actions[ai].set);
        ai++;
      }
      e.tick(0.02);
    }

    for (const [key, expected] of Object.entries(ex.expected)) {
      if (key === 'pixelsOn') {
        assert.equal(e.pixels.filter(Boolean).length, expected, `${ex.id}: pixelsOn`);
      } else if (key === 'distanceBetween') {
        const d = e.distance();
        assert.ok(d >= expected[0] && d <= expected[1], `${ex.id}: distance=${d} fora de [${expected[0]}, ${expected[1]}]`);
      } else if (key === 'distanceMin') {
        const d = e.distance();
        assert.ok(d >= expected, `${ex.id}: distance=${d} < ${expected}`);
      } else if (key === 'bars') {
        for (const [col, count] of Object.entries(expected)) {
          assert.equal(e.bars[col], count, `${ex.id}: bars.${col}`);
        }
      } else {
        assert.equal(e[key], expected, `${ex.id}: ${key}`);
      }
    }
    count++;
  }
}

for (const sharedPdf of ['sp-fitxes-tres-entorns.pdf', 'sp-solucions-tres-entorns.pdf']) {
  assert.ok(fs.existsSync(path.join(root, '_assets/activitats/kits', sharedPdf)), `Falta ${sharedPdf}`);
}

console.log(`${count} solucions SPIKE Prime en tres entorns, SVGs, JSONs i PDFs verificats.`);

#!/usr/bin/env node
'use strict';
// Una font compartida per als tres entorns. Els Markdown i projectes són generats.
const fs = require('node:fs');
const path = require('node:path');
const { cleanProgram } = require('../sim/spike-engine');
const projects = require('../sim/spike-projects');

const root = path.resolve(__dirname, '..');
const { activities } = JSON.parse(fs.readFileSync(path.join(root, 'sim/spike-activities.json'), 'utf8'));
const out = path.join(root, '_assets/activitats/spike/projectes');
fs.mkdirSync(out, { recursive: true });

const sdaLabels = {
  'sp-benvinguda': 'Una benvinguda amb moviment',
  'sp-sensors-logistica': 'Sensors i logística en maqueta',
  'sp-debug-rutes': 'Depurar rutes i mecanismes',
  'sp-vent-model': 'Indicador de vent i senyals',
  'sp-eines-missio-eva': 'Eines i pinces per a la missió',
  'sp-laberint-mart': 'Missió de robòtica cooperativa',
};

for (const [index, activity] of activities.entries()) {
  const usedProjects = [...new Set(activity.exercises.map(ex => ex.project).filter(Boolean))];
  const guideLinks = usedProjects
    .map(key => projects[key] ? `[${projects[key].title}](../../sim/muntatges-spike/index.html#${projects[key].guide})` : '')
    .filter(Boolean);

  const exercises = activity.exercises.map((ex, i) => {
    const href = `/sim/index.html?robot=spike&activity=${activity.slug}&exercise=${i + 1}`;
    const setup = projects[ex.project];
    const project = {
      type: 'robotica-spike-prime',
      version: 2,
      scenario: ex.project || '',
      ports: ex.ports || { motor: setup?.motor || 'A', color: setup?.color || 'C', distance: setup?.distance || 'D' },
      activity: { slug: activity.slug, exercise: i + 1 },
      program: cleanProgram(ex.starter),
      emptyProgram: ex.starter.length === 0,
      environment: ex.environment,
    };
    fs.writeFileSync(path.join(out, `${ex.id}.json`), JSON.stringify(project, null, 2) + '\n');

    const envHint = ex.project && projects[ex.project]
      ? `muntatge **${projects[ex.project].title}**`
      : 'el **Banc de proves**';

    return `### ${i + 1}. ${ex.title}

${ex.prompt}

![Programa inicial de l’exercici ${i + 1}; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/${ex.id}-inici.svg)

[Obri aquest exercici al simulador](${href}) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/${ex.id}.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria ${envHint}, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

**Amb el robot:** reconstrueix aquests blocs a l’app SPIKE i fes la mateixa prova; anota les lectures reals abans d’ajustar el programa.
`;
  }).join('\n');

  const body = `---
title: ${JSON.stringify(activity.title)}
description: ${JSON.stringify(activity.objective + ' Una activitat en paper, al simulador i amb SPIKE Prime.')}
robot: spike
topic: ${JSON.stringify(activity.topic)}
cycle_label: ${JSON.stringify(activity.cycle)}
duration: ${JSON.stringify(activity.duration)}
order: ${index + 1}
---

<!-- Generat per _scripts/generate-spike-activities.js des de sim/spike-activities.json. -->

## 🎯 Què aprendrem?

${activity.objective}

És **una mateixa activitat amb tres entorns**, amb tres exercicis compartits. Es pot començar en qualsevol entorn; no és obligatori repetir-los tots. La resposta s’ha de justificar amb una predicció, una traça o una observació.

## 🧰 Materials i preparació

- [Fitxa de l’alumnat (PDF, 2 pàgines A4)](_assets/activitats/kits/${activity.slug}.pdf).
- [Recull de les ${activities.length} activitats (PDF, ${activities.length * 2} pàgines A4)](_assets/activitats/kits/sp-fitxes-tres-entorns.pdf).
- [Solucionari separat del professorat (PDF, ${activities.length} pàgines A4)](_assets/activitats/kits/sp-solucions-tres-entorns.pdf).
- **Paper:** llapis, goma i fitxa. No cal robot ni dispositiu; les lectures donades són dades de la prova.
- **Simulador:** navegador amb el [simulador de SPIKE Prime](/sim/index.html?robot=spike&activity=${activity.slug}&exercise=1). Cada enllaç carrega les peces inicials i l’escenari de l’exercici.
- **Robot:** kit LEGO Education SPIKE Prime 45678, hub carregat, app SPIKE i connexió USB o Bluetooth.${guideLinks.length ? ` Muntatges associats: ${guideLinks.join(', ')}.` : ''}

### Preparació amb el robot

Si cal, segueix [Primeres passes amb SPIKE Prime](../../tutorial/sp-primeres-passes/index.html). Connecta el hub, comprova els ports abans d’executar i mantén accessible el botó central del hub per aturar el programa.

${activity.robot}

Els valors del paper i del simulador són casos controlats. Al robot físic, mesureu els angles i distàncies reals (superfície, bateria i fricció influeixen en el moviment) i justifiqueu cada ajust.

## 👣 Desenvolupament pas a pas

${exercises}
## ✅ Evidències d’aprenentatge

- Prediu o proposa una solució abans de provar-la.
- Explica quina peça, lectura o condició determina el resultat.
- Compara el que esperava amb el que observa i justifica un canvi.

### Registre compartit

Per a cada exercici: **entorn, predicció, resultat, dificultat, canvi provat i dubte pendent**. Al robot afegiu els ports i les lectures mesurades. El criteri és el mateix als tres entorns; la traça en paper, el programa i l’observació són evidències alternatives.

## ♿ Variants i inclusió

Es pot respondre oralment, assenyalant o dibuixant les peces. En parella, alterneu qui prediu i qui comprova. Per donar suport, resolgueu una comparació o un moviment aïllat abans de provar tota la seqüència. Per ampliar, canvieu un llindar o un port i expliqueu què cal ajustar.

## 🔗 Transferència i referents

Connexió amb la situació d’aprenentatge [${sdaLabels[activity.sda] || activity.sda.replace('sp-', '').replaceAll('-', ' ')}](../../situacio/${activity.sda}/index.html). Les fitxes són pràctica de blocs i raonament; es poden incorporar a aquesta situació quan tinga sentit.

Els blocs corresponen als blocs de paraules de l’app LEGO Education SPIKE. [Recursos oficials de SPIKE Prime](https://education.lego.com/en-us/product-resources/spike-prime/downloads/technical-specifications/).
`;
  fs.writeFileSync(path.join(root, '_content/activitats', `${activity.slug}.md`), body);
}

console.log(`Generades ${activities.length} activitats i ${activities.reduce((n, a) => n + a.exercises.length, 0)} projectes inicials de SPIKE Prime.`);

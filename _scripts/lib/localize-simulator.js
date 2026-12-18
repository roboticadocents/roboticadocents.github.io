'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { SimPage } = require('../../_templates/pages/sim-page');
const { SpikeBuildPage } = require('../../_templates/pages/spike-build-page');
const { escapeHTML } = require('../../_templates/layout/utils');
const messages = require('../../sim/locales/es.json');
const guideMessages = require('../../sim/locales/spike-guide-es.json');
const movement = require('../../sim/locales/codey-movement-es.json');
const movementSlug = 'cr-moviment-discret-continu';

function localizeHTML(html, dictionary = messages) {
  // The templates use both literal text and escaped text. Leave scripts, markup and URLs intact.
  const translations = new Map(Object.entries(dictionary).flatMap(([source, translation]) => [
    [source, escapeHTML(translation)],
    [escapeHTML(source), escapeHTML(translation)]
  ]));
  const translate = text => translations.get(text) ?? text;
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<!--[\s\S]*?-->|<(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+/g, part => {
    if (part.startsWith('<script') || part.startsWith('<!--')) return part;
    if (part.startsWith('<')) {
      return part.replace(/(\s(?:aria-label|title|placeholder|label|alt|content)=")([^"]*)"/g,
        (_, opening, value) => opening + translate(value) + '"');
    }
    return part.replace(/^(\s*)(\S[\s\S]*?)(\s*)$/, (_, before, text, after) => before + translate(text) + after);
  });
}

// Localitza només els textos editorials: els programes i les dades del simulador
// sempre provenen de main. Si la branca castellana encara no té les dades,
// es conserva el comportament anterior.
function localizeSpikeActivities(source, target, spanishRoot) {
  const localized = path.join(spanishRoot, '_scripts/imprimibles-es/spike-activities.json');
  if (!fs.existsSync(localized)) return;
  const original = JSON.parse(fs.readFileSync(path.join(source, 'spike-activities.json'), 'utf8'));
  const translated = JSON.parse(fs.readFileSync(localized, 'utf8'));
  const translatedActivities = new Map(translated.activities.map(activity => [activity.slug, activity]));
  const activityFields = ['title', 'topic', 'objective', 'robot', 'cycle'];
  const exerciseFields = ['title', 'prompt', 'answer'];
  for (const activity of original.activities) {
    const translation = translatedActivities.get(activity.slug);
    if (!translation) continue;
    for (const field of activityFields) {
      if (typeof translation[field] === 'string') activity[field] = translation[field];
    }
    const exercises = new Map(translation.exercises.map(exercise => [exercise.id, exercise]));
    for (const exercise of activity.exercises) {
      const text = exercises.get(exercise.id);
      if (!text) continue;
      for (const field of exerciseFields) {
        if (typeof text[field] === 'string') exercise[field] = text[field];
      }
    }
  }
  fs.writeFileSync(path.join(target, 'spike-activities.json'), JSON.stringify(original, null, 2) + '\n');
}

function publishMovementActivity(source, target, spanishDist, spanishRoot) {
  const filename = 'codey-activities.json';
  const { activities } = JSON.parse(fs.readFileSync(path.join(source, filename), 'utf8'));
  const original = activities.find(activity => activity.slug === movementSlug);
  const spanish = JSON.parse(fs.readFileSync(path.join(target, filename), 'utf8'));
  const activity = {
    ...original, ...movement,
    exercises: original.exercises.map((exercise, index) => ({
      ...JSON.parse(JSON.stringify(exercise, (key, value) =>
        (key === 'value' || key === 'output.text') && value === 'FI' ? 'FIN' : value)),
      ...movement.exercises[index],
      id: `${movement.slug}-${index + 1}`
    }))
  };
  spanish.activities = [...spanish.activities.filter(item => item.slug !== activity.slug), activity];
  fs.writeFileSync(path.join(target, filename), JSON.stringify(spanish, null, 2) + '\n');

  const projects = path.join(spanishDist, '_assets/activitats/codey/projectes');
  fs.mkdirSync(projects, { recursive: true });
  const exercises = activity.exercises.map((exercise, index) => {
    const number = index + 1;
    const project = {
      type: 'robotica-codey', version: 2, program: exercise.starter,
      environment: exercise.environment, startPose: exercise.startPose,
      activity: { slug: activity.slug, exercise: number }
    };
    fs.writeFileSync(path.join(projects, `${exercise.id}.json`), JSON.stringify(project, null, 2) + '\n');
    return `<h3>${number}. ${escapeHTML(exercise.title)}</h3>
      <p>${escapeHTML(exercise.prompt)}</p>
      <p><a href="../../sim/?robot=codey-rocky&amp;activity=${activity.slug}&amp;exercise=${number}">Abre el ejercicio en el simulador</a> ·
      <a download href="../../_assets/activitats/codey/projectes/${exercise.id}.json">Descarga el proyecto inicial</a></p>`;
  }).join('\n');
  const { DetailPage } = require(path.join(spanishRoot, '_templates/pages/detail-page.js'));
  const html = DetailPage({
    title: activity.title,
    description: activity.objective,
    activeNav: 'robots',
    backHref: '../../robot/codey-rocky/index.html#activitats',
    backLabel: 'Codey Rocky',
    badges: [{ text: activity.topic, primary: true }, { text: activity.cycle }, { text: activity.duration }],
    content: `<h2>Materiales y preparación</h2>
      <p>En papel, anota una predicción y justifícala antes de probar. En el simulador, carga cada ejercicio y cambia una sola variable por ensayo. Con el robot, reconstruye los bloques en mBlock y registra las medidas reales.</p>
      <p>${escapeHTML(activity.robot)}</p>
      <p>Mantén accesible el interruptor del robot. El botón C solo detiene los motores si contiene el bloque de parada.</p>
      <p><a href="../../tutorial/cr-primeras-pasos/">Primeros pasos con Codey Rocky</a></p>
      <h2>Ejercicios</h2>${exercises}
      <h2>Registro de la prueba</h2>
      <p>Anota el entorno, tu predicción, el resultado, la dificultad, el cambio que has probado y una duda pendiente. Con el robot, añade las distancias o los ángulos medidos.</p>
      <p>Esta práctica se puede incorporar a la <a href="../../situacion/${activity.sda}/">situación de aprendizaje sobre el reparto</a>.</p>`
  });
  const directory = path.join(spanishDist, 'actividad', activity.slug);
  fs.mkdirSync(directory, { recursive: true });
  const movementPage = path.join(directory, 'index.html');
  if (!fs.existsSync(movementPage)) fs.writeFileSync(movementPage, html);

  const { ActivityCard } = require(path.join(spanishRoot, '_templates/components/activity-card.js'));
  const robotPage = path.join(spanishDist, 'robot/codey-rocky/index.html');
  const robotHTML = fs.readFileSync(robotPage, 'utf8');
  if (!robotHTML.includes(`id="activitat-${activity.slug}"`)) {
    const card = ActivityCard({ root: '../../', item: {
      id: `activitat-${activity.slug}`, url: `actividad/${activity.slug}/index.html`,
      tag: activity.topic, cicle: activity.cycle, titol: activity.title,
      descripcio: activity.objective, durada: activity.duration
    } });
    const activityGrid = /(<div\b[^>]*\bdata-activity-grid\b[^>]*>[\s\S]*?)(\s*<\/div>\s*<\/section>)/;
    fs.writeFileSync(robotPage, robotHTML.replace(activityGrid, (_, grid, end) => grid + '\n' + card + end));
  }
}

function publishSpanishSimulator(dist, spanishDist, spanishRoot) {
  const source = path.join(dist, 'sim');
  const target = path.join(spanishDist, 'sim');
  const localized = new Set(['index.html', 'codey-activities.json', 'muntatge-barrera', 'muntatges-spike']);
  for (const entry of fs.readdirSync(source)) {
    if (!localized.has(entry)) {
      fs.cpSync(path.join(source, entry), path.join(target, entry), { recursive: true });
    }
  }
  localizeSpikeActivities(source, target, spanishRoot);
  const html = SimPage({ language: 'es', messages });
  fs.writeFileSync(path.join(target, 'index.html'), localizeHTML(html));
  publishMovementActivity(source, target, spanishDist, spanishRoot);

  const { Document } = require(path.join(spanishRoot, '_templates/layout/document.js'));
  const guide = path.join(target, 'montajes-spike');
  fs.mkdirSync(guide, { recursive: true });
  fs.copyFileSync(path.join(dist, '_css/spike-build.css'), path.join(spanishDist, '_css/spike-build.css'));
  fs.writeFileSync(path.join(guide, 'index.html'),
    localizeHTML(SpikeBuildPage({ document: Document }), { ...messages, ...guideMessages }));
}

module.exports = { publishSpanishSimulator, localizeSpikeActivities, movementSlugs: { [movementSlug]: movement.slug } };

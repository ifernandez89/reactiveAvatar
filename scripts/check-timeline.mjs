import { validateEpisode } from '../public/relato/episodio.mjs';
import { stage } from './pulso-ep2.mjs';
import { blocks } from './ep2-revision.mjs';
import { stage as stageEp3 } from './pulso-ep3.mjs';
import { blocks as blocksEp3 } from './ep3-revision.mjs';
import { stage as stageEp4 } from './pulso-ep4.mjs';
import { blocks as blocksEp4 } from './ep4-revision.mjs';
import { stage as stageEp5 } from './pulso-ep5.mjs';
import { blocks as blocksEp5 } from './ep5-revision.mjs';
import test from 'node:test';
import { assemble } from '../public/relato/producer.mjs';

test('montaje WAV ajusta escenas, pausas y tiempos sin modificar el original', async () => {
  const wav = Buffer.alloc(48044);
  wav.write('RIFF'); wav.write('WAVEfmt ',8);
  wav.writeUInt32LE(16,16); wav.writeUInt32LE(65537,20);
  wav.writeUInt32LE(24000,24); wav.writeUInt16LE(16,34);
  wav.write('data',36); wav.writeUInt32LE(48000,40);
  const clips = libro1.cues.map(() => ({wav:wav.toString('base64')}));
  const mix = assemble({script:libro1,clips});
  assert.equal(mix.script.cues[1].at,1.38);
  const pcmBytes = clips.length * (48000 + 18240);
  assert.equal(mix.audio.size,44+pcmBytes);
  assert.equal(mix.script.duration,pcmBytes/48000);
  assert.equal(libro1.duration,835);
  assert.throws(() => assemble({script:libro1,clips:[]}));
});
import { narrationVoice } from '../public/relato/voice.mjs';

test('la voz elegida persiste aunque se reordenen o desaparezcan voces', () => {
  const data = new Map();
  const storage = { getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v) };
  const a = { name: 'A', lang: 'es-AR', voiceURI: 'a' };
  const b = { name: 'B', lang: 'es-ES', voiceURI: 'b' };
  assert.equal(narrationVoice([], storage), undefined);
  assert.equal(narrationVoice([b,a], storage), a);
  assert.equal(narrationVoice([{ ...a, voiceURI: 'c' },a], storage), a);
  assert.equal(narrationVoice([b], storage), undefined);
});
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { frame, prepareSpokenText, validate } from '../public/relato/timeline.mjs';
import {
  POSES,
  SHAPES,
  buildShape,
  morphShapes,
  normalizePose,
  normalizeShape,
  parseSvgPath,
  resolveChakra,
  solidEdges,
  solidVertices,
  defaultChakraForShape,
} from '../public/relato/pulso.mjs';

const v1 = validate(
  JSON.parse(readFileSync(new URL('../public/relato/guion.json', import.meta.url), 'utf8'))
);
const v2 = validate(
  JSON.parse(readFileSync(new URL('../public/relato/viaje-montana.json', import.meta.url), 'utf8'))
);

const pulso = validate(
  JSON.parse(readFileSync(new URL('../public/relato/pulso-geometrias.json', import.meta.url), 'utf8'))
);
const libro1 = validate(
  JSON.parse(readFileSync(new URL('../public/relato/el-ser-uno-libro-1.json', import.meta.url), 'utf8'))
);

test('pulso: chakras por nombre, elemento, color o número', () => {
  assert.equal(resolveChakra('tierra'), 0);
  assert.equal(resolveChakra('Raíz'), 0);
  assert.equal(resolveChakra('Corazón'), 3);
  assert.equal(resolveChakra('verde'), 3);
  assert.equal(resolveChakra('tercer ojo'), 5);
  assert.equal(resolveChakra('corona'), 6);
  assert.equal(resolveChakra(4), 3);
  assert.equal(resolveChakra('7'), 6);
  assert.equal(resolveChakra(2.5), 1.5);
  assert.equal(resolveChakra('desconocido'), null);
  assert.equal(resolveChakra(undefined), null);
});

test('pulso: catálogo de formas en español e inglés con fallback a círculo', () => {
  assert.equal(normalizeShape('Cuadrado'), 'square');
  assert.equal(normalizeShape('flor de la vida'), 'flowerOfLife');
  assert.equal(normalizeShape('Dodecaedro'), 'dodecahedron');
  assert.equal(normalizeShape('mujer'), 'woman');
  assert.equal(normalizeShape('algo raro'), 'circle');
  for (const name of SHAPES) {
    const geo = buildShape(name, { time: 1.3, arms: 0.5, legs: 0.4 });
    assert.ok(geo.polys.length > 0, name);
    for (const poly of geo.polys) {
      assert.ok(poly.pts.length >= 2, name);
      for (const [x, y] of poly.pts) assert.ok(Number.isFinite(x) && Number.isFinite(y), name);
    }
  }
  assert.equal(defaultChakraForShape('cube'), 0);
  assert.equal(defaultChakraForShape('octahedron'), 3);
});

test('pulso: sólidos platónicos con vértices y aristas correctos', () => {
  const expected = { tetrahedron: [4, 6], cube: [8, 12], octahedron: [6, 12], dodecahedron: [20, 30], icosahedron: [12, 30] };
  for (const [id, [v, e]] of Object.entries(expected)) {
    const verts = solidVertices(id);
    assert.equal(verts.length, v, id);
    assert.equal(solidEdges(verts).length, e, id);
    for (const p of verts) assert.ok(Math.abs(Math.hypot(...p) - 1) < 1e-9, `${id} en esfera unitaria`);
  }
});

test('pulso: siluetas humanoides cerradas, simétricas y con pies en el suelo', () => {
  for (const kind of ['man', 'woman']) {
    const [poly] = buildShape(kind, { arms: 0.5, legs: 0.4 }).polys;
    const ys = poly.pts.map((p) => p[1]);
    const xs = poly.pts.map((p) => p[0]);
    assert.ok(Math.min(...ys) < -1.9 && Math.min(...ys) > -2.1, `${kind}: coronilla`);
    assert.ok(Math.max(...ys) > -0.05 && Math.max(...ys) < 0.15, `${kind}: pies`);
    assert.ok(Math.abs(Math.max(...xs) + Math.min(...xs)) < 1e-6, `${kind}: simetría`);
  }
  const man = buildShape('man', { arms: 0.15 }).polys[0].pts;
  const woman = buildShape('woman', { arms: 0.15 }).polys[0].pts;
  const widthAt = (pts, y) => Math.max(...pts.filter((p) => Math.abs(p[1] - y) < 0.03).map((p) => Math.abs(p[0])));
  assert.ok(widthAt(woman, -1.0) < widthAt(man, -1.0), 'cintura femenina más angosta');
  assert.ok(widthAt(woman, -0.8) > widthAt(man, -0.8) - 0.01, 'cadera femenina más amplia');

  const lotus = buildShape('woman', { pose: 'loto' });
  assert.equal(lotus.seated, true);
  const lotusYs = lotus.polys[0].pts.map((p) => p[1]);
  assert.ok(Math.max(...lotusYs) > -0.1 && Math.max(...lotusYs) < 0.1, 'loto apoyado en y=0');
  assert.ok(Math.min(...lotusYs) > -1.65 && Math.min(...lotusYs) < -1.35, 'loto más bajo que de pie');

  // Todas las plantillas de poses (caminar, correr, saltar, acostado, volar, loto, arrodillado, abierto)
  assert.equal(normalizePose('caminar'), 'walk');
  assert.equal(normalizePose('correr'), 'run');
  assert.equal(normalizePose('saltar'), 'jump');
  assert.equal(normalizePose('acostado'), 'lie');
  assert.equal(normalizePose('volar'), 'fly');
  assert.equal(normalizePose('arrodillado'), 'kneel');
  assert.equal(normalizePose('despertar'), 'open');
  for (const kind of ['man', 'woman']) {
    for (const pose of POSES) {
      const g = buildShape(kind, { pose, time: 1.7 });
      assert.equal(g.chakraPoints.length, 7, `${kind}:${pose} chakras`);
      assert.ok(g.polys[0].pts.length > 40, `${kind}:${pose} contorno`);
      for (const [x, y] of g.polys[0].pts) assert.ok(Number.isFinite(x) && Number.isFinite(y));
    }
  }
  const lieGeo = buildShape('man', { pose: 'acostado' });
  const lieXs = lieGeo.polys[0].pts.map((p) => p[0]);
  const lieYs = lieGeo.polys[0].pts.map((p) => p[1]);
  assert.ok(Math.max(...lieXs) - Math.min(...lieXs) > Math.max(...lieYs) - Math.min(...lieYs), 'acostado es horizontal');
});

test('libro 1: El Ser Uno valida completo y reconstruye cualquier instante al retroceder', () => {
  assert.equal(libro1.duration, 835);
  assert.equal(libro1.cues.length, 55);
  assert.equal(libro1.cues[0].label, 'Introducción');
  libro1.cues.forEach((c, i) => assert.equal(frame(libro1, c.at).index, i));
  const fIntro = frame(libro1, 4);
  const fTera = frame(libro1, 226);
  const fDist = frame(libro1, 258);
  const fEvo = frame(libro1, 348);
  assert.ok(fIntro.entities.some((e) => e.id === 'open-nave' && e.shape === 'nave' && e.opacity > 0.9));
  assert.ok(fTera.entities.some((e) => e.id === 'p5-tera' && e.shape === 'planeta' && e.opacity > 0.9));
  assert.ok(fTera.entities.some((e) => e.id === 'p5-t' && e.shape === 'nave' && e.opacity > 0.9));
  assert.ok(fDist.entities.some((e) => e.id === 'p6-grav' && e.shape === 'gravedad' && e.opacity > 0.8));
  assert.ok(fDist.entities.some((e) => e.id === 'p6-mag' && e.shape === 'magnetismo' && e.opacity > 0.8));
  assert.ok(fEvo.entities.some((e) => e.id === 'p8-evo' && e.shape === 'adn' && e.opacity > 0.9));
  assert.deepEqual(frame(libro1, 226), fTera);
});

test('ensayo: ilustraciones visibles, cierre desplazado y solicitud compacta', () => {
  for (const [time,shape] of [[435,'ibis'],[450,'moon'],[480,'tablet'],[557,'hall'],[572,'city'],[782,'wave'],[798,'neurona'],[830,'galaxia']]) {
    const item = frame(libro1,time).entities.find(e => e.shape === shape && e.opacity > .8);
    assert.ok(item, shape);
    if (item.svgPath) assert.ok(parseSvgPath(item.svgPath).length);
  }
  const cues = libro1.cues.map(c => ({...c,spoken:prepareSpokenText(c)}));
  assert.match(cues[5].spoken,/Éin Sóf/);
  assert.match(cues[11].spoken,/^Éstas dimensiones coexisten/);
  assert.match(cues[11].text,/^Estas dimensiones/);
  assert.doesNotMatch(JSON.stringify(cues),/sueño|montaña|Elías|\b(yo|mí|mi|me)\b/i);
  assert.ok(Buffer.byteLength(JSON.stringify({...libro1,cues})) < 100000);
});

test('tts: normaliza numerales romanos, rayas y nombres para evitar errores de pronunciación', () => {
  assert.equal(prepareSpokenText('Libro I — El Ser Uno'), 'Libro primero, El Ser Uno');
  assert.equal(prepareSpokenText('energías-pensamientos de Thoth y Jung'), 'energías pensamientos de Tot y Yung');
  assert.equal(prepareSpokenText('la sombra junguiana en TERA'), 'la sombra yunguiana en Tera');
  assert.equal(prepareSpokenText({ text: 'Texto escrito', spoken: 'Pronunciación exacta' }), 'Pronunciación exacta');
  // Ningún fragmento del Episodio 01 debe contener "Libro I" que suene como "Libro y"
  for (const cue of libro1.cues) {
    assert.ok(!/\bLibro\s+I\b/.test(prepareSpokenText(cue)));
    assert.ok(!/—/.test(prepareSpokenText(cue)));
  }
});

test('pulso: morphing suave entre formas y carga de contornos SVG', () => {
  const a = buildShape('circulo');
  const b = buildShape('cuadrado');
  const mid = morphShapes(a, b, 0.5);
  assert.equal(mid.polys[0].pts.length, 160);
  for (const [x, y] of mid.polys[0].pts) assert.ok(Number.isFinite(x) && Number.isFinite(y));

  const svg = parseSvgPath('M 0 0 L 100 0 L 100 50 Q 50 100 0 50 Z');
  assert.equal(svg.length, 1);
  assert.equal(svg[0].closed, true);
  assert.ok(svg[0].pts.length > 20);
  for (const [x, y] of svg[0].pts) assert.ok(Math.abs(x) <= 1.001 && Math.abs(y) <= 1.001);
});

test('pulso: relato demo con pistas de chakra, brazos y rotación', () => {
  const at = (t, id) => frame(pulso, t).entities.find((e) => e.id === id);
  assert.equal(at(30, 'hombre').chakra, 1);
  assert.equal(at(50, 'hombre').chakra, 4);
  assert.equal(at(50, 'mujer').chakra, 4);
  assert.ok(at(40, 'hombre').chakra > 1 && at(40, 'hombre').chakra < 4);
  assert.equal(at(16, 'cuadrado').rotation, 45);
  assert.ok(at(45, 'hombre').arms > 0.7);
  assert.deepEqual(frame(pulso, 41.2), frame(pulso, 41.2));
  assert.throws(() =>
    validate({ ...pulso, entities: [{ id: 'x', type: 'pulse', tracks: { chakra: [[0, 9]] } }] })
  );
  assert.throws(() => validate({ ...pulso, entities: [{ id: 'x', type: 'pulse', chakra: 0 }] }));
});

test('v1: límites, cortes y regreso a un instante anterior', () => {
  assert.equal(frame(v1, -1).index, 0);
  v1.cues.forEach((c, i) => assert.equal(frame(v1, c.at).index, i));
  assert.equal(frame(v1, 1000).time, v1.duration);
  const a = frame(v1, 30.5);
  assert.equal(a.rise, 0.5);
  assert.equal(frame(v1, 56).sky, 1);
  assert.deepEqual(frame(v1, 30.5), a);
  assert.equal(frame(v1, v1.duration).glow, 0);
});

test('v1: rechaza tiempos repetidos y valores fuera de rango', () => {
  assert.throws(() => validate({ ...v1, cues: [v1.cues[0], v1.cues[0]] }));
  assert.throws(() => validate({ ...v1, tracks: { ...v1.tracks, rise: [[0, 2]] } }));
});

test('v2: relato declarativo casa → camino → montaña y seek determinista hacia atrás', () => {
  assert.equal(frame(v2, -5).index, 0);
  v2.cues.forEach((c, i) => assert.equal(frame(v2, c.at).index, i));
  assert.equal(frame(v2, 999).time, v2.duration);

  const startFrame = frame(v2, 0);
  const travelerStart = startFrame.entities.find((e) => e.id === 'viajera');
  assert.equal(travelerStart.opacity, 0);
  assert.equal(travelerStart.x, 198);

  const midFrame = frame(v2, 35);
  const travelerMid = midFrame.entities.find((e) => e.id === 'viajera');
  assert.equal(travelerMid.opacity, 1);
  assert.ok(travelerMid.x > 400 && travelerMid.x < 700);
  assert.ok(travelerMid.speed > 1.5, 'La viajera debe reportar velocidad positiva al caminar');

  const arrivalFrame = frame(v2, 60);
  const travelerEnd = arrivalFrame.entities.find((e) => e.id === 'viajera');
  assert.equal(travelerEnd.x, 948);
  assert.equal(travelerEnd.speed, 0, 'Al llegar y detenerse la velocidad debe volver a 0');

  // Retroceder desde t=60 hasta t=35 debe reconstruir exactamente el mismo cuadro
  assert.deepEqual(frame(v2, 35), midFrame);

  // Orden de capas (z) ascendente
  for (let i = 1; i < midFrame.entities.length; i++) {
    assert.ok(midFrame.entities[i].z >= midFrame.entities[i - 1].z);
  }
});

test('v2: valida entidades y tolera tipos desconocidos para fallback seguro a símbolo', () => {
  assert.throws(() =>
    validate({ ...v2, entities: [v2.entities[0], { ...v2.entities[0] }] })
  );
  assert.throws(() =>
    validate({
      ...v2,
      entities: [{ id: 'bad', type: 'house', tracks: { opacity: [[0, 1.5]] } }],
    })
  );
  assert.throws(() =>
    validate({
      ...v2,
      entities: [{ id: 'bad-prop', type: 'house', tracks: { spin: [[0, 1]] } }],
    })
  );

  // Un tipo no listado (propuesto por LLM) pasa validación para renderizarse como símbolo
  const custom = validate({
    version: 2,
    title: 'Prueba fallback',
    duration: 10,
    cues: [{ at: 0, label: 'Inicio', text: 'Prueba de símbolo.' }],
    entities: [{ id: 'brujula', type: 'compass', x: 640, y: 300, text: 'Brújula' }],
  });
  assert.equal(frame(custom, 5).entities[0].type, 'compass');
});

test('Episodio 02 conserva la narración y el motivo visual de cada escena', () => {
  const story = validate(JSON.parse(readFileSync(new URL('../public/relato/ep2-pulso.json', import.meta.url))));
  assert.equal(story.cues.length, 56);
  assert.deepEqual(story.cues.map(c => c.text), blocks.flatMap(b => b.lines));
  assert.deepEqual(story.cues.map(c => c.label), blocks.flatMap(b => b.lines.map(() => b.topic)));
  assert.ok(story.duration >= 720 && story.duration <= 900);
  assert.ok(readFileSync(new URL('../public/relato/ep2-pulso.mp3', import.meta.url)).length > 0);
  validateEpisode(story);
  for (const [i, cue] of story.cues.entries()) {
    assert.ok(prepareSpokenText(cue).length <= 450);
    const motif = blocks.flatMap(b => b.shots)[i];
    assert.ok(cue.text.toLowerCase().includes(motif.toLowerCase()), motif);
    const end = story.cues[i+1]?.at ?? story.duration;
    const expected = stage(i, motif, cue.at, end);
    assert.deepEqual(story.entities.filter(e => e.cue === i), JSON.parse(JSON.stringify(expected)));
    assert.ok(frame(story,(cue.at+end)/2).entities.some(e => e.cue === i && e.opacity > .5));
  }
});

test('cada relato nuevo documenta la comparación, el reúso y el arte nuevo', async () => {
  const { readdirSync } = await import('node:fs');
  const files = readdirSync(new URL('../public/relato/', import.meta.url));
  const previous = new Set(['el-ser-uno-libro-1.json', 'guion.json', 'la-doctrina-secreta-ep2.json',
    'pulso-geometrias.json', 'viaje-montana.json']);
  const reviews = JSON.parse(readFileSync(new URL('../docs/revision-visual.json', import.meta.url)));
  for (const file of files.filter(f => f.endsWith('.json') && !previous.has(f))) {
    validateEpisode(JSON.parse(readFileSync(new URL('../public/relato/' + file, import.meta.url))));
    const review = reviews[file];
    assert.ok(review?.comparacion?.trim() && review.reutilizacion?.trim(), 'Falta revisión visual de ' + file);
    assert.ok(Array.isArray(review.nuevos) && review.nuevos.length && review.nuevos.every(s => s.trim()),
      'Registrar las ilustraciones nuevas de ' + file);
  }
});

test('la producción rechaza dibujantes alternativos, formas ausentes y ondas anuladas', () => {
  const story = JSON.parse(readFileSync(new URL('../public/relato/ep2-pulso.json', import.meta.url)));
  for (const patch of [{type:'doctrina'}, {shape:'no-existe'}, {wave:0}]) {
    assert.throws(() => validateEpisode({...story, entities:[{id:'x', type:'pulse', shape:'circle', ...patch}]}));
  }
});

test('el círculo inicial de Pulso Austral mantiene su forma y responde a las bandas reales', async t => {
  const { draw } = await import('../public/relato/scene.mjs');
  const story = validateEpisode(JSON.parse(readFileSync(new URL('../public/relato/ep2-pulso.json', import.meta.url))));
  const first = frame(story,0).entities.filter(e=>e.opacity>0);
  assert.deepEqual(first.map(e=>e.symbol), ['hoja','circle','lapiz']);
  const ring = first[1];
  assert.equal(ring.shape,'circle');
  assert.equal(ring.size,175);
  assert.ok(frame(story,5).entities.some(e=>e.size===8 && e.opacity>0));
  const original = globalThis.Path2D;
  t.after(()=>{if(original) globalThis.Path2D=original; else delete globalThis.Path2D});
  globalThis.Path2D=class {
    points=[];
    moveTo(x,y){this.points.push([x,y])}
    lineTo(x,y){this.points.push([x,y])}
    closePath(){}
  };
  function trace(bands) {
    const passes=[];
    const gradient=()=>({addColorStop(){}});
    const ctx=new Proxy({canvas:{width:1280,height:720},createRadialGradient:gradient,
      createLinearGradient:gradient,createConicGradient:gradient,stroke(path){if(path)passes.push(path.points)}},
      {get:(ctx,k)=>ctx[k]??(()=>{})});
    draw(ctx,{...story,entities:[ring]},0,{energy:.3,bass:.2,bands},{subtitles:false});
    assert.equal(passes.length,4);
    for(const [x,y] of passes[0]) assert.ok(Math.abs(Math.hypot(x,y)-175)<4);
    return passes[0];
  }
  assert.notDeepEqual(trace(Array(32).fill(0)),trace(Array(32).fill(1)));
});

test('Episodio 02 mantiene la lectura de Dzyan y los antepasados lunares sin la trama del celular', () => {
  const { cues, entities } = JSON.parse(readFileSync(new URL('../public/relato/ep2-pulso.json', import.meta.url)));
  const narration = cues.map(c => c.text).join(' ');
  for (const term of ['Dzyan', 'Fohat', 'Pitris', 'Hijos de la Sabiduría', 'Iniciador']) {
    assert.ok(narration.includes(term), term);
  }
  assert.doesNotMatch(narration, /celular|captura de pantalla|mensaje al grupo|pulgar|teléfono/i);
  assert.ok(entities.every(e => !['telefono', 'captura', 'enviar', 'llamada'].includes(e.symbol)));
});

test('Episodio 03 conserva la narración, continuidad EP02→EP03, cifras legibles y cierre hacia EP04', () => {
  const story = validateEpisode(
    JSON.parse(readFileSync(new URL('../public/relato/ep3-pulso.json', import.meta.url), 'utf8')),
  );
  assert.equal(story.cues.length, 70);
  assert.deepEqual(story.cues.map((c) => c.text), blocksEp3.flatMap((b) => b.lines));
  assert.deepEqual(story.cues.map((c) => c.label), blocksEp3.flatMap((b) => b.lines.map(() => b.topic)));
  assert.ok(story.duration >= 650 && story.duration <= 1500);
  assert.ok(readFileSync(new URL('../public/relato/ep3-pulso.mp3', import.meta.url)).length > 0);
  for (const [i, cue] of story.cues.entries()) {
    assert.ok(prepareSpokenText(cue).length <= 450, 'longitud excesiva en cue ' + i);
    const motif = blocksEp3.flatMap((b) => b.shots)[i];
    assert.ok(cue.text.toLowerCase().includes(motif.toLowerCase()), motif);
    const end = story.cues[i + 1]?.at ?? story.duration;
    const expected = stageEp3(i, motif, cue.at, end);
    assert.deepEqual(story.entities.filter((e) => e.cue === i), JSON.parse(JSON.stringify(expected)));
    assert.ok(frame(story, (cue.at + end) / 2).entities.some((e) => e.cue === i && e.opacity > 0.5));
  }
  // Continuidad exacta con el plano 55 del EP02 (hoja + dos círculos con centros en 475 y 805)
  const first = frame(story, 0).entities.filter((e) => e.opacity > 0);
  assert.deepEqual(first.map((e) => e.symbol), ['hoja', 'circle', 'circle', 'circle', 'circle']);
  assert.deepEqual(first.filter((e) => e.size === 134).map((e) => e.x), [475, 805]);
  // Cifras 139 y 931 presentes y con onda contenida para mantener legibilidad
  const num139 = story.entities.filter((e) => e.symbol === 'num139');
  const num931 = story.entities.filter((e) => e.symbol === 'num931');
  assert.ok(num139.length >= 3 && num931.length >= 4);
  for (const e of [...num139, ...num931]) assert.ok(e.wave > 0 && e.wave <= 0.05, e.id);
  // Cierre en esfera luminosa pulsante persistente (puente a EP04)
  const closing = frame(story, story.duration).entities.filter((e) => e.opacity > 0.9);
  assert.deepEqual(closing.map((e) => e.shape), ['sphere']);
});

test('Episodio 04 conserva la narración de Steiner, continuidad EP03→EP04, flores de loto y punto final hacia EP05', () => {
  const story = validateEpisode(
    JSON.parse(readFileSync(new URL('../public/relato/ep4-pulso.json', import.meta.url), 'utf8')),
  );
  assert.equal(story.cues.length, 70);
  assert.deepEqual(story.cues.map((c) => c.text), blocksEp4.flatMap((b) => b.lines));
  assert.deepEqual(story.cues.map((c) => c.label), blocksEp4.flatMap((b) => b.lines.map(() => b.topic)));
  assert.ok(story.duration >= 700 && story.duration <= 1500);
  assert.ok(readFileSync(new URL('../public/relato/ep4-pulso.mp3', import.meta.url)).length > 0);
  for (const [i, cue] of story.cues.entries()) {
    assert.ok(prepareSpokenText(cue).length <= 450, 'longitud excesiva en cue ' + i);
    const motif = blocksEp4.flatMap((b) => b.shots)[i];
    assert.ok(cue.text.toLowerCase().includes(motif.toLowerCase()), motif);
    const end = story.cues[i + 1]?.at ?? story.duration;
    const expected = stageEp4(i, motif, cue.at, end);
    assert.deepEqual(story.entities.filter((e) => e.cue === i), JSON.parse(JSON.stringify(expected)));
    assert.ok(frame(story, (cue.at + end) / 2).entities.some((e) => e.cue === i && e.opacity > 0.5));
  }
  // Continuidad exacta con el plano 69 del EP03 (esfera luminosa en 640,289 size 135)
  const first = frame(story, 0).entities.filter((e) => e.opacity > 0);
  assert.equal(first[0].shape, 'sphere');
  assert.equal(first[0].size, 135);
  // Cuatro flores de loto radiales presentes con onda controlada
  for (const lotus of ['loto16', 'loto12', 'loto10', 'loto6']) {
    assert.ok(story.entities.some((e) => e.symbol === lotus && e.wave > 0), lotus);
  }
  // Dos umbrales (Guardián Menor y Mayor) y cierre en punto luminoso persistente (puente a EP05)
  assert.ok(story.entities.some((e) => e.symbol === 'umbral_menor'));
  assert.ok(story.entities.some((e) => e.symbol === 'umbral_mayor'));
  const closing = frame(story, story.duration).entities.filter((e) => e.opacity > 0.5);
  assert.ok(closing.some((e) => e.shape === 'circle' && e.size === 18 && e.opacity > 0.95));
});

test('Episodio 05 conserva la narración didáctica de Grinberg, continuidad EP04→EP05, diagramas clave y cero spoilers futuros', () => {
  const story = validateEpisode(
    JSON.parse(readFileSync(new URL('../public/relato/ep5-pulso.json', import.meta.url), 'utf8')),
  );
  assert.equal(story.cues.length, 70);
  assert.deepEqual(story.cues.map((c) => c.text), blocksEp5.flatMap((b) => b.lines));
  assert.deepEqual(story.cues.map((c) => c.label), blocksEp5.flatMap((b) => b.lines.map(() => b.topic)));
  assert.ok(story.duration >= 700 && story.duration <= 1500);
  assert.ok(readFileSync(new URL('../public/relato/ep5-pulso.mp3', import.meta.url)).length > 0);
  for (const [i, cue] of story.cues.entries()) {
    assert.ok(prepareSpokenText(cue).length <= 450, 'longitud excesiva en cue ' + i);
    const motif = blocksEp5.flatMap((b) => b.shots)[i];
    assert.ok(cue.text.toLowerCase().includes(motif.toLowerCase()), motif);
    const end = story.cues[i + 1]?.at ?? story.duration;
    const expected = stageEp5(i, motif, cue.at, end);
    assert.deepEqual(story.entities.filter((e) => e.cue === i), JSON.parse(JSON.stringify(expected)));
    assert.ok(frame(story, (cue.at + end) / 2).entities.some((e) => e.cue === i && e.opacity > 0.5));
  }
  // Continuidad exacta con el plano 69 del EP04 (punto luminoso size=18 + halo size=54 en 640,289)
  const first = frame(story, 0).entities.filter((e) => e.opacity > 0);
  assert.equal(first[0].shape, 'circle');
  assert.equal(first[0].size, 18);
  assert.equal(first[1].shape, 'circle');
  assert.equal(first[1].size, 54);
  // Diagramas didácticos esenciales presentes con onda calibrada para legibilidad
  for (const sym of [
    'reticula',
    'reticula_curva',
    'embudo_retina',
    'interferencia_estanque',
    'orbitales',
    'haz_enfoque',
    'jaula_faraday',
    'traza_eeg',
    'curva_ruido',
    'sendero_horizonte',
  ]) {
    const found = story.entities.filter((e) => e.symbol === sym);
    assert.ok(found.length > 0, 'Falta diagrama ' + sym);
    for (const e of found) assert.ok(e.wave > 0 && e.wave <= 0.12, e.id);
  }
  // Cierre persistente en horizonte abierto sin spoilers de episodios posteriores (Regla en piedra)
  const closing = frame(story, story.duration).entities.filter((e) => e.opacity > 0.5);
  assert.ok(closing.some((e) => e.symbol === 'sendero_horizonte' && e.opacity > 0.95));
  const fullTextAndLabels =
    story.cues.map((c) => c.text + ' ' + c.label).join(' ') +
    ' ' +
    story.entities.map((e) => e.text || '').join(' ');
  assert.doesNotMatch(
    fullTextAndLabels,
    /\b(Castaneda|don Juan|Jung|Freud|Weiss|Sabán|Saban|EP06|próximo episodio|siguiente episodio)\b/i,
    'Regla en piedra: prohibido spoilear episodios futuros',
  );
  // Verificación de pronunciación limpia para términos técnicos
  assert.match(prepareSpokenText('La lattice de Grinberg-Zylberbaum en cámaras de Faraday y Physics Essays'), /látis.*Silberbáum.*Fáraday.*Físics Éseis/);
});

test('EP06 conserva la casa, las dos calaveras, la voz y los subtítulos', async () => {
  const {blocks} = await import('./ep6-revision.mjs');
  const {stage} = await import('./pulso-ep6.mjs');
  const asset = name => readFileSync(new URL('../public/relato/ep6' + name, import.meta.url));
  const story = validateEpisode(JSON.parse(asset('-pulso.json')));
  assert.equal(blocks.length, 9);
  assert.deepEqual(story.cues.map(c => c.text), blocks.flatMap(b => b.lines));
  assert.ok(asset('-pulso.mp3').length > 0);
  for (const [i, cue] of story.cues.entries()) {
    const end = story.cues[i+1]?.at ?? story.duration;
    assert.deepEqual(story.entities.filter(e => e.cue === i), stage(i, cue.text, cue.at, end));
    assert.ok(story.captions.some(c => c.start === cue.at && c.end <= end));
  }
  const motifs = i => story.entities.filter(e => e.cue === i).map(e => e.symbol);
  assert.deepEqual(motifs(0), ['linterna','monte']);
  assert.deepEqual(motifs(39), ['ladrillos','losa']);
  assert.deepEqual(motifs(40), ['hueco','gruta']);
  assert.deepEqual(motifs(41), ['craneo','craneo']);
  assert.deepEqual(motifs(62), ['puerta','manija']);
  const srt = asset('.srt').toString('latin1').replaceAll('\r','');
  for (const [i, c] of story.captions.entries()) {
    assert.ok(c.end > c.start && c.start >= (story.captions[i-1]?.end ?? 0));
    assert.ok(srt.includes(c.text.replaceAll('\r','')));
  }
});

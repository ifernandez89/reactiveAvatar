import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { frame, validate } from '../public/relato/timeline.mjs';

const v1 = validate(
  JSON.parse(readFileSync(new URL('../public/relato/guion.json', import.meta.url), 'utf8'))
);
const v2 = validate(
  JSON.parse(readFileSync(new URL('../public/relato/viaje-montana.json', import.meta.url), 'utf8'))
);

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

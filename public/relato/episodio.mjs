import { validate } from './timeline.mjs';
import { SHAPES, parseSvgPath } from './pulso.mjs';

// Contrato exclusivo de producción. Los ejemplos históricos conservan el lector general.
export function validateEpisode(data) {
  const story = validate(data);
  if (story.version !== 2 || story.backdrop?.style !== 'cosmos')
    throw Error('Los episodios requieren Pulso Austral 2D, JSON v2 y fondo cosmos');
  for (const e of story.entities) {
    if (e.type !== 'pulse') throw Error('Solo entidades pulse en episodios: ' + e.id);
    const valid = e.svgPath
      ? typeof e.svgPath === 'string' && parseSvgPath(e.svgPath).length
      : SHAPES.includes(e.shape);
    if (!valid || (e.morphTo && !SHAPES.includes(e.morphTo))) throw Error('Contorno desconocido en ' + e.id);
    if (e.wave === 0 || e.tracks?.wave?.every(([, value]) => value === 0))
      throw Error('Contorno sin reacción espectral: ' + e.id);
  }
  return story;
}

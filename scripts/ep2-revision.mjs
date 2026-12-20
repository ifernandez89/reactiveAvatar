import { readFileSync } from 'node:fs';

import { plates } from '../public/relato/doctrina.mjs';

export const blocks = readFileSync(new URL('../docs/ep2-locucion.txt', import.meta.url), 'utf8')
  .trim().split(/\r?\n\r?\n/).map((block, i) => {
    const [topic, ...lines] = block.split(/\r?\n/);
    const plans = plates.slice(i*7,i*7+7);
    if (!topic || lines.length !== 7 || plans.length !== lines.length ||
        lines.some(line => !line.trim() || line.length > 450)) throw Error('Revisar bloque ' + (i + 1));
    return { topic, lines, shots: plans };
  });
if (blocks.length !== 8) throw Error('Se esperaban ocho bloques');
export const dir = 'exports/ep2-revision/';

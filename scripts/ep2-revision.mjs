import { readFileSync } from 'node:fs';

// Las filas siguen el orden de la locución. Cada bloque contiene siete planos.
const shots = [
  'circle sphere unir|book eye expandir|infinity book separar|circle man orbitar|circle sphere unir|woman book reflejar|galaxy eye transformar',
  'wave eye reflejar|wave spiral expandir|wave nimeo separar|sphere seedOfLife unir|seedOfLife planet transformar|sphere galaxy expandir|circle book reflejar',
  'wave circle unir|wave infinity expandir|planet spiral orbitar|sphere wave transformar|planet ringedPlanet separar|man woman separar|galaxy man unir',
  'planet spiral orbitar|man book separar|book eye reflejar|circle spiral separar|woman man reflejar|heart book expandir|eye heart unir',
  'man woman separar|heart wave expandir|heart neuron separar|neuron eye reflejar|neuron magnet unir|heart sphere expandir|man wave separar',
  'wave spiral expandir|eye wave separar|book infinity unir|man woman separar|heart infinity orbitar|eye book reflejar|man heart unir',
  'man eye reflejar|neuron wave unir|woman spiral separar|sphere seedOfLife expandir|planet spiral orbitar|eye infinity separar|ship planet orbitar',
  'ship planet separar|galaxy eye unir|wave seedOfLife transformar|ship book separar|galaxy circle orbitar|circle sphere separar|circle book unir',
];

export const blocks = readFileSync(new URL('../docs/ep2-locucion.txt', import.meta.url), 'utf8')
  .trim().split(/\r?\n\r?\n/).map((block, i) => {
    const [topic, ...lines] = block.split(/\r?\n/);
    const plans = shots[i].split('|').map(plan => {
      const [figura, segunda, accion] = plan.split(' ');
      return { figura, segunda, accion };
    });
    if (!topic || lines.length !== 7 || plans.length !== lines.length ||
        lines.some(line => !line.trim() || line.length > 450)) throw Error('Revisar bloque ' + (i + 1));
    return { topic, lines, shots: plans };
  });
if (blocks.length !== 8) throw Error('Se esperaban ocho bloques');
export const dir = 'exports/ep2-revision/';

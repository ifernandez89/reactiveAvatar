import { readFileSync } from 'node:fs';

export const plates = [
  'círculo|hoja|línea|interior|raíz|papel|identidad',
  'agua|vibración|rayo|huevo|germen|átomo|poema',
  'voz|pausa|manvantara|pralaya|globo|panadería|ritmos',
  'rondas|razas raíz|quinta|calendario|jerarquía|dignidad|viajeros',
  'estancia|rayo|cuenta|luna|chispa|piedra|Manu',
  'Constructores|Pitris|sombra|globos|etérea|contemplación|Sabiduría',
  'umbral|peregrinos|civilizaciones|destellos|peregrinación|memoria|origen',
  'viajeros|Alfa Centauri|colores|versos|creador|segundo círculo|puntos',
].flatMap((row) => row.split('|'));

export const blocks = readFileSync(new URL('../docs/ep2-locucion.txt', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n\r?\n/)
  .map((block, i) => {
    const [topic, ...lines] = block.split(/\r?\n/);
    const plans = plates.slice(i * 7, i * 7 + 7);
    if (
      !topic ||
      lines.length !== 7 ||
      plans.length !== lines.length ||
      lines.some((line) => !line.trim() || line.length > 450)
    )
      throw Error('Revisar bloque ' + (i + 1));
    return { topic, lines, shots: plans };
  });
if (blocks.length !== 8) throw Error('Se esperaban ocho bloques');
export const dir = 'exports/ep2-revision/';

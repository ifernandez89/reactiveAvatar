import { readFileSync } from 'node:fs';

export const plates = [
  'abrir los ojos|esfera|luz|ondas electromagnéticas|neuronas|Grinberg|quince años',
  'vacío|orificio|constelaciones|lattice|retícula|sintergia|Luna',
  'cerebro|comprimir|retina|corteza|pulsos eléctricos|milisegundos|digital',
  'campo neuronal|oscilación|analógica|estanque|interferencia|paisajes|hipótesis',
  'silencio|orbitales|frecuencias|coherencia|cimática|Sunyata|sintonía',
  'paradoja|habitación|linterna|tálamo|tres ubicaciones|dilema|Observador',
  'teñida|emociones|atestiguar|Meditación Autoalusiva|frontera|tiempo|presente',
  'dos cerebros|Hipercampo|Potencial Transferido|veinte minutos|Faraday|destellos|onda sincronizada',
  'rigor|neurociencia|gravedad|límites metodológicos|siete parejas|falsos positivos|replicar',
  'umbral|instante|puente|metáforas|célula|horizonte|mirarlo',
].flatMap((row) => row.split('|'));

export const blocks = readFileSync(new URL('../docs/ep5-locucion.txt', import.meta.url), 'utf8')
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

if (blocks.length !== 10) throw Error('Se esperaban diez bloques');
export const dir = 'exports/ep5-revision/';

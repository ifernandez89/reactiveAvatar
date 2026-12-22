import { readFileSync } from 'node:fs';

export const plates = [
  'plano astral|sentidos|Steiner|facultades|puerta|veneración|libre albedrío',
  'cinco minutos|quietud|extraño|hábitos|quehaceres|meditación|atención',
  'tres grandes etapas|anillos|planta|piedra|órganos|sentido común|personas',
  'tres imágenes|prueba del fuego|escritura oculta|prueba del agua|prueba del aire|paciencia|metáfora',
  'flores de loto|dieciséis pétalos|ocho prácticas|doce pétalos|calor anímico|diez pétalos|prisa',
  'sueños|orden|cautela|continuidad|estudio racional|mediumnidad|antroposofía',
  'desequilibra|tres fuerzas|escinde|despotismo|sentimental|intelecto|humildad',
  'umbral|Guardián Menor|acciones pasadas|almas colectivas|sombras|sendero|Castaneda',
  'Guardián Mayor|elección|mundo sensible|bifurcación|egoísta|servicio|puerta',
  'mapa|flores de loto|vida cotidiana|decisión|punto luminoso|Grinberg|mirar',
].flatMap((row) => row.split('|'));

export const blocks = readFileSync(new URL('../docs/ep4-locucion.txt', import.meta.url), 'utf8')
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
export const dir = 'exports/ep4-revision/';

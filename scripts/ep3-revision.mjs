import { readFileSync } from 'node:fs';

export const plates = [
  'hoja|levantarse|círculo|habitación|volar|plano astral|interpenetran',
  'siete planos|cebolla|atraviesa|cama|siete subplanos|escalas|mirar',
  'cubo|cuarta dimensión|advertencia|139|931|memoria|tres dígitos',
  'vehículos|doble etérico|cuerpo astral|cuerpo causal|huevo áureo|colores|emociones',
  'siete subplanos|séptimo|calles|tres subplanos superiores|casa|superficie|paisaje',
  'vivos|dormimos|fragmentos|discípulos|contraste|chispa|habitación',
  'figura conocida|muerte|deseos|duelo|sombra|cascarón|voz',
  'no humanos|esencia elemental|espíritus de la naturaleza|devas|tres presencias|siglo diecinueve|materia plástica',
  'habitantes artificiales|seres-pensamientos|existencia temporal|recuerdo|paralelo|enojo|responsabilidad',
  '931|139|amanecer|chispa|mapa|volar|mirando',
].flatMap((row) => row.split('|'));

export const blocks = readFileSync(new URL('../docs/ep3-locucion.txt', import.meta.url), 'utf8')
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
export const dir = 'exports/ep3-revision/';

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const dir = 'exports/ep2/';
// Alternating palettes keep consecutive shots distinct while Qwen chooses each pairing.
const palettes = [
  ['circle sphere infinity', 'wave galaxy spiral', 'eye book nimeo'],
  ['wave gravity spiral', 'sphere seedOfLife nimeo', 'flowerOfLife vesica circle'],
  ['planet galaxy ringedPlanet', 'infinity spiral wave', 'gravity sphere circle'],
  ['man woman planet', 'spiral book eye', 'heart neuron vesica'],
  ['woman man eye', 'neuron heart magnet', 'sphere wave spiral'],
  ['man woman heart', 'wave infinity magnet', 'nimeo spiral gravity'],
  ['sphere eye neuron', 'infinity seedOfLife spiral', 'woman man flowerOfLife'],
  ['ship planet galaxy', 'circle wave infinity', 'book eye sphere'],
];
const moves = ['orbitar', 'separar', 'unir', 'transformar', 'reflejar', 'expandir'];
for (let i = 0; i < 8; i++) {
  const file = dir + 'stage-' + i + '.json';
  for (let n = 0; n < 150 && !existsSync(dir + 'final-' + i + '.json'); n++)
    await new Promise((r) => setTimeout(r, 4000));
  const { lines } = JSON.parse(readFileSync(dir + 'final-' + i + '.json'));
  if (existsSync(file) && JSON.stringify(JSON.parse(readFileSync(file)).lines) === JSON.stringify(lines))
    continue;
  const properties = {};
  for (let j = 0; j < 7; j++) {
    const palette = palettes[i].map((p) => p.split(' '));
    const fields = {
      figura: { enum: palette[j % 3] },
      segunda: { enum: palette[(j + 1) % 3] },
      accion: { enum: moves.filter((_, n) => n % 2 === (i + j) % 2) },
    };
    properties['s' + j] = { type: 'object', properties: fields, required: Object.keys(fields) };
  }
  const r = await fetch('http://127.0.0.1:11434/api/chat', {
    method: 'POST',
    redirect: 'error',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model: 'qwen3:8b',
      think: false,
      stream: false,
      format: { type: 'object', properties, required: Object.keys(properties) },
      options: { num_ctx: 8192, num_predict: 900, temperature: 0.6, seed: 707 + i },
      messages: [
        {
          role: 'user',
          content:
            'Dirigí siete escenas de animación. Para cada frase elegí dos símbolos concretos de la frase y cómo interactúan en pantalla. Evitá repetir figuras consecutivas. nimeo es un átomo. La primera figura es el sujeto, la segunda es el objeto. ' +
            JSON.stringify(Object.fromEntries(lines.map((v, k) => ['s' + k, v]))),
        },
      ],
    }),
  });
  if (!r.ok) throw Error(await r.text());
  const result = JSON.parse((await r.json()).message.content);
  const shots = lines.map((_, k) => result['s' + k]);
  writeFileSync(file, JSON.stringify({ lines, shots }, null, 2));
  console.log(
    i,
    shots.map((s) => s.figura),
  );
}

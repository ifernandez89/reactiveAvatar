import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
if (existsSync('.env.local')) process.loadEnvFile('.env.local');
const dir = 'exports/ep2';
mkdirSync(dir, { recursive: true });
const res = await fetch('http://localhost:4000/api/jarbees/library/document/21', {
  headers: { Authorization: 'Bearer ' + process.env.JARBEES_TOKEN },
  redirect: 'error',
});
if (!res.ok) throw Error('JarBees ' + res.status);
const { document: doc } = await res.json();
if (doc.title !== 'La Doctrina Secreta' || doc.revokedAt) throw Error('Documento incorrecto');
const topics = [
  ['Del uno a lo múltiple', 'blavatsky doctrina secreta simbolo circulo punto unidad manifestacion'],
  ['Cosmogénesis', 'estancia espacio tinieblas luz universo huevo germen'],
  ['Ciclos', 'manvantara pralaya actividad reposo noche brahma periodos'],
  ['Antropogénesis y crítica de las razas raíz', 'razas humanidad raza raiz rondas humana evolucion'],
  ['Principios humanos', 'principios hombre manas atma buddhi mente cuerpo'],
  ['Karma', 'karma ley causa efecto accion causas consecuencias'],
  ['Renacimiento', 'reencarnacion renacimiento ego vidas alma existencia'],
  ['Diálogo con el episodio anterior y cierre', 'unidad diversidad conciencia universo uno multiplicidad'],
];
const normalize = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
for (const [i, [topic, terms]] of topics.entries()) {
  const file = dir + '/' + i + '.json';
  if (existsSync(file)) continue;
  const ranked = doc.chunks
    .filter((c) => !c.revokedAt && c.content.length > 250)
    .map((c) => {
      const text = normalize(c.content);
      const score = terms.split(' ').reduce((n, w) => n + Math.min(3, text.split(w).length - 1), 0);
      return { id: c.id, score, text: c.content.replace(/\s+/g, ' ').slice(0, 1350) };
    })
    .sort((a, b) => b.score - a.score);
  const sources = ranked.filter((c) => c.score > 0).slice(0, 6);
  if (sources.length < 6) throw Error('Sin fuentes ' + topic);
  writeFileSync(file, JSON.stringify({ topic, sources }, null, 2));
  console.log(
    topic,
    sources.map((c) => c.id),
  );
}

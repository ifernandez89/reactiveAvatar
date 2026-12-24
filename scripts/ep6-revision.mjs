import { readFileSync } from 'node:fs';
export const dir = 'exports/ep6/';
export const blocks = readFileSync('docs/ep6-locucion.txt','utf8').trim().split(/\r?\n\r?\n/).map(block => {
  const [topic,...lines] = block.split(/\r?\n/);
  if(lines.length !== 7) throw Error(topic);
  return {topic, lines };
});

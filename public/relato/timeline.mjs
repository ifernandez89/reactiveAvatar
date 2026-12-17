export function validate(s) {
  const finite = Number.isFinite;
  if (s.version !== 1 || typeof s.title !== 'string' || !finite(s.duration) ||
      s.duration <= 0 || !Array.isArray(s.cues) || s.cues[0]?.at !== 0 ||
      s.cues.some(({at,label,text},i) => !finite(at) || at >= s.duration ||
        (i && at <= s.cues[i-1].at) || typeof label !== 'string' || typeof text !== 'string'))
    throw Error('Revisá la duración y el orden de los fragmentos del guion.');
  for (const key of ['glow','rise','turn','sky','light']) {
    const a = s.tracks?.[key];
    if (!Array.isArray(a) || a[0]?.[0] !== 0 || a.some(([t,v],i) =>
      !finite(t) || !finite(v) || v < 0 || v > 1 || t > s.duration || (i && t <= a[i-1][0])))
      throw Error('Pista inválida: ' + key);
  }
  return s;
}

export function sample(keys,t) {
  for (let i=1;i<keys.length;i++) {
    const [b,y] = keys[i], [a,x] = keys[i-1];
    if (t <= b) {
      const k = Math.max(0,(t-a)/(b-a));
      return x+(y-x)*k*k*(3-2*k);
    }
  }
  return keys.at(-1)[1];
}

export function frame(s,t) {
  const time = Math.max(0,Math.min(t,s.duration));
  const index = s.cues.findLastIndex(c=>c.at<=time);
  const pose = Object.fromEntries(['glow','rise','turn','sky','light'].map(k=>[k,sample(s.tracks[k],time)]));
  return {time,index,...pose};
}

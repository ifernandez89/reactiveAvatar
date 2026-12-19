import { validate } from './timeline.mjs';

// Edge TTS en JarBees entrega WAV PCM mono de 24 kHz y 16 bits.
function pcm(encoded) {
  const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  const word = i => view.getUint16(i, true);
  let valid = false;
  for (let i = 12; i + 8 <= bytes.length;) {
    const size = view.getUint32(i+4, true);
    const type = String.fromCharCode(...bytes.slice(i,i+4));
    if (type === 'fmt ') valid = word(i+8) === 1 && word(i+10) === 1 &&
      view.getUint32(i+12,true) === 24000 && word(i+22) === 16;
    if (type === 'data' && valid && size && !(size%2) && i+8+size <= bytes.length)
      return bytes.subarray(i+8,i+8+size);
    i += 8 + size + size%2;
  }
  throw Error('Formato de narración incompatible');
}

export function assemble({script, clips}) {
  const s = structuredClone(validate(script));
  if (s.version !== 2 || clips.length !== s.cues.length) throw Error('Faltan fragmentos');
  const parts = [];
  let length = 0;
  const starts = clips.map(({wav}, i) => {
    const at = length / 48000;
    const data = pcm(wav);
    const pause = new Uint8Array(18240);
    parts.push(data, pause);
    length += data.length + pause.length;
    s.cues[i].at = at;
    return at;
  });
  starts.push(s.duration = length / 48000);
  const old = [...script.cues.map(c => c.at), script.duration];
  function adjust(t) {
    const end = old.findIndex(v => v >= t);
    if (old[end] === t) return starts[end];
    const i = end-1;
    return starts[i] + (t-old[i]) / (old[end]-old[i]) * (starts[end]-starts[i]);
  }
  for (const item of [...s.entities,{tracks:s.backdropTracks}]) {
    for (const track of Object.values(item?.tracks || {}))
      for (const point of track) point[0] = adjust(point[0]);
  }
  const header = new DataView(new ArrayBuffer(44));
  [0x46464952,length+36,0x45564157,0x20746d66,16,65537,24000,48000,1048578,0x61746164,length]
    .forEach((value,i) => header.setUint32(i*4,value,true));
  return {script:validate(s), audio:new Blob([header,...parts],{type:'audio/wav'})};
}

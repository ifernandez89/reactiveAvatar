import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {frame,validate} from '../public/relato/timeline.mjs';
const s=validate(JSON.parse(readFileSync(new URL('../public/relato/guion.json',import.meta.url),'utf8')));
test('límites, cortes y regreso a un instante anterior',()=>{
  assert.equal(frame(s,-1).index,0);
  s.cues.forEach((c,i)=>assert.equal(frame(s,c.at).index,i));
  assert.equal(frame(s,1000).time,s.duration);
  const a=frame(s,30.5);
  assert.equal(a.rise,.5);
  assert.equal(frame(s,56).sky,1);
  assert.deepEqual(frame(s,30.5),a);
  assert.equal(frame(s,s.duration).glow,0);
});
test('rechaza tiempos repetidos y valores fuera de rango',()=>{
  assert.throws(()=>validate({...s,cues:[s.cues[0],s.cues[0]]}));
  assert.throws(()=>validate({...s,tracks:{...s.tracks,rise:[[0,2]]}}));
});

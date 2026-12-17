/**
 * Generates public/audio/relato-viajera.wav
 *
 * A real local audio narration cadence clip (~10.8s, 22050 Hz, 16-bit mono PCM)
 * designed to feed HTMLAudioElement -> Web Audio AnalyserNode in v1 without
 * external network dependencies.
 *
 * Phrases & timing match src/data/narrationFixture.ts:
 *  0.0s - 2.3s: "Al llegar al claro, la viajera se detuvo" (calm cadence)
 *  2.3s - 5.0s: "y escuchó el viento entre los árboles." (attentive + soft wind texture)
 *  5.0s - 7.4s: "Por un instante sintió temor;" (rising vocal tension)
 *  7.4s - 10.8s: "luego respiró hondo y continuó su camino con cautela." (breath + measured cadence)
 */

import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 22050;
const DURATION_SEC = 10.8;
const NUM_SAMPLES = Math.floor(SAMPLE_RATE * DURATION_SEC);

// Syllable-like voiced segments: [startSec, durationSec, basePitchHz, intensity, formantShift]
const SYLLABLES = [
  // "Al llegar al claro, la viajera se detuvo"
  [0.25, 0.16, 175, 0.55, 1.0],
  [0.45, 0.22, 190, 0.68, 1.05],
  [0.71, 0.14, 182, 0.58, 0.98],
  [0.89, 0.26, 205, 0.72, 1.12],
  [1.24, 0.14, 178, 0.52, 1.0],
  [1.42, 0.24, 196, 0.68, 1.08],
  [1.70, 0.15, 185, 0.60, 1.02],
  [1.89, 0.28, 170, 0.64, 0.94],

  // "y escuchó el viento entre los árboles."
  [2.45, 0.18, 184, 0.60, 1.04],
  [2.67, 0.24, 210, 0.74, 1.15],
  [2.96, 0.14, 192, 0.56, 1.02],
  [3.14, 0.30, 215, 0.78, 1.18],
  [3.52, 0.18, 188, 0.58, 1.0],
  [3.74, 0.16, 182, 0.54, 0.98],
  [3.95, 0.32, 172, 0.65, 0.92],

  // "Por un instante sintió temor;"
  [5.12, 0.18, 195, 0.68, 1.10],
  [5.34, 0.14, 202, 0.62, 1.12],
  [5.52, 0.28, 224, 0.84, 1.22],
  [5.86, 0.22, 232, 0.88, 1.26],
  [6.14, 0.18, 218, 0.78, 1.18],
  [6.38, 0.38, 240, 0.92, 1.30],

  // "luego respiró hondo y continuó su camino con cautela."
  [7.62, 0.22, 176, 0.55, 0.96],
  [7.90, 0.26, 188, 0.64, 1.02],
  [8.22, 0.24, 172, 0.58, 0.94],
  [8.58, 0.16, 180, 0.54, 1.00],
  [8.78, 0.26, 198, 0.68, 1.08],
  [9.10, 0.16, 184, 0.56, 1.00],
  [9.30, 0.24, 192, 0.64, 1.04],
  [9.60, 0.16, 178, 0.52, 0.96],
  [9.82, 0.36, 162, 0.56, 0.90],
];

// Deterministic pseudo-random generator for soft wind & breath texture
let seed = 4219;
function nextNoise() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 0xffffffff) * 2 - 1;
}

const pcm = new Int16Array(NUM_SAMPLES);
let windFilter = 0;

for (let i = 0; i < NUM_SAMPLES; i++) {
  const t = i / SAMPLE_RATE;
  let sample = 0;

  // Voiced syllable formant-like synthesis
  for (const [start, dur, pitch, amp, fShift] of SYLLABLES) {
    if (t >= start && t <= start + dur) {
      const local = (t - start) / dur;
      // Smooth raised-cosine syllable envelope
      const env = Math.sin(Math.PI * local) ** 1.35;
      // Slight natural pitch contour drop
      const f0 = pitch * (1 - 0.06 * local);
      const twoPiT = 2 * Math.PI * t;
      const fundamental = Math.sin(twoPiT * f0) * 0.52;
      const formant1 = Math.sin(twoPiT * (f0 * 2.0 * fShift)) * 0.28;
      const formant2 = Math.sin(twoPiT * (f0 * 3.05 * fShift)) * 0.15;
      const formant3 = Math.sin(twoPiT * (f0 * 4.5 * fShift)) * 0.07;
      sample += (fundamental + formant1 + formant2 + formant3) * env * amp * 0.55;
    }
  }

  // Subtle forest wind ambiance during the listening pause (2.2s - 5.2s)
  const rawNoise = nextNoise();
  windFilter = windFilter * 0.94 + rawNoise * 0.06;
  if (t > 2.1 && t < 5.3) {
    const windEnv = Math.sin(((t - 2.1) / 3.2) * Math.PI);
    sample += windFilter * windEnv * 0.22;
  }

  // Soft deep breath cue between 6.95s and 7.55s
  if (t > 6.95 && t < 7.55) {
    const breathEnv = Math.sin(((t - 6.95) / 0.6) * Math.PI);
    sample += windFilter * breathEnv * 0.28;
  }

  const clamped = Math.max(-0.95, Math.min(0.95, sample));
  pcm[i] = Math.round(clamped * 32767);
}

// Encode WAV header (44 bytes) + 16-bit mono PCM
const dataSize = pcm.length * 2;
const buffer = Buffer.alloc(44 + dataSize);

buffer.write('RIFF', 0);
buffer.writeUInt32LE(36 + dataSize, 4);
buffer.write('WAVE', 8);
buffer.write('fmt ', 12);
buffer.writeUInt32LE(16, 16); // PCM chunk size
buffer.writeUInt16LE(1, 20); // PCM format
buffer.writeUInt16LE(1, 22); // Mono
buffer.writeUInt32LE(SAMPLE_RATE, 24);
buffer.writeUInt32LE(SAMPLE_RATE * 2, 28); // Byte rate
buffer.writeUInt16LE(2, 32); // Block align
buffer.writeUInt16LE(16, 34); // Bits per sample
buffer.write('data', 36);
buffer.writeUInt32LE(dataSize, 40);

for (let i = 0; i < pcm.length; i++) {
  buffer.writeInt16LE(pcm[i], 44 + i * 2);
}

const outPath = path.resolve(process.cwd(), 'public', 'audio', 'relato-viajera.wav');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, buffer);
console.log(`Generated narration clip: ${outPath} (${buffer.length} bytes, ${DURATION_SEC}s)`);

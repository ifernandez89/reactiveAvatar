import type { NarrationCue } from '../types/acting';

export const NARRATION_TEST_TEXT =
  'Al llegar al claro, la viajera se detuvo y escuchó el viento entre los árboles. Por un instante sintió temor; luego respiró hondo y continuó su camino con cautela.';

export const NARRATION_AUDIO_URL = './audio/relato-viajera.wav';

export const NARRATION_CUES: NarrationCue[] = [
  {
    id: 'intro-claro',
    startSec: 0,
    endSec: 2.3,
    label: 'Llegada al claro (calma)',
    direction: {
      emotion: 'calm',
      action: 'talk',
      energy: 0.32,
    },
  },
  {
    id: 'escucha-viento',
    startSec: 2.3,
    endSec: 5.0,
    label: 'Escucha el viento (atención)',
    direction: {
      emotion: 'calm',
      action: 'look_around',
      energy: 0.45,
    },
  },
  {
    id: 'instante-temor',
    startSec: 5.0,
    endSec: 7.4,
    label: 'Instante de temor (tensión)',
    direction: {
      emotion: 'tension',
      action: 'look_around',
      energy: 0.68,
    },
  },
  {
    id: 'respiro-y-cautela',
    startSec: 7.4,
    endSec: 11.2,
    label: 'Respiración y cautela',
    direction: {
      emotion: 'calm',
      action: 'walk',
      energy: 0.42,
    },
  },
];

const localVoice: NarrationCue = {
  id: 'local-voice', startSec: 0, endSec: Infinity, label: 'Voz local sin guion',
  direction: { emotion: 'calm', action: 'talk', energy: 0.35 },
};

export function narrationCueAt(seconds: number, isDemo: boolean): NarrationCue {
  if (!isDemo) return localVoice;
  return NARRATION_CUES.find(c => seconds >= c.startSec && seconds < c.endSec)
    ?? NARRATION_CUES[NARRATION_CUES.length - 1];
}

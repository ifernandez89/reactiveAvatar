export type AnalysisAvailability = 'idle' | 'realtime' | 'unavailable-cors';

export interface AudioAnalysisFrame {
  /** Smoothed overall amplitude envelope in [0, 1] */
  envelope: number;
  /** Smoothed low frequency energy (20–250 Hz) in [0, 1] */
  bass: number;
  /** Smoothed mid frequency energy (250–2000 Hz) in [0, 1] */
  mid: number;
  /** Smoothed high frequency energy (2000–8000 Hz) in [0, 1] */
  treble: number;
  /** 32 log-spaced smoothed spectrum bands in [0, 1] for Pulso Austral contour */
  bands: number[];
  /** True when the audio element is actively playing */
  isPlaying: boolean;
  /** True when real non-zero frequency/time-domain data is readable */
  hasReadableSignal: boolean;
  /** Indicates whether Web Audio analysis is active or blocked by CORS */
  availability: AnalysisAvailability;
}

export const SPECTRUM_BAND_COUNT = 32;

export const EMPTY_AUDIO_FRAME: AudioAnalysisFrame = {
  envelope: 0,
  bass: 0,
  mid: 0,
  treble: 0,
  bands: new Array<number>(SPECTRUM_BAND_COUNT).fill(0),
  isPlaying: false,
  hasReadableSignal: false,
  availability: 'idle',
};

import { describe, expect, it } from 'vitest';
import {
  SAFE_REST_DIRECTION,
  normalizeActingDirection,
  resolveAvatarState,
} from '../types/acting';

describe('Acting direction contract validation', () => {
  it('accepts valid direction values unchanged', () => {
    const result = normalizeActingDirection({
      emotion: 'tension',
      action: 'look_around',
      energy: 0.72,
    });

    expect(result.wasNormalized).toBe(false);
    expect(result.warnings).toHaveLength(0);
    expect(result.direction).toEqual({
      emotion: 'tension',
      action: 'look_around',
      energy: 0.72,
    });
    expect(resolveAvatarState(result.direction)).toBe('cautious');
  });

  it('normalizes unknown emotion and action safely to resting values', () => {
    const result = normalizeActingDirection({
      emotion: 'furious',
      action: 'backflip',
      energy: 0.5,
    });

    expect(result.wasNormalized).toBe(true);
    expect(result.direction.emotion).toBe('calm');
    expect(result.direction.action).toBe('idle');
    expect(result.direction.energy).toBe(0.5);
    expect(resolveAvatarState(result.direction)).toBe('idle');
  });

  it('clamps out-of-range energy and rejects non-numeric energy safely', () => {
    const tooHigh = normalizeActingDirection({
      emotion: 'joy',
      action: 'dance',
      energy: 2.5,
    });
    expect(tooHigh.wasNormalized).toBe(true);
    expect(tooHigh.direction.energy).toBe(1);
    expect(resolveAvatarState(tooHigh.direction)).toBe('dance');

    const invalid = normalizeActingDirection(null);
    expect(invalid.wasNormalized).toBe(true);
    expect(invalid.direction).toEqual(SAFE_REST_DIRECTION);
  });

  it('maps speaking, attentive, cautious, dance, and idle states consistently', () => {
    expect(resolveAvatarState({ emotion: 'calm', action: 'idle', energy: 0.2 })).toBe('idle');
    expect(resolveAvatarState({ emotion: 'calm', action: 'talk', energy: 0.4 })).toBe('speaking');
    expect(resolveAvatarState({ emotion: 'calm', action: 'look_around', energy: 0.5 })).toBe('attentive');
    expect(resolveAvatarState({ emotion: 'surprise', action: 'talk', energy: 0.6 })).toBe('cautious');
    expect(resolveAvatarState({ emotion: 'joy', action: 'dance', energy: 0.8 })).toBe('dance');
  });
});

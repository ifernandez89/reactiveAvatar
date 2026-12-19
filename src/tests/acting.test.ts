import { describe, expect, it } from 'vitest';
import { AvatarController } from '../avatar/AvatarController';
import {
  SAFE_REST_DIRECTION,
  normalizeActingDirection,
  resolveAvatarState,
} from '../types/acting';
import { EMPTY_AUDIO_FRAME } from '../types/audio';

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

describe('Silhouette dancer controller (arms away from torso, real audio gating)', () => {
  it('keeps arms cleanly away from the torso across dance energy tiers', () => {
    const controller = new AvatarController({ transitionDurationSec: 0.2 });
    controller.setActingDirection({ emotion: 'joy', action: 'dance', energy: 0.9 });

    const loudFrame = {
      ...EMPTY_AUDIO_FRAME,
      envelope: 0.85,
      bass: 0.78,
      mid: 0.65,
      treble: 0.55,
      isPlaying: true,
      hasReadableSignal: true,
      availability: 'realtime' as const,
    };

    for (let i = 0; i < 120; i++) {
      controller.update(0.03, loudFrame, false);
      const pose = controller.getPose();
      expect(pose.armL).toBeGreaterThanOrEqual(0.12);
      expect(pose.armR).toBeGreaterThanOrEqual(0.12);
      expect(pose.armL).toBeLessThanOrEqual(0.98);
      expect(pose.armR).toBeLessThanOrEqual(0.98);
    }

    expect(controller.getSnapshot().danceTier).toBeGreaterThanOrEqual(2);
  });

  it('settles to idle and tier 0 when audio analysis is blocked by CORS', () => {
    const controller = new AvatarController({ transitionDurationSec: 0.15 });
    controller.setActingDirection({ emotion: 'joy', action: 'dance', energy: 0.8 });

    const corsFrame = {
      ...EMPTY_AUDIO_FRAME,
      isPlaying: true,
      hasReadableSignal: false,
      availability: 'unavailable-cors' as const,
    };

    for (let i = 0; i < 40; i++) controller.update(0.04, corsFrame, false);
    expect(controller.getSnapshot().danceTier).toBe(0);
    expect(controller.getPose().armL).toBeLessThan(0.22);
    expect(controller.getPose().armR).toBeLessThan(0.22);
  });

  it('supports switching silhouette gender and Austral/chakra palette', () => {
    const controller = new AvatarController();
    controller.setGender('woman');
    controller.setColorMode('chakra');
    controller.update(0.05, EMPTY_AUDIO_FRAME, false);

    const pose = controller.getPose();
    expect(pose.gender).toBe('woman');
    expect(pose.chakra).not.toBeNull();
  });
});

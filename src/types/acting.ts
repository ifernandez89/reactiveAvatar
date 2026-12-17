export const VALID_EMOTIONS = ['calm', 'joy', 'sadness', 'surprise', 'tension'] as const;
export type Emotion = (typeof VALID_EMOTIONS)[number];

export const VALID_ACTIONS = ['idle', 'talk', 'look_around', 'dance', 'walk'] as const;
export type Action = (typeof VALID_ACTIONS)[number];

export const AVATAR_STATES = ['idle', 'speaking', 'attentive', 'cautious', 'dance'] as const;
export type AvatarState = (typeof AVATAR_STATES)[number];

export interface ActingDirection {
  emotion: Emotion;
  action: Action;
  energy: number;
}

export interface NormalizedActingResult {
  direction: ActingDirection;
  wasNormalized: boolean;
  warnings: string[];
}

export interface NarrationCue {
  id: string;
  startSec: number;
  endSec: number;
  label: string;
  direction: ActingDirection;
}

export const SAFE_REST_DIRECTION: ActingDirection = {
  emotion: 'calm',
  action: 'idle',
  energy: 0.15,
};

function isEmotion(value: unknown): value is Emotion {
  return typeof value === 'string' && (VALID_EMOTIONS as readonly string[]).includes(value);
}

function isAction(value: unknown): value is Action {
  return typeof value === 'string' && (VALID_ACTIONS as readonly string[]).includes(value);
}

/**
 * Validates and normalizes an incoming acting direction payload.
 * Unknown values fall back safely to a calm resting behavior without interrupting playback.
 */
export function normalizeActingDirection(input: unknown): NormalizedActingResult {
  const warnings: string[] = [];

  if (!input || typeof input !== 'object') {
    return {
      direction: { ...SAFE_REST_DIRECTION },
      wasNormalized: true,
      warnings: ['Dirección actoral inválida; se aplicó reposo seguro.'],
    };
  }

  const raw = input as Record<string, unknown>;
  let emotion: Emotion = SAFE_REST_DIRECTION.emotion;
  let action: Action = SAFE_REST_DIRECTION.action;
  let energy: number = SAFE_REST_DIRECTION.energy;

  if (isEmotion(raw.emotion)) {
    emotion = raw.emotion;
  } else {
    warnings.push(`Emoción desconocida ("${String(raw.emotion)}"); normalizada a "calm".`);
  }

  if (isAction(raw.action)) {
    action = raw.action;
  } else {
    warnings.push(`Acción desconocida ("${String(raw.action)}"); normalizada a "idle".`);
  }

  if (typeof raw.energy === 'number' && Number.isFinite(raw.energy)) {
    if (raw.energy < 0 || raw.energy > 1) {
      energy = Math.min(1, Math.max(0, raw.energy));
      warnings.push(`Energía fuera de rango (${raw.energy}); acotada a ${energy}.`);
    } else {
      energy = raw.energy;
    }
  } else {
    warnings.push(`Energía inválida ("${String(raw.energy)}"); normalizada a ${SAFE_REST_DIRECTION.energy}.`);
  }

  return {
    direction: { emotion, action, energy },
    wasNormalized: warnings.length > 0,
    warnings,
  };
}

/**
 * Maps a validated ActingDirection to one of the v1 AvatarStates.
 */
export function resolveAvatarState(direction: ActingDirection): AvatarState {
  if (direction.action === 'dance') {
    return 'dance';
  }
  if (direction.action === 'idle') {
    return 'idle';
  }
  if (direction.emotion === 'tension' || direction.emotion === 'surprise') {
    return 'cautious';
  }
  if (direction.action === 'look_around' || direction.action === 'walk') {
    return 'attentive';
  }
  return 'speaking';
}

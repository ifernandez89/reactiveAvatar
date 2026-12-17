import { expect, it } from 'vitest';
import { narrationCueAt } from '../data/narrationFixture';

it('mantiene las transiciones de la demo', () => {
  expect(narrationCueAt(2.3, true).id).toBe('escucha-viento');
  expect(narrationCueAt(5, true).direction.emotion).toBe('tension');
});

it('evita que clips propios hereden el guion de la viajera', () => {
  for (const t of [0, 2.3, 5, 8, 60]) {
    expect(narrationCueAt(t, false).direction.action).toBe('talk');
  }
});

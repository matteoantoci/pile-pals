import { describe, expect, it } from 'vitest';
import { faceChangeSec, faceKeysFor } from './faces';

describe('the face changes', () => {
  it('uses a 0.08 s cut, or a 0.3 s cross-fade with reduced motion', () => {
    expect(faceChangeSec(false)).toBe(0.08);
    expect(faceChangeSec(true)).toBe(0.3);
  });

  it('switches from the first face to the next during the fade before its time', () => {
    const sequence = [
      { face: 'open', at: 0 },
      { face: 'heavy', at: 1.6 },
      { face: 'yawn', at: 2.6 },
    ];

    expect(faceKeysFor('open', sequence, 0.08)).toEqual([
      [0, '1'],
      [1.52, '1'],
      [1.6, '0'],
    ]);
    expect(faceKeysFor('heavy', sequence, 0.08)).toEqual([
      [0, '0'],
      [1.52, '0'],
      [1.6, '1'],
      [2.52, '1'],
      [2.6, '0'],
    ]);
    expect(faceKeysFor('yawn', sequence, 0.08)).toEqual([
      [0, '0'],
      [2.52, '0'],
      [2.6, '1'],
    ]);
    expect(faceKeysFor('asleep', sequence, 0.08)).toEqual([[0, '0']]);
  });
});

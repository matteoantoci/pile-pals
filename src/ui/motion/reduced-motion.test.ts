import { afterEach, describe, expect, it, vi } from 'vitest';
import { isReducedMotion, prefersReducedMotion, REDUCED_MOTION_QUERY } from './reduced-motion';

describe('reduced motion', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('reads the prefers-reduced-motion media query', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === REDUCED_MOTION_QUERY }));
    expect(prefersReducedMotion()).toBe(true);
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    expect(prefersReducedMotion()).toBe(false);
  });

  it('lets a demo screen override the device setting', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    expect(isReducedMotion(true)).toBe(true);
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    expect(isReducedMotion(false)).toBe(false);
  });
});

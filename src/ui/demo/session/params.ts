// The query of the session demo route (play-sessions spec, "Orientation, reduced motion, and the session demo
// route"): `?session=<screen>&t=<sec>&sim&reduce`, for example `?session=step-1&t=1.8`. `screen` is a name of the
// screen registry (./registry.ts). `t` is the scene time where the screen freezes (default 0). `sim` draws the
// iPhone 12 notch and home indicator with their safe areas, and `reduce` turns on reduced motion. The caller gives
// the screen names, so a new screen needs no change here.

export type SessionDemo = {
  readonly screen: string;
  readonly t: number;
  readonly sim: boolean;
  readonly reduce: boolean;
};

type Read<T> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly reason: string };

const readTime = (text: string | null): Read<number> => {
  const t = Number(text ?? '0');
  return Number.isFinite(t) && t >= 0
    ? { ok: true, value: t }
    : { ok: false, reason: 't must be a time in seconds, 0 or more.' };
};

/** The session demo of the query string, or the reason why the query is wrong. */
export const readSessionDemo = (
  search: string,
  screens: readonly string[]
): { readonly ok: true; readonly demo: SessionDemo } | { readonly ok: false; readonly reason: string } => {
  const query = new URLSearchParams(search);
  const screen = query.get('session') ?? '';
  if (!screens.includes(screen)) {
    return { ok: false, reason: `session must be a screen of the list: ${screens.toSorted().join(', ')}.` };
  }
  const t = readTime(query.get('t'));
  if (!t.ok) {
    return t;
  }
  return { ok: true, demo: { screen, t: t.value, sim: query.has('sim'), reduce: query.has('reduce') } };
};

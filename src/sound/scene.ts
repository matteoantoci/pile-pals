// The sounds of the session scenes on the audio clock, at the moments of the scene timeline: the last-level cue,
// the sun step and yawn of the sticker page, the goodbye tune and yawn, and the wake-up celesta and yawn
// (play-sessions spec, "Sound effects"). A scene calls `playSessionSounds` or `playSessionSound` with its times in
// seconds from the start of the scene, and cancels the sounds that did not start yet when the scene ends early.

import { audioContext, isSoundOn, startScheduled } from './engine';
import { SESSION_SOUNDS } from './session-sounds';
import type { SessionSound } from './session-sounds';

/** One session sound, and its time in seconds after the start of the scene. */
export type SceneSound = { readonly effect: SessionSound; readonly at: number };

/**
 * Stops the sounds of a scene. Each sound that did not start yet stops. A sound that plays already rings out, or
 * stops too with `cut`.
 */
export type StopSounds = (playing?: 'ring-out' | 'cut') => void;

type Queued = { readonly source: AudioBufferSourceNode; readonly when: number };

const nothing: StopSounds = () => undefined;

const cueOf = (ctx: AudioContext, { effect, at }: SceneSound, late: number): readonly Queued[] => {
  if (at < late) {
    return [];
  }
  const when = ctx.currentTime + at - late;
  const source = startScheduled(ctx, SESSION_SOUNDS[effect], when);
  return source ? [{ source, when }] : [];
};

/** Queues the sounds in a context that runs. Each sound plays `late` seconds earlier. A sound whose time passed
 * already does not play: a late sound is wrong. */
const queue = (ctx: AudioContext, sounds: readonly SceneSound[], late: number): StopSounds => {
  const queued = sounds.flatMap((sound) => cueOf(ctx, sound, late));
  return (playing = 'ring-out') => {
    const stop = queued.filter(({ when }) => playing === 'cut' || when > ctx.currentTime);
    for (const { source } of stop) {
      source.stop();
    }
  };
};

/**
 * Queues the sounds in a context that does not run yet. The first tap of a context starts it, but on iOS the
 * context runs only some time after the tap. So the sounds wait for it, and each sound moves back by the time that
 * passed. Thus the sounds stay in time with the scene.
 */
const queueWhenRunning = (ctx: AudioContext, sounds: readonly SceneSound[]): StopSounds => {
  const shownAt = performance.now();
  let stopQueued: StopSounds | undefined;
  const onChange = (): void => {
    if (ctx.state === 'running') {
      stopQueued = queue(ctx, sounds, (performance.now() - shownAt) / 1000);
    }
    if (ctx.state === 'running' || ctx.state === 'closed') {
      ctx.removeEventListener('statechange', onChange);
    }
  };
  ctx.addEventListener('statechange', onChange);
  return (playing) => {
    ctx.removeEventListener('statechange', onChange);
    stopQueued?.(playing);
  };
};

/**
 * Plays the sounds of a scene from now, and gives the stop function. With the sound switch off, no sound plays.
 * The caller cancels the sounds that did not start yet when the scene ends early.
 */
export const playSessionSounds = (sounds: readonly SceneSound[]): StopSounds => {
  if (!isSoundOn()) {
    return nothing;
  }
  const ctx = audioContext();
  return ctx.state === 'running' ? queue(ctx, sounds, 0) : queueWhenRunning(ctx, sounds);
};

/** Plays one session sound at `at` seconds from now, and gives the stop function. */
export const playSessionSound = (effect: SessionSound, at = 0): StopSounds => playSessionSounds([{ effect, at }]);

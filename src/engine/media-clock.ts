import { useEffect, useState } from 'react';
import { gestureAt, trackFor } from './gestures';

// A single source of playback time for SVG, waveform, seeking and speed changes.
let current: HTMLMediaElement | undefined;
export function focusMedia(element?: HTMLMediaElement) {
  if (current !== element) current?.pause();
  current = element;
}
export function useMediaClock(element: HTMLAudioElement | null, path: string) {
  const [reading, setReading] = useState({
    time: 0,
    duration: 0,
    ended: false,
    playing: false,
    path: '',
    rate: 1,
  });
  useEffect(() => {
    if (!element || !path) return;
    let frame = 0,
      last = -Infinity;
    const refresh = () => {
      setReading({
        time: element.currentTime,
        duration: Number.isFinite(element.duration) ? element.duration : 0,
        ended: element.ended,
        playing: !element.paused && !element.ended,
        path,
        rate: element.playbackRate,
      });
    };
    const tick = (now: number) => {
      if (now - last >= 30) {
        refresh();
        last = now;
      }
      if (!element.paused && !element.ended)
        frame = requestAnimationFrame(tick);
    };
    function update() {
      cancelAnimationFrame(frame);
      refresh();
      if (!element!.paused && !element!.ended)
        frame = requestAnimationFrame(tick);
    }
    const events = [
      'loadedmetadata',
      'durationchange',
      'playing',
      'pause',
      'ended',
      'seeked',
      'seeking',
      'ratechange',
      'waiting',
      'timeupdate',
    ];
    events.forEach((e) => element.addEventListener(e, update));
    update();
    return () => {
      cancelAnimationFrame(frame);
      events.forEach((e) => element.removeEventListener(e, update));
    };
  }, [element, path]);
  const track = trackFor(path);
  const active = !!element && path === reading.path;
  const duration = (active && reading.duration) || (track?.[0] ?? 0) / 1000;
  const fraction =
    active && duration ? Math.min(1, reading.time / duration) : 0;
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gesture =
    active && track && !reading.ended && (reading.playing || reading.time > 0)
      ? gestureAt(
          track,
          reduced && reading.playing ? Math.floor(fraction * 6) / 6 : fraction,
        )
      : undefined;
  return {
    element,
    path,
    track,
    duration,
    fraction,
    gesture,
    phase: reduced ? 0.25 : (fraction * duration * 2.5) % 1,
    playing: active && reading.playing,
    rate: active ? reading.rate : 1,
    seek: (p: number) => {
      if (element && Number.isFinite(element.duration))
        element.currentTime = Math.max(0, Math.min(1, p)) * element.duration;
    },
    toggle: () => {
      if (!element) return;
      if (!element.paused) {
        element.pause();
        return;
      }
      focusMedia(element);
      void element.play().catch(() => {});
    },
    speed: (rate: number) => {
      if (element) element.playbackRate = rate;
    },
  };
}
export type MediaClock = ReturnType<typeof useMediaClock>;

import { useEffect, useState } from 'react';
import type { Pose } from '../domain/phonetics';
import { mixPose } from './geometry';
import { ease } from './animation';
import { gestureAt, trackFor } from './gestures';
import type { Locale } from '../i18n/locale';

// A single source of playback time for SVG, waveform, seeking and speed changes.
let current: HTMLMediaElement | undefined;
export function focusMedia(element?: HTMLMediaElement) {
  if (current !== element) current?.pause();
  current = element;
}
export function useMediaClock(
  element: HTMLAudioElement | null,
  path: string,
  locale: Locale = 'en',
) {
  const [reading, setReading] = useState({
    media: null as HTMLAudioElement | null,
    time: 0,
    recovery: 0,
    duration: 0,
    ended: false,
    playing: false,
    path: '',
    rate: 1,
  });
  useEffect(() => {
    if (!element || !path) return;
    let frame = 0,
      endedAt: number | undefined;
    const refresh = () => {
      cancelAnimationFrame(frame);
      const now = performance.now();
      const playing = !element.paused && !element.ended;
      if (!element.ended) endedAt = undefined;
      else endedAt ??= now;
      const recovery =
        endedAt === undefined ? 0 : Math.min(1, (now - endedAt) / 180);
      setReading({
        media: element,
        time: element.currentTime,
        recovery,
        duration: Number.isFinite(element.duration) ? element.duration : 0,
        ended: element.ended,
        playing,
        path,
        rate: element.playbackRate,
      });
      if (playing || (element.ended && recovery < 1))
        frame = requestAnimationFrame(refresh);
    };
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
    events.forEach((e) => element.addEventListener(e, refresh));
    refresh();
    return () => {
      cancelAnimationFrame(frame);
      events.forEach((e) => element.removeEventListener(e, refresh));
    };
  }, [element, path]);
  const track = trackFor(path);
  const active =
    !!element && element === reading.media && path === reading.path;
  const duration = (active && reading.duration) || (track?.[0] ?? 0) / 1000;
  const fraction =
    active && duration ? Math.min(1, reading.time / duration) : 0;
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gesture =
    active &&
    track &&
    (!reading.ended || (!reduced && reading.recovery < 1)) &&
    (reading.playing || reading.time > 0)
      ? gestureAt(
          track,
          reduced && reading.playing ? Math.floor(fraction * 6) / 6 : fraction,
          locale,
        )
      : undefined;
  return {
    // Blend back after the last sound, without advancing the recording clock.
    poseFor: (fallback: Pose) => {
      if (!gesture || !track) return fallback;
      if (reduced) return gesture.pose;
      const ms = fraction * track[0];
      const tail = Math.max(0, ms - track[1].at(-1)![1]) / 180;
      const weight = ease(ms / 100) * (1 - ease(tail + reading.recovery));
      return weight <= 0
        ? fallback
        : weight >= 1
          ? gesture.pose
          : mixPose(fallback, gesture.pose, weight);
    },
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

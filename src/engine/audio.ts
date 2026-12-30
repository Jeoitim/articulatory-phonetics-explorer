import { focusMedia, useMediaClock } from './media-clock';
import { useEffect, useRef, useState, useCallback } from 'react';
import type { AudioExample, VariantMark } from '../domain/phonetics';
import { ipaAudioSource, ipaReferenceAudio } from '../data/ipa-reference-audio';
import { ipaReferenceLocalAudio } from '../data/ipa-reference-local';
import type { Locale } from '../i18n/locale';

const audioTimeout = 8000;

export type AudioStatusKey =
  | ''
  | 'loading-local'
  | 'loading-example'
  | 'paused'
  | 'playing-online'
  | 'playing-local'
  | 'playing-local-context'
  | 'ended'
  | 'fallback-online'
  | 'failed-both'
  | 'failed-single'
  | 'missing';

const audioStatusText: Record<Locale, Record<AudioStatusKey, string>> = {
  en: {
    '': '',
    'loading-local': 'Loading local recording…',
    'loading-example': 'Loading example audio…',
    paused: 'Paused',
    'playing-online': 'Playing online fallback · Wikimedia Commons',
    'playing-local': 'Playing example pronunciation',
    'playing-local-context': 'Playing example pronunciation · with context',
    ended: 'Playback finished · replay anytime',
    'fallback-online': 'Local recording unavailable, trying online fallback…',
    'failed-both':
      'Local recording and online fallback unavailable; check the source page.',
    'failed-single': 'Audio failed to load. Retry or open the source page.',
    missing: 'No recording available for this entry. See the source page.',
  },
  bi: {
    '': '',
    'loading-local': '正在加载本地录音…',
    'loading-example': '正在加载示例发音…',
    paused: '已暂停',
    'playing-online': '在线备用录音播放中 · Wikimedia Commons',
    'playing-local': '正在播放示例发音',
    'playing-local-context': '正在播放示例发音 · 含语音上下文',
    ended: '示例发音结束 · 可再次播放',
    'fallback-online': '本地录音不可用，正在尝试在线备用…',
    'failed-both': '本地录音不可用，在线备用也未能播放；可打开来源页面。',
    'failed-single': '录音加载失败，请重试或查看来源。',
    missing: '该示例录音暂不可用，请查看来源页面。',
  },
  zh: {
    '': '',
    'loading-local': '正在加载本地录音…',
    'loading-example': '正在加载示例发音…',
    paused: '已暂停',
    'playing-online': '在线备用录音播放中 · 维基共享资源',
    'playing-local': '正在播放示例发音',
    'playing-local-context': '正在播放示例发音 · 含语音上下文',
    ended: '示例发音结束 · 可再次播放',
    'fallback-online': '本地录音不可用，正在尝试在线备用…',
    'failed-both': '本地录音不可用，在线备用也未能播放；可打开来源页面。',
    'failed-single': '录音加载失败，请重试或查看来源。',
    missing: '该示例录音暂不可用，请查看来源页面。',
  },
};

/** 在根路径和 GitHub Pages 项目子路径下解析公共资源。 */
export function resolveAudioUrl(path: string, base?: string) {
  if (/^[a-z][a-z\d+.-]*:/i.test(path)) return path;
  const baseUrl = new URL(
    base ??
      (typeof document === 'undefined'
        ? 'http://localhost/'
        : document.baseURI),
  );
  // 一些静态托管允许不带末尾斜杠直接访问。
  // 将它视为站点目录，避免 `/audio/*` 路径逃逸到项目之外。
  if (!baseUrl.pathname.endsWith('/')) {
    const lastSegment = baseUrl.pathname.slice(
      baseUrl.pathname.lastIndexOf('/') + 1,
    );
    baseUrl.pathname = lastSegment.includes('.')
      ? baseUrl.pathname.slice(0, baseUrl.pathname.lastIndexOf('/') + 1)
      : baseUrl.pathname + '/';
  }
  return new URL(path.replace(/^\/+/, ''), baseUrl).toString();
}

/** 将 Commons 文件页面转换为稳定的在线媒体跳转地址。 */
export function onlineAudioUrl(source: string) {
  try {
    const page = new URL(source);
    if (page.hostname !== 'commons.wikimedia.org') return null;
    const pathname = decodeURIComponent(page.pathname);
    const marker = '/wiki/File:';
    const start = pathname.indexOf(marker);
    if (start < 0) return null;
    const filename = pathname.slice(start + marker.length);
    if (!filename) return null;
    return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}`;
  } catch {
    return null;
  }
}

/**
 * Resolve a locally cached IPA reference clip for one exact marked symbol.
 * The chart often has examples for only one base consonant, so do not fall
 * back to the unmarked consonant: a variant without its own clip has no
 * pronunciation entry in the construction card.
 */
export function variantAudioFor(
  symbol: string,
  mark?: VariantMark,
): AudioExample | undefined {
  if (!mark) return undefined;
  const entry = ipaReferenceAudio[mark];
  const clip = entry?.clips.find(
    (candidate) => candidate.example === symbol + mark,
  );
  if (!clip) return undefined;
  const audioUrl = ipaReferenceLocalAudio[clip.url];
  if (!audioUrl) return undefined;
  return {
    audioUrl,
    speaker: clip.speaker,
    source: ipaAudioSource,
    license: 'IPA reference chart',
    licenseUrl: ipaAudioSource,
    attribution: `${clip.speaker} · International Phonetic Association`,
  };
}

export function useAudio(
  initialManifest: Record<string, AudioExample> = {},
  locale: Locale = 'en',
) {
  const [manifest, setManifest] =
    useState<Record<string, AudioExample>>(initialManifest);
  const [statusKey, setStatusKey] = useState<AudioStatusKey>('');
  const [source, setSource] = useState<{
    element: HTMLAudioElement;
    path: string;
  } | null>(null);
  const clock = useMediaClock(source?.element ?? null, source?.path ?? '', locale);
  const player = useRef<HTMLAudioElement | null>(null);
  const request = useRef(0);
  const release = useCallback(() => {
    request.current++;
    player.current?.pause();
  }, []);
  useEffect(() => {
    let active = true;
    fetch(resolveAudioUrl('/audio/manifest.json'))
      .then((r) => (r.ok ? r.json() : {}))
      .then((data) => {
        if (active) setManifest((current) => ({ ...current, ...data }));
      })
      .catch(() => {});
    return () => {
      active = false;
      release();
    };
  }, [release]);
  function stop() {
    request.current++;
    player.current?.pause();
    setSource(null);
    setStatusKey('');
  }
  async function playAudio(item: AudioExample) {
    stop();
    const token = request.current;
    const localUrl = resolveAudioUrl(item.audioUrl);
    const onlineUrl = onlineAudioUrl(item.source);
    const sources = [localUrl, onlineUrl].filter(
      (url, index, all): url is string =>
        Boolean(url) && all.indexOf(url) === index,
    );
    setStatusKey(sources.length > 1 ? 'loading-local' : 'loading-example');

    for (const [index, url] of sources.entries()) {
      if (request.current !== token) return;
      try {
        const audio = await new Promise<HTMLAudioElement>((resolve, reject) => {
          const candidate = new Audio();
          let settled = false;
          function finish(error?: Error) {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            if (error) {
              candidate.pause();
              reject(error);
            } else resolve(candidate);
          }
          const timer = setTimeout(
            () => finish(new Error('audio-timeout')),
            audioTimeout,
          );
          candidate.preload = 'auto';
          candidate.onerror = () => finish(new Error('audio-error'));
          candidate.src = url;
          player.current = candidate;
          focusMedia(candidate);
          setSource({ element: candidate, path: item.audioUrl });
          candidate.onpause = () => {
            if (request.current === token && !candidate.ended)
              setStatusKey('paused');
          };
          candidate.onplaying = () => {
            if (request.current === token)
              setStatusKey(index ? 'playing-online' : 'playing-local');
          };
          void candidate
            .play()
            .then(() => finish())
            .catch(() => finish(new Error('audio-playback')));
        });
        if (request.current !== token) {
          audio.pause();
          return;
        }
        audio.onended = () => {
          if (request.current === token) setStatusKey('ended');
        };
        setStatusKey(index === 0 ? 'playing-local-context' : 'playing-online');
        return;
      } catch {
        if (request.current !== token) return;
        if (index + 1 < sources.length) setStatusKey('fallback-online');
      }
    }
    if (request.current === token) setSource(null);
    if (request.current === token)
      setStatusKey(sources.length > 1 ? 'failed-both' : 'failed-single');
  }
  async function play(symbol: string) {
    const item = manifest[symbol];
    if (!item) {
      stop();
      setStatusKey('missing');
      return;
    }
    return playAudio(item);
  }
  const status = audioStatusText[locale][statusKey];
  return { play, playAudio, stop, status, manifest, clock };
}

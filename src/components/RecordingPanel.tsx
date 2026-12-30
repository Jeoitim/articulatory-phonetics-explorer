import { useEffect, useRef, useState, type ReactNode } from 'react';
import { previewSeconds, type VoiceMonitor } from '../engine/vowel-synth';
import { Play, Pause, RotateCcw, Square } from 'lucide-react';
import { displayRate, spectrogram } from '../engine/spectrum';
import type { MediaClock } from '../engine/media-clock';
import { resolveAudioUrl } from '../engine/audio';
import { useLocale } from '../i18n/use-locale';

function paint(canvas: HTMLCanvasElement, samples: Float32Array) {
  const { bins, width, db, peaks, max } = spectrogram(samples);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const h = 44;
  canvas.width = width;
  canvas.height = bins + h;
  const pixels = ctx.createImageData(width, bins);
  ctx.fillStyle = '#0e1f22';
  ctx.fillRect(0, 0, width, h);
  const norm = 20 / Math.max(0.01, ...peaks);
  for (let x = 0; x < width; x++) {
    const amp = Math.max(0.5, peaks[x]! * norm);
    ctx.fillStyle = '#9de2cc';
    ctx.fillRect(x, h / 2 - amp, 1, amp * 2);
    for (let y = 0; y < bins; y++) {
      const i = ((bins - 1 - y) * width + x) * 4;
      const v = Math.max(0, Math.min(1, 1 + (db[x * bins + y]! - max) / 58));
      pixels.data[i] = 17 + 50 * v + 190 * v ** 3;
      pixels.data[i + 1] = 34 + 202 * v;
      pixels.data[i + 2] = 42 + 151 * v;
      pixels.data[i + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, h);
}
export function RecordingPanel({
  clock,
  preview = '',
  sourceLabel,
  onPlay,
  toolbarStart,
}: {
  clock: MediaClock;
  preview?: string;
  sourceLabel?: string;
  onPlay?: () => void;
  toolbarStart?: ReactNode;
}) {
  const locale = useLocale();
  const en = locale === 'en';
  const { element, fraction, gesture, playing } = clock;
  const path = clock.path || preview;
  const [decoded, setDecoded] = useState<{ path: string; duration: number }>();
  const ready = !!path && decoded?.path === path;
  const duration = clock.duration || (ready ? decoded.duration : 0);
  const playable = !!path && (!!element || !!onPlay);
  const ref = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const stop = new AbortController();
    setError(false);
    const canvas = ref.current;
    canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    setDecoded(undefined);
    if (!path) return;
    async function run() {
      const response = await fetch(resolveAudioUrl(path), {
        signal: stop.signal,
      });
      if (!response.ok) throw new Error('audio');
      const bytes = await response.arrayBuffer();
      if (stop.signal.aborted) return;
      const context = new OfflineAudioContext(1, 1, displayRate);
      const buffer = await context.decodeAudioData(bytes);
      if (!stop.signal.aborted) {
        paint(canvas, buffer.getChannelData(0));
        setDecoded({ path, duration: buffer.duration });
      }
    }
    void run().catch(() => {
      if (!stop.signal.aborted) setError(true);
    });
    return () => stop.abort();
  }, [path]);

  return (
    <section
      className="recording-panel"
      aria-label={en ? 'Recording and articulation sync' : '录音与构形同步'}
    >
      <div className="recording-bar">
        <div className="recording-bar-main">
          {toolbarStart}
          <button
            type="button"
            className="btn-action btn-primary btn-compact"
            disabled={!playable}
            onClick={element ? clock.toggle : onPlay}
            aria-label={
              playing
                ? en
                  ? 'Pause recording'
                  : '暂停录音'
                : element?.ended
                  ? en
                    ? 'Replay recording'
                    : '重播录音'
                  : en
                    ? 'Play recording'
                    : '播放录音'
            }
          >
            {playing ? (
              <>
                <Pause size={14} />
                <span>{en ? 'Pause' : '暂停'}</span>
              </>
            ) : element?.ended ? (
              <>
                <RotateCcw size={14} />
                <span>{en ? 'Replay' : '重播'}</span>
              </>
            ) : (
              <>
                <Play size={14} />
                <span>{en ? 'Play recording' : '播放录音'}</span>
              </>
            )}
          </button>
          {(sourceLabel || gesture?.phase || !toolbarStart) && (
            <strong>
              {sourceLabel
                ? sourceLabel + (gesture ? ' · ' + gesture.phase : '')
                : (gesture?.phase ??
                  (en ? 'Waveform & spectrogram' : '波形与语谱图'))}
            </strong>
          )}
        </div>
        <div className="recording-bar-meta">
          <span>
            {(fraction * duration).toFixed(2)} / {duration.toFixed(2)} s
          </span>
          <select
            className="btn-select"
            disabled={!element}
            aria-label={en ? 'Playback speed' : '录音速度'}
            value={clock.rate}
            onChange={(e) => clock.speed(Number(e.target.value))}
          >
            {[0.25, 0.5, 0.75, 1].map((r) => (
              <option key={r} value={r}>
                {r}×
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="recording-scope" data-empty={!ready}>
        <canvas
          key={path}
          ref={ref}
          aria-label={
            en
              ? 'Peak waveform above and 0–8 kHz wideband spectrogram below'
              : '上方为峰值波形，下方为 0 至 8 千赫宽带语谱图'
          }
        />
        {!error && (
          <div className="scope-scale">
            <span>8 kHz</span>
            <span>4</span>
            <span>0</span>
          </div>
        )}
        {error && path && (
          <small>
            {element
              ? en
                ? 'Could not decode local audio; timeline scrubbing still works.'
                : '本地录音无法解码，仍可使用时间轴。'
              : en
                ? 'Waveform unavailable; try playing the recording.'
                : '暂无波形，可尝试播放录音。'}
          </small>
        )}
        <div className="scope-cues" aria-hidden="true">
          {clock.track?.[1].map(([start, end, s], i) => (
            <span
              key={i}
              style={{
                left: (start / clock.track![0]) * 100 + '%',
                width: ((end - start) / clock.track![0]) * 100 + '%',
              }}
            >
              {s}
            </span>
          ))}
        </div>
        {element && path && <i style={{ left: fraction * 100 + '%' }} />}
        <input
          disabled={!element || !path}
          aria-label={en ? 'Scrub recording and diagram' : '定位录音与剖面'}
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={fraction}
          onChange={(e) => clock.seek(Number(e.target.value))}
        />
      </div>
      <small>
        {!path ? (
          en ? 'No recording selected' : '暂无录音'
        ) : !element ? (
          en ? 'Play recording to enable scrubbing' : '播放录音后可拖动定位'
        ) : (
          <>
            {en ? 'Drag to scrub · ' : '拖动定位 · '}
            {clock.track && clock.track[1].length > 5
              ? en
                ? 'Rough utterance segmentation by example sequence'
                : '语句按示例音序粗略分段'
              : en
                ? 'Estimated gesture cues from recording'
                : '构形按录音分段估计'}
            {clock.track?.[1].some((c) => c[2] === 'V')
              ? en
                ? ' · V = transition vowel'
                : ' · V 表示过渡元音'
              : ''}
          </>
        )}
      </small>
    </section>
  );
}

// Take a rolling copy of the signal after compression, including noise and
// all live changes. Read by audio time, not the browser's drawing cadence.
function capture(monitor: VoiceMonitor) {
  const { analyser, started } = monitor;
  const rate = analyser.context.sampleRate;
  const input = new Float32Array(analyser.fftSize);
  const history = new Float32Array(previewSeconds * displayRate);
  let cursor = 0;
  let timer: number;
  const canvas = document.createElement('canvas');
  const listeners = new Set<() => void>();
  let time = 0;
  const draw = () => {
    const now = analyser.context.currentTime;
    const elapsed = Math.max(0, Math.min(now, monitor.until) - started);
    const end = Math.round(elapsed * displayRate);
    const count = Math.min(history.length, end - cursor);
    if (count > 0) {
      analyser.getFloatTimeDomainData(input);
      history.copyWithin(0, count);
      for (let i = 0; i < count; i++) {
        const sampleTime = (end - count + i) / displayRate;
        const at =
          input.length + Math.round((sampleTime - (now - started)) * rate);
        // Box integration before decimation. Never repeat a stale buffer
        // across a gap if the tab was suspended.
        let sum = 0;
        const n = Math.max(1, Math.round(rate / displayRate));
        for (let j = 0; j < n; j++) sum += input[at + j] ?? 0;
        history[history.length - count + i] = sum / n;
      }
      cursor = end;
      const visible = Math.min(cursor, history.length);
      const plot = new Float32Array(history.length);
      plot.set(history.subarray(history.length - visible));
      paint(canvas, plot);
      time = elapsed;
      listeners.forEach((show) => show());
    }
    if (listeners.size && now < monitor.until)
      timer = window.setTimeout(draw, 80);
  };
  return (target: HTMLCanvasElement, report: (time: number) => void) => {
    function show() {
      if (time) {
        target.width = canvas.width;
        target.height = canvas.height;
        target.getContext('2d')?.drawImage(canvas, 0, 0);
      } else
        target.getContext('2d')?.clearRect(0, 0, target.width, target.height);
      report(time);
    }
    listeners.add(show);
    show();
    if (listeners.size === 1) draw();
    return () => {
      listeners.delete(show);
      if (!listeners.size) clearTimeout(timer);
    };
  };
}
// Both panels share one analysis pass and the last rendered frame.
const traces = new WeakMap<VoiceMonitor, ReturnType<typeof capture>>();

export function SynthPanel({
  monitor,
  playing,
  toggle,
  toolbarStart,
}: {
  monitor?: VoiceMonitor;
  playing: boolean;
  toggle: () => void;
  toolbarStart?: ReactNode;
}) {
  const locale = useLocale();
  const en = locale === 'en';
  const ref = useRef<HTMLCanvasElement>(null);
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const canvas = ref.current;
    if (!monitor || !canvas) return;
    let subscribe = traces.get(monitor);
    if (!subscribe) {
      subscribe = capture(monitor);
      traces.set(monitor, subscribe);
    }
    return subscribe(canvas, setElapsed);
  }, [monitor]);
  return (
    <section
      className="recording-panel synth-scope"
      aria-label={en ? 'Synthesized waveform & spectrogram' : '合成波形与语谱图'}
    >
      <div className="recording-bar">
        <div className="recording-bar-main">
          {toolbarStart}
          <button
            type="button"
            className="btn-action btn-primary btn-compact"
            onClick={toggle}
            aria-label={
              playing
                ? en
                  ? 'Stop synthesis preview'
                  : '停止合成试听'
                : en
                  ? 'Start synthesis preview'
                  : '开始合成试听'
            }
          >
            {playing ? (
              <>
                <Square size={13} />
                <span>{en ? 'Stop synth' : '停止合成'}</span>
              </>
            ) : (
              <>
                <Play size={14} />
                <span>{en ? 'Play synth' : '试听合成'}</span>
              </>
            )}
          </button>
          {(playing || elapsed > 0 || !toolbarStart) && (
            <strong>
              {playing
                ? en
                  ? 'Synthesizing'
                  : '合成中'
                : elapsed
                  ? en
                    ? 'Last render'
                    : '上次合成'
                  : en
                    ? 'Synthesized waveform & spectrogram'
                    : '合成波形与语谱图'}
            </strong>
          )}
        </div>
        <div className="recording-bar-meta">
          <span>{elapsed.toFixed(2)} s</span>
          <span>
            {en ? `Window ${previewSeconds} s` : `窗口 ${previewSeconds} s`}
          </span>
        </div>
      </div>
      <div className="recording-scope" data-empty={!elapsed}>
        <canvas
          ref={ref}
          aria-label={
            en
              ? 'Peak waveform and wideband spectrogram of synthesized output'
              : '合成输出的峰值波形与宽带语谱图'
          }
        />
        <div className="scope-scale">
          <span>8 kHz</span>
          <span>4</span>
          <span>0</span>
        </div>
        <div className="scope-cues synth-times">
          {[0, 0.5, 1, 1.5, 2].map((t) => (
            <span key={t}>
              {(Math.max(0, elapsed - previewSeconds) + t).toFixed(1)}
            </span>
          ))}
        </div>
        {playing && (
          <i
            style={{ left: Math.min(1, elapsed / previewSeconds) * 100 + '%' }}
          />
        )}
      </div>
      <small>
        {en
          ? `Adjusting parameters extends playback; fades out ${previewSeconds} s after changes stop.`
          : `调节参数可延长试听，停止调节后 ${previewSeconds} 秒淡出。`}
      </small>
    </section>
  );
}

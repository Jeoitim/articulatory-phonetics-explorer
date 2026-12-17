import { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { displayRate, spectrogram } from '../engine/spectrum';
import type { MediaClock } from '../engine/media-clock';
import { resolveAudioUrl } from '../engine/audio';

function paint(canvas: HTMLCanvasElement, samples: Float32Array) {
  const { bins, width, db, peaks, max } = spectrogram(samples);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const h = 44;
  canvas.width = width;
  canvas.height = bins + h;
  const pixels = ctx.createImageData(width, bins);
  ctx.fillStyle = '#172f30';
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
export function RecordingPanel({ clock }: { clock: MediaClock }) {
  const { path, element, fraction, duration, gesture, playing } = clock;
  const ref = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!path || !ref.current) return;
    const stop = new AbortController();
    setError(false);
    const canvas = ref.current;
    canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    async function run() {
      const response = await fetch(resolveAudioUrl(path), {
        signal: stop.signal,
      });
      if (!response.ok) throw new Error('audio');
      const bytes = await response.arrayBuffer();
      if (stop.signal.aborted) return;
      const context = new OfflineAudioContext(1, 1, displayRate);
      const buffer = await context.decodeAudioData(bytes);
      if (!stop.signal.aborted) paint(canvas, buffer.getChannelData(0));
    }
    void run().catch(() => {
      if (!stop.signal.aborted) setError(true);
    });
    return () => stop.abort();
  }, [path]);
  if (!path || !element) return null;
  return (
    <section className="recording-panel" aria-label="录音与构形同步">
      <div className="recording-bar">
        <button
          type="button"
          onClick={clock.toggle}
          aria-label={playing ? '暂停录音' : '继续或重播录音'}
        >
          {playing ? (
            <Pause size={15} />
          ) : element.ended ? (
            <RotateCcw size={15} />
          ) : (
            <Play size={15} />
          )}
        </button>
        <strong>{gesture?.phase ?? '波形与语谱图'}</strong>
        <span>
          {(fraction * duration).toFixed(2)} / {duration.toFixed(2)} s
        </span>
        <select
          aria-label="录音速度"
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
      <div className="recording-scope">
        <canvas
          ref={ref}
          aria-label="上方为峰值波形，下方为 0 至 8 千赫宽带语谱图"
        />
        {!error && (
          <div className="scope-scale">
            <span>8 kHz</span>
            <span>4</span>
            <span>0</span>
          </div>
        )}
        {error && <small>本地录音无法解码，仍可使用时间轴。</small>}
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
        <i style={{ left: fraction * 100 + '%' }} />
        <input
          aria-label="定位录音与剖面"
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={fraction}
          onChange={(e) => clock.seek(Number(e.target.value))}
        />
      </div>
      <small>
        拖动定位 ·{' '}
        {clock.track && clock.track[1].length > 5
          ? '语句按示例音序粗略分段'
          : '构形按录音分段估计'}
        {clock.track?.[1].some((c) => c[2] === 'V') ? ' · V 表示过渡元音' : ''}
      </small>
    </section>
  );
}

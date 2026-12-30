'use client';
import { memo, useMemo } from 'react';
import { Play, RotateCcw, SlidersHorizontal, Square } from 'lucide-react';
import { measured } from '../data/measured-vowels';
import type { Formants } from '../engine/vowel-synth';
import {
  phonationGroups,
  phonationLabel,
  type Phonation,
  type PhonationControls,
} from '../engine/phonation';
import { glottalSource, type GlottalSource } from '../engine/glottal-source';
import { SynthesisHelp } from './SynthesisHelp';
import { Toggle } from './Controls';
import { tractResponse, voiceSpectrum } from '../engine/vowel-synth';
import { vowels, type Vowel } from '../data/vowels';
import { useLocale } from '../i18n/use-locale';

const x = (f: number) => 40 + ((3000 - f) * 360) / 2600;
const y = (f: number) => 22 + ((f - 180) * 165) / 860;
const hz = (n: number) => Math.round(n);
function Space({
  f,
  selected,
  select,
}: {
  f: Formants;
  selected: string | null;
  select: (v: Vowel) => void;
}) {
  const locale = useLocale();
  const en = locale === 'en';
  const actual = selected ? measured[selected] : undefined;
  return (
    <div className="ac-space">
      <svg
        viewBox="0 0 420 211"
        aria-label={
          en
            ? 'F1–F2 acoustic vowel chart; F2 increases leftward, F1 increases downward'
            : 'F1–F2 声学元音图，向左 F2 增大，向下 F1 增大'
        }
      >
        <text x="40" y="13">
          ← F2 · Hz
        </text>
        <text x="399" y="13" textAnchor="end">
          F1 ↓
        </text>
        {[200, 400, 600, 800, 1000].map((n) => (
          <g key={n}>
            <path d={`M40 ${y(n)}H400`} />
            <text x="34" y={y(n) + 4} textAnchor="end">
              {n}
            </text>
          </g>
        ))}
        {[3000, 2500, 2000, 1500, 1000, 500].map((n) => (
          <g key={n}>
            <path d={`M${x(n)} 22V187`} />
            <text x={x(n)} y="204" textAnchor="middle">
              {n}
            </text>
          </g>
        ))}
        {actual && (
          <line
            x1={x(actual[1])}
            y1={y(actual[0])}
            x2={x(f[1])}
            y2={y(f[0])}
            stroke="var(--tract-contact)"
            strokeDasharray="3 3"
          />
        )}
        {actual && (
          <circle
            cx={x(actual[1])}
            cy={y(actual[0])}
            r="11"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2"
          />
        )}
        <circle
          cx={x(f[1])}
          cy={y(f[0])}
          r="6"
          stroke="var(--popover)"
          strokeWidth="2"
          fill="var(--ac-gold)"
        />
      </svg>
      {vowels.map((v) => {
        const [a, b] = measured[v.symbol]!;
        return (
          <button
            key={v.symbol}
            data-ipa={v.symbol}
            type="button"
            onClick={() => select(v)}
            title={`[${v.symbol}] · F1 ${a} · F2 ${b} Hz`}
            aria-label={
              en
                ? `Recording [${v.symbol}] F1 ${a} F2 ${b}`
                : `实录 [${v.symbol}] F1 ${a} F2 ${b}`
            }
            aria-pressed={selected === v.symbol}
            style={{
              left: (x(b) / 420) * 100 + '%',
              top: (y(a) / 211) * 100 + '%',
            }}
          />
        );
      })}
    </div>
  );
}
const Response = memo(function Response({
  source,
  f,
  f0,
  rate,
}: {
  source: GlottalSource;
  f: Formants;
  f0: number;
  rate: number;
}) {
  const locale = useLocale();
  const en = locale === 'en';
  const response = tractResponse(f, rate);
  const values = Array.from({ length: 501 }, (_, i) => response(i * 10));
  const max = Math.max(...values);
  const h = (db: number, peak: number) =>
    24 + Math.max(0, Math.min(145, ((peak - db) * 145) / 65));
  const harmonics = voiceSpectrum(f0, f, rate, source);
  const top = Math.max(-120, ...harmonics.map((line) => line.db));
  return (
    <svg
      className="ac-response"
      viewBox="0 0 420 198"
      aria-label={
        en
          ? 'Vocal tract frequency response and filtered steady-state harmonic lines, each peak-normalized'
          : '声道滤波器频响与声门脉冲滤波后的稳态谱线，分别按峰值归一化'
      }
    >
      {[0, 1, 2, 3, 4, 5].map((n) => (
        <g key={n}>
          <path d={`M${38 + n * 72} 24V169`} />
          <text x={38 + n * 72} y={188} textAnchor="middle">
            {n === 5 ? '5k Hz' : n === 0 ? '0' : n + 'k'}
          </text>
        </g>
      ))}
      {[0, -20, -40, -60].map((n) => (
        <g key={n}>
          <path d={`M38 ${h(n, 0)}H398`} />
          <text x="30" y={h(n, 0) + 4} textAnchor="end">
            {n}
          </text>
        </g>
      ))}
      {harmonics.map(({ db, hz }, i) => (
        <line
          key={i}
          x1={38 + hz * 0.072}
          x2={38 + hz * 0.072}
          y1={h(db, top)}
          y2={169}
          stroke="var(--ac-blue)"
          strokeWidth="2.2"
        />
      ))}
      <polyline
        points={values
          .map((db, i) => 38 + i * 0.72 + ',' + h(db, max))
          .join(' ')}
        fill="none"
        stroke="var(--ac-gold)"
        strokeWidth="2"
      />
      {f.map((n, i) => (
        <text
          key={i}
          x={38 + n * 0.072}
          y={i > 0 && n - f[i - 1]! < 310 ? 31 : 14}
          textAnchor="middle"
        >
          F{i + 1}
        </text>
      ))}
    </svg>
  );
});

export const VowelAcoustics = memo(function VowelAcoustics({
  f,
  f0,
  rate,
  selected,
  select,
  tune,
  reset,
  custom,
  playing,
  toggle,
  controls,
  mode,
  chooseVoice,
  natural,
  setNatural,
  onOpenPhonation,
}: {
  natural: boolean;
  setNatural: (value: boolean) => void;
  onOpenPhonation?: () => void;
  controls: PhonationControls;
  mode: Phonation | null;
  chooseVoice: (mode: Phonation) => void;
  f: Formants;
  f0: number;
  rate: number;
  selected: string | null;
  select: (v: Vowel) => void;
  tune: (i: number, n: number) => void;
  reset: () => void;
  custom: boolean;
  playing: boolean;
  toggle: () => void;
}) {
  const locale = useLocale();
  const en = locale === 'en';
  const source = useMemo(() => glottalSource(controls), [controls]);
  const actual = selected ? measured[selected] : undefined;
  return (
    <section className="acoustics sound-card">
      <div className="ac-title">
        <h3>{en ? 'Acoustic vowel chart' : '声学元音图'}</h3>
        <span className="ac-key">
          {en ? 'Recorded' : '实录估计'} <b>{en ? 'Synth target' : '合成目标'}</b>
        </span>
      </div>
      <Space f={f} selected={selected} select={select} />
      <div className="ac-readout">
        <span>Hz</span>
        <span>F1</span>
        <span>F2</span>
        <span>F3</span>
        <strong>{en ? 'Rec' : '实录'}</strong>
        {[0, 1, 2].map((i) => (
          <span key={i}>{actual?.[i] ?? '—'}</span>
        ))}
        <strong>
          {custom ? (en ? 'Manual' : '手调') : en ? 'Synth' : '合成'}
        </strong>
        {f.map((n, i) => (
          <b key={i}>{hz(n)}</b>
        ))}
      </div>
      <p className="ac-caption">
        {en
          ? 'Click green dots to select & listen · Mid-vowel Burg estimates, not speaker-normalized'
          : '点击绿色点选听对应元音 · 录音中段 Burg 估计，未做说话人归一化'}
      </p>
      <div className="ac-title">
        <div className="voice-heading">
          <h3>{en ? 'Synthesis response' : '合成频响'}</h3>
          <SynthesisHelp f={f} f0={f0} source={source} rate={rate} />
        </div>
        <span className="ac-key">
          {source.tone
            ? en
              ? 'Harmonics'
              : '谱线'
            : en
              ? 'No harmonics'
              : '无周期谱线'}{' '}
          <b>{en ? 'Filter' : '滤波器'}</b>
        </span>
      </div>
      <div className="voice-picker">
        <label htmlFor="vowel-phonation-select">
          {en ? 'Phonation' : '发声态'}
        </label>
        <select
          id="vowel-phonation-select"
          value={mode ?? ''}
          onChange={(e) => chooseVoice(e.target.value as Phonation)}
        >
          {!mode && (
            <option value="" disabled>
              {en ? 'Custom laryngeal settings' : '自定义喉部参数'}
            </option>
          )}
          {phonationGroups.map((group) => (
            <optgroup
              label={en ? group.labelEn : group.label}
              key={group.label}
            >
              {group.modes.map((m) => (
                <option key={m} value={m}>
                  {phonationLabel(m, locale)}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {onOpenPhonation && (
          <button
            type="button"
            className="btn-action btn-secondary btn-compact"
            onClick={onOpenPhonation}
          >
            <SlidersHorizontal size={13} />
            <span>{en ? 'Larynx Lab' : '喉部微调'}</span>
          </button>
        )}
      </div>
      <Response f={f} f0={f0} rate={rate} source={source} />
      <p className="ac-caption">
        {en ? 'Relative dB · ' : '相对 dB · '}
        {source.tone
          ? en
            ? 'Separately normalized; jitter and aspiration noise omitted'
            : '分别归一化，未画出微扰及气流噪声'
          : source.noise
            ? en
              ? 'Turbulent airflow noise only; no periodic vibration'
              : '仅气流噪声，无周期振动'
            : en
              ? 'Silent source; vocal tract filter shown only'
              : '当前无声，仅显示声道频响'}
      </p>
      <Toggle
        label={en ? 'Natural prosody drift' : '自然起伏'}
        checked={natural}
        onChange={setNatural}
      />
      <p className="ac-caption">
        {!source.tone
          ? source.noise
            ? en
              ? 'Noise-only source; F0 is inactive.'
              : '当前仅有气流噪声，F0 不起作用。'
            : en
              ? 'Silent glottal configuration.'
              : '当前声门条件下无声。'
          : natural
            ? en
              ? 'Reference F0 with gentle onset rise and offset fall.'
              : '以 F0 为参考，起声略扬，收声渐低。'
            : en
              ? 'Constant pitch for comparing voice quality.'
              : '保持稳定音高，便于对照音色。'}
      </p>
      <div className="ac-sliders">
        {[f0, ...f].map((n, i) => (
          <label key={i}>
            <span>F{i}</span>
            <input
              type="range"
              aria-label={
                i === 0
                  ? en
                    ? 'Fundamental frequency F0'
                    : '基频 F0'
                  : en
                    ? `Formant F${i}`
                    : `共振峰 F${i}`
              }
              disabled={i === 0 && !source.tone}
              min={
                [
                  75,
                  200,
                  Math.max(600, f[0] + 100),
                  Math.max(1800, f[1] + 100),
                ][i]
              }
              max={
                [
                  400,
                  Math.min(1000, f[1] - 100),
                  Math.min(3000, f[2] - 100),
                  4000,
                ][i]
              }
              step={i === 0 ? 5 : 1}
              value={n}
              onChange={(e) => tune(i, Number(e.target.value))}
            />
            <output>{i === 0 && !source.tone ? '—' : hz(n) + ' Hz'}</output>
          </label>
        ))}
      </div>
      <div className="ac-footer-actions">
        <small>
          {custom
            ? en
              ? 'Manual override · drag tongue to relink'
              : '手调中 · 移动舌位后恢复联动'
            : en
              ? 'Formants linked to tongue & lip rounding'
              : '共振峰随舌位与圆唇联动'}
        </small>
        <div className="ac-footer-buttons">
          <button
            className="btn-action btn-secondary btn-compact"
            type="button"
            onClick={reset}
          >
            <RotateCcw size={14} />
            <span>{en ? 'Reset' : '复位参数'}</span>
          </button>
          <button
            className="btn-action btn-primary btn-compact"
            type="button"
            onClick={toggle}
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
        </div>
      </div>
    </section>
  );
});

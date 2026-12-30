'use client';
import { Popover } from '@base-ui/react/popover';
import { CircleHelp, X } from 'lucide-react';
import { partial, type GlottalSource } from '../engine/glottal-source';
import {
  tractResponse,
  voiceSpectrum,
  type Formants,
} from '../engine/vowel-synth';
import { useLocale } from '../i18n/use-locale';

type Model = { f: Formants; f0: number; rate: number; source: GlottalSource };

function Diagram({ f, f0, rate, source }: Model) {
  const locale = useLocale();
  const en = locale === 'en';
  const lines = voiceSpectrum(f0, f, rate, source);
  const response = tractResponse(f, rate);
  const envelope = Array.from({ length: 201 }, (_, i) => response(i * 25));
  const input = lines.map(
    ({ hz }) => 20 * Math.log10(partial(source, Math.round((2 * hz) / f0))),
  );
  const output = lines.map(({ db }) => db);
  const x = (hz: number) => 7 + hz * 0.058;
  const height = (db: number, peak: number) =>
    Math.max(0, 38 + (db - peak) * 0.61);
  const peak = Math.max(...envelope);
  const titles = en
    ? ['Source', 'Tract filter', 'Output vowel']
    : ['声源', '声道滤波', '输出元音'];
  return (
    <svg
      viewBox="0 0 304 249"
      role="img"
      aria-label={
        en
          ? 'Source harmonics shaped by the vocal tract filter boost energy near formants. All three axes span 0 to 5 kHz.'
          : '声源频谱经声道滤波后，在共振峰附近得到增强。三图横轴均为零到五千赫。'
      }
    >
      {titles.map((title, i) => {
        const values = i === 0 ? input : output;
        const top = Math.max(-120, ...values);
        return (
          <g key={title} transform={`translate(0 ${i * 80})`}>
            <text x="6" y="13" fontWeight="600">
              {i + 1}　{title}
            </text>
            <text x="298" y="13" textAnchor="end" opacity=".8">
              {i === 1
                ? f.join(' / ') + ' Hz'
                : i === 2
                  ? '0 — 5 kHz'
                  : source.tone
                    ? `F0 · ${f0} Hz${source.noise ? (en ? ' + aspiration' : ' + 漏气') : ''}`
                    : source.noise
                      ? en
                        ? 'Airflow noise'
                        : '气流噪声'
                      : en
                        ? 'Silent'
                        : '无声'}
            </text>
            <rect
              x="1"
              y="19"
              width="302"
              height="49"
              rx="5"
              fill="var(--muted)"
            />
            {i === 1 ? (
              <polyline
                fill="none"
                stroke="var(--ac-gold)"
                strokeWidth="1.8"
                points={envelope
                  .map((db, j) => x(j * 25) + ',' + (62 - height(db, peak)))
                  .join(' ')}
              />
            ) : (
              <>
                {source.noise > 0 && (
                  <polyline
                    fill="none"
                    stroke="currentColor"
                    opacity=".48"
                    points={envelope
                      .map(
                        (db, j) =>
                          x(j * 25) +
                          ',' +
                          (62 -
                            (i ? height(db, peak) : 32) *
                              (0.55 +
                                0.22 * Math.cos(j * 97) +
                                0.21 * Math.sin(j * 43))),
                      )
                      .join(' ')}
                  />
                )}
                {lines.map(({ hz }, j) => (
                  <line
                    key={j}
                    x1={x(hz)}
                    x2={x(hz)}
                    y1="62"
                    y2={62 - height(values[j]!, top)}
                    stroke="var(--ac-blue)"
                    strokeWidth="1.6"
                  />
                ))}
              </>
            )}
            {i !== 2 && (
              <path d="M147 71l5 4 5-4" fill="none" stroke="currentColor" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function SynthesisHelp(props: Model) {
  const locale = useLocale();
  const en = locale === 'en';
  return (
    <Popover.Root>
      <Popover.Trigger
        className="synth-question"
        aria-label={en ? 'How is the vowel synthesized?' : '元音是怎样合成的？'}
      >
        <CircleHelp size={21} strokeWidth={2.25} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="start"
          sideOffset={8}
          collisionPadding={12}
          className="synth-position"
        >
          <Popover.Popup className="synth-help">
            <div className="voice-heading">
              <Popover.Title>
                {en ? 'How is the vowel synthesized?' : '元音是怎样合成的？'}
              </Popover.Title>
              <Popover.Close
                className="synth-question"
                aria-label={en ? 'Close synthesis guide' : '关闭合成原理'}
              >
                <X size={17} />
              </Popover.Close>
            </div>
            <Popover.Description>
              {en
                ? 'Keep the tongue posture fixed and switch from modal to breathy to whisper. Watch which harmonic lines disappear.'
                : '保持舌位，试着从常态浊声切到气声，再切到耳语。观察哪些谱线消失了。'}
            </Popover.Description>
            <Diagram {...props} />
            <p>
              {en ? (
                <>
                  <strong>The glottis shapes the source.</strong> An asymmetric open/close airflow pulse is differentiated to excite harmonics at F0. Breathy voice adds aspiration noise; whisper uses noise alone.
                </>
              ) : (
                <>
                  <strong>声门决定声源。</strong>用一快一慢的开闭曲线模拟声门气流，取气流的变化率产生脉冲。F0 决定规则脉冲的重复频率。气声混入漏气噪声，耳语只剩噪声。
                </>
              )}
            </p>
            <p>
              {en ? (
                <>
                  <strong>The vocal tract shapes timbre.</strong> Tongue height, backness, and rounding control F1, F2, and F3, with F4 and F5 estimated above. Toggle [i] and [u] to hear F2 shift.
                </>
              ) : (
                <>
                  <strong>声道塑造音色。</strong>舌位和圆唇度改变 F1、F2、F3。模型再估计 F4 和 F5，补足高频共振。切换 [i] 和 [u]，听听第二共振峰前后移动时的差别。
                </>
              )}
            </p>
            <small>
              {en
                ? 'Each spectrum is normalized independently with schematic noise. The spectrogram reflects live output; laryngeal parameters are pedagogical approximations.'
                : '图中各谱按稳态目标分别归一化，噪声为示意。合成语谱图显示试听时的实际变化。喉部参数用于教学近似。'}
            </small>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

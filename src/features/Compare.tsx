'use client';
import { RecordingPanel } from '../components/RecordingPanel';
import type { MediaClock } from '../engine/media-clock';
import { useState } from 'react';
import { Play, Pause, Volume2, ArrowRightLeft } from 'lucide-react';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { consonants, soundBySymbol } from '../data/consonants';
import {
  placeLabels,
  placeEnglish,
  mannerLabels,
  mannerEnglish,
} from '../data/labels';
import { useArticulation, sampleAnimation } from '../engine/animation';
import { preset } from '../engine/geometry';
import { VocalTract } from '../components/vocal-tract/VocalTract';
import { Glottis, TongueInset } from '../components/vocal-tract/Insets';
import { IPAChart } from '../components/IPAChart';
import { Range, Toggle } from '../components/Controls';
import { useLocale } from '../i18n/use-locale';
export function Compare({
  sounds: [a, b],
  clock,
  onChange,
  onAudio,
  onStop,
  audioStatus,
}: {
  sounds: [string, string];
  clock: MediaClock;
  onChange: (sounds: [string, string]) => void;
  onAudio: (symbol: string) => void;
  onStop: () => void;
  audioStatus: string;
}) {
  const locale = useLocale();
  const en = locale === 'en';
  const [listening, setListening] = useState(1);
  const [target, setTarget] = useState<0 | 1>(1);
  const [overlay, setOverlay] = useState(false);
  const sa = soundBySymbol(a),
    sb = soundBySymbol(b);
  const anim = useArticulation(sa, locale);
  const placeName = (p: typeof sa.place) =>
    en ? placeEnglish[p] : placeLabels[p];
  const mannerName = (m: typeof sa.manner) =>
    en ? mannerEnglish[m] : mannerLabels[m];
  function pair(a: string, b: string) {
    onStop();
    onChange([a, b]);
    anim.select(soundBySymbol(a));
  }
  const panel = (
    <section
      className="compare-section"
      id="compare-sounds"
      tabIndex={-1}
      aria-label={en ? 'Consonant comparison' : '辅音对比'}
    >
      <div className="compare-intro">
        <div>
          <span className="eyebrow">
            {locale === 'zh' ? '听辨差异' : 'LISTEN TO THE DIFFERENCE'}
          </span>
          <h2>
            {en ? 'One change, two sounds.' : '一个变化，两种声音。'}
          </h2>
          <p>
            {en
              ? 'Align articulation phases to see how posture and airflow shift.'
              : '对齐发音阶段，观察器官构形与气流如何改变。'}
          </p>
        </div>
        <Toggle
          label={en ? 'Overlay outline' : '轮廓叠加'}
          checked={overlay}
          onChange={setOverlay}
        />
      </div>
      <div className="pair-shortcuts">
        <span className="pair-shortcuts-label">
          {en ? 'Classic pairs' : '典型对比'}
        </span>
        <div
          className="pair-shortcut-list"
          aria-label={en ? 'Classic contrast pairs' : '典型对比选项'}
        >
          {[
            ['s', 'ʃ'],
            ['ʃ', 'ɕ'],
            ['ɕ', 'ç'],
            ['ʂ', 'ɕ'],
            ['t', 'ʈ'],
            ['x', 'ç'],
            ['t', 'd'],
            ['n', 'ŋ'],
            ['l', 'ɹ'],
            ['r', 'ɾ'],
          ].map(([x, y]) => (
            <button
              key={`${x}-${y}`}
              type="button"
              onClick={() => pair(x!, y!)}
              className={a === x && b === y ? 'active' : ''}
            >
              [{x}] <span>vs</span> [{y}]
            </button>
          ))}
        </div>
      </div>
      <div className="compare-feedback">
        <a href="#ipa-chart">
          {en ? 'Pick from IPA chart ↓' : '从音标表选音 ↓'}
        </a>
        <span role="status">{audioStatus}</span>
      </div>
      <div className="compare-grid">
        {[sa, sb].map((s, i) => {
          const sync = listening === i ? clock.gesture : undefined;
          const sampled = sync ?? sampleAnimation(s, anim.progress, locale);
          const displayPose = sync
            ? clock.poseFor(preset(s))
            : anim.presentation
              ? sampled.pose
              : preset(s);
          return (
            <article
              className={`vocal-panel compare-card ${i ? 'comparison-b' : ''}`}
              key={i}
            >
              <div className="compare-title">
                <span className="comparison-letter">{i ? 'B' : 'A'}</span>
                <Select
                  value={s.symbol}
                  onValueChange={(v) => {
                    if (v) pair(i ? a : String(v), i ? String(v) : b);
                  }}
                >
                  <SelectTrigger
                    aria-label={
                      en
                        ? `Select sound ${i ? 'B' : 'A'}`
                        : `选择声音 ${i ? 'B' : 'A'}`
                    }
                  >
                    <SelectValue>
                      [{s.symbol}] · {en ? s.name : s.zh}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {consonants.map((c) => (
                      <SelectItem value={c.symbol} key={c.symbol}>
                        [{c.symbol}] {en ? c.name : c.zh}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <button
                  type="button"
                  className="btn-action btn-secondary btn-compact"
                  onClick={() => {
                    anim.select(sa);
                    setListening(i);
                    onAudio(s.symbol);
                  }}
                  aria-label={en ? `Play ${s.symbol}` : `播放 ${s.symbol}`}
                >
                  <Volume2 size={14} />
                  <span>{en ? 'Play' : '试听'}</span>
                </button>
              </div>
              <VocalTract
                airstream={s.airstream}
                compact
                lateral={sync?.lateral ?? s.airflow === 'lateral'}
                pose={displayPose}
                overlay={
                  overlay
                    ? anim.presentation
                      ? sampleAnimation(i ? sa : sb, anim.progress, locale).pose
                      : preset(i ? sa : sb)
                    : undefined
                }
                place={sync?.place ?? s.place}
                display={{
                  labels: false,
                  zones: true,
                  points: false,
                  airflow: true,
                }}
                flow={
                  sync || anim.presentation
                    ? sampled.flow
                    : s.manner === 'plosive'
                      ? 'off'
                      : 'smooth'
                }
                pressure={sync || anim.presentation ? sampled.pressure : 0}
                animated={!anim.reduced && (!sync || clock.playing)}
              />
              <div className="insets">
                <Glottis
                  openness={displayPose.glottis}
                  voiced={sync?.voiced ?? s.voiced}
                  phase={sync ? clock.phase : undefined}
                  animated={!anim.reduced && (!sync || clock.playing)}
                />
                <TongueInset
                  lateral={sync?.lateral ?? s.airflow === 'lateral'}
                  airstream={s.airstream}
                />
              </div>
            </article>
          );
        })}
      </div>
      <RecordingPanel clock={clock} />
      <div className="compare-play">
        <button
          type="button"
          className="btn-action btn-primary"
          onClick={() => {
            onStop();
            anim.play();
          }}
          aria-label={
            en ? 'Play synchronized comparison animation' : '同步播放对比动画'
          }
        >
          {anim.playing ? (
            <>
              <Pause size={14} />
              <span>{en ? 'Pause' : '暂停对比'}</span>
            </>
          ) : (
            <>
              <Play size={14} />
              <span>{en ? 'Sync demo' : '同步演示'}</span>
            </>
          )}
        </button>
        <Range
          label={en ? 'Synchronized phase' : '同步发音阶段'}
          value={anim.progress}
          onChange={(n) => {
            onStop();
            anim.scrub(n);
          }}
        />
        <button
          type="button"
          className="btn-action btn-secondary"
          onClick={() => pair(b, a)}
        >
          <ArrowRightLeft size={14} />
          <span>{en ? 'Swap A / B' : '交换 A / B'}</span>
        </button>
      </div>
      <div className="difference-card">
        <span className="eyebrow">
          {locale === 'zh' ? '差异对照' : 'WHAT CHANGED?'}
        </span>
        <h3>{en ? 'What changed?' : '变化在哪里？'}</h3>
        <div className="difference-grid">
          {[
            [
              en ? 'Place' : '调音部位',
              placeName(sa.place) +
                (sa.secondaryPlace ? ' + ' + placeName(sa.secondaryPlace) : ''),
              placeName(sb.place) +
                (sb.secondaryPlace ? ' + ' + placeName(sb.secondaryPlace) : ''),
            ],
            [
              en ? 'Rounding' : '唇形',
              preset(sa).rounding > 0.5
                ? en
                  ? 'Rounded'
                  : '圆唇'
                : en
                  ? 'Unrounded'
                  : '不要求圆唇',
              preset(sb).rounding > 0.5
                ? en
                  ? 'Rounded'
                  : '圆唇'
                : en
                  ? 'Unrounded'
                  : '不要求圆唇',
            ],
            [
              en ? 'Channel' : '通道',
              sa.airflow === 'lateral'
                ? en
                  ? 'Lateral'
                  : '边侧'
                : en
                  ? 'Central'
                  : '中央',
              sb.airflow === 'lateral'
                ? en
                  ? 'Lateral'
                  : '边侧'
                : en
                  ? 'Central'
                  : '中央',
            ],
            [en ? 'Manner' : '调音方法', mannerName(sa.manner), mannerName(sb.manner)],
            [
              en ? 'Vocal folds' : '声带',
              sa.voiced
                ? en
                  ? 'Vibrating'
                  : '振动'
                : en
                  ? 'Open'
                  : '不振动',
              sb.voiced
                ? en
                  ? 'Vibrating'
                  : '振动'
                : en
                  ? 'Open'
                  : '不振动',
            ],
            [
              en ? 'Velum' : '软腭',
              sa.velum === 'raised'
                ? en
                  ? 'Raised'
                  : '升起'
                : en
                  ? 'Lowered'
                  : '降低',
              sb.velum === 'raised'
                ? en
                  ? 'Raised'
                  : '升起'
                : en
                  ? 'Lowered'
                  : '降低',
            ],
          ].map(([label, x, y]) => (
            <div key={label} className={x !== y ? 'changed' : ''}>
              <span>{label}</span>
              <p>
                {x}
                <b> → </b>
                {y}
              </p>
            </div>
          ))}
        </div>
        <p className="comparison-explanation">{contrastNote(a, b, en)}</p>
      </div>
    </section>
  );
  return (
    <>
      {panel}
      <IPAChart
        selected={target === 0 ? a : b}
        onSelect={(symbol) => {
          pair(target === 0 ? symbol : a, target === 1 ? symbol : b);
          setListening(target);
          onAudio(symbol);
        }}
        toolbar={
          <div
            className="atlas-tools"
            role="group"
            aria-label={
              en ? 'Replace compared sound from IPA chart' : '从音标表替换对比音'
            }
          >
            <span>{en ? 'Replace' : '替换'}</span>
            {([0, 1] as const).map((side) => (
              <button
                type="button"
                key={side}
                aria-pressed={target === side}
                onClick={() => setTarget(side)}
              >
                {side === 0 ? 'A' : 'B'} [{side === 0 ? a : b}]
              </button>
            ))}
            <a href="#compare-sounds">
              {en ? 'Back to comparison ↑' : '查看对比 ↑'}
            </a>
          </div>
        }
      />
    </>
  );
}

function contrastNote(a: string, b: string, en: boolean) {
  if (a === b)
    return en
      ? 'Both sides show the same sound. Replace one side using the chart below.'
      : '两侧选中了同一个音。可在下方音标表替换其中一侧。';
  const has = (x: string, y: string) =>
    (a === x && b === y) || (a === y && b === x);
  if (has('s', 'ʃ'))
    return en
      ? 'From [s] to [ʃ], the constriction retracts and the front cavity lengthens. Lip rounding varies across languages and speakers.'
      : '从 [s] 到 [ʃ]，主要狭窄区后移，前腔变长。[ʃ] 的圆唇程度依语言和说话人而异。';
  if (has('ʃ', 'ɕ'))
    return en
      ? 'Toggle the overlay outline and compare under the front hard palate. In this schematic, [ɕ] raises the tongue front higher and extends the constriction posteriorly.'
      : '叠加轮廓，观察硬腭前部下方的舌面。这个示意中，[ɕ] 的舌面前部比 [ʃ] 抬得更高，狭窄区向后延伸。';
  if (has('ɕ', 'ç'))
    return en
      ? 'Compare the blade and front: [ɕ] narrows near the postalveolar ridge while [ç] narrows at the hard palate. Listen to the difference in frication.'
      : '看舌叶和舌面前部。[ɕ] 的狭窄区靠近齿龈后方，[ç] 的主要狭窄区在硬腭。再听两者的摩擦噪声。';
  if (has('ʂ', 'ɕ'))
    return en
      ? 'Notice the relative height of tip versus blade: [ʂ] raises the tip here, while [ɕ] raises the blade and tongue front.'
      : '留意舌尖和舌叶的相对高度。这里的 [ʂ] 采用舌尖上抬的示意，[ɕ] 则抬高舌叶和舌面前部。';
  return en
    ? 'Inspect the highlighted parameters. Sharing a place does not mean the same sound — timing, voicing, and airflow channel all matter.'
    : '观察高亮参数的变化。相同部位不意味着相同声音，接触时序、声带与通道共同参与发音。';
}

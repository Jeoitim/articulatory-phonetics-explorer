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
import { placeLabels, mannerLabels } from '../data/labels';
import { useArticulation, sampleAnimation } from '../engine/animation';
import { preset } from '../engine/geometry';
import { VocalTract } from '../components/vocal-tract/VocalTract';
import { Glottis, TongueInset } from '../components/vocal-tract/Insets';
import { IPAChart } from '../components/IPAChart';
import { Range, Toggle } from '../components/Controls';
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
  const [listening, setListening] = useState(1);
  const [target, setTarget] = useState<0 | 1>(1);
  const [overlay, setOverlay] = useState(false);
  const sa = soundBySymbol(a),
    sb = soundBySymbol(b);
  const anim = useArticulation(sa);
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
      aria-label="辅音对比"
    >
      <div className="compare-intro">
        <div>
          <span className="eyebrow">LISTEN TO THE DIFFERENCE</span>
          <h2>一个变化，两种声音。</h2>
          <p>对齐发音阶段，观察器官构形与气流如何改变。</p>
        </div>
        <Toggle label="轮廓叠加" checked={overlay} onChange={setOverlay} />
      </div>
      <div className="pair-shortcuts">
        <span className="pair-shortcuts-label">典型对比</span>
        <div className="pair-shortcut-list" aria-label="典型对比选项">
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
        <a href="#ipa-chart">从音标表选音 ↓</a>
        <span role="status">{audioStatus}</span>
      </div>
      <div className="compare-grid">
        {[sa, sb].map((s, i) => {
          const sync = listening === i ? clock.gesture : undefined;
          const sampled = sync ?? sampleAnimation(s, anim.progress);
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
                  <SelectTrigger aria-label={`选择声音 ${i ? 'B' : 'A'}`}>
                    <SelectValue>
                      [{s.symbol}] · {s.zh}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {consonants.map((c) => (
                      <SelectItem value={c.symbol} key={c.symbol}>
                        [{c.symbol}] {c.zh}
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
                  aria-label={`播放 ${s.symbol}`}
                >
                  <Volume2 size={14} />
                  <span>试听</span>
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
                      ? sampleAnimation(i ? sa : sb, anim.progress).pose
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
          aria-label="同步播放对比动画"
        >
          {anim.playing ? (
            <>
              <Pause size={14} />
              <span>暂停对比</span>
            </>
          ) : (
            <>
              <Play size={14} />
              <span>同步演示</span>
            </>
          )}
        </button>
        <Range
          label="同步发音阶段"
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
          <span>交换 A / B</span>
        </button>
      </div>
      <div className="difference-card">
        <span className="eyebrow">WHAT CHANGED?</span>
        <h3>变化在哪里？</h3>
        <div className="difference-grid">
          {[
            [
              '调音部位',
              placeLabels[sa.place] +
                (sa.secondaryPlace
                  ? ' + ' + placeLabels[sa.secondaryPlace]
                  : ''),
              placeLabels[sb.place] +
                (sb.secondaryPlace
                  ? ' + ' + placeLabels[sb.secondaryPlace]
                  : ''),
            ],
            [
              '唇形',
              preset(sa).rounding > 0.5 ? '圆唇' : '不要求圆唇',
              preset(sb).rounding > 0.5 ? '圆唇' : '不要求圆唇',
            ],
            [
              '通道',
              sa.airflow === 'lateral' ? '边侧' : '中央',
              sb.airflow === 'lateral' ? '边侧' : '中央',
            ],
            ['调音方法', mannerLabels[sa.manner], mannerLabels[sb.manner]],
            [
              '声带',
              sa.voiced ? '振动' : '不振动',
              sb.voiced ? '振动' : '不振动',
            ],
            [
              '软腭',
              sa.velum === 'raised' ? '升起' : '降低',
              sb.velum === 'raised' ? '升起' : '降低',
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
        <p className="comparison-explanation">{contrastNote(a, b)}</p>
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
            aria-label="从音标表替换对比音"
          >
            <span>替换</span>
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
            <a href="#compare-sounds">查看对比 ↑</a>
          </div>
        }
      />
    </>
  );
}

function contrastNote(a: string, b: string) {
  if (a === b) return '两侧选中了同一个音。可在下方音标表替换其中一侧。';
  const has = (x: string, y: string) =>
    (a === x && b === y) || (a === y && b === x);
  if (has('s', 'ʃ'))
    return '从 [s] 到 [ʃ]，主要狭窄区后移，前腔变长。[ʃ] 的圆唇程度依语言和说话人而异。';
  if (has('ʃ', 'ɕ'))
    return '叠加轮廓，观察硬腭前部下方的舌面。这个示意中，[ɕ] 的舌面前部比 [ʃ] 抬得更高，狭窄区向后延伸。';
  if (has('ɕ', 'ç'))
    return '看舌叶和舌面前部。[ɕ] 的狭窄区靠近齿龈后方，[ç] 的主要狭窄区在硬腭。再听两者的摩擦噪声。';
  if (has('ʂ', 'ɕ'))
    return '留意舌尖和舌叶的相对高度。这里的 [ʂ] 采用舌尖上抬的示意，[ɕ] 则抬高舌叶和舌面前部。';
  return '观察高亮参数的变化。相同部位不意味着相同声音，接触时序、声带与通道共同参与发音。';
}

'use client';
/* oxlint-disable jsx-a11y/media-has-caption -- Audio-only phonetic examples are transcribed and attributed next to each player. */
import { useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  LoaderCircle,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { VocalFolds } from '../components/vocal-tract/VocalFolds';
import { useVowelSynth, vowelTargets } from '../engine/vowel-synth';
import { RecordingPanel, SynthPanel } from '../components/RecordingPanel';
import { focusMedia, useMediaClock } from '../engine/media-clock';
import { glottalSource } from '../engine/glottal-source';
import { Range } from '../components/Controls';
import {
  phonationLabels,
  phonationPresets,
  phonationGroups,
  phonationContinuum,
  samplePhonationContinuum,
  phonationControlFrame,
} from '../engine/phonation';
import type { Phonation, PhonationControls } from '../engine/phonation';
import { ipaReferenceAudio, ipaAudioSource } from '../data/ipa-reference-audio';
import { ipaReferenceLocalAudio } from '../data/ipa-reference-local';
import { resolveAudioUrl } from '../engine/audio';
import { vowelAudio } from '../data/vowel-audio';
import { vowels } from '../data/vowels';

const demoVowel = vowels.find((v) => v.symbol === 'a')!;
const demoFormants = vowelTargets(demoVowel);

const dimensions: {
  key: keyof PhonationControls;
  label: string;
  hint: string;
}[] = [
  {
    key: 'adduction',
    label: '韧带声门内收 · 开放 → 压紧',
    hint: '调前部开合与开放期，不等于纵向张力。',
  },
  {
    key: 'posteriorOpening',
    label: '软骨声门 · 闭合 → 后部开口',
    hint: '独立观察耳语型后部气流通道。',
  },
  {
    key: 'tension',
    label: '纵向张力 · 松短厚 → 拉长变薄',
    hint: '影响合成脉冲的形状，音高由 F0 独立控制。',
  },
  {
    key: 'drive',
    label: '气流驱动 · 弱 → 强',
    hint: '示意能否维持振动与噪声，无真实压力单位。',
  },
  {
    key: 'irregularity',
    label: '脉冲模式 · 规则 → 不均匀',
    hint: '展示一种嘎裂型脉冲，不覆盖全部嘎裂亚型。',
  },
  {
    key: 'edgeOnly',
    label: '振动部位 · 较厚组织 → 薄边缘',
    hint: '与张力配合观察假声型构形。',
  },
];

export function usePhonation() {
  const [mode, setMode] = useState<Phonation | null>('modal');
  const [controls, setControls] = useState<PhonationControls>(
    phonationPresets.modal.controls,
  );
  const [continuum, setContinuum] = useState(2);
  const [onPath, setOnPath] = useState(true);
  function change(next: Phonation) {
    setMode(next);
    setControls({ ...phonationPresets[next].controls });
    const index = phonationContinuum.indexOf(next);
    setOnPath(index >= 0);
    if (index >= 0) setContinuum(index);
  }
  function slide(value: number) {
    setContinuum(value);
    setOnPath(true);
    setControls(samplePhonationContinuum(value));
    setMode(Number.isInteger(value) ? phonationContinuum[value]! : null);
  }
  function adjust(key: keyof PhonationControls, value: number) {
    setControls((p) => ({ ...p, [key]: value }));
    setMode(null);
    setOnPath(false);
  }
  const label = mode
    ? phonationLabels[mode]
    : onPath
      ? `${phonationLabels[phonationContinuum[Math.floor(continuum)]!]} → ${phonationLabels[phonationContinuum[Math.ceil(continuum)]!]}`
      : '自由组合 · 不自动判定发声态';
  return { controls, mode, change, slide, adjust, onPath, continuum, label };
}

export function PhonationLab({
  voice,
  f0,
  natural,
  onOpenVowels,
}: {
  voice: ReturnType<typeof usePhonation>;
  f0: number;
  natural: boolean;
  onOpenVowels: () => void;
}) {
  const { controls, mode, change, slide, adjust, onPath, continuum, label } =
    voice;
  const player = useRef<HTMLAudioElement | null>(null);
  const [audioEl, setAudioEl] = useState<HTMLAudioElement | null>(null);
  const setPlayerRef = (node: HTMLAudioElement | null) => {
    player.current = node;
    setAudioEl(node);
  };
  const demo = useVowelSynth(f0, demoFormants, controls, natural);
  const [paused, setPaused] = useState(false);
  const [error, setError] = useState('');
  const [preferRecording, setPreferRecording] = useState(false);
  const mark = mode === 'breathy' ? '̤' : '̰';
  const recordings = (ipaReferenceAudio[mark]?.clips ?? []).filter(
    (c) => c.example === `a${mark}`,
  );
  const request = useRef(0);
  const [activeRecording, setActiveRecording] = useState<string | null>(null);
  const [recordingControls, setRecordingControls] =
    useState<PhonationControls | null>(null);
  const [playback, setPlayback] = useState<
    'idle' | 'loading' | 'playing' | 'paused' | 'ended'
  >('idle');
  const currentRecording =
    recordingControls === controls ? activeRecording : null;
  const clock = useMediaClock(audioEl, currentRecording ?? '');
  const availableRecordings =
    mode === 'modal'
      ? [
          {
            url: vowelAudio.a!.audioUrl,
            label: '[a] 常态浊声',
            speaker: 'Wikimedia Commons',
          },
        ]
      : mode === 'breathy' || mode === 'creaky'
        ? recordings.map((c) => ({
            url: ipaReferenceLocalAudio[c.url] ?? c.url,
            label: `[${c.example}]`,
            speaker: c.speaker,
          }))
        : [];
  const hasRecordings = availableRecordings.length > 0;
  const showingRecording = preferRecording && hasRecordings;
  const currentError = recordingControls === controls ? error : '';
  const currentPlayback =
    recordingControls === controls ? playback : ('idle' as const);

  const stopRecording = () => {
    request.current++;
    player.current?.pause();
    setActiveRecording(null);
    setRecordingControls(null);
    setPlayback('idle');
    setError('');
  };

  useEffect(() => {
    request.current++;
    player.current?.pause();
  }, [controls, demo.playing]);

  useEffect(() => {
    const audio = player.current;
    const generation = request;
    return () => {
      generation.current++;
      audio?.pause();
    };
  }, []);

  function toggleDemo() {
    if (demo.playing) demo.stop();
    else {
      stopRecording();
      setPreferRecording(false);
      demo.play(demoFormants);
    }
  }

  async function playRecording(url: string) {
    const audio = player.current;
    if (!audio) return;
    setPreferRecording(true);
    demo.stop();
    if (currentRecording === url && currentPlayback === 'playing') {
      request.current++;
      audio.pause();
      setPlayback('paused');
      return;
    }
    const token = ++request.current;
    audio.pause();
    setActiveRecording(url);
    setRecordingControls(controls);
    setPlayback('loading');
    setError('');
    audio.setAttribute('src', resolveAudioUrl(url));
    focusMedia(audio);
    audio.load();
    try {
      await audio.play();
      if (request.current === token) setPlayback('playing');
    } catch {
      if (request.current === token) {
        setPlayback('idle');
        setError('录音暂时无法播放，请重试或打开来源试听。');
      }
    }
  }

  const { tone, noise } = glottalSource(controls);
  const frame = phonationControlFrame(controls, 0.25);
  const trace = Array.from({ length: 121 }, (_, i) => {
    const f = phonationControlFrame(controls, i / 120);
    return `${i * 2.5},${53 - (f.gap + f.posteriorGap * 0.4) * 0.9}`;
  }).join(' ');
  const isFoldsPaused = currentRecording ? !clock.playing : paused;
  const activeClip = availableRecordings.find(
    (r) => r.url === currentRecording,
  );
  const previewClip = activeClip ?? availableRecordings[0];

  const sourceSwitch = (
    <fieldset className="segmented" aria-label="发声态试听音源">
      <button
        type="button"
        aria-pressed={!showingRecording}
        onClick={() => {
          if (!showingRecording) return;
          stopRecording();
          setPreferRecording(false);
        }}
      >
        合成 [a]
      </button>
      <button
        type="button"
        disabled={!hasRecordings}
        aria-pressed={showingRecording}
        onClick={() => {
          if (showingRecording || !hasRecordings) return;
          demo.stop();
          setPreferRecording(true);
        }}
      >
        公开录音
      </button>
    </fieldset>
  );

  return (
    <div className="lab-grid phonation-tab">
      <section className="vocal-panel">
        <div className="panel-heading">
          <div>
            <h2>
              喉部发声态实验台 <span>Phonation</span>
            </h2>
          </div>
          <div className="panel-actions">
            <button
              type="button"
              className="btn-action btn-secondary btn-compact"
              onClick={() => {
                if (currentRecording) clock.toggle();
                else setPaused(!paused);
              }}
              aria-label={isFoldsPaused ? '继续声带动画' : '暂停声带动画'}
            >
              {isFoldsPaused ? <Play size={14} /> : <Pause size={14} />}
              <span>{isFoldsPaused ? '继续声带' : '暂停声带'}</span>
            </button>
            <button
              type="button"
              className="btn-action btn-secondary btn-compact"
              onClick={() => {
                stopRecording();
                demo.stop();
                setPreferRecording(false);
                change('modal');
              }}
              aria-label="恢复常态浊声"
            >
              <RotateCcw size={14} />
              <span>恢复常态</span>
            </button>
          </div>
        </div>
        <div className="diagram-stage sagittal-stage phonation-stage">
          <span className="view-tag">
            LARYNGEAL VIEW <span>声带俯视</span>
          </span>
          <VocalFolds
            controls={controls}
            description={label}
            animated={!paused && !currentRecording}
            phase={currentRecording ? clock.phase : undefined}
            open={!!currentRecording && !clock.gesture?.voiced}
            detailed
          />
          <div className="phonation-figure-summary">
            <div className="phonation-current" aria-live="polite">
              <strong>{label}</strong>
              <span>
                {mode ? phonationPresets[mode].english : '教学插值，无标准音值'}
              </span>
            </div>
            <p>
              {mode
                ? phonationPresets[mode].description
                : '当前由多个参数共同决定构形。过渡位置或自由组合没有经过实测验证，不能据此认定某个语言中的标准发声态。'}
            </p>
          </div>
        </div>
        <div className="phonation-trace-band">
          <div className="phonation-trace-head">
            <strong>声门开口变化示意</strong>
            <span>
              {frame.vibration > 0.05 ? '含周期／脉冲振动' : '无持续周期振动'} ·{' '}
              {frame.turbulence > 0.05
                ? '含气流噪声条件'
                : '漏气噪声较弱／无'}
            </span>
          </div>
          <svg
            viewBox="0 0 310 64"
            aria-label="慢速示意周期内的声门开口变化，不是声学波形"
          >
            <path d="M0 53H310" stroke="currentColor" opacity=".3" />
            <polyline
              points={trace}
              fill="none"
              stroke="var(--tract-contact)"
              strokeWidth="2"
            />
          </svg>
          <small>
            横轴：示意周期；纵轴：相对开口。不是声波、声谱、EGG 或测量结果。
          </small>
        </div>
        <div className="phonation-scope-wrap">
          {showingRecording ? (
            <RecordingPanel
              clock={clock}
              preview={previewClip?.url}
              sourceLabel={'公开录音 · ' + (previewClip?.label ?? '[a]')}
              toolbarStart={sourceSwitch}
              onPlay={
                previewClip ? () => void playRecording(previewClip.url) : undefined
              }
            />
          ) : (
            <SynthPanel
              monitor={demo.monitor}
              playing={demo.playing}
              toggle={toggleDemo}
              toolbarStart={sourceSwitch}
            />
          )}
          <small className="chart-note" style={{ display: 'block', marginTop: 8 }}>
            {demo.error ||
              (!tone && !noise
                ? '当前声门条件下无声 · 仅保留声道频响示意'
                : demo.playing
                  ? '调节右侧参数可实时听变化'
                  : '固定 [a] 元音 · 与「元音」页 F0 及发声态实时联动')}
          </small>
        </div>
      </section>

      <aside className="sound-card phonation-controls-card">
        <div className="phonation-card-header">
          <div className="phonation-card-top">
            <span className="eyebrow">VOICE QUALITY · 发声态预设</span>
            <button
              type="button"
              className="btn-action btn-secondary btn-compact"
              onClick={() => {
                stopRecording();
                demo.stop();
                onOpenVowels();
              }}
            >
              <AudioLines size={14} />
              <span>回元音合听</span>
            </button>
          </div>
          <h2>{label}</h2>
          <p className="english-name">
            与元音合成实时联动 · 参考基频 F0 {f0} Hz
            {natural ? '（自然起伏）' : '（平直音高）'}
          </p>
        </div>

        <div className="phonation-block">
          <h3 className="phonation-section-title">
            基本发声态 <span>选择即同步到合成器</span>
          </h3>
          <div className="phonation-options" aria-label="常见基本发声态">
            {phonationGroups[0]!.modes.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={m === mode}
                onClick={() => change(m)}
                title={phonationPresets[m].english}
              >
                {phonationLabels[m]}
              </button>
            ))}
          </div>
          <details className="phonation-composites">
            <summary>耳语与假声的复合态 · 5 种</summary>
            <div className="phonation-options" aria-label="复合发声态">
              {phonationGroups[1]!.modes.map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={m === mode}
                  onClick={() => change(m)}
                  title={phonationPresets[m].english}
                >
                  {phonationLabels[m]}
                </button>
              ))}
            </div>
          </details>
        </div>

        <div className="phonation-block phonation-recording">
          <h3 className="phonation-section-title">
            公开录音参照 <span>固定 [a] 比较音质</span>
          </h3>
          <audio
            ref={setPlayerRef}
            hidden
            preload="none"
            aria-label="发声态示例录音"
            onPlay={() => demo.stop()}
            onPlaying={() => setPlayback('playing')}
            onPause={() =>
              setPlayback((p) => (p === 'playing' ? 'paused' : p))
            }
            onEnded={() => setPlayback('ended')}
            onError={() => {
              setPlayback('idle');
              setError('录音暂时无法播放，请重试或打开来源试听。');
            }}
          />
          {hasRecordings ? (
            <>
              <div className="phonation-play-buttons">
                {availableRecordings.map((recording) => {
                  const active = currentRecording === recording.url;
                  const isPlaying = active && currentPlayback === 'playing';
                  const loading = active && currentPlayback === 'loading';
                  return (
                    <button
                      key={recording.url}
                      type="button"
                      onClick={() => void playRecording(recording.url)}
                      disabled={loading}
                      aria-pressed={isPlaying}
                      aria-label={`${isPlaying ? '暂停' : '播放'} ${recording.label} · ${recording.speaker}`}
                    >
                      {loading ? (
                        <LoaderCircle size={16} className="recording-loading" />
                      ) : isPlaying ? (
                        <Pause size={16} />
                      ) : (
                        <Volume2 size={16} />
                      )}
                      <span>
                        <strong>{recording.label}</strong>
                        <small>{recording.speaker}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
              <output aria-live="polite">
                {currentError ||
                  (currentPlayback === 'loading'
                    ? '正在加载…'
                    : currentPlayback === 'playing'
                      ? '正在播放 · 再次点击暂停'
                      : currentPlayback === 'paused'
                        ? '已暂停 · 点击重新播放'
                        : currentPlayback === 'ended'
                          ? '播放结束 · 可再次点击'
                          : '点击示例即可播放')}
                {mode === 'modal' && ' · 不同发音人，仅作听感参照'}
              </output>
            </>
          ) : (
            <p>
              {mode
                ? '该预设暂未接入已核实的独立录音。'
                : '当前是教学过渡／自由组合，没有对应的标准录音。'}
              可切换到常态浊声、气声或嘎裂声，听已有的 [a] 参照。
            </p>
          )}
          <details>
            <summary>来源、署名与更多语言示例</summary>
            <p>
              <a href={ipaAudioSource} target="_blank" rel="noreferrer">
                IPA 官方交互音表 ↗
              </a>
              ：气声、嘎裂声录音来自 J. Esling 与 P.
              Ladefoged；公开试听不等于开放许可，权利归原作者，沿用项目现有缓存。
            </p>
            <p>
              <a href={vowelAudio.a!.source} target="_blank" rel="noreferrer">
                常态 [a]：Wikimedia Commons ↗
              </a>{' '}
              · {vowelAudio.a!.attribution} ·{' '}
              <a
                href={vowelAudio.a!.licenseUrl}
                target="_blank"
                rel="noreferrer"
              >
                {vowelAudio.a!.license}
              </a>
            </p>
            <p>
              <a
                href="https://www.phonetik.uni-muenchen.de/~hoole/kurse/phil_demos/language_demos/voice_quality_contrasts.html"
                target="_blank"
                rel="noreferrer"
              >
                LMU / UCLA：古吉拉特语气声、Mazatec 常态／嘎裂／气声词例 ↗
              </a>
            </p>
            <p>
              <a
                href="https://www.phonetics.ucla.edu/voiceproject/Publications/kuang_keating_90314.pdf"
                target="_blank"
                rel="noreferrer"
              >
                张力、松紧与声带振动研究 ↗
              </a>
            </p>
          </details>
        </div>

        <div className="phonation-continuum">
          <Range
            label="教学路径 · 气声 → 弛声 → 常态浊声 → 紧声 → 嘎裂声"
            value={continuum}
            min={0}
            max={4}
            step={0.01}
            onChange={slide}
          />
          <div className="phonation-path-stops">
            {phonationContinuum.map((m, i) => (
              <button
                key={m}
                type="button"
                onClick={() => slide(i)}
                aria-pressed={onPath && continuum === i}
              >
                {['气声', '弛声', '常态浊声', '紧声', '嘎裂声'][i]}
              </button>
            ))}
          </div>
          {!onPath && (
            <p className="chart-note">
              当前已离开这条预设路径；拖动路径滑块会重新载入路径参数。
            </p>
          )}
          <p className="chart-note">
            这是一条人为选定的多参数教学路径，不是标准示范或等距生理尺度。沿途内收增强，但纵向张力不单调上升；进入本页的嘎裂预设时反而降低。假声、耳语及其组合不在这条单轴路径上。
          </p>
        </div>

        <div className="phonation-block">
          <h3 className="phonation-section-title">
            独立喉部参数 <span>仅改变合成音，保留原始录音</span>
          </h3>
          <div className="phonation-dimensions" aria-label="独立喉部参数">
            {dimensions.map((d) => (
              <div key={d.key}>
                <Range
                  label={d.label}
                  value={controls[d.key]}
                  onChange={(v) => adjust(d.key, v)}
                />
                <small>{d.hint}</small>
              </div>
            ))}
          </div>
        </div>

        <details className="phonation-scope">
          <summary>分类依据、术语差异与模型范围</summary>
          <p>
            常见基本态与复合态。中文译名并非完全统一；这里用“弛声（松声）”，并把无周期振动的耳语声与耳语浊声分开。
          </p>
          <p>
            绘图省略声带上方遮挡结构，动画大幅慢放；参数为归一化的显示控制，不模拟肌肉、真实压力阈值、黏膜波或音高。录音播放时按播放位置驱动慢速示意周期，未测量声带运动。六项参数同时调节合成声源，基频由
            F0 单独控制。
          </p>
          <p>
            “紧声／僵声”与“挤喉发声”的用法有重叠，此处分别展示较轻与较强内收；不是宣称二者具有跨语言通用边界。气声和耳语浊声也有不同的命名传统。
          </p>
          <p>
            对照参考表：无声态、呼气声、呼气浊声、耳语声、耳语浊声、常态浊声、嘎裂声、假声及耳语／嘎裂／假声的组合，已纳入本面板。发声和湍流阈值受多种条件影响，不采用通用的固定气压数值。
          </p>
          <p>
            糙声（harsh voice）、室襞性发声（ventricular
            phonation）和杓状会厌襞性发声（aryepiglottic
            phonation）涉及声门以上结构；不能用本图的真声带松紧代替。这里提供分类入口与文献，不伪装成已模拟这些机制。病理性发声与电子喉等不列入普通发音练习。
          </p>
          <ul>
            <li>
              <a
                href="https://doi.org/10.1006/jpho.2001.0147"
                target="_blank"
                rel="noreferrer"
              >
                Gordon & Ladefoged（2001）：发声态跨语言综述
              </a>
            </li>
            <li>
              <a
                href="https://www.reed.edu/linguistics/khan/assets/Esposito%20Khan%202020%20The%20cross-linguistic%20patterns%20of%20phonation%20types.pdf"
                target="_blank"
                rel="noreferrer"
              >
                Esposito & Khan（2020）：发声态是多维空间
              </a>
            </li>
            <li>
              <a
                href="https://www.cambridge.org/core/journals/journal-of-the-international-phonetic-association/article/abs/revisions-to-the-voqs-system-for-the-transcription-of-voice-quality/67662EA00A0B1D77136AF8514B6F230B"
                target="_blank"
                rel="noreferrer"
              >
                Ball、Esling & Dickson：VoQS 修订与复合发声态
              </a>
            </li>
            <li>
              <a
                href="https://phesoca.com/aws/305/"
                target="_blank"
                rel="noreferrer"
              >
                VoQS 中英对照译表（2020，非官方中文术语标准）
              </a>
            </li>
            <li>
              <a
                href="https://pdf.hanspub.org/ml20230700000_92348037.pdf"
                target="_blank"
                rel="noreferrer"
              >
                中文发声态讨论：西双版纳版纳傣语语音系统及发声态探究（2023）
              </a>
            </li>
          </ul>
        </details>
      </aside>
    </div>
  );
}

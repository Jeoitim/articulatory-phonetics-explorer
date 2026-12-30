'use client';
import { RecordingPanel, SynthPanel } from '../components/RecordingPanel';
import { VowelAcoustics } from '../components/VowelAcoustics';
import {
  useVowelSynth,
  vowelTargets,
  type Formants,
} from '../engine/vowel-synth';
import { useState, useMemo, useEffect } from 'react';
import type { PointerEvent } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { useAudio } from '../engine/audio';
import { vowelAudio } from '../data/vowel-audio';
import { vowels, apicalVowels, vowelChartPoint } from '../data/vowels';
import type { Vowel } from '../data/vowels';
import { vowelPose, describeVowel } from '../engine/vowels';
import { rest } from '../engine/geometry';
import { useVowelMotion } from '../engine/vowel-motion';
import { VocalTract } from '../components/vocal-tract/VocalTract';
import { FrontMouth } from '../components/vocal-tract/FrontMouth';
import { Range } from '../components/Controls';
import type { usePhonation } from './PhonationLab';
import { useLocale } from '../i18n/use-locale';

const demoVowel = vowels.find((v) => v.symbol === 'a')!;

export function Vowels({
  initial,
  voice,
  f0,
  setF0,
  natural,
  setNatural,
  onOpenPhonation,
}: {
  initial?: Vowel;
  voice: ReturnType<typeof usePhonation>;
  f0: number;
  setF0: (n: number) => void;
  natural: boolean;
  setNatural: (value: boolean) => void;
  onOpenPhonation: () => void;
}) {
  const locale = useLocale();
  const en = locale === 'en';
  const bi = locale === 'bi';
  const first = initial ?? demoVowel;
  const audio = useAudio(vowelAudio, locale);
  const [value, setValue] = useState<Vowel>(first);
  const [selected, setSelected] = useState<string | null>(first.symbol);
  const [preferSynth, setPreferSynth] = useState(false);
  const [manual, setManual] = useState<Formants | null>(null);
  const formants = useMemo(
    () => manual ?? vowelTargets(value),
    [value, manual],
  );
  const synth = useVowelSynth(f0, formants, voice.controls, natural);
  const synthError =
    synth.error === 'audio-not-started'
      ? en
        ? 'Audio did not start; click play again.'
        : '音频未启动，请再次点击播放。'
      : synth.error === 'webaudio-unavailable'
        ? en
          ? 'Web Audio synthesis is unavailable in this browser.'
          : '当前浏览器无法启动 Web Audio 合成。'
        : synth.error;
  function toggleSynth() {
    if (synth.playing) stop();
    else {
      setPreferSynth(true);
      play(value, true, formants);
    }
  }
  function chooseVoice(mode: Parameters<typeof voice.change>[0]) {
    voice.change(mode);
    preferSynthesis();
  }
  function preferSynthesis() {
    setPreferSynth(true);
    if (audio.clock.playing) play(value, true, formants);
    else audio.stop();
  }
  const hasRecording = !!(selected && vowelAudio[selected]);
  const synthetic = preferSynth || !hasRecording;
  const { pose: still, move } = useVowelMotion(() => vowelPose(first));
  const pose = audio.clock.poseFor(still);
  function stop() {
    audio.stop();
    synth.stop();
  }
  function play(v: Vowel, asSynth: boolean, f: Formants) {
    if (asSynth) {
      audio.stop();
      if (!synth.playing) synth.play(f);
    } else {
      synth.stop();
      void audio.play(v.symbol);
    }
  }
  function select(v: Vowel) {
    setValue(v);
    setSelected(v.symbol);
    setManual(null);
    move(vowelPose(v), false, pose);
    play(v, preferSynth || !vowelAudio[v.symbol], vowelTargets(v));
  }
  useEffect(() => {
    if (initial)
      play(initial, !vowelAudio[initial.symbol], vowelTargets(initial));
  }, [initial]);
  function tune(index: number, n: number) {
    audio.stop();
    setPreferSynth(true);
    if (!index) {
      setF0(n);
      return;
    }
    const next: Formants = [...formants];
    next[index - 1] = n;
    setManual(next);
  }
  function free(next: Vowel) {
    const follow = audio.clock.playing;
    audio.stop();
    setManual(null);
    setSelected(null);
    setValue(next);
    move(vowelPose(next), true);
    if (follow && !synth.playing) synth.play(vowelTargets(next));
  }
  function adjust(key: 'height' | 'backness' | 'rounding', n: number) {
    const next = {
      ...value,
      [key]: n,
      apical: key === 'rounding' ? value.apical : undefined,
    };
    free(next);
  }
  function chartMove(e: PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) * 520) / box.width,
      y = ((e.clientY - box.top) * 400) / box.height;
    const h = Math.max(0, Math.min(1, (y - 45) / 300));
    const left = 80 + 150 * h;
    const b = Math.max(0, Math.min(1, (x - left) / (440 - left)));
    const next = { ...value, height: h, backness: b, apical: undefined };
    free(next);
  }
  const marker = vowelChartPoint(value.height, value.backness);
  const approximation = describeVowel(value, locale);
  const showEquivalents = !selected && approximation.alternatives.length > 0;
  const sourceLabels = en
    ? ['Recording', 'Synthesized']
    : ['真实录音', '合成音'];
  const sourceSwitcher = (
    <fieldset
      className="segmented"
      aria-label={en ? 'Vowel audio source' : '元音声源'}
    >
      {sourceLabels.map((label, i) => (
        <button
          key={label}
          type="button"
          aria-pressed={synthetic === !!i}
          disabled={!i && !hasRecording}
          onClick={() => {
            const running = audio.clock.playing || synth.playing;
            if (synthetic === !!i) return;
            setPreferSynth(!!i);
            if (running) play(value, !!i, formants);
            else stop();
          }}
        >
          {label}
        </button>
      ))}
    </fieldset>
  );
  return (
    <div className="vowel-lab lab-grid">
      <div className="vowel-anatomy-column">
        <section className="vocal-panel">
          <div className="panel-heading">
            <h2>
              {en ? 'Vowel vocal tract' : '元音发音实验台'}
              {bi && <> <span>Vowels</span></>}
            </h2>
            <div className="panel-actions">
              <button
                type="button"
                className="btn-action btn-secondary btn-compact"
                onClick={() => {
                  stop();
                  move(vowelPose(value), false, rest);
                }}
                title={en ? 'Animate lip and tongue motion' : '演示口型变化'}
                aria-label={
                  en ? 'Animate lip and tongue motion' : '演示口型变化'
                }
              >
                <Play size={14} />
                <span>{en ? 'Animate' : '演示口型'}</span>
              </button>
              <button
                type="button"
                className="btn-action btn-secondary btn-compact"
                onClick={() => select(demoVowel)}
                title={en ? 'Reset to [a]' : '恢复 a'}
                aria-label={en ? 'Reset to [a]' : '恢复 a'}
              >
                <RotateCcw size={14} />
                <span>{en ? 'Reset [a]' : '恢复 [a]'}</span>
              </button>
            </div>
          </div>
          <div className="diagram-stage">
            <span className="orientation">
              {en ? 'Front ← → Back' : '前 ← → 后'}
            </span>
            <VocalTract
              pose={pose}
              place={
                value.apical === 'retroflex'
                  ? 'retroflex'
                  : value.apical === 'front'
                    ? 'alveolar'
                    : value.backness < 0.5
                      ? 'palatal'
                      : 'velar'
              }
              display={{
                labels: true,
                zones: false,
                points: false,
                airflow: true,
              }}
              flow={audio.clock.gesture?.flow ?? 'smooth'}
              animated={!audio.clock.gesture || audio.clock.playing}
            />
          </div>
          <div className="mouth-panel">
            <div>
              <h3>
                {en ? 'Front view' : '嘴部正面'}
                {bi && <> <span>Front view</span></>}
              </h3>
              <p>
                {pose.rounding > 0.7
                  ? en
                    ? 'Rounded · corners drawn inward'
                    : '圆唇 · 嘴角收拢'
                  : pose.rounding < 0.3
                    ? en
                      ? 'Unrounded · relaxed spread'
                      : '不圆唇 · 放松展开'
                    : en
                      ? 'Intermediate rounding'
                      : '圆唇过渡'}
              </p>
              <p>
                {en
                  ? 'Synchronized with sagittal posture'
                  : '与侧面口型同步变化'}
              </p>
            </div>
            <FrontMouth
              rounding={pose.rounding}
              openness={Math.max(0, Math.min(1, (pose.jaw - 0.18) / 0.52))}
            />
          </div>
        </section>
        <VowelAcoustics
          f={formants}
          f0={f0}
          natural={natural}
          setNatural={(enabled) => {
            setNatural(enabled);
            preferSynthesis();
          }}
          rate={synth.rate}
          selected={selected}
          select={select}
          tune={tune}
          reset={() => {
            voice.change('modal');
            setF0(130);
            setNatural(true);
            setManual(null);
          }}
          custom={!!manual}
          playing={synth.playing}
          toggle={toggleSynth}
          controls={voice.controls}
          mode={voice.mode}
          chooseVoice={chooseVoice}
          onOpenPhonation={() => {
            stop();
            onOpenPhonation();
          }}
        />
      </div>
      <div className="right-column vowel-controls">
        <section className="sound-card">
          <div className="vowel-heading">
            <div>
              <span className="eyebrow">
                {locale === 'zh' ? '元音空间' : 'VOWEL SPACE'}
              </span>
              <h2>{en ? 'Vowel chart' : '元音舌位图'}</h2>
            </div>
            <span className="vowel-symbol" aria-live="polite">
              [{selected ?? approximation.symbol}]
            </span>
          </div>
          <p className="chart-note">
            {en
              ? 'Click any symbol or drag inside the quadrilateral. Where symbols appear in pairs, the right one is rounded.'
              : '点击符号，或拖动图内位置。成对符号左为不圆唇、右为圆唇。'}
          </p>
          <div className="vowel-chart">
            <svg
              viewBox="0 0 520 400"
              preserveAspectRatio="none"
              aria-label={
                en
                  ? 'Vowel space; use the sliders below for keyboard adjustment'
                  : '元音空间，可用下方舌位滑块键盘调整'
              }
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                chartMove(e);
              }}
              onPointerMove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId))
                  chartMove(e);
              }}
              onPointerUp={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId))
                  e.currentTarget.releasePointerCapture(e.pointerId);
              }}
            >
              <path
                d="M80 45H440V345H230Z M130 145H440 M180 245H440 M260 45L335 345"
                fill="none"
                stroke="#c0c8b6"
                strokeWidth="1.4"
              />
              <g fill="#818975" fontSize="13">
                <text x={en ? '58' : '68'} y="20">
                  {en ? 'Front' : '前'}
                </text>
                <text x={en ? '234' : '250'} y="20">
                  {en ? 'Central' : '央'}
                </text>
                <text x={en ? '424' : '433'} y="20">
                  {en ? 'Back' : '后'}
                </text>
                <text x="10" y="50">
                  {en ? 'Close' : '闭'}
                </text>
                <text x="10" y="150">
                  {en ? 'Close-mid' : '半闭'}
                </text>
                <text x="10" y="250">
                  {en ? 'Open-mid' : '半开'}
                </text>
                <text x="10" y="350">
                  {en ? 'Open' : '开'}
                </text>
              </g>
              {!value.apical && (
                <circle
                  cx={marker.x}
                  cy={marker.y}
                  r="8"
                  fill="#c39b48"
                  stroke="#fff"
                  strokeWidth="2"
                />
              )}
            </svg>
            {vowels.map((v) => {
              const point = vowelChartPoint(v.height, v.backness);
              const paired = vowels.some(
                (w) =>
                  w !== v && w.height === v.height && w.backness === v.backness,
              );
              const x = point.x + (paired ? (v.rounding ? 17 : -17) : 0);
              return (
                <button
                  key={v.symbol}
                  className={
                    'vowel-key ' + (selected === v.symbol ? 'selected' : '')
                  }
                  style={{
                    left: `${(x / 520) * 100}%`,
                    top: `${(point.y / 400) * 100}%`,
                  }}
                  onClick={() => select(v)}
                  title={en ? v.en : v.zh}
                  aria-label={`${v.symbol} ${en ? v.en : v.zh}`}
                  aria-pressed={selected === v.symbol}
                >
                  {v.symbol}
                </button>
              );
            })}
          </div>
          <div
            className="live-formants"
            aria-label={en ? 'Current synthesis targets' : '当前合成目标'}
          >
            <span>{en ? 'Synth · Hz' : '合成 · Hz'}</span>
            {formants.map((n, i) => (
              <span key={i}>
                F{i + 1} <b>{n}</b>
              </span>
            ))}
          </div>
          {synthetic ? (
            <SynthPanel
              monitor={synth.monitor}
              playing={synth.playing}
              toggle={toggleSynth}
              toolbarStart={sourceSwitcher}
            />
          ) : (
            <RecordingPanel
              clock={audio.clock}
              preview={selected ? vowelAudio[selected]?.audioUrl : undefined}
              onPlay={() => play(value, false, formants)}
              toolbarStart={sourceSwitcher}
            />
          )}
          <div className="vowel-audio">
            <output aria-live="polite">
              {synthetic
                ? synthError ||
                  (voice.mode === 'silent' || voice.mode === 'closure'
                    ? en
                      ? 'Current phonation is silent — switch to modal voice.'
                      : '当前发声态无声，可切换至常态浊声。'
                    : !hasRecording
                      ? en
                        ? 'No recording for this posture; using synthesis.'
                        : '此构形无对应实录，已使用合成音。'
                      : synth.playing
                        ? en
                          ? 'Synthesizing · drag tongue space to morph continuously'
                          : '正在合成 · 拖动舌位可连续试听'
                        : en
                          ? 'Plays ~2 s; dragging tongue space extends playback.'
                          : '播放约 2 秒，拖动舌位可延长试听。')
                : audio.status ||
                  (en
                    ? 'Click any vowel symbol to hear its example recording.'
                    : '点击音标即可听示例发音。')}
            </output>

            {selected && vowelAudio[selected] && (
              <details>
                <summary>{en ? 'Audio source & license' : '录音来源与许可'}</summary>
                <a
                  href={vowelAudio[selected]!.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  Wikimedia Commons ↗
                </a>
                <p>{vowelAudio[selected]!.attribution}</p>
                <a
                  href={vowelAudio[selected]!.licenseUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {vowelAudio[selected]!.license}
                </a>
              </details>
            )}
          </div>
          <h3 className="vowel-description">
            {selected
              ? en
                ? value.en
                : value.zh
              : en
                ? `Approx. ${approximation.description}`
                : `约 ${approximation.description}`}
          </h3>
          {!selected && (
            <p className="chart-note">
              {en
                ? 'Live transcription shows the nearest cardinal vowel; diacritics appear beyond teaching tolerances for height, backness, or rounding.'
                : '当前标注为舌位近似：基本元音附近保留普通符号，超出容差后标出偏高、偏低、偏前、偏后或圆唇差异。容差为教学显示范围，不是语言间通用的音位边界。'}
            </p>
          )}
          <Range
            label={en ? 'Height · close → open' : '舌位高低 · 闭 → 开'}
            value={value.height}
            onChange={(n) => adjust('height', n)}
          />
          <Range
            label={en ? 'Backness · front → back' : '舌位前后 · 前 → 后'}
            value={value.backness}
            onChange={(n) => adjust('backness', n)}
          />
          <Range
            label={en ? 'Rounding · spread → rounded' : '圆唇度 · 展开 → 收圆'}
            value={value.rounding}
            onChange={(n) => adjust('rounding', n)}
          />
          <div
            className="vowel-equivalents-slot"
            aria-hidden={!showEquivalents}
          >
            <div
              className="vowel-equivalents vowel-equivalents-reserve"
              aria-hidden="true"
            >
              <span>
                {en
                  ? 'Same region may also be written'
                  : '同一近似舌位也可记作'}
              </span>
              <b>[ɑ̈]</b>
              <b>[ɐ̞]</b>
              <b>[ɒ̈]</b>
              <span>
                <b>[ᴀ]</b>{' '}
                {en ? 'Sinological notation' : '中文语言学记号'}
              </span>
              <small>
                {en
                  ? 'Symbols highlight centralization or lowering; [ᴀ] is not an official IPA letter.'
                  : '不同记号强调央化或降低；[ᴀ] 不属于现行 IPA 基本元音字母。'}
              </small>
            </div>
            {showEquivalents && (
              <div className="vowel-equivalents vowel-equivalents-content">
                <span>
                  {en
                    ? 'Same region may also be written'
                    : '同一近似舌位也可记作'}
                </span>
                {approximation.alternatives.map((symbol) => (
                  <b key={symbol}>[{symbol}]</b>
                ))}
                {approximation.traditional && (
                  <span>
                    <b>[{approximation.traditional}]</b>{' '}
                    {en ? 'Sinological notation' : '中文语言学记号'}
                  </span>
                )}
                <small>
                  {en
                    ? 'Symbols highlight centralization or lowering; [ᴀ] is not an official IPA letter.'
                    : '不同记号强调央化或降低；[ᴀ] 不属于现行 IPA 基本元音字母。'}
                </small>
              </div>
            )}
          </div>
          <p className="chart-note">
            {en
              ? 'The vowel quadrilateral represents phonetic coordinates, not literal millimeters inside the mouth. Lip aperture and rounding vary independently as a teaching approximation.'
              : '舌位图是语音学坐标，不是舌头在口腔中的实际位置。口唇开度与圆唇分别变化；图中形状为教学近似。'}
          </p>
        </section>
        <section className="sound-card apical-card">
          <h2>{en ? 'Mandarin apical vowels' : '普通话舌尖元音'}</h2>
          <div className="apical-options">
            {apicalVowels.map((v) => (
              <button
                key={v.symbol}
                className={
                  'extension-key ' + (selected === v.symbol ? 'selected' : '')
                }
                onClick={() => select(v)}
                aria-pressed={selected === v.symbol}
              >
                <b>{v.symbol}</b>
                <span>{en ? v.en : v.zh}</span>
              </button>
            ))}
          </div>
          {value.apical ? (
            <>
              <p>{en ? (value.exampleEn ?? value.example) : value.example}</p>
              <p>
                {en
                  ? value.apical === 'front'
                    ? 'Tongue tip and blade stay near the alveolar ridge, matching the preceding sibilant, voiced without heavy frication.'
                    : 'Tongue tip retracts and raises for a retroflex syllabic posture; curling varies by speaker, voiced without heavy frication.'
                  : `${
                      value.apical === 'front'
                        ? '舌尖、舌叶接近齿龈，保持与前接咝音相近的舌前部姿态。'
                        : '舌尖后缩抬起，形成舌尖后的成音节构形；卷曲程度存在个体差异。'
                    } 保持浊音，不要求持续强摩擦。`}
              </p>
            </>
          ) : (
            <p>
              {en
                ? 'Compare the rhymes of 资 (zī) and 知 (zhī) with the high palatal tongue body of [i].'
                : '分别观察“资”的韵母和“知”的韵母，与普通 [i] 的舌面抬高作比较。'}
            </p>
          )}
          <p className="chart-note">
            {en
              ? '[ɿ] and [ʅ] are traditional Sinological symbols outside the official IPA vowel chart (also analyzed as syllabic approximants [ɹ̩], [ɻ̩]). Displayed separately rather than placed inside the quadrilateral.'
              : '[ɿ]、[ʅ] 是汉语语音学传统记号，不在现行 IPA 元音表中；研究也将其分析为成音节近音（如 [ɹ̩]、[ɻ̩]）。单列展示，不强行放入舌面元音四边形。'}
          </p>
          <div className="vowel-sources">
            <a
              href="https://www.internationalphoneticassociation.org/content/ipa-vowels"
              target="_blank"
              rel="noreferrer"
            >
              {en ? 'IPA vowel chart ↗' : 'IPA 元音图 ↗'}
            </a>
            <a
              href="https://www.cambridge.org/core/journals/journal-of-the-international-phonetic-association/article/abs/revisiting-mandarin-apical-vowels-an-articulatory-and-acoustic-study/DA325F52844304100950A8B4FEAF6240"
              target="_blank"
              rel="noreferrer"
            >
              {en ? 'Apical vowel study ↗' : '舌尖元音研究 ↗'}
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}

'use client';
import { RecordingPanel } from '../components/RecordingPanel';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  AudioLines,
  Compass,
  SlidersHorizontal,
  GitCompareArrows,
  BookOpen,
  RotateCcw,
  Play,
  Pause,
  StepForward,
  ArrowUpRight,
  MousePointer2,
  Settings2,
  Code2,
  Waves,
} from 'lucide-react';
import { ThemeSwitch } from '../components/ThemeSwitch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import type { Features, Mode, Pose, VariantHint } from '../domain/phonetics';
import { soundBySymbol } from '../data/consonants';
import { infer } from '../engine/inference';
import { useArticulation } from '../engine/animation';
import { VocalTract, type Display } from '../components/vocal-tract/VocalTract';
import { Glottis, TongueInset } from '../components/vocal-tract/Insets';
import { IPAChart } from '../components/IPAChart';
import { SoundCard } from '../components/SoundCard';
import { Controls, Range, Toggle } from '../components/Controls';
import { Compare } from '../features/Compare';
import { Lessons } from '../features/Lessons';
import type { Vowel } from '../data/vowels';
import { Vowels } from '../features/Vowels';
import { PhonationLab, usePhonation } from '../features/PhonationLab';
import { useExplorerTool } from '../engine/webmcp';
import { useAudio, variantAudioFor } from '../engine/audio';
const initial = soundBySymbol('ʃ');
export default function Explorer() {
  const [mode, setMode] = useState<Mode>('explore');
  const [comparison, setComparison] = useState<[string, string]>(['s', 'ʃ']);
  const [selected, setSelected] = useState(initial);
  const [features, setFeatures] = useState<Features>(initial);
  const [variantHint, setVariantHint] = useState<VariantHint>();
  const [display, setDisplay] = useState<Display>({
    labels: true,
    zones: true,
    points: true,
    airflow: true,
  });
  const [vowel, setVowel] = useState<Vowel>();
  const [vowelF0, setVowelF0] = useState(130);
  const [vowelNatural, setVowelNatural] = useState(true);
  const [settings, setSettings] = useState(false);
  const voice = usePhonation();
  const animation = useArticulation(initial);
  const audio = useAudio();
  const sync = audio.clock.gesture;
  const livePose = audio.clock.poseFor(animation.pose);
  const match = useMemo(
    () => infer(animation.pose, features, variantHint),
    [animation.pose, features, variantHint],
  );
  const active = mode === 'build' ? match.candidates[0]!.sound : selected;
  const markedVariant =
    mode === 'build' && Boolean(match.nonTypical && match.variantMark);
  const variantAudio = markedVariant
    ? variantAudioFor(active.symbol, match.variantMark)
    : undefined;
  const cardAudio = markedVariant
    ? variantAudio
    : audio.manifest[active.symbol];
  function playCardAudio() {
    if (animation.playing) animation.edit(animation.pose);
    if (markedVariant) {
      if (variantAudio) void audio.playAudio(variantAudio);
      return;
    }
    void audio.play(active.symbol);
  }
  function edit(p: Pose, hint?: VariantHint) {
    const nextPose = structuredClone(p);
    const nextHint = hint?.mark ? hint : undefined;
    if (nextHint) {
      nextPose.variantOf = nextHint.symbol;
      nextPose.variantMark = nextHint.mark;
    } else {
      // A drag or a return to the teaching preset starts a fresh manual
      // construction; the previous marked realization must not cling to it.
      delete nextPose.variantOf;
      delete nextPose.variantMark;
    }
    audio.stop();
    setVariantHint(nextHint);
    setMode('build');
    animation.edit(nextPose);
  }
  function resetTeachingPreset() {
    const base = mode === 'build' ? active : selected;
    audio.stop();
    setVariantHint(undefined);
    setFeatures(base);
    setMode('build');
    // Re-selecting the base sound resets the animation's internal sound as
    // well as its pose, preventing a previous marked realization from being
    // reconstructed by stale variant metadata or animation state.
    animation.select(base, false);
  }
  function changeFeatures(f: Features) {
    audio.stop();
    setVariantHint(undefined);
    setFeatures(f);
    const nextPose = structuredClone(animation.pose);
    delete nextPose.variantOf;
    delete nextPose.variantMark;
    animation.edit({
      ...nextPose,
      velum: f.velum === 'lowered' ? 1 : 0,
      glottis: f.airstream === 'ejective' ? 0 : f.voiced ? 0.16 : 1,
      larynx:
        f.airstream === features.airstream
          ? animation.pose.larynx
          : f.airstream === 'ejective'
            ? -1
            : f.airstream === 'implosive'
              ? 1
              : 0,
    });
  }
  function handleAnatomyClick(name: string) {
    if (!name.includes('软腭')) return;
    const lowered = animation.pose.velum <= 0.5;
    setMode('build');
    changeFeatures({ ...features, velum: lowered ? 'lowered' : 'raised' });
  }
  function select(symbol: string) {
    setMode('explore');
    setVariantHint(undefined);
    const s = soundBySymbol(symbol);
    setSelected(s);
    setFeatures(s);
    animation.select(s, false);
    requestAnimationFrame(() => {
      const stage = document.querySelector('.sagittal-stage');
      if (stage && stage.getBoundingClientRect().bottom < 100)
        stage.scrollIntoView({ block: 'center' });
    });
    void audio.play(symbol);
  }
  function openVowel(v: Vowel) {
    audio.stop();
    animation.pause();
    setVariantHint(undefined);
    setVowel(v);
    setMode('vowels');
    requestAnimationFrame(() =>
      document.querySelector('.vowel-lab')?.scrollIntoView({ block: 'start' }),
    );
  }
  function startComparison(a: string, b: string) {
    animation.pause();
    setComparison([a, b]);
    setMode('compare');
    void audio.play(b);
    requestAnimationFrame(() =>
      document.getElementById('compare-sounds')?.focus(),
    );
  }
  useExplorerTool((symbol) => {
    const s = soundBySymbol(symbol);
    setMode('explore');
    setVariantHint(undefined);
    setSelected(s);
    setFeatures(s);
    animation.select(s);
    audio.stop();
  });
  const profile = (
    <SoundCard
      onVariant={(p, mark) => {
        const nextFeatures =
          mark === '̥' || mark === '̊'
            ? { ...active, voiced: false }
            : mark === '̬'
              ? { ...active, voiced: true }
              : active;
        setFeatures(nextFeatures);
        edit(p, mark ? { symbol: active.symbol, mark } : undefined);
      }}
      sound={active}
      features={features}
      match={mode === 'build' ? match : undefined}
      onAudio={playCardAudio}
      audioStatus={audio.status}
      audio={cardAudio}
      onReset={resetTeachingPreset}
    />
  );
  // Audio and articulation ticks need not rebuild the hundreds of IPA keys.
  const atlas = useMemo(
    () =>
      mode !== 'vowels' &&
      mode !== 'phonation' &&
      mode !== 'compare' && (
        <IPAChart
          key={mode}
          onVowel={openVowel}
          selected={
            mode === 'build' &&
            (match.status === 'none' || match.status === 'unsupported')
              ? ''
              : active.symbol
          }
          onSelect={select}
          onCompare={mode === 'explore' ? startComparison : undefined}
        />
      ),
    [mode, active.symbol, match.status, audio.manifest],
  );
  return (
    <>
      <header className="site-header">
        <Link href="/" className="brand">
          <span className="brand-mark">
            <AudioLines size={24} />
          </span>
          <div>
            Articulatory<span>PHONETICS EXPLORER</span>
          </div>
        </Link>
        <div className="header-right">
          <span className="edition">AN INTERACTIVE PHONETICS LAB</span>
          <span className="language">
            中文 <span>/ EN 术语</span>
          </span>
          <ThemeSwitch />
          <a
            href="https://www.internationalphoneticassociation.org/content/ipa-chart"
            target="_blank"
            rel="noreferrer"
            aria-label="国际语音协会"
          >
            IPA <ArrowUpRight size={14} />
          </a>
        </div>
      </header>
      <main>
        <div className="page-intro">
          <div>
            <span className="eyebrow">OBSERVE. EXPERIMENT. UNDERSTAND.</span>
            <h1>
              看见声音，如何发生<span>。</span>
            </h1>
            <p>
              交互式调音语音学实验室{' '}
              <span>探索发音器官、气流与声音之间的联系。</span>
            </p>
          </div>
          <div className="intro-note">
            <span className="status-dot on" /> 辅音与元音
            <span>92 个辅音 · 28 个元音 · 普通话舌尖元音</span>
          </div>
        </div>
        <Tabs
          value={mode}
          onValueChange={(v) => {
            setVowel(undefined);
            setMode(v as Mode);
            setVariantHint(undefined);
            const nextPose = structuredClone(animation.pose);
            delete nextPose.variantOf;
            delete nextPose.variantMark;
            animation.edit(nextPose);
            audio.stop();
          }}
          className="mode-tabs"
        >
          <TabsList variant="line" aria-label="实验模式">
            <TabsTrigger value="explore">
              <Compass />
              探索 IPA <span>Explore</span>
            </TabsTrigger>
            <TabsTrigger value="build">
              <SlidersHorizontal />
              构造声音 <span>Build</span>
            </TabsTrigger>
            <TabsTrigger value="vowels">
              <AudioLines /> 元音 <span>Vowels</span>
            </TabsTrigger>
            <TabsTrigger value="phonation">
              <Waves /> 发声态 <span>Phonation</span>
            </TabsTrigger>
            <TabsTrigger value="compare">
              <GitCompareArrows />
              对比 <span>Compare</span>
            </TabsTrigger>
            <TabsTrigger value="lessons">
              <BookOpen />
              引导课程 <span>Lessons</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
        {mode === 'vowels' ? (
          <Vowels
            initial={vowel}
            voice={voice}
            f0={vowelF0}
            setF0={setVowelF0}
            natural={vowelNatural}
            setNatural={setVowelNatural}
            onOpenPhonation={() => {
              setMode('phonation');
              requestAnimationFrame(() =>
                window.scrollTo({ top: 0, behavior: 'smooth' }),
              );
            }}
          />
        ) : mode === 'phonation' ? (
          <PhonationLab
            voice={voice}
            f0={vowelF0}
            natural={vowelNatural}
            onOpenVowels={() => {
              setMode('vowels');
              requestAnimationFrame(() =>
                window.scrollTo({ top: 0, behavior: 'smooth' }),
              );
            }}
          />
        ) : mode === 'compare' ? (
          <Compare
            sounds={comparison}
            onChange={setComparison}
            onAudio={audio.play}
            onStop={audio.stop}
            audioStatus={audio.status}
            clock={audio.clock}
          />
        ) : mode === 'lessons' ? (
          <Lessons />
        ) : (
          <div className={'lab-grid ' + (mode === 'build' ? 'build-lab' : '')}>
            <div className="workbench">
              <section className="vocal-panel">
                <div className="panel-heading">
                  <div>
                    <span className="section-index">01</span>
                    <h2>
                      发音实验台 <span>Vocal tract</span>
                    </h2>
                  </div>
                  <div className="panel-actions">
                    <button
                      type="button"
                      className="btn-action btn-secondary btn-compact"
                      onClick={() => select(selected.symbol)}
                      title="恢复当前音的教学姿态"
                      aria-label="重置姿态"
                    >
                      <RotateCcw size={14} />
                      <span>重置姿态</span>
                    </button>
                    <button
                      type="button"
                      className="btn-action btn-secondary btn-compact"
                      onClick={() => setSettings(!settings)}
                      aria-expanded={settings}
                      aria-label="显示设置"
                    >
                      <Settings2 size={14} />
                      <span>显示设置</span>
                    </button>
                  </div>
                </div>
                {settings && (
                  <div className="display-settings">
                    {(['labels', 'airflow', 'zones', 'points'] as const).map(
                      (key, i) => (
                        <Toggle
                          key={key}
                          label={
                            ['解剖标签', '气流', '调音区域', '器官控制点'][i]!
                          }
                          checked={display[key]}
                          onChange={(v) => setDisplay({ ...display, [key]: v })}
                        />
                      ),
                    )}
                  </div>
                )}
                <div className="diagram-stage sagittal-stage">
                  <span className="view-tag">
                    SAGITTAL VIEW <span>矢状面</span>
                  </span>
                  <span className="orientation">前 ← → 后</span>
                  <VocalTract
                    airstream={
                      sync && sync.token !== active.symbol
                        ? 'pulmonic-egressive'
                        : features.airstream
                    }
                    pose={livePose}
                    place={
                      sync?.place ??
                      (mode === 'build' ? match.place : selected.place)
                    }
                    display={display}
                    onEdit={edit}
                    flow={
                      sync?.flow ??
                      (animation.presentation
                        ? animation.frame.flow
                        : features.manner === 'nasal'
                          ? 'nasal'
                          : features.manner === 'fricative'
                            ? 'turbulent'
                            : features.manner === 'plosive'
                              ? 'off'
                              : 'smooth')
                    }
                    pressure={
                      sync?.pressure ??
                      (animation.presentation ? animation.frame.pressure : 0)
                    }
                    lateral={sync?.lateral ?? features.airflow === 'lateral'}
                    animated={
                      !animation.reduced && (!sync || audio.clock.playing)
                    }
                    onAnatomyClick={handleAnatomyClick}
                  />
                  <div className="diagram-hint">
                    <MousePointer2 size={14} />
                    拖动金色控制点；下唇靠近蓝色上门齿环可构成唇齿音；点击软腭
                    <span>Shift 关闭吸附 · 打开下颌时下唇长度自动受限</span>
                  </div>
                </div>
                <div className="insets">
                  <Glottis
                    openness={livePose.glottis}
                    voiced={sync?.voiced ?? features.voiced}
                    phonation={sync?.phonation}
                    phase={sync ? audio.clock.phase : undefined}
                    animated={
                      !animation.reduced && (!sync || audio.clock.playing)
                    }
                  />
                  <TongueInset
                    lateral={sync?.lateral ?? features.airflow === 'lateral'}
                    airstream={features.airstream}
                  />
                </div>
                <RecordingPanel
                  clock={audio.clock}
                  preview={
                    mode === 'build' &&
                    (match.status === 'none' || match.status === 'unsupported')
                      ? undefined
                      : cardAudio?.audioUrl
                  }
                  onPlay={playCardAudio}
                />
                <div className="playback">
                  <button
                    type="button"
                    className="btn-action btn-secondary btn-compact"
                    onClick={() => {
                      audio.stop();
                      return mode === 'build'
                        ? select(active.symbol)
                        : animation.play();
                    }}
                    aria-label={animation.playing ? '暂停动画' : '播放发音动画'}
                  >
                    {animation.playing ? (
                      <>
                        <Pause size={14} />
                        <span>暂停动画</span>
                      </>
                    ) : (
                      <>
                        <Play size={14} />
                        <span>慢放动画</span>
                      </>
                    )}
                  </button>
                  <div className="timeline">
                    <div>
                      <strong>
                        {animation.playing
                          ? animation.frame.phase
                          : '独立慢动作'}
                      </strong>
                      <span>
                        {animation.reduced
                          ? '减少动态 · 单步模式'
                          : '慢动作教学示意'}
                      </span>
                    </div>
                    <Range
                      label="发音时间轴"
                      value={animation.progress}
                      onChange={(n) => {
                        audio.stop();
                        animation.scrub(n);
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className="btn-action btn-secondary btn-compact"
                    onClick={() =>
                      animation.setSpeed(
                        animation.speed === 0.5
                          ? 1
                          : animation.speed === 1
                            ? 0.25
                            : 0.5,
                      )
                    }
                    aria-label="切换播放速度"
                  >
                    {animation.speed}×
                  </button>
                  <button
                    type="button"
                    className="btn-action btn-secondary btn-compact"
                    aria-label="下一发音阶段"
                    onClick={() => {
                      audio.stop();
                      animation.scrub(
                        animation.progress >= 0.99
                          ? 0
                          : Math.min(1, animation.progress + 0.2),
                      );
                    }}
                  >
                    <StepForward size={14} />
                    <span>单步</span>
                  </button>
                </div>
              </section>
            </div>
            <div className="right-column">
              {mode === 'build' ? (
                <Tabs defaultValue="controls" className="build-tabs">
                  <TabsList aria-label="构音与匹配">
                    <TabsTrigger value="controls">
                      <SlidersHorizontal size={15} />
                      构音参数
                    </TabsTrigger>
                    <TabsTrigger value="match">
                      最近匹配{' '}
                      {match.status !== 'none' &&
                        match.status !== 'unsupported' && (
                          <b>[{active.symbol}]</b>
                        )}
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="controls">
                    <Controls
                      features={features}
                      pose={animation.pose}
                      onFeatures={changeFeatures}
                      onPose={edit}
                    />
                  </TabsContent>
                  <TabsContent value="match">{profile}</TabsContent>
                </Tabs>
              ) : (
                profile
              )}
            </div>
          </div>
        )}
        {atlas}
        <footer className="site-footer">
          <div className="footer-identity">
            <span className="footer-brand">
              <AudioLines size={18} aria-hidden="true" />
              Articulatory Phonetics Explorer
            </span>
            <p>声音是连续的，符号是理解它的起点。</p>
          </div>
          <nav className="footer-links" aria-label="项目与参考资料">
            <a href="attribution/anatomy.txt" target="_blank" rel="noreferrer">
              解剖参考与署名 <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a
              className="repository-link"
              href="https://github.com/Jeoitim/articulatory-phonetics-explorer"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Code2 size={16} aria-hidden="true" />
              GitHub 仓库 <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </nav>
          <div className="footer-bottom">
            <small>
              © {new Date().getFullYear()} Jeoitim · Articulatory Phonetics
              Explorer
            </small>
            <span>第三方素材版权归原作者所有</span>
          </div>
        </footer>
      </main>
    </>
  );
}

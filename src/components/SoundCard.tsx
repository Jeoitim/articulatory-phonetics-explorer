'use client';
import { articulationContact } from '../engine/contact';
import { airstreamLabel } from '../data/labels';
import { preset } from '../engine/geometry';
import { articulatoryVariants } from '../engine/variants';
import type { Pose, VariantMark } from '../domain/phonetics';
import { useMemo, useState } from 'react';
import { Volume2, ArrowUpRight, Info } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import type {
  AudioExample,
  Consonant,
  Features,
  Match,
} from '../domain/phonetics';
import {
  placeLabels,
  placeEnglish,
  mannerLabels,
  mannerEnglish,
  variantPrefixLabels,
  variantEnglishPrefixLabels,
} from '../data/labels';
import { UnmatchedSoundCard } from './UnmatchedSoundCard';
import { IPAToken } from './IPAToken';
import { useLocale } from '../i18n/use-locale';
import type { Locale } from '../i18n/locale';
export function SoundCard({
  sound,
  features,
  match,
  onAudio,
  audioStatus,
  audio,
  onVariant,
  onReset,
  locale: localeOverride,
}: {
  sound: Consonant;
  features: Features;
  match?: Match;
  onAudio: () => void;
  audioStatus: string;
  audio?: AudioExample;
  onVariant?: (pose: Pose, mark?: VariantMark) => void;
  onReset?: () => void;
  locale?: Locale;
}) {
  const activeLocale = useLocale();
  const locale = localeOverride ?? activeLocale;
  const en = locale === 'en';
  const bi = locale === 'bi';
  const [tab, setTab] = useState('articulation');
  const variants = useMemo(
    () => articulatoryVariants(sound, locale),
    [sound, locale],
  );
  if (match?.status === 'none' || match?.status === 'unsupported')
    return (
      <UnmatchedSoundCard match={match} features={features} locale={locale} />
    );
  const contact =
    match?.contact ??
    articulationContact(preset(sound), sound.place, sound.manner, sound, locale);

  const variantMark = match?.variantMark;
  const specificVariant = Boolean(match?.nonTypical && variantMark);
  const displayedSymbol =
    sound.symbol + (specificVariant && variantMark ? variantMark : '');
  const zhTitle =
    specificVariant && variantMark
      ? `${variantPrefixLabels[variantMark] ?? ''}${sound.zh}`
      : sound.zh;
  const enTitle =
    specificVariant && variantMark
      ? `${variantEnglishPrefixLabels[variantMark] ?? 'Modified'} ${
          sound.name.length > 0
            ? sound.name[0]!.toLowerCase() + sound.name.slice(1)
            : sound.name
        }`
      : sound.name;
  const title = en ? enTitle : zhTitle;
  const canPlayAudio = !specificVariant || Boolean(audio);
  const currentPlace = match?.place ?? sound.place;
  return (
    <aside className="sound-card">
      <div className="sound-summary">
        <div className="sound-top">
          <span className="eyebrow">
            {locale === 'zh'
              ? match
                ? '最近匹配'
                : '音标档案'
              : match
                ? 'CLOSEST MATCH'
                : 'SOUND PROFILE'}
          </span>
          <span className="sound-number">{sound.unicode.join(' · ')}</span>
        </div>
        <div className="symbol-row">
          <div className="big-ipa">
            <span className="ipa-bracket">[</span>
            <IPAToken
              symbol={sound.symbol}
              mark={specificVariant ? variantMark : undefined}
            />
            <span className="ipa-bracket">]</span>
          </div>
          {canPlayAudio && (
            <button
              className="btn-action btn-primary"
              type="button"
              onClick={onAudio}
              aria-label={
                en
                  ? `Play example audio for ${displayedSymbol}`
                  : `播放 ${displayedSymbol} 示例发音`
              }
            >
              <Volume2 size={16} />
              <span>{en ? 'Listen' : '试听发音'}</span>
            </button>
          )}
        </div>
        <h2>{title}</h2>
        {bi && <p className="english-name">{enTitle}</p>}
        <div className="match-badge">
          <i />
          {en
            ? match?.nonTypical
              ? 'Active articulator variant'
              : 'Nearest canonical posture'
            : match?.nonTypical
              ? '主动调音变体'
              : '最近的典型构形'}{' '}
          <span>· {en ? 'Schematic' : '教学示意'}</span>
        </div>
        {match && (
          <output className="match-explanation">{match.explanation}</output>
        )}
        <div className="contact-pair">
          <span>
            {en ? 'Active articulator' : '主动器官'} <i>→</i>{' '}
            {en ? 'Passive target' : '被动部位'}
          </span>
          <strong>
            {contact.active}
            <i> — </i>
            {contact.passive}
          </strong>
          {contact.note && <p>{contact.note}</p>}
        </div>
        {onVariant && variants.length > 0 && (
          <div className="realization-options">
            <span>
              {en ? 'Active articulator variants' : '主动调音变体'}
            </span>
            <div>
              <button
                onClick={() => (onReset ? onReset() : onVariant(preset(sound)))}
              >
                {en ? 'Teaching preset' : '教学预设'}
              </button>
              {variants.map((v) => (
                <button key={v.label} onClick={() => onVariant(v.pose, v.mark)}>
                  {v.label}
                  {v.mark ? ` · [${sound.symbol}${v.mark}]` : ''}
                </button>
              ))}
            </div>
            <p>
              {en
                ? 'Dentalized, linguolabial, apical, laminal, palatalized, velarized, pharyngealized, labialized, aspirated, and voicing variants are marked directly with IPA diacritics. Audio plays only when a matching local clip exists.'
                : '齿化、舌唇、舌尖性、舌叶性、腭化、软腭化、咽化、唇化、送气与清浊化均直接使用 IPA 附加符号标示。只有存在同一变体的本地录音时才提供播放入口。'}
            </p>
          </div>
        )}
      </div>
      <div className="sound-detail">
        <dl className="features">
          <div>
            <dt>
              {en ? 'Place' : '调音部位'}
              {bi && <> <span>Place</span></>}
            </dt>
            <dd>
              {en ? (
                <>
                  {sound.variant === 'epiglottal'
                    ? 'Epiglottal'
                    : placeEnglish[currentPlace]}
                  {sound.secondaryPlace
                    ? ' + ' + placeEnglish[sound.secondaryPlace]
                    : ''}
                </>
              ) : (
                <>
                  {sound.variant === 'epiglottal'
                    ? '会厌'
                    : placeLabels[currentPlace]}
                  {sound.secondaryPlace
                    ? ' + ' + placeLabels[sound.secondaryPlace]
                    : ''}
                  {bi && <> <span>{currentPlace}</span></>}
                </>
              )}
            </dd>
          </div>
          <div>
            <dt>
              {en ? 'Manner' : '调音方法'}
              {bi && <> <span>Manner</span></>}
            </dt>
            <dd>
              {en ? (
                mannerEnglish[features.manner]
              ) : (
                <>
                  {mannerLabels[features.manner]}
                  {bi && (
                    <> <span>{features.manner.replaceAll('-', ' ')}</span></>
                  )}
                </>
              )}
            </dd>
          </div>
          <div>
            <dt>
              {en ? 'Voicing' : '声带状态'}
              {bi && <> <span>Voicing</span></>}
            </dt>
            <dd>
              {en ? (
                features.voiced ? 'Voiced' : 'Voiceless'
              ) : (
                <>
                  {features.voiced ? '浊音' : '清音'}
                  {bi && (
                    <> <span>{features.voiced ? 'voiced' : 'voiceless'}</span></>
                  )}
                </>
              )}
            </dd>
          </div>
          <div>
            <dt>
              {en ? 'Velum' : '软腭'}
              {bi && <> <span>Velum</span></>}
            </dt>
            <dd>
              {en
                ? features.velum === 'raised'
                  ? 'Raised · nasal port closed'
                  : 'Lowered · nasal port open'
                : features.velum === 'raised'
                  ? '升起 · 鼻腔关闭'
                  : '降低 · 鼻腔开放'}
            </dd>
          </div>
          <div>
            <dt>
              {en ? 'Airflow' : '气流'}
              {bi && <> <span>Airflow</span></>}
            </dt>
            <dd>
              {en
                ? features.airflow === 'central'
                  ? 'Central'
                  : 'Lateral'
                : features.airflow === 'central'
                  ? '中央'
                  : '边侧'}{' '}
              <span>· {airstreamLabel(features.airstream, locale)}</span>
            </dd>
          </div>
        </dl>
        <div className="sound-extra">
          <Tabs
            value={tab}
            onValueChange={(v) => setTab(String(v))}
            className="info-tabs"
          >
            <TabsList variant="line">
              <TabsTrigger value="articulation">
                {en ? 'Articulation' : '发音过程'}
              </TabsTrigger>
              <TabsTrigger value="acoustics">
                {en ? 'Acoustics' : '声学特征'}
              </TabsTrigger>
              <TabsTrigger value="examples">
                {en ? 'Examples' : '语言实例'}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="articulation">
              <p>{en ? sound.articulationEn : sound.articulation}</p>
            </TabsContent>
            <TabsContent value="acoustics">
              <p>{en ? sound.acousticsEn : sound.acoustics}</p>
            </TabsContent>
            <TabsContent value="examples">
              {(en ? sound.examplesEn : sound.examples).map((e) => (
                <p key={e}>{e}</p>
              ))}
            </TabsContent>
          </Tabs>
          {canPlayAudio && (
            <>
              <div className="audio-caption">
                <Volume2 size={14} />
                <span>
                  {audioStatus ||
                    (en
                      ? 'Example pronunciation'
                      : locale === 'zh'
                        ? '示例发音'
                        : 'Example pronunciation · 示例发音')}
                </span>
              </div>
              <a
                className="source-link"
                href={
                  audio?.source ??
                  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(sound.audioFile.replaceAll(' ', '_'))}`
                }
                target="_blank"
                rel="noreferrer"
              >
                {en ? 'Audio source & license' : '录音来源与许可'}{' '}
                <ArrowUpRight size={13} />
              </a>
            </>
          )}
          {audio && (
            <details className="audio-attribution">
              <summary>
                {audio.speaker} · {audio.license}
              </summary>
              <p>
                {en
                  ? 'Recording-driven animation uses approximate segmented cues. Slow motion runs independently and does not represent the only realization.'
                  : '录音驱动剖面按分段近似演示。慢动作可独立查看，不代表唯一发音方式。'}
              </p>
              <a href={audio.licenseUrl} target="_blank" rel="noreferrer">
                {en ? 'License details ↗' : '许可详情 ↗'}
              </a>
              <p>
                {en
                  ? `Credit: ${audio.attribution} · original recording unmodified`
                  : `署名：${audio.attribution} · 原录音未修改`}
              </p>
            </details>
          )}
        </div>
        <div className="model-note">
          <Info size={15} />
          <span>
            {en
              ? 'IPA symbols represent phonetic categories; real speech varies continuously. This 2D view cannot show full tongue grooving, lateral contours, or laryngeal detail.'
              : 'IPA 表示调音类别，真实语音存在连续变化。此图不能完整表现舌沟、侧向形状或喉部细节。'}
          </span>
        </div>
      </div>
    </aside>
  );
}

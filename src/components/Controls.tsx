'use client';
import { limitLowerLip, moveJaw } from '../engine/geometry';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import type { Airstream, Features, Pose, Manner } from '../domain/phonetics';
import {
  airstreamLabel,
  mannerLabels,
  mannerEnglish,
} from '../data/labels';
import { useLocale } from '../i18n/use-locale';
const airstreams: Airstream[] = [
  'pulmonic-egressive',
  'ejective',
  'implosive',
  'click',
];
export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="toggle">
      <span>{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
    </label>
  );
}
export function Range({
  label,
  value,
  onChange,
  min = 0,
  max = 1,
  step = 0.01,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <div className="range">
      <label>{label}</label>
      <Slider
        aria-label={label}
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(v) => onChange(Array.isArray(v) ? v[0]! : v)}
      />
    </div>
  );
}
export function Controls({
  features,
  pose,
  onFeatures,
  onPose,
}: {
  features: Features;
  pose: Pose;
  onFeatures: (f: Features) => void;
  onPose: (p: Pose) => void;
}) {
  const locale = useLocale();
  const en = locale === 'en';
  const bi = locale === 'bi';
  const mannerText = (m: Manner) =>
    en
      ? mannerEnglish[m]
      : bi
        ? `${mannerLabels[m]} · ${mannerEnglish[m]}`
        : mannerLabels[m];
  return (
    <div className="build-controls">
      <div className="control-heading">
        {en ? 'Articulation controls' : '构音参数'}{' '}
        <span>
          {en ? 'Change one feature to observe' : '改变一个条件，观察变化'}
        </span>
      </div>
      <Select
        value={features.manner}
        onValueChange={(v) =>
          v && onFeatures({ ...features, manner: v as Manner })
        }
      >
        <SelectTrigger aria-label={en ? 'Manner of articulation' : '调音方法'}>
          <SelectValue>{mannerText(features.manner)}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {(
            [
              'plosive',
              'nasal',
              'fricative',
              'approximant',
              'lateral-approximant',
              'trill',
              'tap',
              'lateral-fricative',
              'affricate',
            ] as Manner[]
          ).map((m) => (
            <SelectItem value={m} key={m}>
              {mannerText(m)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Toggle
        label={
          en ? 'Voiced' : bi ? '声带振动 · Voiced' : '声带振动'
        }
        checked={features.voiced}
        onChange={(voiced) => onFeatures({ ...features, voiced })}
      />
      <Select
        value={features.airstream}
        onValueChange={(v) =>
          v && onFeatures({ ...features, airstream: v as Airstream })
        }
      >
        <SelectTrigger aria-label={en ? 'Airstream mechanism' : '气流机制'}>
          <SelectValue>{airstreamLabel(features.airstream, locale)}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {airstreams.map((value) => (
            <SelectItem key={value} value={value}>
              {airstreamLabel(value, locale)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {features.airstream !== 'pulmonic-egressive' &&
        features.airstream !== 'click' && (
          <Range
            label={
              en
                ? 'Larynx height · up − / down +'
                : '喉部位置 · 上升 − / 下降 +'
            }
            min={-1}
            max={1}
            value={pose.larynx}
            onChange={(larynx) => onPose({ ...pose, larynx })}
          />
        )}
      <Toggle
        label={
          en
            ? 'Velopharyngeal port open (Nasal)'
            : bi
              ? '鼻咽通道开放 · Nasal'
              : '鼻咽通道开放'
        }
        checked={features.velum === 'lowered'}
        onChange={(lowered) =>
          onFeatures({ ...features, velum: lowered ? 'lowered' : 'raised' })
        }
      />
      <Toggle
        label={
          en ? 'Lateral airflow' : bi ? '边侧气流 · Lateral' : '边侧气流'
        }
        checked={features.airflow === 'lateral'}
        onChange={(lateral) =>
          onFeatures({ ...features, airflow: lateral ? 'lateral' : 'central' })
        }
      />
      <Range
        label={en ? 'Lower lip closure' : '下唇闭合度'}
        value={pose.lowerLip}
        onChange={(lowerLip) => onPose(limitLowerLip({ ...pose, lowerLip }))}
      />
      <Range
        label={en ? 'Jaw opening' : '下颌开度'}
        value={pose.jaw}
        onChange={(jaw) => onPose(moveJaw(pose, jaw))}
      />
      <Toggle
        label={
          en
            ? 'Lower lip to upper teeth (Labiodental)'
            : '下唇接近上齿 · 唇齿'
        }
        checked={pose.dentalContact > 0.5}
        onChange={(v) => onPose({ ...pose, dentalContact: v ? 1 : 0 })}
      />
      <Range
        label={en ? 'Lip rounding' : '圆唇程度'}
        value={pose.rounding}
        onChange={(rounding) => onPose({ ...pose, rounding })}
      />
      <Range
        label={en ? 'Glottal opening' : '声门开放度'}
        value={pose.glottis}
        onChange={(glottis) => onPose({ ...pose, glottis })}
      />
      <Range
        label={
          en
            ? 'Epiglottal narrowing · laryngeal inlet'
            : '会厌区狭窄 · 喉入口'
        }
        value={pose.epiglottis}
        onChange={(epiglottis) => onPose({ ...pose, epiglottis })}
      />
      <p className="chart-note">
        {en
          ? 'The epiglottis is anchored inferiorly with a free superior rim, separated from the tongue root by the vallecula — neither glued flat nor floating.'
          : '会厌下部有组织附着，上部为游离缘，与舌根之间留有会厌谷；并非整片贴在舌面，也不是悬空的软骨。'}
      </p>
      <p className="chart-note">
        {en
          ? 'The aryepiglottic region draws upward and forward toward the epiglottis; the epiglottis moves with adjacent tissues rather than folding like a lid. This 2D view is a teaching simplification.'
          : '杓会厌区向前上方收拢，接近会厌喉面；会厌随舌根及喉部位移，并非主动翻盖。咽化保留前部主调音，后部狭窄位置因语言和说话者而异。二维图为教学简化。'}
      </p>
      <a
        className="chart-note"
        href="https://www.mcgill.ca/mcgwpl/files/mcgwpl/moisik2012.pdf"
        target="_blank"
        rel="noreferrer"
      >
        {en ? 'Epiglottal articulation study ↗' : '会厌区调音研究 ↗'}
      </a>
      <a
        className="chart-note"
        href="https://www.phonetik.uni-muenchen.de/~hoole/kurse/movies/eslingmovies/esling_demomovie.html"
        target="_blank"
        rel="noreferrer"
      >
        {en ? 'Laryngoscopy of aryepiglottic mechanism ↗' : '杓会厌机制喉镜示例 ↗'}
      </a>
      <a
        className="chart-note"
        href="https://www.isca-archive.org/interspeech_2017/hermes17_interspeech.html"
        target="_blank"
        rel="noreferrer"
      >
        {en
          ? 'Real-time MRI of pharyngeals & pharyngealization ↗'
          : '咽音与咽化的实时 MRI 对照 ↗'}
      </a>
    </div>
  );
}

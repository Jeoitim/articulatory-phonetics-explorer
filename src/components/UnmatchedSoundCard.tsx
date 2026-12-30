'use client';
import type { Features, Match } from '../domain/phonetics';
import {
  airstreamLabel,
  mannerLabels,
  mannerEnglish,
  placeLabels,
  placeEnglish,
} from '../data/labels';
import { useLocale } from '../i18n/use-locale';
import type { Locale } from '../i18n/locale';

export function UnmatchedSoundCard({
  match,
  features,
  locale: localeOverride,
}: {
  match: Match;
  features: Features;
  locale?: Locale;
}) {
  const activeLocale = useLocale();
  const locale = localeOverride ?? activeLocale;
  const en = locale === 'en';
  const bi = locale === 'bi';
  return (
    <aside className="sound-card unmatched-card">
      <div className="sound-summary">
        <span className="eyebrow">
          {locale === 'zh' ? '当前构形' : 'CURRENT CONFIGURATION'}
        </span>
        <h2>{en ? 'No exact IPA match' : '暂无对应音标'}</h2>
        {bi && <p className="english-name">No exact IPA match</p>}
        <output className="match-explanation" aria-live="polite">
          {match.explanation}
        </output>
        <p className="chart-note">
          {en
            ? 'Keep adjusting the posture or settings until a valid match is formed.'
            : '继续调整构形或发音条件，满足匹配条件后再显示音标。'}
        </p>
      </div>
      <div className="sound-detail">
        <div className="contact-pair">
          <span>
            {en ? 'Current active articulator' : '当前主动器官'} <i>→</i>{' '}
            {en ? 'Target region' : '接近部位'}
          </span>
          <strong>
            {match.contact.active}
            <i> — </i>
            {match.contact.passive}
          </strong>
        </div>
        <dl className="features">
          <div>
            <dt>{en ? 'Nearest region' : '接近区域'}</dt>
            <dd>{en ? placeEnglish[match.place] : placeLabels[match.place]}</dd>
          </div>
          <div>
            <dt>{en ? 'Selected manner' : '所选方法'}</dt>
            <dd>
              {en
                ? mannerEnglish[features.manner]
                : mannerLabels[features.manner]}
            </dd>
          </div>
          <div>
            <dt>{en ? 'Vocal folds' : '声带'}</dt>
            <dd>
              {en
                ? features.voiced
                  ? 'Vibrating (voiced)'
                  : 'Open (voiceless)'
                : features.voiced
                  ? '振动'
                  : '不振动'}
            </dd>
          </div>
          <div>
            <dt>{en ? 'Velopharyngeal port' : '鼻咽通道'}</dt>
            <dd>
              {en
                ? features.velum === 'lowered'
                  ? 'Open'
                  : 'Closed'
                : features.velum === 'lowered'
                  ? '开放'
                  : '关闭'}
            </dd>
          </div>
          <div>
            <dt>{en ? 'Airflow' : '气流'}</dt>
            <dd>
              {en
                ? features.airflow === 'lateral'
                  ? 'Lateral'
                  : 'Central'
                : features.airflow === 'lateral'
                  ? '边侧'
                  : '中央'}{' '}
              · {airstreamLabel(features.airstream, locale)}
            </dd>
          </div>
        </dl>
      </div>
    </aside>
  );
}

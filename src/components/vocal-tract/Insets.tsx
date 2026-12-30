'use client';
import { VocalFolds } from './VocalFolds';
import { phonationLabel } from '../../engine/phonation';
import type { Phonation } from '../../engine/phonation';
import type { Airstream } from '../../domain/phonetics';
import { useLocale } from '../../i18n/use-locale';
import type { Locale } from '../../i18n/locale';
export function Glottis({
  voiced,
  animated,
  openness = 1,
  phonation = 'modal',
  phase,
  locale: localeOverride,
}: {
  voiced: boolean;
  openness?: number;
  phonation?: Phonation;
  phase?: number;
  animated: boolean;
  locale?: Locale;
}) {
  const activeLocale = useLocale();
  const locale = localeOverride ?? activeLocale;
  const en = locale === 'en';
  const bi = locale === 'bi';
  return (
    <div className="inset">
      <VocalFolds
        mode={phonation}
        phase={phase}
        tension={phonation === 'creaky' ? 0.2 : 0.5}
        animated={animated}
        open={!voiced}
        closed={openness < 0.05}
        locale={locale}
      />
      <div>
        <strong>
          {en ? 'Vocal folds' : '声带'}
          {bi && <> <span>Vocal folds</span></>}
        </strong>
        <p>
          {openness < 0.05 ? (
            <>
              {en ? 'Closure' : '闭塞'}
              {bi && <> <span>Closure</span></>}
            </>
          ) : voiced ? (
            phonationLabel(phonation, locale)
          ) : (
            <>
              {en ? 'Open · Voiceless' : '开放'}
              {bi && <> <span>Voiceless</span></>}
            </>
          )}
        </p>
      </div>
      <i className={voiced ? 'status-dot on' : 'status-dot'} />
    </div>
  );
}
export function TongueInset({
  lateral,
  airstream = 'pulmonic-egressive',
  animated = true,
  locale: localeOverride,
}: {
  lateral: boolean;
  airstream?: Airstream;
  animated?: boolean;
  locale?: Locale;
}) {
  const activeLocale = useLocale();
  const locale = localeOverride ?? activeLocale;
  const en = locale === 'en';
  const bi = locale === 'bi';
  const inward = airstream === 'click' || airstream === 'implosive';
  return (
    <div className={'inset' + (animated ? '' : ' motion-still')}>
      <svg
        viewBox="0 0 120 58"
        aria-label={
          en
            ? lateral
              ? 'Top view: airflow passes around both sides of the tongue'
              : 'Top view: central airflow'
            : lateral
              ? '俯视图：气流绕过舌头两侧'
              : '俯视图：中央气流'
        }
      >
        <path
          d="M 32 51 V 27 Q 60 -8 88 27 V 51"
          fill="light-dark(#f2e8dc, #665c4d)"
          stroke="light-dark(#c2b49a, #b5a081)"
        />
        <path
          d="M 43 52 V 28 Q 60 8 77 28 V 52"
          fill="light-dark(#cc8e80, #9c6c60)"
        />
        {lateral ? (
          <path
            className={animated ? 'air-dashes' : undefined}
            d={
              inward
                ? 'M36 18V42l-4-6m4 6l4-6 M84 18V42l-4-6m4 6l4-6'
                : 'M 36 48 V 26 l -4 6 m 4 -6 l 4 6 M 84 48 V 26 l -4 6 m 4 -6 l 4 6'
            }
            fill="none"
            stroke="#5898ad"
            strokeWidth="2"
          />
        ) : (
          <path
            className={animated ? 'air-dashes' : undefined}
            d={
              inward
                ? 'M60 14V43l-4-7m4 7l4-7'
                : 'M 60 48 V 14 l -4 7 m 4 -7 l 4 7'
            }
            fill="none"
            stroke="#5898ad"
            strokeWidth="2"
          />
        )}
      </svg>
      <div>
        <strong>
          {en ? 'Top view' : '舌面俯视'}
          {bi && <> <span>Top view</span></>}
        </strong>
        <p>
          {en
            ? `${lateral ? 'Lateral' : 'Central'} airflow · ${inward ? 'Local inward' : 'Outward'}`
            : `${lateral ? '边侧' : '中央'}气流 · ${inward ? '局部向内' : '向外'}`}
        </p>
      </div>
    </div>
  );
}

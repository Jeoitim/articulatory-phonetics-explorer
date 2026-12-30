<div align="center" style="text-align: center;">
  <p align="center" style="text-align: center;">
    <img alt="Articulatory Phonetics Explorer" src="docs/logo.png" width="72" height="77" />
  </p>
  <h1 align="center" style="text-align: center;">Articulatory Phonetics Explorer</h1>
  <p align="center" style="text-align: center;"><strong>See how speech sounds happen.</strong></p>
  <p align="center" style="text-align: center;">
    An interactive articulatory phonetics laboratory built with React, strict TypeScript, and deformable inline SVGs.<br />
    Explore how place, manner, voicing, the velum, phonation, and airstream mechanisms work together to produce speech sounds.
  </p>
  <p align="center" style="text-align: center;">
    <strong>English</strong> &nbsp;|&nbsp; <a href="README.zh-CN.md">简体中文</a>
  </p>
</div>

## Interface Preview

![Articulatory Phonetics Explorer light interface showing the sagittal vocal tract, articulation controls, and IPA sound profile](docs/screenshots/explorer-en-light.png)

*Explore mode in English showing the interactive sagittal vocal tract, active/passive articulator highlights, and sound profile panel.*

## Localization & Language Modes

The interface supports three display modes, switchable anytime from the pill control in the top-right header (`EN` | `中/EN` | `中文`) or via `?lang=en|bi|zh`:

- **English (`en`)** — Default language for SSR, metadata, and non-Chinese systems. All controls, descriptions, charts, popovers, and SVG labels are rendered in English.
- **Bilingual Chinese–English (`bi`)** — Automatically selected when the user's primary browser/system language is Chinese (`zh*`). Pairs Chinese explanations and navigation with English phonetic terminology.
- **Chinese (`zh`)** — Pure Chinese interface with redundant English subtitles and term suffixes removed, retaining standard notation (IPA symbols, Unicode code points, `F0`–`F3`, `Hz`, `kHz`, `dB`, `ms`).

Selected preferences persist in `localStorage`. Bilingual search works in all three modes across English names, Chinese names, IPA symbols, and Unicode code points.

## Quick Start & Checks

```sh
npm install
npm run dev
npm run typecheck
npm test
npm run build
```

For static exports (GitHub Pages, Cloudflare Pages, Netlify, or reverse-proxy subpaths):

```sh
npm run build:static
npm run deployment:check
```

## Documentation

- [Deployment Guide](docs/deployment.md): cross-platform builds, static output layout, `PAGES_BASE_PATH`, and audio fallback troubleshooting.
- [Architecture](docs/architecture.md): how pages, data inventories, geometry engines, and assets fit together.
- [Phonetic Audit](docs/phonetic-audit.md): scope and review notes for consonants, vowels, and animation models.
- [Validation](docs/validation.md): checks to run before committing changes.
- GitHub Pages workflow: [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml).

## Features

- **Cross-inventory IPA search**: search consonants, vowels, diacritics, suprasegmentals, and tones by symbol, English or Chinese name, or Unicode code point (try `ɕ`, `U+0255`, `[tɕ]`, `t͜ɕ`, or `U+0325`). Press Enter to select when a single consonant or vowel matches. Tie bars are ignored during lookup while preserved in display.
- **92 consonants**: all 59 symbols of the main pulmonic table, 19 common extensions, plus 5 clicks, 5 voiced implosives, and 4 official ejective examples (`ʼ` combines with additional consonants; not all combinations are enumerated).
- **28 IPA vowels & Mandarin apical vowels**: click symbols on the vowel quadrilateral, drag continuously inside the vowel space, or use keyboard sliders for height, backness, and rounding. Sagittal tongue posture and front lip view animate in sync, honoring `prefers-reduced-motion`. Mandarin apical vowels `[ɿ]` and `[ʅ]` are displayed separately with traditional examples (`资、次、思` and `知、吃、诗、日`) using approximate synthesis.
- **Six interactive modes**: **Explore IPA**, **Build sound**, **Vowels**, **Phonation**, **Compare**, and **Lessons** (11 guided lessons with step tracking, hints, demos, and quizzes).
- **Alveolo-palatal distinction & continuum**: separates `[s] → [ʃ] → [ɕ] → [ç]` with coordinated blade, front, and dorsum shaping; Lessons includes an interactive continuum slider. 24 constructible active-articulator and secondary-articulation variants are selectable directly with IPA diacritics.
- **Phonation Lab**: inspect 11 core and 5 compound phonation types with a detailed top-down vocal folds diagram, schematic glottal aperture trace, 6 independent laryngeal controls, a curated teaching path (`breathy → slack → modal → stiff → creaky`), live synthesized `[a]` preview, and sourced reference recordings.
- **Deformable layered vocal tract**: continuous tongue curve with coupled tip, blade, front, dorsum, and root handles; jaw, lower lip, labiodental target, rounding, velum, glottis, and epiglottal narrowing controls. Constraints prevent collapse, self-intersection, and palate penetration; each drag operates relative to its starting pose to avoid drift.
- **Independent phonetic features**: voicing, manner, velopharyngeal port, lateral airflow, and airstream mechanism update the closest matching symbol and reject inconsistent configurations.
- **Phase-accurate animation**: distinguishes closure, pressure buildup, burst release, frication, single-contact taps, and periodic trills, paired with vocal folds and tongue top-view insets.
- **120 sourced recordings + 204 IPA reference clips**: local cache plays first with automatic fallback to Wikimedia Commons `Special:FilePath` when missing or unsupported. Run `node scripts/check-audio-cache.mjs --require-complete` to verify completeness.
- **Responsive & accessible**: keyboard dragging, `Shift` to disable snapping, pinnable anatomy labels, light/dark/system theme switch, and `prefers-reduced-motion` support.

### Recording-Synced Articulation

Select `[ʃ]` and scrub across the spectrogram to inspect both frication intervals, the transition vowel, and the medial pause. Play/pause supports `0.25×`–`1×`. Compare mode drives only the actively playing side while holding the reference posture on the other.

- All 92 consonants, 28 vowels, and 204 IPA reference clips have cue tracks in `src/data/recording-cues.ts` with start/end milliseconds, schematic labels, and optional release timestamps (`V` denotes an open transition vowel).
- Timing boundaries are pedagogical estimates derived from energy, frication, pauses, and transcription—not acoustic inversion or real-time imaging of the speaker.
- Peak waveform and wideband spectrogram decode locally at 16 kHz (pre-emphasis `0.96`, 8 ms Hann window, 256-point FFT, 58 dB dynamic range).

### Vowel Synthesis & Acoustics

Click a vowel symbol on the chart or a green dot on the F1–F2 plot to select the same vowel. Green dots represent Burg-estimated measurements from recordings; the orange marker and response curve represent the live synthesis target.

- Switch to **Synthesized** to hear live morphing (~2 s window, auto-extending while dragging). Click the `?` icon beside **Synthesis response** for an interactive source–filter explanation.
- Source uses a differentiated Rosenberg-style asymmetric glottal flow pulse with configurable adduction, posterior opening, tension, drive, pulse irregularity, and edge-only vibration. Noise mixes in for breathy/whispery voice; whisper is noise-only; creaky voice introduces alternating/irregular pulses. **Natural prosody drift** adds gentle onset/offset pitch and spectral contour.
- Vocal tract uses five cascaded resonant low-pass filters (`B = 75, 105, 145, 235, 360 Hz`) with adjustable F1–F3, estimated F4–F5, and broadband shelving compensation. Everything runs in the browser via Web Audio.
- Optional re-measurement script: `python scripts/measure-vowels.py` (requires Python, NumPy, SciPy, SoundFile, and `praat-parselmouth`; not needed for running or building the site).

### GitHub Pages Audio Strategy

Project sites hosted under `/articulatory-phonetics-explorer/` resolve audio relative to the current document directory so `/audio/` never escapes to the domain root. Playback tries the 120 locally cached files first and transparently falls back to Wikimedia Commons `Special:FilePath` URLs if a local file fails or is unsupported.

### Embedded IPA Font

Bundles **Explorer IPA** (WOFF2), subset from [Charis SIL 6.101](https://github.com/google/fonts/tree/main/ofl/charissil) under the [SIL Open Font License 1.1](src/fonts/OFL.txt). Preserves combining diacritic anchors, stacking marks, and tone ligatures with zero external font requests. Optional rebuild: `python scripts/subset-ipa.py CharisSIL-Regular.ttf`.

## Scientific Boundaries

This is a **qualitative teaching model**, not a biomechanical or acoustic solver. Constraints exclude obvious stretching, self-intersection, and hard-palate penetration without claiming every intermediate outline is physiologically exact. The 2D area bound is not 3D volume conservation.

- Tongue posture uses coupled regions, anti-folding rules, broad crown shaping, and smooth pharyngeal retraction. Values are geometric teaching parameters, not measured elastic moduli or MRI registrations.
- Pharyngeal shape references [Hermes et al. (2017), p. 3](https://www.isca-archive.org/interspeech_2017/hermes17_interspeech.pdf#page=3) and [Shar & Ingram (2011), p. 2](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2011/OnlineProceedings/RegularSession/Shar/Shar.pdf#page=2). See [anatomy.txt](public/attribution/anatomy.txt) and [tongue-shape-review.md](docs/tongue-shape-review.md).
- Biomechanical inspiration draws on [Kajee et al. (2013)](https://doi.org/10.1002/cnm.2531) and [Subject-Specific Biomechanical Modelling of the Oropharynx](https://pmc.ncbi.nlm.nih.gov/articles/PMC5699225/) without replicating 3D finite-element solvers.
- Non-pulmonic airflow arrows illustrate mechanism direction only (clicks: velaric ingressive; ejectives: glottalic egressive; implosives: larynx lowering with local ingression, often combined with pulmonic voicing). Reference: [IPA Chart](https://www.internationalphoneticassociation.org/content/ipa-chart) and [UBC non-pulmonic guide](https://enunciate.arts.ubc.ca/linguistics/world-sounds/consonants-non-pulmonic/).
- Vowel chart coordinates are conventional phonetic axes, not anatomical coordinates. Mandarin apical vowels reference [Lee-Kim (2014)](https://www.cambridge.org/core/journals/journal-of-the-international-phonetic-association/article/abs/revisiting-mandarin-apical-vowels-an-articulatory-and-acoustic-study/DA325F52844304100950A8B4FEAF6240).
- Chinese terminology follows the [Linguistic Society of China (2007)](https://www.cambridge.org/core/journals/journal-of-the-international-phonetic-association/article/abs/chart-of-the-international-phonetic-alphabet-in-chinese-2007/372C851EDD231F03709B56339F4DB400).

## Project Structure

- `src/i18n`: locale resolution (`en` / `bi` / `zh`), system language detection, and formatting helpers.
- `src/domain`: strict phonetic types and independent features.
- `src/data`: consonants (with English & Chinese data), chart layout, lessons, anatomy paths, animation phases, and recording cues.
- `src/engine`: geometry constraints, contact detection, inference, vowel synthesis, phonation modeling, animation, and audio playback.
- `src/components/vocal-tract`: deformable SVG vocal tract, glottis/vocal folds, front mouth, and tongue top-view insets.
- `src/features`: Vowels, PhonationLab, Compare, and Lessons modes.
- `tests`: model, boundary, animation, audio-asset, and localization checks.
- `scripts`: anatomy extraction, atlas export, static build verification, audio caching, and optional Python re-measurement / font subsetting tools.
- `public/audio/manifest.json`: per-symbol recording metadata, source, speaker, and license.

## Credits & Licenses

- Anatomical outline adapted from [ish shwar / Rohieb's Places of Articulation SVG](https://commons.wikimedia.org/wiki/File:Places_of_articulation.svg) under **CC BY-SA 3.0**. Modifications include layering, deformable tongue/velum/jaw, theme-aware styling, trilingual-mode labels, and schematic airflow.
- Consonant chart layout adapted from the [International Phonetic Association official chart](https://www.internationalphoneticassociation.org/content/ipa-chart) under **CC BY-SA 4.0**.
- Individual recordings follow their respective source licenses listed in `public/attribution`.

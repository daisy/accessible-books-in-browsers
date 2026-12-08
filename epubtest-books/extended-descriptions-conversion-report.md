# Conversion report

Reader updates are on (beta): this book will load newer versions of its reading interface from https://daisy.org/webbook/ui/releases/v0/. To keep the reading interface it was converted with, turn Reader updates off (--no-remote-ui). Keep the EPUB: a future reading interface may need the book converted again.

Source: extended-descriptions.epub; identifier: com.github.epub-testsuite.epub30-test-0340; converter: 0.1.0. Keep the source EPUB for future reconversion.

Changes: 8. Warnings for review: 0. Optional checks: Ace not requested, axe not requested.

## Options used

- Declared language: en
- Effective language: en
- publisher styles: true
- heading titles: true
- split chapters: true
- small audio: true
- audio cleanup: true
- audio enhancements: warm-eq,compression,noise,deess,declick
- optional checks: false
- reader updates: https://daisy.org/webbook/ui/releases/v0/

## Publisher styles (As published)

Counts are selector rules; shared assets are counted once in the total.
### Total

Rules kept: 144. Frozen: 4. Unapplied: 0.
Frozen by step: {"cleanup":4}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### index.html

Rules kept: 0. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### intro-extended-descriptions.html

Rules kept: 36. Frozen: 1. Unapplied: 0.
Frozen by step: {"cleanup":1}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### testDetailsUnderImage.html

Rules kept: 36. Frozen: 1. Unapplied: 0.
Frozen by step: {"cleanup":1}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### testDetailsEndOfBookSingle.html

Rules kept: 36. Frozen: 1. Unapplied: 0.
Frozen by step: {"cleanup":1}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### endOfBookDescriptionsSingle.html

Rules kept: 36. Frozen: 1. Unapplied: 0.
Frozen by step: {"cleanup":1}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

## Audio

Source audio: 0.0 KB. Converted audio: 0.0 KB.
Mode: small audio (mp3). Maximum encoder duration difference: 0.000 seconds.

Cleanup: on; target -18 LUFS, true peak -1.5 dBTP.
Filters: 5 ms fades at joins, asubcut=cutoff=90:order=10, acrossover=split=200[lo][hi];[lo]acompressor=threshold=0.015:ratio=20:attack=0.1:release=40:knee=2[loc];[loc][hi]amix=inputs=2,volume=2, equalizer=f=220:t=q:w=1:g=0.75, equalizer=f=2800:t=q:w=0.7:g=-3, equalizer=f=5200:t=q:w=1:g=-1, acompressor=threshold=0.063:ratio=2:attack=20:release=250:makeup=1.1, afftdn=nr=8:nf=-35, deesser=i=0.2:m=0.5:f=0.5, adeclick, raised to the loudness target if quieter (never lowered), peak limiter.
Loudness range before cleanup: not measurable.

## Changes (8)

### Book styles kept as reader classes (font-style) (2)

- testDetailsUnderImage.html: 1
- testDetailsEndOfBookSingle.html: 1

### Book styles kept as reader classes (padding-left) (2)

- testDetailsUnderImage.html: 1
- endOfBookDescriptionsSingle.html: 1

### Book styles kept as reader classes (text-align) (1)

- testDetailsEndOfBookSingle.html: 1

### Ineffective xml:lang attributes removed (1)

- index.html: 1

### Tables given responsive scrolling wrappers (2)

- testDetailsUnderImage.html: 1
- endOfBookDescriptionsSingle.html: 1

## Warnings (0)

No warnings.

## Optional checks

- Ace: not requested. Available from the command line, with --check.
- axe: not requested. Available from the command line, with --check.


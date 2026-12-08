# Conversion report

Reader updates are on (beta): this book will load newer versions of its reading interface from https://daisy.org/webbook/ui/releases/v0/. To keep the reading interface it was converted with, turn Reader updates off (--no-remote-ui). Keep the EPUB: a future reading interface may need the book converted again.

Source: basic-functionality.epub; identifier: com.github.epub-testsuite.epub30-test-0301-2.0.0; converter: 0.1.0. Keep the source EPUB for future reconversion.

Changes: 97. Warnings for review: 1. Optional checks: Ace not requested, axe not requested.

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

Rules kept: 312. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### index.html

Rules kept: 0. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### front.html

Rules kept: 52. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### introduction.html

Rules kept: 52. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### Basic-functionality-tests.html

Rules kept: 52. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### Basic-functionality-tests-2.html

Rules kept: 52. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### Basic-functionality-tests-3.html

Rules kept: 52. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### supplement.html

Rules kept: 52. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

## Audio

Source audio: 0.0 KB. Converted audio: 0.0 KB.
Mode: small audio (mp3). Maximum encoder duration difference: 0.000 seconds.

Cleanup: on; target -18 LUFS, true peak -1.5 dBTP.
Filters: 5 ms fades at joins, asubcut=cutoff=90:order=10, acrossover=split=200[lo][hi];[lo]acompressor=threshold=0.015:ratio=20:attack=0.1:release=40:knee=2[loc];[loc][hi]amix=inputs=2,volume=2, equalizer=f=220:t=q:w=1:g=0.75, equalizer=f=2800:t=q:w=0.7:g=-3, equalizer=f=5200:t=q:w=1:g=-1, acompressor=threshold=0.063:ratio=2:attack=20:release=250:makeup=1.1, afftdn=nr=8:nf=-35, deesser=i=0.2:m=0.5:f=0.5, adeclick, raised to the loudness target if quieter (never lowered), peak limiter.
Loudness range before cleanup: not measurable.

## Changes (97)

### Book styles kept as reader classes (font-style) (45)

- Basic-functionality-tests.html: 15
- Basic-functionality-tests-2.html: 15
- Basic-functionality-tests-3.html: 15

### Book styles kept as reader classes (font-weight) (45)

- Basic-functionality-tests.html: 15
- Basic-functionality-tests-2.html: 15
- Basic-functionality-tests-3.html: 15

### Ineffective xml:lang attributes removed (7)

- index.html: 1
- front.html: 1
- introduction.html: 1
- Basic-functionality-tests.html: 1
- Basic-functionality-tests-2.html: 1
- Basic-functionality-tests-3.html: 1
- supplement.html: 1

## Warnings (1)

### Link text (1)

- front.html: 1 finding — “www.daisy.org” does not describe its destination.

## Optional checks

- Ace: not requested. Available from the command line, with --check.
- axe: not requested. Available from the command line, with --check.


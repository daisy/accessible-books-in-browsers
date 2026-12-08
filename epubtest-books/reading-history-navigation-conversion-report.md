# Conversion report

Reader updates are on (beta): this book will load newer versions of its reading interface from https://daisy.org/webbook/ui/releases/v0/. To keep the reading interface it was converted with, turn Reader updates off (--no-remote-ui). Keep the EPUB: a future reading interface may need the book converted again.

Source: reading-history-navigation.epub; identifier: com.github.epub-testsuite.epub30-test-exp-01; converter: 1.0.0. Keep the source EPUB for future reconversion.

Changes: 51. Warnings for review: 1. Optional checks: Ace not requested, axe not requested.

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

Rules kept: 512. Frozen: 1. Unapplied: 0.
Frozen by step: {"cleanup":1}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### index.html

Rules kept: 0. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### front.html

Rules kept: 57. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### introduction.html

Rules kept: 57. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### short-toc.html

Rules kept: 57. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### reading-history-navigation-tests.html

Rules kept: 56. Frozen: 1. Unapplied: 0.
Frozen by step: {"cleanup":1}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### sample-text.html

Rules kept: 57. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### endnotes.html

Rules kept: 57. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### glossary.html

Rules kept: 57. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### bibliography.html

Rules kept: 57. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### index-2.html

Rules kept: 57. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

## Audio

Source audio: 0.0 KB. Converted audio: 0.0 KB.
Mode: small audio (mp3). Maximum encoder duration difference: 0.000 seconds.

Cleanup: on; target -18 LUFS, true peak -1.5 dBTP.
Filters: 5 ms fades at joins, asubcut=cutoff=90:order=10, acrossover=split=200[lo][hi];[lo]acompressor=threshold=0.015:ratio=20:attack=0.1:release=40:knee=2[loc];[loc][hi]amix=inputs=2,volume=2, equalizer=f=220:t=q:w=1:g=0.75, equalizer=f=2800:t=q:w=0.7:g=-3, equalizer=f=5200:t=q:w=1:g=-1, acompressor=threshold=0.063:ratio=2:attack=20:release=250:makeup=1.1, afftdn=nr=8:nf=-35, deesser=i=0.2:m=0.5:f=0.5, adeclick, raised to the loudness target if quieter (never lowered), peak limiter.
Loudness range before cleanup: not measurable.

## Changes (51)

### Book styles kept as reader classes (font-style) (5)

- reading-history-navigation-tests.html: 5

### Book styles kept as reader classes (font-weight) (29)

- front.html: 1
- introduction.html: 4
- short-toc.html: 1
- reading-history-navigation-tests.html: 16
- sample-text.html: 2
- endnotes.html: 1
- glossary.html: 1
- bibliography.html: 1
- index-2.html: 2

### Book styles kept as reader classes (list-style-type) (1)

- short-toc.html: 1

### Book styles kept as reader classes (padding-left) (6)

- reading-history-navigation-tests.html: 6

### Ineffective xml:lang attributes removed (10)

- index.html: 1
- front.html: 1
- introduction.html: 1
- short-toc.html: 1
- reading-history-navigation-tests.html: 1
- sample-text.html: 1
- endnotes.html: 1
- glossary.html: 1
- bibliography.html: 1
- index-2.html: 1

## Warnings (1)

### Link text (1)

- front.html: 1 finding — “www.daisy.org” does not describe its destination.

## Optional checks

- Ace: not requested. Available from the command line, with --check.
- axe: not requested. Available from the command line, with --check.


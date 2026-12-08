# Conversion report

Reader updates are on (beta): this book will load newer versions of its reading interface from https://daisy.org/webbook/ui/releases/v0/. To keep the reading interface it was converted with, turn Reader updates off (--no-remote-ui). Keep the EPUB: a future reading interface may need the book converted again.

Source: media-overlays.epub; identifier: com.github.epub-testsuite.epub30-test-0320; converter: 1.0.0. Keep the source EPUB for future reconversion.

Changes: 20. Warnings for review: 2. Optional checks: Ace not requested, axe not requested.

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

Rules kept: 68. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### index.html

Rules kept: 17. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### basic_tests.html

Rules kept: 17. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### navigation_tests.html

Rules kept: 17. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

### more_navigation_tests.html

Rules kept: 17. Frozen: 0. Unapplied: 0.
Frozen by step: {}.
Fonts copied: 0 (0 bytes). Images copied: 0 (0 bytes).

## Audio

Source audio: 6.8 MB. Converted audio: 4.6 MB.
Mode: small audio (mp3). Maximum encoder duration difference: 0.000 seconds.
- MP3, mono, 24000 Hz, 32 kb/s (libmp3lame)

Cleanup: on; target -18 LUFS, true peak -1.5 dBTP.
Filters: 5 ms fades at joins, asubcut=cutoff=90:order=10, acrossover=split=200[lo][hi];[lo]acompressor=threshold=0.015:ratio=20:attack=0.1:release=40:knee=2[loc];[loc][hi]amix=inputs=2,volume=2, equalizer=f=220:t=q:w=1:g=0.75, equalizer=f=2800:t=q:w=0.7:g=-3, equalizer=f=5200:t=q:w=1:g=-1, acompressor=threshold=0.063:ratio=2:attack=20:release=250:makeup=1.1, afftdn=nr=8:nf=-35, deesser=i=0.2:m=0.5:f=0.5, adeclick, raised to the loudness target if quieter (never lowered), peak limiter.
Loudness range before cleanup: 0.2 LU.
- basic_tests.html: -24.1 LUFS; peak -4.3 dBFS; quietest stretch below measurement floor; clipping samples 0
- navigation_tests.html: -23.9 LUFS; peak -4.6 dBFS; quietest stretch -98.6 dBFS; clipping samples 0
- more_navigation_tests.html: -24.0 LUFS; peak -1.5 dBFS; quietest stretch -98.7 dBFS; clipping samples 0

## Changes (20)

### Book styles kept as reader classes (font-style) (13)

- basic_tests.html: 3
- navigation_tests.html: 9
- more_navigation_tests.html: 1

### Empty nonsemantic wrappers removed (1)

- index.html: 1

### Ineffective xml:lang attributes removed (3)

- index.html: 1
- navigation_tests.html: 1
- more_navigation_tests.html: 1

### Language attributes copied from xml:lang (3)

- index.html: 1
- navigation_tests.html: 1
- more_navigation_tests.html: 1

## Warnings (2)

### Link text (1)

- index.html: 1 finding — “www.epubtest.org” does not describe its destination.

### Contents narration (1)

- 1 finding — 13 entries are heard as their spoken heading, which differs from the contents' wording: "Media Overlays Playback" is heard as "[FUNDAMENTAL] MOA-BASIC-010 Media Overlays Playback"; "Pause and resume from the same position, without closing the book" is heard as "[FUNDAMENTAL] MOA-BASIC-020 Pause and resume from the same position, without closing the book"; "Resume playback from last position on opening a book" is heard as "[FUNDAMENTAL] MOA-BASIC-030 Resume playback from last position on opening a book"; "Section Navigation - Previous/Next Phrase" is heard as "[FUNDAMENTAL] MOA-NAV-010 Previous/Next Phrase"; "Navigate to previous section" is heard as "[FUNDAMENTAL] MOA-NAV-020 Navigate to previous section"; and 8 more.

## Optional checks

- Ace: not requested. Available from the command line, with --check.
- axe: not requested. Available from the command line, with --check.


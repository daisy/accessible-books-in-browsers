# Converter unit tests

These test the converter, mostly from its built files in `convert/build/`. Some run the whole
command line on a small EPUB made for the test. They use Node's test runner, and no browser.

From `convert/`, build first:

```
npm run build
node --test tests/*.test.mjs
```

For one file: `node --test tests/chapter-split.test.mjs`. For tests by name, add
`--test-name-pattern="..."`.

The reader's tests are in [`template/test/`](../template/test/). For the other checks, including the
ones in a browser, see [Testing](../../docs/testing.md).

## Reading the EPUB

| File | What it tests |
|---|---|
| [epub-version](epub-version.test.mjs) | Only EPUB 3 is accepted |
| [symlinks](symlinks.test.mjs) | An EPUB containing a symbolic link is refused, packed or unpacked, and nothing is written |
| [resources](resources.test.mjs) | Files with encoded names, the book's own audio and video, and links to its contents document all reach the web book |
| [active-content](active-content.test.mjs) | The book's scripts, event handlers and script links are removed and reported. Its words and the reader's scripts stay |
| [accessibility-info](accessibility-info.test.mjs) | The accessibility information shown about a book: ways of reading, conformance, certification, and what it says when the EPUB gives none |

## Markup

| File | What it tests |
|---|---|
| [conversion-rules](conversion-rules.test.mjs) | Rules for numbered equations, heading titles, duplicate outlines, leftover anchors and empty wrappers, including the cases each should leave alone |
| [markup-cleanup](markup-cleanup.test.mjs) | Language cleanup, repeated ids and ids that collide with the reader's, table wrappers, and warnings about images, headings, links, tables and languages |
| [structure-ids](structure-ids.test.mjs) | Which ids are kept, generated or removed, and what narration points to when there is no id |
| [chapter-split](chapter-split.test.mjs) | Splitting long files into pages: where the cuts go, what is never cut, unique ids, and links and narration that still work afterward |
| [copyable-math](copyable-math.test.mjs) | MathML fallback images are copied once, and their paths rewritten |

## Styles

| File | What it tests |
|---|---|
| [book-styles](book-styles.test.mjs) | Working out the book's meaningful styles: the cascade, inheritance, vendor prefixes, text direction and vertical writing |
| [markup-modes](markup-modes.test.mjs) | The reader's look and the book's design share the same repaired markup. The publisher's CSS is scoped, layered and kept in order, and meaningful styles survive |
| [publisher-styles](publisher-styles.test.mjs) | The publisher's CSS still matches the right elements after conversion changes the markup. Also alternate stylesheets, `--no-publisher-styles` and obfuscated fonts |

## Audio and narration

| File | What it tests |
|---|---|
| [audio-cleanup](audio-cleanup.test.mjs) | Cleanup and enhancement filters keep the timing, can be turned off, and are reported, along with audio that is too loud, too quiet or clipped |
| [audio-encoding](audio-encoding.test.mjs) | Encoding settings, cache keys, small audio, and reading an audio file's length and format |
| [audio-map](audio-map.test.mjs) | The whole-book timeline: where pages, chapters and contents entries fall in the audio |
| [run-with-concurrency](run-with-concurrency.test.mjs) | When one audio job fails, no more start, and the error waits for the running ones to end |
| [speech-conversion](speech-conversion.test.mjs) | Pages are marked for reading by the device's voice only when no part of the EPUB is narrated |

## The finished book

| File | What it tests |
|---|---|
| [book-shape](book-shape.test.mjs) | What the pages contain without the reader, and the Contents, About and print pages files |
| [print-page](print-page.test.mjs) | Each web page knows the print page it starts on |
| [favicon](favicon.test.mjs) | Icons made from the cover, or a generic one |
| [output-path](output-path.test.mjs) | The output folder can't overwrite the EPUB, the template, a file or a whole drive. A new conversion replaces the earlier one |

## Options and reports

| File | What it tests |
|---|---|
| [options](options.test.mjs) | The options list is complete and consistent for the command line and the browser converter |
| [pipeline-script](pipeline-script.test.mjs) | The DAISY Pipeline script matches the options list |
| [conversion-report](conversion-report.test.mjs) | Warnings are grouped into one line per page, with a few examples |
| [optional-checks](optional-checks.test.mjs) | Whether Ace passed is read from its report, not its exit status |

## Reader updates

| File | What it tests |
|---|---|
| [reader-updates-choice](reader-updates-choice.test.mjs) | The command line says which update channel the book will use, and records the choice to use none |
| [ui-inventory](ui-inventory.test.mjs) | The list of reader files and their hashes is complete, and the same every time |
| [ui-release](ui-release.test.mjs) | A release can't be overwritten, or promoted without passing its check. A corrupt one leaves the current release in place, and the kill switch works |

## Reader code tested here

| File | What it tests |
|---|---|
| [keyboard-shortcuts](keyboard-shortcuts.test.mjs) | Matching keys, changing and restoring shortcuts, conflicts, reserved keys, the off switch, and problems with storage |

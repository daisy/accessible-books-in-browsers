# Reader unit tests

These test the reader's own code, straight from `template/src/`. They use Node's test runner. Tests
that need a page use [jsdom](https://github.com/jsdom/jsdom), which has no layout, sound or voices,
so sizes, audio and speech are stand-ins. Real layout, playback and screen readers have to be
checked in a browser.

From `convert/`, with no build needed:

```
node --test template/test/*.test.mjs
```

For one file: `node --test template/test/speech-text.test.mjs`. For tests by name, add
`--test-name-pattern="..."`.

The converter's tests are in [`convert/tests/`](../../tests/), and so are the reader's
[keyboard shortcut tests](../../tests/keyboard-shortcuts.test.mjs). For the other checks, including
the ones in a browser, see [Testing](../../../docs/testing.md).

## Recorded narration

| File | What it tests |
|---|---|
| [narration-loading](narration-loading.test.mjs) | Audio that fails to load is tried again once, then the reader is told and offered Try again |
| [narration-position](narration-position.test.mjs) | Links that hold a place and a time in the narration, and finding the right phrase from them |
| [contents-speech](contents-speech.test.mjs) | Which part of the contents audio belongs to each entry |
| [caption-mode](caption-mode.test.mjs) | Captions keep note numbers as superscripts, and leave out links, ids and styles |
| [skipped-page](skipped-page.test.mjs) | Pages whose narration is all skipped, and what makes them playable again |
| [escapability](escapability.test.mjs) | Which structures can be left with one key, including tables, equations and endnotes |
| [notes-wait](notes-wait.test.mjs) | The short wait at a note: its ticking sound, and everything that ends it |

## Read aloud with the device's voice

| File | What it tests |
|---|---|
| [speech-text](speech-text.test.mjs) | What gets said, in what order and in what phrases, and the matching highlight. Includes languages, excluded text, images, equations and code |
| [speech-player](speech-player.test.mjs) | Play, Pause, phrase steps and speed, choosing a voice, where reading starts, following links and page changes, pauses in lists, structure sounds, and recovering when the speech engine sticks |

## Places in the book

| File | What it tests |
|---|---|
| [browser-bookmarks](browser-bookmarks.test.mjs) | The page's address keeps up with the reading place, so a browser bookmark returns to it |
| [reading-history](reading-history.test.mjs) | Contents and search jumps keep a return place, including passages without ids; Back and Forward restore focus and scroll |
| [where-am-i](where-am-i.test.mjs) | How Where am I describes a place: headings, notes, tables, figures, equations, lists and reader panels |
| [search-text](search-text.test.mjs) | Splitting text into words in different languages, matching letters and accents, typo limits, and result snippets |
| [search-ranking](search-ranking.test.mjs) | Exact matches come before partial and fuzzy ones, then reading order |
| [search-anchor](search-anchor.test.mjs) | Finding a result's passage on the page, even without an id or when nearby text has changed |

## Settings and appearance

| File | What it tests |
|---|---|
| [settings-sections](settings-sections.test.mjs) | The Settings panel's headings, order, Jump to links and Back to top |
| [settings-filter](settings-filter.test.mjs) | Find a setting: what matches, what is hidden, and clearing it |
| [settings-file](settings-file.test.mjs) | Exporting, importing and resetting settings, refusing bad values, and leaving reading positions alone |
| [settings-transfer](settings-transfer.test.mjs) | The export, import and reset actions, confirming a reset, and returning to the exact time in the narration |
| [appearance](appearance.test.mjs) | Switching between My settings and As published: remembered for each book, and without losing the reading place, focus or highlight |
| [page-colors](page-colors.test.mjs) | Page colors come from the shared setting, and old per-book values are ignored |
| [color-contrast](color-contrast.test.mjs) | Contrast calculations, and the highlight, text and focus colors chosen from them |
| [writing-mode](writing-mode.test.mjs) | Vertical text, the Writing direction setting, and measuring positions along vertical text |

## Equations, code and tables

| File | What it tests |
|---|---|
| [copy-content](copy-content.test.mjs) | Copy buttons on display equations and code, which equation the copy action picks, and copying without the newer clipboard features |
| [copy-math](copy-math.test.mjs) | Turning MathML into LaTeX, falling back to MathML, and selections that contain equations |
| [responsive-equations](responsive-equations.test.mjs) | Inline equations wider than their line scroll and can be reached by keyboard. Others add no Tab stop |
| [responsive-tables](responsive-tables.test.mjs) | Only tables that overflow are regions with a Tab stop |

## Offline reading

| File | What it tests |
|---|---|
| [offline-discovery](offline-discovery.test.mjs) | Finding every file a book needs, without running its scripts |
| [offline-resources](offline-resources.test.mjs) | Which addresses belong to the book, files named in CSS and `srcset`, and playing parts of saved audio |
| [offline-connectivity](offline-connectivity.test.mjs) | Telling whether the book's server can be reached |
| [offline-ui](offline-ui.test.mjs) | The Offline reading section in About. Reading still works when storage isn't available |

## Actions and updates

| File | What it tests |
|---|---|
| [reader-action-notice](reader-action-notice.test.mjs) | The reader's short messages: dismissing them, and a button inside one |
| [agent-tools](agent-tools.test.mjs) | The tools the reader offers to browser agents: what they are, what they report, and turning them off |
| [bootstrap-policy](bootstrap-policy.test.mjs) | Choosing which reader version to load: refusing bad or incompatible releases, saved and pinned versions, and falling back to the book's own copy |

[`fixtures/`](fixtures/) holds the page used by the copy-content tests.

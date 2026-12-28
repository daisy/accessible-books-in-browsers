// Saved preferences must also be listed in settings-file.js (export, import and reset).
import { readingEnd, readingScroll, readingStart, scrollToReading, viewportLength } from './reading-axis.js';
import { appendSetting, settingsSection } from './settings-sections.js';
import { fetchPage, mainLinkIndex, navigateTo } from './in-place-navigation.js';
import { cueForElement, elmForCue } from './cue-selector.js';
import { registerAction } from './reader-actions.js';
import { allowPlaybackOf, clearPlaybackException, cancelSkipPreroll, canPlay } from './skippability.js';
import { pageAudio } from './dom-utils.js';
import { speechPosition } from './speech-player.js';
import { initStructureSounds, keepSoundsForSeek, pausedForSound, soundForNarratedPhrase, playNoteWaitSound } from './structure-sounds.js';
import { showShortcutHint } from './keyboard-shortcuts.js';
import { refreshCurrentEscape } from './escapability.js';

// Notes without losing your place. Following a note reference (or the note control that appears
// while narration reads a phrase with references) goes to the note, wherever it is in the book.
// If narration was playing, it reads the note, then goes back to the text and carries on, or stops
// at the end of the note (a setting; also for that one note if the reader pauses while it's read).
// If not, the reader reads it. Back to text returns at any time, to exactly where the reader was.
// Another setting decides what narration does at the end of a phrase with notes: nothing (the note
// control is there), pause briefly so the reader can go to them, or go to them by itself.

const NOTE_SELECTOR = '.epubtype_footnote, .epubtype_endnote, .epubtype_note, [role="doc-footnote"], [role="doc-endnote"]';
const NOTES_SECTION_SELECTOR = '.epubtype_endnotes, [role="doc-endnotes"]';
const BACKLINK_SELECTOR = '[role="doc-backlink"], .epubtype_backlink';
const ENTRY_SECTION_SELECTOR = '[role="doc-glossary"], .epubtype_glossary, [role="doc-bibliography"], .epubtype_bibliography';
const ENTRY_REFERENCE_SELECTOR = '[role="doc-glossref"], .epubtype_glossref, [role="doc-biblioref"], .epubtype_biblioref';
const REFERENCES_KEY = 'webbook-note-references';
const REFERENCE_MODES = ['button', 'pause', 'follow'];
const AUTO_RETURN_KEY = 'webbook-note-auto-return';
const WAIT_SOUND_KEY = 'webbook-note-wait-sound';
const NOTE_PAUSE_SECONDS = 2;
let phraseButton;
let phraseMenu;
let status;
let phraseReferences = [];
let lastNoteReturn = null;
let phraseRequest = 0;
// While narration reads a note it was sent to: the note, the time its narration ends, and whether
// to stop there rather than go back to the text
let autoReturn = null;
let noteEndTimer = 0;
// The phrase being narrated, while it has notes: its element and when its narration ends
let phraseEnd = null;
let phraseEndTimer = 0;
// While narration waits after a phrase with notes (the pause setting): where it carries on from
let notePause = null;
// Notes still to go to, when narration went to the first of a phrase's notes by itself
let followQueue = [];
let pausingForNote = false;
// The return record for the link being clicked, taken in the capture phase (handleNoteClick)
let pendingOrigin = null;

function storedSetting(key, fallback) {
    try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}

function referenceMode() {
    const mode = storedSetting(REFERENCES_KEY, 'button');
    return REFERENCE_MODES.includes(mode) ? mode : 'button';
}

function autoReturnEnabled() {
    return storedSetting(AUTO_RETURN_KEY, 'true') !== 'false';
}

function referenceLabel(reference) {
    return reference.textContent.trim().replace(/^\[|\]$/g, '') || 'Note';
}

// The words just before the reference, which is how a reader tells a phrase's notes apart
function referenceContext(reference) {
    const passage = reference.closest('p, li, blockquote, figcaption, dd, dt') || reference.parentElement;
    if (!passage) return '';
    const clone = passage.cloneNode(true);
    const index = Array.from(passage.querySelectorAll('a[href]')).indexOf(reference);
    const clonedReference = clone.querySelectorAll('a[href]')[index];
    if (!clonedReference) return '';
    clonedReference.replaceWith(' WEBBOOKNOTE ');
    clone.querySelectorAll('a[href]').forEach(link => link.remove());
    const before = clone.textContent.replace(/\s+/g, ' ').split('WEBBOOKNOTE')[0] ?? '';
    const words = before.trim().split(/\s+/).filter(Boolean);
    return words.length ? `${words.length > 4 ? '…' : ''}${words.slice(-4).join(' ')}` : '';
}

function noteUrl(reference) {
    try { return new URL(reference.href, window.location.href); } catch { return null; }
}

function noteFromDocument(doc, url) {
    const id = url?.hash ? decodeURIComponent(url.hash.slice(1)) : '';
    const target = id ? doc.getElementById(id) : null;
    return target?.matches(NOTE_SELECTOR) ? target : target?.closest(NOTE_SELECTOR);
}

// A glossary or bibliography entry: a place inside one of those sections (not the section itself)
function entryFromDocument(doc, url) {
    const id = url?.hash ? decodeURIComponent(url.hash.slice(1)) : '';
    const target = id ? doc.getElementById(id) : null;
    return target && !target.matches(ENTRY_SECTION_SELECTOR) && target.closest(ENTRY_SECTION_SELECTOR) ? target : null;
}

async function resolveEntry(reference) {
    const url = noteUrl(reference);
    if (!url) return false;
    if (url.pathname === new URL(window.location.href).pathname) return Boolean(entryFromDocument(document, url));
    try { return Boolean(entryFromDocument(await fetchPage(url), url)); } catch { return false; }
}

// Following a glossary or bibliography reference: narration does what it does for any link (the
// player has seen the click), and Back to text returns to where the reader was, from before the
// player moved narration (origin, recorded when the click began)
function goToEntry(reference, origin) {
    const url = noteUrl(reference);
    if (!url) return;
    hidePhraseNotes();
    lastNoteReturn = origin;
    const id = decodeURIComponent(url.hash.slice(1));
    const samePage = url.pathname === new URL(window.location.href).pathname;
    if (!samePage) document.addEventListener('webbook:pagechange', () => markLanding(id), { once: true });
    navigateTo(url.href, { state: { webbookNoteReturn: origin }, moveFocus: true, followedLink: origin.linkIndex });
    if (samePage) markLanding(id);
    setTimeout(showBackToText, 0);
}

// Outlines the note or entry a reference led to for a few seconds (notes-in-place.css), with a
// style rule for its id, so nothing in the book's DOM changes, not even a class. A glossary
// entry's term is outlined, the place the link points to.
let landingSheet = null;

function markLanding(id) {
    clearLanding();
    if (!id || !document.getElementById(id) || !('adoptedStyleSheets' in document)) return;
    try {
        landingSheet ??= new CSSStyleSheet();
        landingSheet.replaceSync(`[id="${CSS.escape(id)}"] { animation: webbook-landed 3.6s forwards; }`);
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, landingSheet];
    } catch { /* no outline */ }
}

function clearLanding() {
    if (landingSheet) document.adoptedStyleSheets = document.adoptedStyleSheets.filter(sheet => sheet !== landingSheet);
}

async function resolveNote(reference) {
    const url = noteUrl(reference);
    if (!url) return null;
    const here = new URL(window.location.href);
    if (url.origin === here.origin && url.pathname === here.pathname) {
        const note = noteFromDocument(document, url);
        return note ? { note, url, samePage: true } : null;
    }
    try {
        const doc = await fetchPage(url);
        const note = noteFromDocument(doc, url);
        return note ? { note, url, samePage: false } : null;
    } catch { return null; }
}

// The stretch of this page's narration that reads the note
function noteCueRange(note) {
    const track = pageAudio()?.querySelector('track')?.track;
    const cues = Array.from(track?.cues || []).filter(cue => {
        const elm = elmForCue(cue);
        return elm && (note === elm || note.contains(elm));
    });
    return cues.length ? { start: cues[0].startTime, end: cues[cues.length - 1].endTime } : null;
}

// Narration waiting after a phrase with notes counts as playing, and carries on after the phrase.
// Not playing, the reader followed a reference wherever they were reading, which may not be where
// narration stopped: going back puts narration at the start of the reference's phrase, so that's
// what's highlighted and where Play starts (user, 2026-11-10: after a note from an earlier
// paragraph, the phrase narration had stopped at was highlighted instead).
function returnRecord(reference) {
    const audio = pageAudio();
    const playing = Boolean(audio && (!audio.paused || notePause));
    return {
        href: window.location.href.split('#')[0] + (reference.id ? `#${encodeURIComponent(reference.id)}` : ''),
        scrollY: readingScroll(),
        audioTime: notePause ? notePause.resumeAt : playing ? audio?.currentTime : referenceTime(reference, audio),
        autoplay: playing,
        // Many references have no id (glossary and bibliography links often), so the reference is
        // found again by its place among the page's links, and focus returns to it
        linkIndex: mainLinkIndex(reference),
        speechPosition: speechPosition()
    };
}

// The start of the phrase that holds this reference; where narration is, if no phrase does
function referenceTime(reference, audio) {
    const cues = Array.from(audio?.querySelector('track')?.track?.cues || []);
    return cueForElement(cues, reference)?.startTime ?? audio?.currentTime;
}

function goToNote(reference, overrides = {}) {
    const url = noteUrl(reference);
    if (!url) return;
    openNote(url, { ...returnRecord(reference), ...overrides });
}

function openNote(url, origin) {
    // Remove the originating phrase's prompt before the seek/page load completes.
    hidePhraseNotes();
    // Which note this return belongs to: the address follows narration, so it can't tell
    origin.noteId = decodeURIComponent(url.hash.slice(1));
    lastNoteReturn = origin;
    // Read even when the reader skips this kind of note in the flow, now or when they press Play
    allowPlaybackOf(origin.noteId);
    const audio = pageAudio();
    const samePage = url.pathname === new URL(window.location.href).pathname;
    if (samePage) {
        navigateTo(url.href, { state: { webbookNoteReturn: origin }, autoplay: false, followedLink: origin.linkIndex });
        markLanding(origin.noteId);
        if (origin.autoplay) readNoteThenReturn();
    } else {
        // The note's page starts its narration at the note (the address's #id) and keeps playing
        // if narration was; readNoteThenReturn runs when it has loaded
        document.addEventListener('webbook:pagechange', () => markLanding(origin.noteId), { once: true });
        navigateTo(url.href, { state: { webbookNoteReturn: origin }, autoplay: origin.autoplay, moveFocus: true,
            followedLink: origin.linkIndex });
        if (origin.autoplay) document.addEventListener('webbook:pagechange', () => readNoteThenReturn(), { once: true });
    }
    if (!origin.autoplay) audio?.pause();
    setTimeout(showBackToText, 0);
}

// Narration was playing: read the note, then go back to the text. A note without narration is
// shown with narration paused, and Back to text resumes it.
function readNoteThenReturn() {
    const note = noteOfReturn();
    const audio = pageAudio();
    // A page just loaded in place may not have its narration timings yet
    const trackEl = audio?.querySelector('track');
    if (note && trackEl && trackEl.readyState < 2) {
        trackEl.addEventListener('load', () => readNoteThenReturn(), { once: true });
        return;
    }
    const range = note && noteCueRange(note);
    if (!audio || !range) {
        audio?.pause();
        return;
    }
    autoReturn = { note, end: range.end, stop: !autoReturnEnabled() };
    // A skip the player may have started before this ran would leave the note muted
    cancelSkipPreroll(audio);
    keepSoundsForSeek();
    audio.currentTime = range.start;
    audio.play().catch(() => {});
    scheduleNoteEnd();
}

// Time updates come a few times a second, too late to stop cleanly at the end of a note or phrase,
// so a timer is set for each, and checked against the audio's time when it fires
function delayUntil(audio, time) {
    return Math.max(0, ((time - audio.currentTime) / (audio.playbackRate || 1) - .08) * 1000);
}

function scheduleNoteEnd() {
    clearTimeout(noteEndTimer);
    const audio = pageAudio();
    if (!autoReturn || !audio || audio.paused) return;
    noteEndTimer = setTimeout(handleTimeUpdate, delayUntil(audio, autoReturn.end));
}

function handleTimeUpdate() {
    const audio = pageAudio();
    if (!autoReturn || !audio || audio.paused) return;
    if (audio.currentTime < autoReturn.end - .25) {
        if (!noteEndTimer) scheduleNoteEnd();
        return;
    }
    const { stop } = autoReturn;
    autoReturn = null;
    clearTimeout(noteEndTimer);
    noteEndTimer = 0;
    if (!stop) {
        backToText({ continueNotes: true });
        return;
    }
    // Stop after the note; Back to text, or Play, carries on from here
    pausingForNote = true;
    audio.pause();
}

function cueEndOf(elm) {
    const audio = pageAudio();
    const track = audio?.querySelector('track')?.track;
    const cues = Array.from(track?.activeCues || []).concat(Array.from(track?.cues || []));
    const cue = cues.find(cue => elmForCue(cue) === elm && cue.endTime > audio.currentTime) || cues.find(cue => elmForCue(cue) === elm);
    return cue ? cue.endTime : null;
}

function schedulePhraseEnd() {
    clearTimeout(phraseEndTimer);
    const audio = pageAudio();
    if (!phraseEnd || phraseEnd.done || !audio || audio.paused || referenceMode() === 'button') return;
    phraseEndTimer = setTimeout(handlePhraseEnd, delayUntil(audio, phraseEnd.end));
}

function handlePhraseEnd() {
    const audio = pageAudio();
    if (!phraseEnd || phraseEnd.done || !audio || audio.paused || !phraseReferences.length) return;
    // Notes read from inside a note are left to the reader
    if (currentReturn()) return;
    if (audio.currentTime < phraseEnd.end - .25) return schedulePhraseEnd();
    phraseEnd.done = true;
    // An inline note can begin exactly at this phrase's end. Return directly to the
    // next playable phrase rather than depending on a second cuechange to skip the note.
    const cues = Array.from(audio.querySelector('track')?.track?.cues || []);
    const next = cues.find(cue => {
        if (cue.startTime < phraseEnd.end - .001) return false;
        const elm = elmForCue(cue);
        return !elm || canPlay(elm);
    });
    const resumeAt = next?.startTime ?? Math.max(phraseEnd.end, cues.at(-1)?.endTime ?? 0);
    const mode = referenceMode();
    if (mode === 'follow') {
        const links = Array.from(document.querySelectorAll('main a[href]'));
        followQueue = phraseReferences.slice(1).map(reference => links.indexOf(reference)).filter(index => index >= 0);
        goToNote(phraseReferences[0], { audioTime: resumeAt, autoplay: true });
    } else if (mode === 'pause') {
        pausingForNote = true;
        audio.pause();
        const waiting = { resumeAt, stopSound: storedSetting(WAIT_SOUND_KEY, 'false') === 'true'
            ? playNoteWaitSound(NOTE_PAUSE_SECONDS) : () => {} };
        notePause = waiting;
        waiting.timer = setTimeout(() => {
            if (notePause !== waiting) return;
            endNotePause();
            if (pageAudio() === audio) {
                cancelSkipPreroll(audio);
                audio.currentTime = resumeAt;
                audio.play().catch(() => {});
            }
        }, NOTE_PAUSE_SECONDS * 1000);
    }
}

// Returns whether narration was waiting at a note
function endNotePause() {
    if (!notePause) return false;
    clearTimeout(notePause.timer);
    notePause.stopSound();
    notePause = null;
    return true;
}

export { endNotePause as cancelNotePause };

function handlePlay(e) {
    if (e.target !== pageAudio()) return;
    endNotePause();
    scheduleNoteEnd();
    schedulePhraseEnd();
}

function handlePause(e) {
    if (e.target !== pageAudio()) return;
    clearTimeout(noteEndTimer);
    noteEndTimer = 0;
    clearTimeout(phraseEndTimer);
    if (pausingForNote) {
        pausingForNote = false;
        return;
    }
    endNotePause();
    // A moment's wait for a structure sound isn't the reader pausing
    if (pausedForSound()) return;
    // The reader paused while a note was read: stay with the note this time
    if (autoReturn) autoReturn.stop = true;
}

function noteOfReturn() {
    const origin = currentReturn();
    if (!origin) return null;
    return (origin.noteId && document.getElementById(origin.noteId))
        || noteFromDocument(document, new URL(window.location.href));
}

function currentReturn() {
    return history.state?.webbookNoteReturn || null;
}

// While the reader's Back to text shows, a book's own back links are hidden, so there's one
function showBackToText() {
    const button = document.getElementById('webbook-back-to-text');
    if (button) button.hidden = !currentReturn();
    if (button && !button.hidden) showShortcutHint(button, 'back-to-text');
    document.documentElement.classList.toggle('webbook-note-return', Boolean(currentReturn()));
    refreshCurrentEscape();
}

// The keys for Back to text work after any other link in the text too. There's no button for those,
// and nothing of the reader's own to return with: it's the browser's Back, which puts focus on the
// link (in-place-navigation.js).
function cameFromLink() {
    return Boolean(history.state?.webbookFromLink);
}

function goBack() {
    if (currentReturn()) return backToText();
    history.back();
}

function dismissReturn() {
    autoReturn = null;
    followQueue = [];
    clearPlaybackException();
    if (!currentReturn()) return;
    history.replaceState({ ...history.state, webbookNoteReturn: undefined }, '');
    showBackToText();
    lastNoteReturn = null;
}

async function backToText({ keepPlaying = false, continueNotes = false } = {}) {
    const stored = currentReturn();
    if (!stored) return false;
    const origin = keepPlaying ? { ...stored, autoplay: true } : stored;
    autoReturn = null;
    clearPlaybackException();
    // Narration went to a phrase's notes by itself: the next one, then back to the text
    if (continueNotes && followQueue.length && origin.autoplay) {
        const doc = new URL(origin.href).pathname === location.pathname ? document : await fetchPage(new URL(origin.href)).catch(() => null);
        const reference = doc?.querySelectorAll('main a[href]')[followQueue.shift()];
        const url = reference && new URL(reference.getAttribute('href'), origin.href);
        if (url) {
            openNote(url, { ...origin });
            return true;
        }
    }
    followQueue = [];
    clearLanding();
    await navigateTo(origin.href, { push: false, replace: true, moveFocus: true, scrollY: origin.scrollY,
        audioTime: origin.audioTime, autoplay: origin.autoplay, state: null, focusLink: origin.linkIndex,
        // Following a note leaves read aloud where it is; a glossary or bibliography entry moves it
        speechPosition: origin.noteId ? undefined : origin.speechPosition });
    lastNoteReturn = null;
    showBackToText();
    return true;
}

// A note visit has its own way out, even if the note is on the book's final page.
export function canReturnFromNote(structure) {
    const note = noteOfReturn();
    return Boolean(note && structure && (structure === note || structure.contains(note)));
}

function referencesInPhrase(elm) {
    return Array.from(elm.querySelectorAll('a[href]'));
}

function openPhraseNotes() {
    if (phraseReferences.length === 1) {
        goToNote(phraseReferences[0]);
        return true;
    }
    // A heading and a plain list of buttons, one for each note: standard controls, reached with Tab
    const heading = document.createElement('h2');
    heading.id = 'webbook-note-menu-heading';
    heading.textContent = 'Notes in this phrase';
    const list = document.createElement('ul');
    phraseMenu.replaceChildren(heading, list);
    phraseReferences.forEach((reference, index) => {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        const label = document.createElement('span');
        label.className = 'webbook-note-menu-label';
        label.textContent = `Note ${referenceLabel(reference)}`;
        const context = document.createElement('span');
        context.className = 'webbook-note-menu-context';
        context.textContent = referenceContext(reference);
        button.append(label, context);
        button.addEventListener('click', () => {
            phraseMenu.hidePopover();
            goToNote(reference);
        });
        item.append(button);
        list.append(item);
        if (!index) setTimeout(() => button.focus(), 0);
    });
    phraseMenu.showPopover();
    return true;
}

export async function handleNarratedPhrase(elm) {
    soundForNarratedPhrase(elm);
    // Narration moving on from the note it was sent to is handled by the return; the reader moving
    // narration on to the text ends it, but not reading on through the notes
    if (currentReturn() && !autoReturn && !elm.closest(`${NOTE_SELECTOR}, ${NOTES_SECTION_SELECTOR}`)) dismissReturn();
    const request = ++phraseRequest;
    phraseEnd = null;
    clearTimeout(phraseEndTimer);
    const candidates = referencesInPhrase(elm);
    const resolved = await Promise.all(candidates.map(reference => resolveNote(reference)));
    if (request !== phraseRequest) return;
    // Offer the note button for references in the phrase that resolve to a note.
    const references = candidates.filter((reference, index) => resolved[index]);
    const changed = references.length !== phraseReferences.length || references.some((ref, i) => ref !== phraseReferences[i]);
    phraseReferences = references;
    if (!references.length) return hidePhraseNotes();
    const end = cueEndOf(elm);
    if (end !== null) {
        phraseEnd = { elm, end };
        schedulePhraseEnd();
    }
    phraseButton.hidden = false;
    phraseButton.disabled = false;
    phraseButton.textContent = references.length === 1 ? `Note ${referenceLabel(references[0])}` : `Notes (${references.length})`;
    if (changed) status.textContent = `${phraseButton.textContent} available.`;
    showShortcutHint(phraseButton, 'go-to-phrase-note');
}

export function hidePhraseNotes() {
    endNotePause();
    phraseRequest++;
    phraseReferences = [];
    phraseEnd = null;
    clearTimeout(phraseEndTimer);
    if (phraseButton) { phraseButton.hidden = true; phraseButton.disabled = true; }
    if (status) status.textContent = '';
}

function buildUi() {
    const escapeContainer = document.getElementById('webbook-escape-container');
    phraseButton = document.createElement('button');
    phraseButton.id = 'webbook-note-phrase-btn';
    phraseButton.type = 'button';
    phraseButton.hidden = true;
    phraseButton.disabled = true;
    phraseButton.addEventListener('click', openPhraseNotes);
    status = document.createElement('span');
    status.id = 'webbook-note-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    phraseMenu = document.createElement('div');
    phraseMenu.id = 'webbook-note-menu';
    phraseMenu.className = 'webbook';
    phraseMenu.setAttribute('popover', 'auto');
    phraseMenu.setAttribute('aria-labelledby', 'webbook-note-menu-heading');
    // The popover closes itself on Escape or a click outside; focus goes back to the Note button
    phraseMenu.addEventListener('toggle', event => {
        if (event.newState === 'closed' && (!document.activeElement || document.activeElement === document.body || phraseMenu.contains(document.activeElement))) {
            phraseButton.focus({ preventScroll: true });
        }
    });
    escapeContainer?.append(status, phraseButton);

    const back = document.createElement('button');
    back.id = 'webbook-back-to-text';
    back.type = 'button';
    back.textContent = 'Back to text';
    back.hidden = true;
    back.addEventListener('click', backToText);
    document.body.append(phraseMenu);
    escapeContainer.append(back);
}

// The UI creates these settings itself, so books converted before they existed get them too
function buildSettings() {
    const fieldset = settingsSection('notes');
    if (!fieldset || document.getElementById('webbook-note-references-options')) return;
    const referencesRow = document.createElement('div');
    const referencesLabel = document.createElement('label');
    referencesLabel.htmlFor = 'webbook-note-references-options';
    referencesLabel.textContent = 'At a phrase with notes';
    const select = document.createElement('select');
    select.id = 'webbook-note-references-options';
    for (const [value, text] of [['button', 'Keep reading'], ['pause', 'Pause briefly'], ['follow', 'Go to the notes']]) {
        select.append(new Option(text, value));
    }
    select.value = referenceMode();
    select.addEventListener('change', () => {
        try { localStorage.setItem(REFERENCES_KEY, select.value); } catch { /* this session only */ }
        waitSoundToggle.disabled = select.value !== 'pause';
        if (notePause) {
            endNotePause();
            pageAudio()?.play().catch(() => {});
        }
        schedulePhraseEnd();
    });
    referencesRow.append(referencesLabel, select);

    const waitSoundRow = document.createElement('div');
    const waitSoundLabel = document.createElement('label');
    waitSoundLabel.htmlFor = 'webbook-note-wait-sound-toggle';
    waitSoundLabel.textContent = 'Play ticking sound while paused';
    const waitSoundToggle = document.createElement('input');
    waitSoundToggle.type = 'checkbox';
    waitSoundToggle.id = 'webbook-note-wait-sound-toggle';
    waitSoundToggle.checked = storedSetting(WAIT_SOUND_KEY, 'false') === 'true';
    waitSoundToggle.disabled = select.value !== 'pause';
    waitSoundToggle.addEventListener('change', () => {
        try { localStorage.setItem(WAIT_SOUND_KEY, String(waitSoundToggle.checked)); } catch { /* this session only */ }
        if (!waitSoundToggle.checked) notePause?.stopSound();
    });
    waitSoundRow.append(waitSoundLabel, waitSoundToggle);

    const returnRow = document.createElement('div');
    const returnLabel = document.createElement('label');
    returnLabel.htmlFor = 'webbook-note-auto-return-toggle';
    returnLabel.textContent = 'Go back to the text after a note';
    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.id = 'webbook-note-auto-return-toggle';
    toggle.checked = autoReturnEnabled();
    toggle.addEventListener('change', () => {
        try { localStorage.setItem(AUTO_RETURN_KEY, String(toggle.checked)); } catch { /* this session only */ }
        if (autoReturn) autoReturn.stop = !toggle.checked;
    });
    returnRow.append(returnLabel, toggle);

    appendSetting('notes', referencesRow);
    appendSetting('notes', waitSoundRow);
    appendSetting('notes', returnRow);
}

async function handleNoteClick(e, capturing) {
    if (e.defaultPrevented) return;
    const link = e.target instanceof Element ? e.target.closest('a[href]') : null;
    if (!link || link.closest('#webbook-note-menu')) return;
    // Opening a link in a new tab or window, or downloading it, leaves this page as it is
    if (e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey
        || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
    if (link.matches(BACKLINK_SELECTOR) && currentReturn()) {
        if (!capturing) return;
        e.preventDefault();
        backToText();
        return;
    }
    if (!link.closest('main')) {
        if (capturing && currentReturn()) dismissReturn();
        return;
    }
    const semantic = link.matches('.epubtype_noteref, [role="doc-noteref"]');
    const local = noteUrl(link);
    const here = new URL(location.href);
    // A place in this book: one with an #id, or another page as a whole
    const inBook = local && local.origin === here.origin
        && (local.hash || (local.pathname !== here.pathname && /\.html?$/i.test(local.pathname)))
        && local.pathname.slice(0, local.pathname.lastIndexOf('/')) === here.pathname.slice(0, here.pathname.lastIndexOf('/'));
    const localNote = inBook && local.pathname === here.pathname && noteFromDocument(document, local);
    const clearlyNote = semantic || Boolean(localNote);
    if (capturing) {
        clearLanding();
        // Where the reader is, before the player (between the two phases) moves narration to a
        // same-page link's place: a glossary or bibliography entry returns here
        pendingOrigin = inBook && !clearlyNote ? { link, record: returnRecord(link) } : null;
    }
    if (capturing !== clearlyNote) return;
    if (!inBook) {
        if (currentReturn()) dismissReturn();
        return;
    }
    if (clearlyNote) {
        e.preventDefault();
        if (currentReturn()) dismissReturn();
        goToNote(link);
        return;
    }
    // A plain link into another page of the book: a note there is only known once it's fetched.
    // A glossary or bibliography entry, here or there, gets Back to text too.
    e.preventDefault();
    const origin = pendingOrigin?.link === link ? pendingOrigin.record : returnRecord(link);
    pendingOrigin = null;
    if (currentReturn()) dismissReturn();
    if (await resolveNote(link)) goToNote(link);
    else if (link.matches(ENTRY_REFERENCE_SELECTOR) || await resolveEntry(link)) goToEntry(link, origin);
    else navigateTo(link.href, { state: { webbookFromLink: true }, followedLink: origin.linkIndex, leftAt: origin });
}

export function initNotesInPlace() {
    buildUi();
    buildSettings();
    // Its setting goes after the note settings, so after they're built
    initStructureSounds();
    // Note references are handled in the capture phase, so the player (which seeks narration to a
    // same-page link's target) and in-place navigation don't act on them too. Only links that are
    // clearly notes: other same-book links, which may or may not lead to a note on another page,
    // are left to the bubble phase, after the player has seen them (it keeps narration playing
    // when they lead elsewhere).
    document.addEventListener('click', e => handleNoteClick(e, true), { capture: true });
    document.addEventListener('click', e => handleNoteClick(e, false));
    // The audio element can arrive with a later page, so listen on the document
    document.addEventListener('timeupdate', handleTimeUpdate, { capture: true });
    document.addEventListener('play', handlePlay, { capture: true });
    document.addEventListener('pause', handlePause, { capture: true });
    for (const type of ['seeking', 'ended', 'emptied', 'error']) {
        document.addEventListener(type, event => {
            if (event.target === pageAudio()) endNotePause();
        }, { capture: true });
    }
    document.addEventListener('webbook:pageplacing', endNotePause);
    // Back or Forward leaves the place a reference led to
    window.addEventListener('popstate', clearLanding);
    window.addEventListener('pagehide', endNotePause);
    // A new speed or position moves the end of the note or phrase
    for (const type of ['ratechange', 'seeked']) {
        document.addEventListener(type, e => {
            if (e.target !== pageAudio()) return;
            scheduleNoteEnd();
            schedulePhraseEnd();
        }, { capture: true });
    }
    window.addEventListener('popstate', e => {
        endNotePause();
        autoReturn = null;
        followQueue = [];
        showBackToText();
        if (e.state?.webbookNoteReturn || !lastNoteReturn) return;
        const origin = lastNoteReturn;
        if (new URL(origin.href).pathname !== location.pathname) return;
        setTimeout(() => {
            scrollToReading(origin.scrollY);
            const reference = new URL(origin.href).hash
                ? document.getElementById(decodeURIComponent(new URL(origin.href).hash.slice(1))) : null;
            reference?.focus({ preventScroll: true });
            const audio = pageAudio();
            if (audio && typeof origin.audioTime === 'number') audio.currentTime = origin.audioTime;
            if (audio && origin.autoplay) audio.play().catch(() => {});
            lastNoteReturn = null;
        }, 0);
    });
    document.addEventListener('webbook:pagechange', showBackToText);
    // Skip past while narration reads a note it was sent to: back to the text, still playing, even
    // with "Go back to the text after a note" off. Skipping a note means leaving it, and after it
    // in the book is usually only the next note or chapter (user, 2026-11-10: narration stopped).
    document.addEventListener('webbook:skippast', e => {
        const structure = e.detail?.structure;
        if (!canReturnFromNote(structure)) return;
        e.preventDefault();
        backToText({ keepPlaying: true });
    });
    window.addEventListener('scroll', () => {
        if (!currentReturn() || autoReturn) return;
        const note = noteOfReturn();
        if (!note) return;
        const rect = (note.closest(NOTES_SECTION_SELECTOR) || note).getBoundingClientRect();
        if (readingEnd(rect) < -viewportLength() || readingStart(rect) > viewportLength() * 2) dismissReturn();
    }, { passive: true });
    registerAction({ id: 'go-to-phrase-note', label: 'Go to note in this phrase', group: 'Narration',
        defaultKeys: [{ code: 'KeyE', alt: true, shift: true }], run: openPhraseNotes, isAvailable: () => phraseReferences.length > 0 });
    registerAction({ id: 'back-to-text', label: 'Back to text', group: 'Navigation',
        defaultKeys: [{ code: 'Backspace', alt: true, shift: true }], run: goBack, isAvailable: () => Boolean(currentReturn()) || cameFromLink() });
    showBackToText();
}

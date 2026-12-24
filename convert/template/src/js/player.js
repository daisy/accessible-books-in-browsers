import { cacheCueElements, cueForElement, cueNeedsTime, elmForCue } from './cue-selector.js';
import { highlightElm, clearNarrationHighlight, syncPositionUrl, seekToHashTarget, lastNarratedElement, settlePositionUrlPlacement, highlightedElement, keepHighlightInView } from './narration-position.js';
import { recordResumePosition, applyResumeAudioTimeIfMatching } from './resume-position.js';
import { showCaptionForCue, refreshCaptionItemsFromTrack, canStepCaption, stepCaption } from './caption-mode.js';
import { handleEscapableStructure, hideEscape } from './escapability.js';
import { handleCuePlayability, restoreSkipMute, cancelSkipPreroll, canPlay, allNarrationSkipped } from './skippability.js';
import { playOrOfferToContinue } from './continue-playing.js';
import { requestAutoplayForForwardSpineLink, requestAutoplayForLink, clearAutoplayRequest, consumeAutoplayRequest, normalizeAutoplayUrl } from './autoplay.js';
import { consumePageEntry, adjacentPageLink, stepAcrossPageBoundary } from './page-entry.js';
import { registerAction, announceReaderAction } from './reader-actions.js';
import { handleNarratedPhrase, hidePhraseNotes } from './notes-in-place.js';
import { initBookTimeline, hasBookTimeline, resetBookTimeline, updateBookTimeline, enhanceBookTimeline, showTimelineValue, stepFromAssistiveTechnology, seekBookTime, handleBookTimelineKeydown, announceTimeLeft, canAnnounceTimeLeft, formatTime } from './book-timeline.js';
import { pageAudio } from './dom-utils.js';
import { startsReadingFrom } from './contents-autoplay.js';
import { watchNarrationLoading, watchTimingLoading, playAfterFailure } from './narration-loading.js';
import { SPEECH_PAGE_MARKER, canStepSpeech, followSpeechLink, highlightCurrentSpeechPiece, initSpeechPlayer, isMacFirefox, isSpeechPiece, pauseSpeech, playSpeech, playSpeechAt, playSpeechFromHere, resetSpeechPage, setSpeechHash, speechAvailable, speechPlaying, startSpeechPage, stepSpeech } from './speech-player.js';

const PLAY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true"><polygon points="5,3 19,12 5,21"/></svg>`;
const PAUSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true"><rect x="5" y="3" width="4" height="18"/><rect x="15" y="3" width="4" height="18"/></svg>`;

// The audio element and the controls are set up once. Everything tied to a page's narration (its
// timing track, where to start, whether to keep playing) is set up again by startPlayerForPage for
// each page, whether it arrived by a page load or was loaded in place by in-place-navigation.js.
// Keeping one audio element across pages is what lets narration carry on from one page to the next:
// browsers that block audio on a newly loaded page still let an element that's already playing go on.
let audio = null;
let metadataTrack = null;
let trackEl = null;
let shouldAutoplayThisPage = false;
let startsPartway = false;
let returnToTime = null;
let controlsReady = false;
let speechControls = false;
const ui = {};

export function initPlayer() {
    keepHighlightInView();
    initSpeechPlayer(updateSpeechControls);
    registerAction({ id: 'play-pause', label: 'Play or pause', group: 'Narration',
        defaultKeys: [{ code: 'Backslash' }], run: togglePlayback, isAvailable: () => Boolean(metadataTrack) || speechAvailable() });
    for (const [id, label, code, delta] of [
        ['previous-phrase', 'Previous phrase', 'BracketLeft', -1],
        ['next-phrase', 'Next phrase', 'BracketRight', 1]
    ]) {
        registerAction({ id, label, group: 'Narration', defaultKeys: [{ code }],
            run: () => stepPhrase(delta),
            isAvailable: () => {
                if (speechAvailable()) return canStepSpeech(delta);
                const cues = pageCues();
                if (!cues.length) return canStepCaption(delta);
                return Boolean(cues.length && (playableCueIndex(cues, cueIndexAtOrBefore(audio.currentTime, cues), delta) >= 0 || adjacentPageLink(delta)));
            } });
    }
    // Alt+Shift+P (position): free in the screen readers and browsers checked, see the README
    registerAction({ id: 'go-to-narration', label: 'Go to narration position', group: 'Narration',
        defaultKeys: [{ code: 'KeyP', alt: true, shift: true }],
        run: goToNarrationPosition,
        isAvailable: () => Boolean(narrationPositionElement())
            && document.querySelector('main')?.getAttribute('aria-hidden') !== 'true' });
    // Alt+Shift+R (read from here): the other way round, narration starts where the reader is
    registerAction({ id: 'play-from-here', label: 'Play from here', group: 'Narration',
        defaultKeys: [{ code: 'KeyR', alt: true, shift: true }],
        run: playFromHere, isAvailable: () => speechAvailable() || pageCues().length > 0 });
    // Alt+Shift+L (left): free in the screen readers and browsers checked, see .claude/TODOS.md
    registerAction({ id: 'announce-time-left', label: 'Announce time left', group: 'Narration',
        defaultKeys: [{ code: 'KeyL', alt: true, shift: true }],
        run: announceTimeLeft, isAvailable: canAnnounceTimeLeft });
    initDocumentListeners();
    startPlayerForPage();
    initBookTimeline({
        ui,
        getAudio: () => audio,
        updatePhraseButtons,
        onReady: () => {
            if (!ui.seekRange) return;
            enhanceBookTimeline();
            resetTimeline();
        }
    });
}

// audioTime: the exact position to return to, when going back to a page loaded in place
export function startPlayerForPage({ audioTime } = {}) {
    resetSpeechPage();
    speechControls = false;
    returnToTime = typeof audioTime === 'number' ? audioTime : null;
    shouldAutoplayThisPage = consumeAutoplayRequest();
    startsPartway = Boolean(window.location.hash) || consumePageEntry() !== null;
    phraseStepper = null;
    metadataTrack = null;
    trackEl = null;

    const thisPageAudio = pageAudio();
    if (thisPageAudio && thisPageAudio !== audio) {
        audio = thisPageAudio;
        initAudioElement();
    }
    const controls = document.querySelectorAll('#webbook-narration-position, #webbook-audio-controls');
    if (audio) {
        applyStoredPlaybackRate();
        if (!controlsReady) initControls();
        resetTimeline();
    }

    const hasAudioSource = Boolean(thisPageAudio?.getAttribute('src') || thisPageAudio?.querySelector('source[src]'));
    updateSpeechNotice(hasAudioSource);
    if (!hasAudioSource) {
        controls.forEach(group => group.setAttribute('hidden', ''));
        speechControls = true;
        startSpeechPage(shouldAutoplayThisPage);
        return;
    }
    controls.forEach(group => group.removeAttribute('hidden'));

    trackEl = audio.querySelector('track');
    if (!trackEl) return;
    watchTimingLoading(trackEl);
    metadataTrack = trackEl.track || audio.textTracks?.[0];
    if (!metadataTrack) return;
    // A track added after load isn't always turned on by its default attribute
    if (metadataTrack.mode === 'disabled') metadataTrack.mode = 'hidden';
    metadataTrack.addEventListener('cuechange', handleCueChange);
    phraseStepper = stepPhraseOnPage;

    if (trackEl.readyState >= 2) {
        handleTrackReady();
    } else {
        const pageTrackEl = trackEl;
        pageTrackEl.addEventListener('load', () => {
            if (pageTrackEl === trackEl) handleTrackReady();
        }, { once: true });
    }

    // Keep playing after arriving from a page that was playing. play() rather than the autoplay
    // attribute, which is ignored once the audio has loaded, and a cached page loads it before
    // this runs.
    if (shouldAutoplayThisPage && !startsPartway) playOrOfferToContinue(audio);
    updatePhraseButtons();
}

function initAudioElement() {
    watchNarrationLoading(audio);
    audio.addEventListener('play', updatePlayPause);
    // Native controls, media keys and note playback also start this element.
    audio.addEventListener('play', explainExcludedPage);
    audio.addEventListener('pause', updatePlayPause);
    audio.addEventListener('playing', catchUpHighlight);
    audio.addEventListener('loadedmetadata', setSeekMax);
    audio.addEventListener('ratechange', () => updateTimelineFromAudio(true));
    audio.addEventListener('timeupdate', () => {
        restoreSkipMute(audio);
        if (ui.seekRange && !ui.seeking) {
            updateTimelineFromAudio();
        }
    });
    // Anything can move the audio (caption mode, resume, a hash link, skipping), so the phrase
    // buttons always work from where the audio is rather than from the last phrase they stepped to
    audio.addEventListener('seeked', updatePhraseButtons);
    // Seeking within the same cue does not fire cuechange. A note's playback exception
    // may have been cleared since it started, so check it again at the new position.
    audio.addEventListener('seeked', () => {
        const cues = pageCues();
        const index = cues.findIndex(cue => cue.startTime <= audio.currentTime && audio.currentTime < cue.endTime);
        const cue = cues[index];
        const elm = cue && elmForCue(cue);
        if (elm) handleCuePlayability(elm, audio, metadataTrack, index, cue);
    });
    // Narration moving on, or the reader seeking it, supersedes a place focused while paused
    audio.addEventListener('play', () => { placeWhilePaused = null; });
    audio.addEventListener('seeking', () => { placeWhilePaused = null; });
    audio.addEventListener('ended', () => {
        cancelSkipPreroll(audio);
        clearNarrationHighlight();
        updatePlayPause();
        const next = document.querySelector('#webbook-spine-nav a[rel=next][href]');
        if (next) {
            requestAutoplayForForwardSpineLink(next);
            next.click();
        }
    });
}

function applyStoredPlaybackRate() {
    let percent = 100;
    try { percent = Number(localStorage.getItem('webbook-rate')) || 100; } catch {}
    audio.playbackRate = Math.max(50, Math.min(200, percent)) / 100;
}

function initControls() {
    controlsReady = true;
    ui.previousPhraseBtn = document.querySelector('#webbook-previous-phrase');
    ui.playPauseBtn = document.querySelector('#webbook-audio-playpause');
    ui.nextPhraseBtn = document.querySelector('#webbook-next-phrase');
    ui.seekRange = document.querySelector('#webbook-seek');
    ui.timeDisplay = document.querySelector('#webbook-time');
    ui.seeking = false;

    ui.playPauseBtn?.addEventListener('click', togglePlayback);
    if (ui.seekRange) {
        ui.seekRange.addEventListener('pointerdown', () => { ui.seeking = true; });
        // After the change event that ends a drag; a press that didn't move the thumb fires none
        ui.seekRange.addEventListener('pointerup', () => setTimeout(() => {
            if (!ui.seeking) return;
            ui.seeking = false;
            updateTimelineFromAudio();
        }, 0));
        ui.seekRange.addEventListener('pointercancel', () => {
            ui.seeking = false;
            updateTimelineFromAudio();
        });
        ui.seekRange.addEventListener('input', () => {
            if (hasBookTimeline()) {
                if (ui.seeking) showTimelineValue(Number(ui.seekRange.value));
                else stepFromAssistiveTechnology();
                return;
            }
            cancelSkipPreroll(audio);
            audio.currentTime = ui.seekRange.value;
            setSeekValueText(ui.seekRange.value);
            updatePhraseButtons();
        });
        ui.seekRange.addEventListener('change', () => {
            if (!hasBookTimeline() || !ui.seeking) return;
            const wasPlaying = Boolean(audio && !audio.paused && !audio.ended);
            ui.seeking = false;
            seekBookTime(Number(ui.seekRange.value), wasPlaying);
        });
        ui.seekRange.addEventListener('keydown', handleBookTimelineKeydown);
    }
    ui.previousPhraseBtn?.addEventListener('click', () => stepPhrase(-1));
    ui.nextPhraseBtn?.addEventListener('click', () => stepPhrase(1));
    if (hasBookTimeline()) enhanceBookTimeline();
}

// Registered at load, before in-place-navigation.js takes over link clicks, so these see them first
function initDocumentListeners() {
    trackReaderFocus();
    // Following a link moves narration with it: a link within this page seeks the audio, and a
    // link to another page of the book during playback keeps playing there
    document.addEventListener('click', e => {
        if (e.defaultPrevented || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        const link = e.target instanceof Element ? e.target.closest('a[href]') : null;
        if (!link || (link.target && link.target !== '_self')) return;
        let url;
        try { url = new URL(link.href, window.location.href); } catch { return; }
        if (url.origin !== window.location.origin) return;
        const samePage = normalizeAutoplayUrl(url.href) === normalizeAutoplayUrl(window.location.href);
        // A contents entry, when the reader asked for going to one to start reading
        // (contents-autoplay.js): on this page, at once, while the click still counts as the
        // reader's for the browser; on another, when it arrives
        const startReading = startsReadingFrom(link);
        if (speechControls) {
            if (url.hash && samePage) followSpeechLink(url.hash);
            if (startReading && samePage) playSpeech();
            else if (!samePage && (startReading || (speechPlaying() && !link.matches('#webbook-spine-nav a[rel=prev]')))) {
                requestAutoplayForLink(link);
            }
            return;
        }
        if (!audio) return;
        const playing = !audio.paused && !audio.ended;

        if (samePage) {
            // A link to the hash the URL already has fires no hashchange, so seek here as well
            if (url.hash) seekToHash(url.hash);
            if (startReading && !playing) audio.play().catch(() => {});
        } else if (startReading) {
            requestAutoplayForLink(link);
        } else if (link.matches('#webbook-spine-nav a[rel=next]')) {
            if (playing) {
                requestAutoplayForForwardSpineLink(link);
            } else if (!audio.ended) {
                // Not when the audio has ended: that is the page finishing, and its 'ended'
                // handler has just asked for the next page to keep playing
                clearAutoplayRequest();
            }
        } else if (link.matches('#webbook-spine-nav a')) {
            // the previous link doesn't keep playing
        } else if (playing) {
            requestAutoplayForLink(link);
        }
    });
    // Back/forward between positions on this page
    window.addEventListener('hashchange', () => {
        if (speechControls) setSpeechHash(window.location.hash);
        else seekToHash(window.location.hash);
    });
}

function resetTimeline() {
    if (ui.seekRange) {
        if (hasBookTimeline()) {
            resetBookTimeline();
        } else {
            ui.seekRange.value = 0;
            ui.seekRange.max = isFinite(audio.duration) ? audio.duration : 0;
            setSeekValueText(0);
        }
    }
    if (ui.timeDisplay && !hasBookTimeline()) ui.timeDisplay.textContent = formatTime(0);
    updatePlayPause();
}

function setSeekValueText(time) {
    if (!ui.seekRange) return;
    const numericTime = typeof time === 'number' ? time : parseFloat(String(time));
    ui.seekRange.setAttribute('aria-valuetext', formatTime(Number.isFinite(numericTime) ? numericTime : 0));
}

function updateTimelineFromAudio(forceSpoken = false) {
    if (!ui.seekRange || !audio) return;
    if (hasBookTimeline()) {
        updateBookTimeline(forceSpoken);
        return;
    }
    ui.seekRange.value = audio.currentTime;
    setSeekValueText(audio.currentTime);
    if (ui.timeDisplay) ui.timeDisplay.textContent = formatTime(audio.currentTime);
}

function setSeekMax() {
    if (ui.seekRange && !hasBookTimeline() && isFinite(audio.duration)) ui.seekRange.max = audio.duration;
}

function updatePlayPause() {
    if (!ui.playPauseBtn || (!speechControls && !audio)) return;
    const paused = speechControls ? !speechPlaying() : audio.paused || audio.ended;
    ui.playPauseBtn.innerHTML = paused ? PLAY_SVG : PAUSE_SVG;
    ui.playPauseBtn.title = paused ? 'Play' : 'Pause';
    ui.playPauseBtn.setAttribute('aria-label', paused ? 'Play' : 'Pause');
}

function updateSpeechNotice(hasAudioSource) {
    if (!isMacFirefox()) return;
    const show = !hasAudioSource && Boolean(document.head.querySelector(SPEECH_PAGE_MARKER));
    const existing = document.getElementById('webbook-speech-notice');
    if (existing) {
        existing.hidden = !show;
        return;
    }
    const body = document.querySelector('#webbook-info .webbook-info-body');
    if (!show || !body) return;
    const notice = document.createElement('p');
    notice.id = 'webbook-speech-notice';
    // Why: speech popped and stopped unexpectedly in Firefox on macOS
    notice.textContent = 'Read aloud isn’t available in Firefox on Mac. Use Safari or Chrome.';
    body.prepend(notice);
}

function updateSpeechControls() {
    if (!speechControls) return;
    const available = speechAvailable();
    if (available && !controlsReady) initControls();
    const group = document.querySelector('#webbook-audio-controls');
    group?.toggleAttribute('hidden', !available);
    if (available) {
        updatePlayPause();
        updatePhraseButtons();
    }
    document.dispatchEvent(new document.defaultView.Event('webbook:speechstatechange'));
}

function togglePlayback() {
    if (speechAvailable()) {
        if (speechPlaying()) pauseSpeech();
        else {
            const place = takePlaceWhilePaused();
            if (!place || !playSpeechAt(place.node, place.offset)) playSpeech();
        }
        return;
    }
    if (!metadataTrack) return;
    if (audio.paused || audio.ended) {
        if (explainExcludedPage()) return;
        startFromReaderFocus();
        if (!playAfterFailure(audio)) playOrOfferToContinue(audio);
    }
    else audio.pause();
}

function explainExcludedPage() {
    if (!allNarrationSkipped(metadataTrack)) return false;
    cancelSkipPreroll(audio);
    audio.pause();
    announceReaderAction('All narrated content on this page is being skipped. Check the skip settings in Narration.');
    return true;
}

// Where the reader moved to in the text while narration was paused: text they selected (a
// double-click, a press and hold on a phone, Shift and the arrow keys), Tab to a heading, a click on
// a phrase, a screen reader's cursor. Play starts there instead of where narration stopped, for
// recorded narration and device read-aloud alike. Whichever came last counts. Scrolling doesn't
// count, nor focus the reader moves itself (placing a bookmark, a page load).
let placeWhilePaused = null;
let lastUserInput = 0;
const USER_FOCUS_WINDOW = 1000;

function narrationPaused() {
    if (speechAvailable()) return !speechPlaying();
    return Boolean(audio) && (audio.paused || audio.ended);
}

function trackReaderFocus() {
    for (const type of ['keydown', 'pointerdown']) {
        document.addEventListener(type, () => { lastUserInput = Date.now(); }, { capture: true });
    }
    document.addEventListener('focusin', e => {
        if (!narrationPaused() || !(e.target instanceof Element)) return;
        if (!document.querySelector('main')?.contains(e.target)) return;
        // A screen reader's cursor brings focus to a phrase without any key reaching the page
        const userMoved = Date.now() - lastUserInput < USER_FOCUS_WINDOW
            || isSpeechPiece(e.target)
            || pageCues().some(cue => elmForCue(cue) === e.target);
        if (userMoved) placeWhilePaused = { node: e.target, offset: 0 };
    });
    // A selection in the book's text. Only a selection with something in it: a click collapses
    // the selection, and the focus it brings is what counts then.
    document.addEventListener('selectionchange', () => {
        if (!narrationPaused()) return;
        const selection = window.getSelection?.();
        if (!selection?.rangeCount || selection.isCollapsed) return;
        const range = selection.getRangeAt(0);
        if (!document.querySelector('main')?.contains(range.startContainer)) return;
        placeWhilePaused = { node: range.startContainer, offset: range.startOffset };
    });
}

function takePlaceWhilePaused() {
    const place = placeWhilePaused;
    placeWhilePaused = null;
    return place?.node.isConnected ? place : null;
}

function startFromReaderFocus() {
    const place = takePlaceWhilePaused();
    if (!place) return;
    const target = place.node.nodeType === Node.ELEMENT_NODE ? place.node : place.node.parentElement;
    if (!target) return;
    const cues = pageCues();
    const cue = cueForReaderElement(cues, target);
    const current = cues[cueIndexAtOrBefore(audio.currentTime, cues)];
    if (cue && cue !== current) seekToCue(cue);
}

// The phrase for a focused element: the phrase itself or one it holds; for something with no
// narration of its own (a heading's link icon), its heading or block, else the next phrase after it
function cueForReaderElement(cues, target) {
    const block = target.closest('h1, h2, h3, h4, h5, h6, [role="heading"], p, li, td, th, dt, dd, figcaption, caption') ?? target;
    return cueForElement(cues, target) ?? cueForElement(cues, block)
        ?? cues.find(cue => {
            const elm = elmForCue(cue);
            return elm && Boolean(target.compareDocumentPosition(elm) & Node.DOCUMENT_POSITION_FOLLOWING);
        }) ?? null;
}

function pageCues() {
    return Array.from(metadataTrack?.cues || []);
}

function updatePhraseButtons() {
    if (speechAvailable()) {
        if (ui.previousPhraseBtn) ui.previousPhraseBtn.disabled = !canStepSpeech(-1);
        if (ui.nextPhraseBtn) ui.nextPhraseBtn.disabled = !canStepSpeech(1);
        return;
    }
    if (!metadataTrack) return;
    const cues = pageCues();
    const currentIdx = cueIndexAtOrBefore(audio.currentTime, cues);
    if (ui.previousPhraseBtn) {
        ui.previousPhraseBtn.disabled = playableCueIndex(cues, currentIdx, -1) < 0 && !adjacentPageLink(-1);
    }
    if (ui.nextPhraseBtn) {
        ui.nextPhraseBtn.disabled = playableCueIndex(cues, currentIdx, 1) < 0 && !adjacentPageLink(1);
    }
}

// The next phrase in the given direction that isn't skipped by the reader's skip settings.
// Landing on a skipped one would let skipping carry playback straight back past it.
function playableCueIndex(cues, fromIdx, delta) {
    for (let i = fromIdx + delta; i >= 0 && i < cues.length; i += delta) {
        const elm = elmForCue(cues[i]);
        if (!elm || canPlay(elm)) return i;
    }
    return -1;
}

// Previous/next phrase, continuing onto the neighboring page past either end of this one
function stepPhraseOnPage(delta) {
    const cues = pageCues();
    if (!cues.length) return false;

    const idx = playableCueIndex(cues, cueIndexAtOrBefore(audio.currentTime, cues), delta);
    if (idx < 0) return stepAcrossPageBoundary(delta);

    seekToCue(cues[idx]);
    return true;
}

function seekToCue(cue) {
    cancelSkipPreroll(audio);
    audio.currentTime = cue.startTime;
    updatePhraseButtons();
    // Shown now rather than on cuechange, which a paused element may not fire
    const elm = elmForCue(cue);
    if (elm) highlightElm(elm);
    showCaptionForCue(cue, metadataTrack);
}

// The phrase narration last reached, or, before it has played, the one at the audio's position
function narrationPositionElement() {
    const cues = pageCues();
    const idx = cues.length ? Math.max(0, cueIndexAtOrBefore(audio.currentTime, cues)) : -1;
    return lastNarratedElement() ?? (idx >= 0 ? elmForCue(cues[idx]) : null);
}

// Screen readers don't follow the highlight, so after pausing they pick up wherever their cursor
// last was. This moves focus, and with it the screen reader, to the phrase.
function goToNarrationPosition() {
    const elm = narrationPositionElement();
    if (!elm) return;
    if (speechAvailable()) highlightCurrentSpeechPiece();
    else highlightElm(elm);
    if (!elm.matches('a[href], button, input, select, textarea, [tabindex]')) elm.setAttribute('tabindex', '-1');
    elm.focus({ preventScroll: true });
}

// The phrase the reader is at: the one holding focus (a screen reader's cursor brings focus with it
// onto the phrases, which are focusable for this), else the one at the start of a text selection
function cueAtReader(cues) {
    const focused = document.activeElement;
    if (focused && focused !== document.body && document.querySelector('main')?.contains(focused)) {
        const match = cueForReaderElement(cues, focused);
        if (match) return match;
    }
    const located = cues.map(cue => ({ cue, elm: elmForCue(cue) })).filter(({ elm }) => elm);
    const selection = window.getSelection?.();
    if (selection && selection.rangeCount && !selection.isCollapsed) {
        const node = selection.getRangeAt(0).startContainer;
        const match = located.find(({ elm }) => elm.contains(node))
            ?? located.find(({ elm }) => node.compareDocumentPosition(elm) & Node.DOCUMENT_POSITION_FOLLOWING);
        if (match) return match.cue;
    }
    return null;
}

function playFromHere() {
    placeWhilePaused = null;
    if (speechAvailable()) return playSpeechFromHere();
    const cue = cueAtReader(pageCues());
    if (cue) seekToCue(cue);
    playOrOfferToContinue(audio);
}

// So that a screen reader's cursor, moving through the text, brings keyboard focus with it, and
// Play from here knows where it is. tabindex -1 keeps them out of the Tab order.
function makePhrasesFocusable() {
    for (const cue of pageCues()) {
        const elm = elmForCue(cue);
        if (elm && !elm.matches('a[href], button, input, select, textarea, [tabindex]')) elm.setAttribute('tabindex', '-1');
    }
}

function cueIndexAtOrBefore(time, cues) {
    for (let i = 0; i < cues.length; i++) {
        if (cues[i].startTime <= time && cues[i].endTime > time) return i;
        if (cues[i].startTime > time) return i - 1;
    }
    return cues.length - 1;
}

function handleTrackReady() {
    // Refined selectors use paths through the publication DOM. Resolve all of them before any
    // feature adds focus hooks, buttons or wrappers inside the text.
    cacheCueElements(metadataTrack);
    refreshCaptionItemsFromTrack(metadataTrack);
    makePhrasesFocusable();
    seekToHashTarget(audio, metadataTrack, window.location.hash, { place: returnToTime === null });
    applyResumeAudioTimeIfMatching(audio);
    seekToPageEntry();
    // The URL's #id only gives the start of the phrase
    if (returnToTime !== null) {
        audio.currentTime = returnToTime;
        returnToTime = null;
    } else {
        settlePositionUrlPlacement();
    }
    updatePhraseButtons();
    // Started here rather than with the autoplay attribute, so a page opened partway through
    // doesn't play its first moments before seeking there
    if ((shouldAutoplayThisPage || !audio.paused) && explainExcludedPage()) {
        document.dispatchEvent(new CustomEvent('webbook:playerready'));
        return;
    }
    if (shouldAutoplayThisPage && startsPartway) playOrOfferToContinue(audio);
    catchUpHighlight();
    document.dispatchEvent(new CustomEvent('webbook:playerready'));
}

// A page's first phrase starts at 0, so its cue is active as soon as the track loads. Safari on iOS
// can fire that cuechange before the cue elements are cached (handleCueChange then finds no
// element), and doesn't fire it again when playback starts: Amar Bangla's first heading played
// without its highlight (user, 2026-11-10, iPhone). While playing, a cue that's active without its
// phrase highlighted is handled as if it had just changed.
function catchUpHighlight() {
    if (!audio || audio.paused || !metadataTrack) return;
    const cue = Array.from(metadataTrack.activeCues || []).pop();
    const elm = cue ? elmForCue(cue) : null;
    if (elm && elm !== highlightedElement()) handleCueChange({ target: metadataTrack });
}

// Arriving from a phrase step across the page boundary
function seekToPageEntry() {
    const entry = consumePageEntry();
    if (!entry) return;
    const cues = pageCues();
    const idx = entry === 'last'
        ? playableCueIndex(cues, cues.length, -1)
        : playableCueIndex(cues, -1, 1);
    if (idx >= 0) seekToCue(cues[idx]);
}

function seekToHash(hash) {
    if (!metadataTrack) return;
    cancelSkipPreroll(audio);
    if (seekToHashTarget(audio, metadataTrack, hash)) updatePhraseButtons();
}

// VTT cue-driven narration highlight
function handleCueChange(e) {
    const track = e.target;
    // A track from a page that has since been replaced
    if (track !== metadataTrack) return;
    restoreSkipMute(audio);
    const activeCues = Array.from(track.activeCues || []);
    if (activeCues.length > 0) {
        const cue = activeCues[activeCues.length - 1];
        const activeCueIdx = Array.from(track.cues || []).indexOf(cue);
        updatePhraseButtons();
        const elm = elmForCue(cue);
        if (!elm) return;
        if (!handleCuePlayability(elm, audio, track, activeCueIdx, cue)) return;
        highlightElm(elm);
        syncPositionUrl(elm, cueNeedsTime(cue, elm) ? cue.startTime : undefined);
        recordResumePosition(elm, audio);
        showCaptionForCue(cue, track);
        handleEscapableStructure(elm, track, activeCueIdx);
        handleNarratedPhrase(elm);
    } else {
        clearNarrationHighlight();
        hideEscape();
        hidePhraseNotes();
        updatePhraseButtons();
    }
}

let phraseStepper = null;

// Phrase keys and caption arrows share navigation, including captions without narration.
export function stepPhrase(delta) {
    // Stepping moves the place narration starts from: an earlier selection no longer counts
    placeWhilePaused = null;
    if (speechAvailable()) return stepSpeech(delta);
    return phraseStepper ? phraseStepper(delta) : stepCaption(delta);
}

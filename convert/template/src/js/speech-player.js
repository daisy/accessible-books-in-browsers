import { requestAutoplayForForwardSpineLink } from './autoplay.js';
import { clearNarrationHighlight, highlightRanges, rangeBounds, readingLine } from './narration-position.js';
import { readingEnd } from './reading-axis.js';
import { announceReaderAction } from './reader-actions.js';
import { canPlay } from './skippability.js';
import { collectSpeechPieces, speechPageLanguage } from './speech-text.js';
import { initSpokenObjects, spokenObjects } from './spoken-objects.js';
import { playSpeechStructureSounds } from './structure-sounds.js';
import { isContentsPage } from './dom-utils.js';

export const SPEECH_PAGE_MARKER = 'meta[name="webbook-narration"][content="none"]';

const START_TIMEOUT_MS = 8000;
const FINISH_MARGIN_MS = 10000;
const SLOW_CHARACTER_MS = 250;
const LIST_ITEM_PAUSE_MS = 450;

let engine, onChange;
let page = null;
let utterance = null;
let speechTimer;
// Safari finishes a cancel after cancel() returns, and sends its end event to the utterance spoken
// right after it, as if that had finished too: a phrase step then skipped a phrase. So after a
// cancel, the next utterance starts once the engine has settled.
const AFTER_CANCEL_MS = 60;
let pendingSpeak;
let canceledAt = -Infinity;
let transition = null;
let scrollFrame = 0;

export function isMacFirefox() {
    const userAgent = window.navigator.userAgent;
    return /\bMacintosh\b/.test(userAgent) && /\bFirefox\//.test(userAgent);
}

export function initSpeechPlayer(onStateChange) {
    // Firefox on macOS can pop or stall during speech (Mozilla bugs 2057741 and 2081197).
    if (isMacFirefox()) return;
    if (typeof window.SpeechSynthesisUtterance !== 'function' || !window.speechSynthesis) return;
    engine = window.speechSynthesis;
    onChange = onStateChange;
    initSpokenObjects(() => refreshPage());
    engine.addEventListener('voiceschanged', () => refreshPage());
    document.addEventListener('webbook:layoutchange', () => refreshPage());
    document.addEventListener('webbook:skippabilitychange', () => refreshPage());
    document.addEventListener('webbook:captionmodechange', () => refreshPage());
    document.addEventListener('pointerdown', rememberPointer, { capture: true });
    window.addEventListener('scroll', () => {
        if (!speechAvailable() || page.current || scrollFrame) return;
        scrollFrame = window.requestAnimationFrame(() => {
            scrollFrame = 0;
            if (speechAvailable() && !page.current) onChange();
        });
    }, { passive: true });
    window.addEventListener('pagehide', () => {
        if (!page) return;
        page.autoplay = false;
        page.leaving = false;
        pauseSpeech();
    });
}

export function startSpeechPage(autoplay) {
    const main = document.querySelector('main');
    if (!engine || !main || !document.head.querySelector(SPEECH_PAGE_MARKER)) return;
    page = {
        main, autoplay, leaving: false, hash: window.location.hash, pointer: null,
        language: speechPageLanguage(main), pieces: [], current: null, lastSpokenElement: null
    };
    refreshPage();
}

export function stopSpeechForNavigation() {
    if (!page) return;
    page.leaving = true;
    page.autoplay = false;
    pauseSpeech();
}

export function resetSpeechPage() {
    if (!page) return;
    stopSpeechForNavigation();
    page = null;
}

function primaryLanguage(lang) {
    return lang?.toLowerCase().split('-')[0];
}

function localVoiceFor(voices, lang) {
    const primary = primaryLanguage(lang);
    if (!primary) return null;
    const matches = voices.filter(voice => voice.localService === true && primaryLanguage(voice.lang) === primary);
    return matches.find(voice => voice.default) ?? matches[0] ?? null;
}

function refreshPage() {
    if (!page || page.leaving) return;
    const voices = engine.getVoices();
    const hasPageVoice = localVoiceFor(voices, page.language);
    const captionMode = page.main.getAttribute('aria-hidden') === 'true';
    const previous = page.current;
    const collected = hasPageVoice && !captionMode ? collectSpeechPieces(page.main, canPlay, spokenObjects()) : [];
    const voicesByLanguage = new Map();
    page.pieces = collected.filter(piece => {
        if (!voicesByLanguage.has(piece.lang)) voicesByLanguage.set(piece.lang, localVoiceFor(voices, piece.lang));
        return voicesByLanguage.get(piece.lang) !== null;
    });
    if (previous) {
        const start = previous.ranges[0];
        const replacement = page.pieces.find(piece => piece.text === previous.text && piece.lang === previous.lang
            && piece.ranges.length === previous.ranges.length
            && piece.ranges.every((range, i) => sameRange(range, previous.ranges[i])));
        if (replacement) {
            page.current = replacement;
        } else {
            const wasSpeaking = speechPlaying();
            pauseSpeech();
            clearNarrationHighlight();
            page.current = captionMode ? previous : pieceAtPoint(start.startContainer, start.startOffset);
            if (wasSpeaking && page.current && !captionMode) speakPiece(page.current);
        }
    }

    for (const { element } of page.pieces) {
        if (!element.matches('a[href], button, input, select, textarea, [tabindex]')) element.setAttribute('tabindex', '-1');
    }
    onChange();
    if (page.autoplay && (captionMode || voices.length)) {
        const arriving = page;
        // In-place navigation places the reader after initializing the page's player.
        queueMicrotask(() => {
            if (page !== arriving || !page.autoplay || page.leaving) return;
            page.autoplay = false;
            if (page.pieces.length) speakPiece(page.current ?? pieceAtHash() ?? page.pieces[0]);
            else if (hasPageVoice && !captionMode) finishPage();
        });
    }
}

function sameRange(first, second) {
    return first.startContainer === second.startContainer && first.startOffset === second.startOffset
        && first.endContainer === second.endContainer && first.endOffset === second.endOffset;
}

export function speechAvailable() {
    return Boolean(page?.pieces.length);
}

export function speechPlaying() {
    return utterance !== null || transition !== null;
}

export function pauseSpeech() {
    if (!speechPlaying()) return false;
    if (transition) {
        if (transition.advanceOnPause) page.current = followingPiece() ?? page.current;
        clearTransition();
    } else {
        // A canceled utterance can still deliver end and error events.
        clearUtterance({ cancel: true });
    }
    onChange();
    return true;
}

export function playSpeech() {
    if (!speechAvailable() || page.leaving || speechPlaying()) return false;
    return speakPiece(page.current ?? defaultPiece());
}

// The address changed to another place on this page: reading goes there, and carries on if it was
// playing
export function setSpeechHash(hash) {
    if (!page || page.leaving || page.hash === hash) return;
    moveToHash(hash);
}

// The same for a link the reader followed, even one to the place the address already has
let positionLeft;
export function followSpeechLink(hash) {
    positionLeft = undefined;
    if (!page || page.leaving) return;
    const position = speechPosition();
    if (moveToHash(hash)) positionLeft = position;
}

function moveToHash(hash) {
    page.hash = hash;
    if (speechPlaying()) {
        const piece = pieceAtHash();
        return piece ? speakPiece(piece) : false;
    }
    page.current = null;
    clearNarrationHighlight();
    onChange();
    return true;
}

// Where reading is, kept with the history entry being left (in-place-navigation.js) so that going
// back returns reading there too
export function speechPosition() {
    const index = page?.pieces.indexOf(page.current) ?? -1;
    return index >= 0 ? index : undefined;
}

// Where reading was before the link just followed moved it; nothing if the link didn't, as with notes
export function takeSpeechPositionLeft() {
    const position = positionLeft;
    positionLeft = undefined;
    return position;
}

export function returnSpeechTo(position) {
    const piece = page && !page.leaving ? page.pieces[position] : null;
    if (!piece) return;
    page.hash = window.location.hash;
    if (speechPlaying()) {
        speakPiece(piece);
        return;
    }
    page.current = piece;
    clearNarrationHighlight();
    onChange();
}

function pieceAtHash() {
    try { return pieceAtPoint(document.getElementById(decodeURIComponent(page.hash.slice(1)))); } catch { return null; }
}

function pieceAtPoint(node, offset = 0) {
    if (!node || !page.main.contains(node)) return null;
    return page.pieces.find(piece => piece.ranges.some(range => {
        if (node === range.endContainer && offset === range.endOffset) return false;
        return range.comparePoint(node, offset) <= 0;
    })) ?? null;
}

function defaultPiece() {
    const line = readingLine();
    return pieceAtHash()
        ?? page.pieces.find(piece => {
            const rect = rangeBounds(piece.ranges);
            return rect && readingEnd(rect) > line;
        })
        ?? page.pieces[0];
}

function rememberPointer(event) {
    if (!speechAvailable() || !page.main.contains(event.target) || event.button !== 0) return;
    const caret = document.caretPositionFromPoint?.(event.clientX, event.clientY);
    const range = caret ? null : document.caretRangeFromPoint?.(event.clientX, event.clientY);
    const node = caret?.offsetNode ?? range?.startContainer;
    page.pointer = {
        target: event.target,
        node: node && event.target.contains(node) ? node : event.target,
        offset: node && event.target.contains(node) ? (caret?.offset ?? range.startOffset) : 0
    };
}

// Starting from a place the reader chose in the text (player.js): the piece holding it, or the first
// piece after it
export function playSpeechAt(node, offset = 0) {
    if (!speechAvailable() || page.leaving || speechPlaying()) return false;
    const piece = pieceAtPoint(node, offset);
    return piece ? speakPiece(piece) : false;
}

// A piece's own element, which takes focus (tabindex -1) so a screen reader's cursor brings it along
export function isSpeechPiece(element) {
    return Boolean(page?.pieces.some(piece => piece.element === element));
}

export function playSpeechFromHere() {
    if (!speechAvailable() || page.leaving) return false;
    const focused = document.activeElement;
    const selection = window.getSelection?.();
    const selected = selection?.rangeCount && !selection.isCollapsed ? selection.getRangeAt(0) : null;
    const pointer = page.pointer;
    const point = pointer && (!page.main.contains(focused) || focused === pointer.target || focused.contains(pointer.target))
        ? pieceAtPoint(pointer.node, pointer.offset) : null;
    const piece = pieceAtPoint(selected?.startContainer, selected?.startOffset)
        ?? point ?? pieceAtPoint(focused) ?? defaultPiece();
    return speakPiece(piece);
}

function steppedPiece(delta) {
    if (!speechAvailable() || page.leaving) return null;
    const index = page.pieces.indexOf(page.current ?? defaultPiece());
    return page.pieces[index + delta] ?? null;
}

export function canStepSpeech(delta) {
    return Boolean(steppedPiece(delta));
}

export function stepSpeech(delta) {
    const piece = steppedPiece(delta);
    if (!piece) return false;
    if (speechPlaying()) return speakPiece(piece, { structureSounds: false });
    page.current = piece;
    highlightCurrentSpeechPiece();
    onChange();
    return true;
}

// Leaving a table, list or other structure (escapability.js)
export function currentSpeechElement() {
    return page?.current?.element ?? null;
}

// The first piece after the structure being read, or null if it runs to the end of the page.
// Undefined for a structure that's one phrase: Next phrase leaves that.
export function speechPieceAfter(structure) {
    const inside = piece => structure.contains(piece.ranges[0].startContainer);
    if (page.pieces.filter(inside).length < 2) return undefined;
    return page.pieces.slice(page.pieces.indexOf(page.current) + 1).find(piece => !inside(piece)) ?? null;
}

export function moveSpeechTo(piece) {
    if (speechPlaying()) {
        speakPiece(piece);
        return;
    }
    page.current = piece;
    highlightCurrentSpeechPiece();
    onChange();
}

export function endSpeech() {
    pauseSpeech();
    page.current = null;
    page.lastSpokenElement = null;
    clearNarrationHighlight();
    onChange();
}

export function highlightCurrentSpeechPiece() {
    const piece = page?.current;
    if (piece) highlightRanges(piece.ranges, piece.element);
}

function speakPiece(piece, { structureSounds = true } = {}) {
    const voice = localVoiceFor(engine.getVoices(), piece.lang);
    if (!voice) {
        pauseSpeech();
        refreshPage();
        announceReaderAction('A local voice for this text is unavailable.');
        return false;
    }
    page.current = piece;
    page.autoplay = false;
    clearTransition();
    // Interrupt our current phrase when seeking. Idle starts can go straight to speak().
    if (utterance) clearUtterance({ cancel: true });
    const cue = structureSounds && playSpeechStructureSounds(page.lastSpokenElement, piece.element);
    if (cue) {
        waitForTransition(() => speakPiece(page.current, { structureSounds: false }), cue);
        highlightCurrentSpeechPiece();
        onChange();
        return true;
    }
    try {
        const next = new window.SpeechSynthesisUtterance(piece.text);
        next.lang = piece.lang;
        next.voice = voice;
        let rate = 100;
        try { rate = Number(localStorage.getItem('webbook-rate')) || 100; } catch {}
        next.rate = Math.max(50, Math.min(200, rate)) / 100;
        next.onstart = () => watchCompletion(next, 0);
        let lastBoundary = 0;
        next.onboundary = e => {
            if (e.charIndex > lastBoundary) {
                lastBoundary = e.charIndex;
                watchCompletion(next, lastBoundary);
            }
        };
        next.onend = () => {
            if (utterance !== next) return;
            clearUtterance();
            continueAfterPhrase();
        };
        next.onerror = () => {
            if (utterance === next) speechFailed();
        };
        utterance = next;
        page.lastSpokenElement = piece.element;
        highlightRanges(piece.ranges, piece.element);
        onChange();
        watchUtterance(next, START_TIMEOUT_MS);
        const wait = canceledAt + AFTER_CANCEL_MS - performance.now();
        if (wait > 0) {
            pendingSpeak = setTimeout(() => {
                if (utterance !== next) return;
                try { engine.speak(next); } catch { speechFailed(); }
            }, wait);
        } else {
            engine.speak(next);
        }
        return true;
    } catch {
        speechFailed();
        return false;
    }
}

function continueAfterPhrase() {
    const following = followingPiece();
    if (!following) {
        const cue = playSpeechStructureSounds(page.lastSpokenElement, null);
        if (cue) waitForTransition(finishPage, cue);
        else finishPage();
        return;
    }
    const listItem = 'li, [role~="listitem"]';
    const currentItem = page.current.element.closest(listItem);
    const followingItem = following.element.closest(listItem);
    if (currentItem && followingItem && currentItem !== followingItem) {
        waitForTransition(() => {
            const upcoming = followingPiece();
            if (upcoming) speakPiece(upcoming);
            else continueAfterPhrase();
        }, { delay: LIST_ITEM_PAUSE_MS, advanceOnPause: true });
    } else {
        speakPiece(following);
    }
}

function followingPiece() {
    const index = page.pieces.indexOf(page.current);
    return index < 0 ? null : page.pieces[index + 1];
}

function waitForTransition(continueReading, { delay, stop, advanceOnPause = false }) {
    const timer = setTimeout(() => {
        clearTransition();
        continueReading();
    }, delay);
    transition = { timer, stop, advanceOnPause };
}

function clearTransition() {
    if (!transition) return;
    const { timer, stop } = transition;
    transition = null;
    clearTimeout(timer);
    stop?.();
}

function watchCompletion(next, charIndex) {
    const remaining = Math.max(0, next.text.length - charIndex);
    watchUtterance(next, FINISH_MARGIN_MS + remaining * SLOW_CHARACTER_MS / next.rate);
}

function watchUtterance(next, timeout) {
    if (utterance !== next) return;
    clearTimeout(speechTimer);
    speechTimer = setTimeout(() => {
        // An engine can get stuck without sending an error or changing its speaking flag.
        if (utterance === next) speechFailed({ stalled: true });
    }, timeout);
}

function clearUtterance({ cancel = false } = {}) {
    clearTimeout(speechTimer);
    clearTimeout(pendingSpeak);
    utterance = null;
    if (cancel) {
        engine.cancel();
        canceledAt = performance.now();
    }
}

function speechFailed({ stalled = false } = {}) {
    clearUtterance({ cancel: stalled });
    onChange();
    announceReaderAction(stalled ? 'Read aloud stopped responding. Press Play to try again.'
        : 'Read aloud stopped. Press Play to try again.');
}

function finishPage() {
    page.current = null;
    page.lastSpokenElement = null;
    clearNarrationHighlight();
    onChange();
    if (page.leaving) return;
    const next = document.querySelector('#webbook-spine-nav a[rel=next][href]');
    if (next) {
        requestAutoplayForForwardSpineLink(next);
        next.click();
    } else {
        announceReaderAction(isContentsPage() ? 'End of contents.' : 'End of book.');
    }
}

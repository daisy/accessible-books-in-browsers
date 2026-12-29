import { readingScroll, scrollToReading } from './reading-axis.js';
import { enhanceDocument } from './reader-shell.js';
import { applyAppearance } from './appearance.js';
import { applyWritingMode } from './writing-mode.js';
import { startPlayerForPage } from './player.js';
import { startCaptionModeForPage } from './caption-mode.js';
import { hideEscape } from './escapability.js';
import { clearNarrationHighlight, positionAnchor, positionFromUrl, positionUrlForElement, readingPositionTime } from './narration-position.js';
import { recordPageVisit } from './resume-position.js';
import { resetPageEntry } from './page-entry.js';
import { requestAutoplayForLink } from './autoplay.js';
import { returnSpeechTo, SPEECH_PAGE_MARKER, speechPlaying, speechPosition, stopSpeechForNavigation, takeSpeechPositionLeft } from './speech-player.js';
import { isContentsPage } from './dom-utils.js';

// Moving to another page of the book swaps that page's content into this one instead of loading
// it: its text, title, spine links and narration go in, and the address bar shows its URL. The
// reason is narration. Safari won't start audio on a newly loaded page without a fresh tap, which
// stopped listening at every page end (with the screen locked, for good), but it lets the audio
// element that's already playing go on to the next page's audio.
//
// Every page is still a complete page and every link a real link: without JavaScript, or whenever
// a page can't be loaded in place, the browser loads it as usual.

const PREFETCH_LIMIT = 4;
const pageCache = new Map();
let currentPage = '';
let navigationCount = 0;
let lastReadingFocus = null;
const inPageJumps = new WeakSet();

function readingFocusSelector(target) {
    const main = document.querySelector('main');
    if (!target || !main?.contains(target)) return null;
    const parts = [];
    for (let node = target; node !== main; node = node.parentElement) {
        const siblings = Array.from(node.parentElement.children).filter(child => child.localName === node.localName);
        parts.unshift(`${node.localName}:nth-of-type(${siblings.indexOf(node) + 1})`);
    }
    return ':scope' + parts.map(part => ` > ${part}`).join('');
}

function readingFocusAt(selector) {
    if (typeof selector !== 'string') return null;
    const main = document.querySelector('main');
    if (selector === ':scope') return main;
    try { return main?.querySelector(selector); } catch { return null; }
}

function atSavedReadingScroll(scrollY) {
    // A browser can settle a programmatic scroll up to one CSS pixel from its saved value.
    return typeof scrollY === 'number' && Math.abs(readingScroll() - scrollY) <= 1;
}

// Panel jumps must create their history entry before focus tracking replaces the URL. A search
// passage can have no id, or share its URL with another passage, so its exact place lives in state.
export function navigateToReadingTarget(target, { href, event, popover } = {}) {
    if (!target || !document.querySelector('main')?.contains(target)) return false;
    const url = new URL(href || positionUrlForElement(target)?.href || window.location.href, window.location.href);
    const selector = readingFocusSelector(target);
    const sameTarget = (url.href === window.location.href && target === positionFromUrl().anchor)
        || (selector === history.state?.webbookReadingFocus && atSavedReadingScroll(history.state?.webbookScrollY));
    if (!sameTarget) {
        const audio = document.querySelector('#webbook-toolbar audio');
        const anchor = positionFromUrl().anchor;
        const atSavedTarget = readingFocusSelector(lastReadingFocus) === history.state?.webbookReadingFocus
            && atSavedReadingScroll(history.state?.webbookScrollY);
        const focus = lastReadingFocus?.isConnected && (atSavedTarget || positionAnchor(lastReadingFocus) === anchor)
            ? lastReadingFocus : anchor || document.querySelector('main');
        history.replaceState({
            ...history.state,
            webbookFollowedLink: undefined,
            webbookReadingFocus: readingFocusSelector(focus),
            webbookScrollY: readingScroll(),
            webbookAudioTime: audio ? readingPositionTime(audio) : undefined,
            webbookSpeechPosition: speechPosition()
        }, '');
        history.pushState({ webbookReadingFocus: selector }, '', url.href);
    }
    if (event) inPageJumps.add(event);
    popover?.hidePopover?.();
    target.scrollIntoView();
    if (document.querySelector('main')?.getAttribute('aria-hidden') !== 'true') {
        if (!target.matches('a[href], button, input, select, textarea, [tabindex]')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
    }
    history.replaceState({ ...history.state, webbookReadingFocus: selector, webbookScrollY: readingScroll() }, '');
    return true;
}

// The link a reader followed, by its place among the page's links, since most have no id. It's kept
// with the history entry being left, so going back to it can put focus on that link again.
export function mainLinkIndex(link) {
    const index = Array.from(document.querySelectorAll('main a[href]')).indexOf(link);
    return index >= 0 ? index : undefined;
}

function mainLinkAt(index) {
    return typeof index === 'number' ? document.querySelectorAll('main a[href]')[index] : null;
}

// Always written, so a link followed earlier from the same entry isn't mistaken for this one
function rememberFollowedLink(index, leftAt) {
    history.replaceState({
        ...history.state,
        webbookReadingFocus: undefined,
        webbookFollowedLink: index,
        webbookScrollY: leftAt?.scrollY,
        webbookAudioTime: leftAt?.audioTime,
        webbookSpeechPosition: takeSpeechPositionLeft()
    }, '');
}

export function initInPlaceNavigation() {
    if (!window.fetch || !window.DOMParser || !history.pushState) return;
    currentPage = pagePath(window.location.href);
    lastReadingFocus = null;
    document.addEventListener('focusin', event => {
        if (document.querySelector('main')?.contains(event.target)) lastReadingFocus = event.target;
    });
    document.addEventListener('click', handleLinkClick);
    window.addEventListener('popstate', e => {
        const href = window.location.href;
        if (pagePath(window.location.href) !== currentPage) {
            loadInPlace(new URL(window.location.href), {
                push: false,
                moveFocus: true,
                scrollY: e.state?.webbookScrollY,
                audioTime: e.state?.webbookAudioTime,
                autoplay: e.state?.webbookWasPlaying === true,
                focusLink: e.state?.webbookFollowedLink,
                focusSelector: e.state?.webbookReadingFocus,
                speechPosition: e.state?.webbookSpeechPosition
            });
            return;
        }
        // Before hashchange, which would move reading to the address's place instead
        returnSpeechTo(e.state?.webbookSpeechPosition);
        if (typeof e.state?.webbookFollowedLink === 'number' || e.state?.webbookReadingFocus) {
            // After the browser has put the page back where it was
            setTimeout(() => {
                if (window.location.href !== href || document.querySelector('main')?.getAttribute('aria-hidden') === 'true') return;
                const target = mainLinkAt(e.state.webbookFollowedLink) || readingFocusAt(e.state.webbookReadingFocus);
                if (target && !target.matches('a[href], button, input, select, textarea, [tabindex]')) target.setAttribute('tabindex', '-1');
                target?.focus({ preventScroll: true });
                // Focus tracking must not turn an exact history place into its nearest heading.
                if (e.state.webbookReadingFocus) history.replaceState(history.state, '', href);
                if (typeof e.state.webbookScrollY === 'number') scrollToReading(e.state.webbookScrollY);
                const audio = document.querySelector('#webbook-toolbar audio');
                if (audio && typeof e.state.webbookAudioTime === 'number') audio.currentTime = e.state.webbookAudioTime;
            }, 0);
        }
    });
    prefetchNextPage();
}

// Go to a URL in this book, loading it in place where possible. followedLink is the link that led
// there and focusLink the one to put focus on after arriving, both as mainLinkIndex gives them.
// leftAt is where the reader and narration were when a link on this page was clicked.
export function navigateTo(href, { push = true, moveFocus = true, audioTime, autoplay = false,
    scrollY, state = null, replace = false, followedLink, focusLink, leftAt,
    speechPosition: speechReturn } = {}) {
    let url;
    try { url = new URL(href, window.location.href); } catch { return; }
    if (currentPage && pagePath(url.href) === currentPage) {
        const audio = document.querySelector('#webbook-toolbar audio');
        if (audio && typeof audioTime === 'number') audio.currentTime = audioTime;
        if (push) {
            rememberFollowedLink(followedLink, leftAt);
            history.pushState(state, '', url.href);
        } else history.replaceState(state, '', url.href);
        const target = mainLinkAt(focusLink)
            || (url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null);
        if (typeof scrollY === 'number') scrollToReading(scrollY);
        else target?.scrollIntoView();
        if (moveFocus && target) {
            if (!target.matches('a[href], button, input, select, textarea, [tabindex]')) target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
        }
        if (autoplay && audio?.paused) audio.play().catch(() => {});
        returnSpeechTo(speechReturn);
        return;
    }
    if (autoplay) requestAutoplayForLink({ href: url.href });
    if (!currentPage || !isOtherPageOfBook(url)) {
        stopSpeechForNavigation();
        window.location.href = url.href;
        return;
    }
    return loadInPlace(url, { push, moveFocus, audioTime, scrollY, state, replace, autoplay, followedLink, focusLink,
        speechPosition: speechReturn });
}

// Registered after the other click handlers, so they have seen the click (and asked for playback
// to continue on the next page) before it's taken over here
function handleLinkClick(e) {
    if (inPageJumps.has(e)) {
        e.preventDefault();
        return;
    }
    if (e.defaultPrevented || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const link = e.target instanceof Element ? e.target.closest('a[href]') : null;
    if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
    let url;
    try { url = new URL(link.href, window.location.href); } catch { return; }
    // A link to a place on this page. While narration plays the URL carries ?t=, so the browser
    // would see another URL and reload the page, stopping narration; player.js has already moved
    // it to the link's place. Only the address, scroll and focus change here.
    if (url.hash && currentPage && pagePath(url.href) === currentPage
        && url.origin === window.location.origin && url.search !== window.location.search) {
        e.preventDefault();
        navigateTo(url.href, { moveFocus: e.isTrusted, followedLink: mainLinkIndex(link) });
        return;
    }
    // The browser follows any other link to a place on this page
    if (url.hash && currentPage && pagePath(url.href) === currentPage && url.origin === window.location.origin) {
        rememberFollowedLink(mainLinkIndex(link));
        return;
    }
    if (!isOtherPageOfBook(url)) return;

    e.preventDefault();
    // A click the reader made moves focus to where they're going. One made by the reader itself,
    // when narration reaches the end of a page or steps past it, leaves focus where it is.
    loadInPlace(url, { push: true, moveFocus: e.isTrusted, followedLink: mainLinkIndex(link) });
}

function isOtherPageOfBook(url) {
    if (url.origin !== window.location.origin) return false;
    const here = new URL(window.location.href);
    const directory = path => path.slice(0, path.lastIndexOf('/') + 1);
    if (directory(url.pathname) !== directory(here.pathname)) return false;
    if (!/(\.html?|\/)$/i.test(url.pathname)) return false;
    return pagePath(url.href) !== currentPage;
}

function pagePath(href) {
    try {
        return new URL(href, window.location.href).pathname.replace(/\/index\.html$/, '/');
    } catch {
        return '';
    }
}

async function loadInPlace(url, { push, moveFocus, scrollY, audioTime, state = null, replace = false, autoplay = false,
    followedLink, focusLink, focusSelector, speechPosition: speechReturn }) {
    const navigation = ++navigationCount;
    const speechWasPlaying = speechPlaying();
    const speechLeft = speechPosition();
    stopSpeechForNavigation();
    let doc;
    try {
        doc = await fetchPage(url);
    } catch {
        doc = null;
    }
    // A later navigation started while this page was loading
    if (navigation !== navigationCount) return;
    if (!doc || !canSwapIn(doc)) {
        if (push) window.location.href = url.href;
        else window.location.reload();
        return;
    }

    await prepareDesignStyles(doc);
    if (navigation !== navigationCount) return;

    // Position-tracking features must not react to the focus and scroll changes used to place
    // the incoming page before its requested hash or Back/Forward position is established.
    document.dispatchEvent(new CustomEvent('webbook:pageplacing'));

    const focusWasInContent = !document.activeElement
        || document.activeElement === document.body
        || Boolean(document.activeElement.closest('main'));

    // Kept with the page being left, so Back returns to the same place on it. While narration is
    // paused, the reader may have scrolled away from it, and the URL follows where they're reading
    // (browser-bookmarks.js): Back returns there, and Play continues from there.
    if (push) {
        const audio = document.querySelector('#webbook-toolbar audio');
        const narrated = audio?.getAttribute('src') || audio?.querySelector('source[src]');
        const playing = narrated ? !audio.paused : speechWasPlaying;
        history.replaceState({
            ...history.state,
            webbookReadingFocus: atSavedReadingScroll(history.state?.webbookScrollY) ? history.state?.webbookReadingFocus : undefined,
            webbookScrollY: readingScroll(),
            webbookAudioTime: narrated ? (playing ? audio.currentTime : readingPositionTime(audio)) : undefined,
            webbookWasPlaying: playing,
            webbookFollowedLink: followedLink,
            webbookSpeechPosition: speechLeft
        }, '');
    }
    if (autoplay) requestAutoplayForLink({ href: url.href });
    swapIn(doc);
    if (push) history.pushState(state, '', url.href);
    else if (replace) history.replaceState(state, '', url.href);
    currentPage = pagePath(url.href);
    startPage({ audioTime });
    returnSpeechTo(speechReturn);
    if (focusSelector) {
        // A history traversal's native fragment jump can run after a cached page is swapped in.
        // Restore the exact passage after it, as for a history place on the page already open.
        setTimeout(() => {
            if (navigation !== navigationCount) return;
            placeReader(url.hash, moveFocus || focusWasInContent, scrollY, mainLinkAt(focusLink) || readingFocusAt(focusSelector));
        }, 0);
    } else placeReader(url.hash, moveFocus || focusWasInContent, scrollY, mainLinkAt(focusLink));
    document.dispatchEvent(new CustomEvent('webbook:pagechange', { detail: { url: url.href } }));
    prefetchNextPage();
}

export function fetchPage(url) {
    const key = pagePath(url.href);
    if (!pageCache.has(key)) {
        const page = fetch(url.href, { credentials: 'same-origin' })
            .then(response => {
                if (!response.ok) throw new Error(`${response.status} ${url.href}`);
                return response.text();
            })
            .then(html => { const doc = new DOMParser().parseFromString(html, 'text/html'); enhanceDocument(doc); return doc; });
        page.catch(() => pageCache.delete(key));
        pageCache.set(key, page);
        while (pageCache.size > PREFETCH_LIMIT) pageCache.delete(pageCache.keys().next().value);
    }
    return pageCache.get(key);
}

// Fetched ahead, so continuing onto the next page at the end of this one doesn't wait on the
// network, which matters most with the screen locked
function prefetchNextPage() {
    const next = document.querySelector('#webbook-spine-nav a[rel=next][href]');
    if (next) fetchPage(new URL(next.href, window.location.href)).catch(() => {});
}

// Only a page of the same book, made for the same UI, with the same stylesheets: anything else is
// loaded the usual way
function canSwapIn(doc) {
    // The Contents page is outside the reading order, with no book timeline: going to or from it
    // loads the page, and it's never in the middle of narration that carries on to the next page
    if (isContentsPage(doc) || isContentsPage()) return false;
    const root = doc.documentElement;
    if (root.dataset.webbookContract !== document.documentElement.dataset.webbookContract) return false;
    const bookId = d => d.querySelector('meta[name="webbook-book-id"]')?.content?.trim() || '';
    if (bookId(doc) !== bookId(document)) return false;
    const stylesheets = d => Array.from(d.querySelectorAll('link[rel~="stylesheet"]:not([data-webbook-publisher-style]):not([data-webbook-ui-style])'), link => link.getAttribute('href')).join('\n');
    if (stylesheets(doc) !== stylesheets(document)) return false;
    return Boolean(doc.querySelector('main') && doc.querySelector('#webbook-toolbar') && document.querySelector('main'));
}

async function prepareDesignStyles(doc) {
    const incoming = Array.from(doc.querySelectorAll('link[data-webbook-publisher-style]'));
    const hrefs = new Set(incoming.map(link => link.getAttribute('href')));
    const current = Array.from(document.querySelectorAll('link[data-webbook-publisher-style]'));
    await Promise.all(incoming.filter(link => !current.some(old => old.getAttribute('href') === link.getAttribute('href'))).map(link => new Promise(resolve => {
        const added = document.importNode(link, true);
        const timer = setTimeout(resolve, 3000);
        added.addEventListener('load', () => { clearTimeout(timer); resolve(); }, { once: true });
        added.addEventListener('error', () => { clearTimeout(timer); resolve(); }, { once: true });
        document.head.append(added);
    })));
    current.filter(link => !hrefs.has(link.getAttribute('href'))).forEach(link => link.remove());
}

function swapIn(doc) {
    document.querySelectorAll('[popover]').forEach(popover => {
        if (popover.matches(':popover-open')) popover.hidePopover();
    });
    hideEscape();
    clearNarrationHighlight();

    document.title = doc.title;
    const lang = doc.documentElement.getAttribute('lang');
    if (lang) document.documentElement.setAttribute('lang', lang);
    document.head.querySelector(SPEECH_PAGE_MARKER)?.remove();
    const speechMarker = doc.head.querySelector(SPEECH_PAGE_MARKER);
    if (speechMarker) document.head.append(document.importNode(speechMarker, true));
    // The page's writing mode and line-breaking rules (plan 28), before it's placed
    for (const name of ['data-webbook-writing-mode', 'data-webbook-line-break',
        'data-webbook-word-break', 'data-webbook-page-progression', 'data-webbook-has-published']) {
        const value = doc.documentElement.getAttribute(name);
        if (doc.documentElement.hasAttribute(name)) document.documentElement.setAttribute(name, value ?? '');
        else document.documentElement.removeAttribute(name);
    }
    applyAppearance();

    // Same <main> element, new content and attributes. Caption mode's aria-hidden stays.
    const main = document.querySelector('main');
    const newMain = doc.querySelector('main');
    for (const { name } of Array.from(main.attributes)) {
        if (name !== 'aria-hidden') main.removeAttribute(name);
    }
    for (const { name, value } of Array.from(newMain.attributes)) {
        if (name !== 'aria-hidden') main.setAttribute(name, value);
    }
    main.replaceChildren(...Array.from(newMain.childNodes, node => document.importNode(node, true)));

    // Same nav element (the toolbar's show/hide keeps a reference to it), new links
    const spineNav = document.querySelector('#webbook-spine-nav');
    const newSpineNav = doc.querySelector('#webbook-spine-nav');
    if (spineNav && newSpineNav) {
        spineNav.replaceChildren(...Array.from(newSpineNav.childNodes, node => document.importNode(node, true)));
    }

    // The converter's marking of the current page in the table of contents
    const tocLinks = document.querySelectorAll('#webbook-toc-nav ol a');
    const newTocLinks = doc.querySelectorAll('#webbook-toc-nav ol a');
    if (tocLinks.length === newTocLinks.length) {
        tocLinks.forEach((link, i) => {
            const current = newTocLinks[i].getAttribute('aria-current');
            if (current) link.setAttribute('aria-current', current);
            else link.removeAttribute('aria-current');
        });
    }

    // Page position is converter-provided because not every spine page is necessarily in the TOC.
    const progress = document.querySelector('#webbook-progress');
    const newProgress = doc.querySelector('#webbook-progress');
    if (progress && newProgress) {
        progress.dataset.webbookPageNumber = newProgress.dataset.webbookPageNumber || '';
        progress.dataset.webbookPageCount = newProgress.dataset.webbookPageCount || '';
        const label = progress.querySelector('#webbook-current-page-label');
        const newLabel = newProgress.querySelector('#webbook-current-page-label');
        if (label && newLabel) label.textContent = newLabel.textContent;
    }

    swapNarration(doc);
}

// The page's audio and timing track go into the audio element that's already here
function swapNarration(doc) {
    const toolbar = document.querySelector('#webbook-toolbar');
    const newAudio = doc.querySelector('#webbook-toolbar audio');
    let audio = document.querySelector('#webbook-toolbar audio');

    if (!newAudio) {
        if (audio) {
            audio.pause();
            audio.removeAttribute('src');
            audio.replaceChildren();
            audio.load();
        }
        document.querySelectorAll('#webbook-narration-position, #webbook-audio-controls')
            .forEach(group => group.setAttribute('hidden', ''));
        return;
    }

    // Arriving from a page without narration, which has no audio element or controls of its own
    if (!audio && toolbar) {
        const tocButton = toolbar.querySelector('button[popovertarget="webbook-toc-nav"]');
        audio = document.importNode(newAudio, true);
        audio.replaceChildren();
        audio.removeAttribute('src');
        const newPosition = doc.querySelector('#webbook-narration-position');
        const newControls = doc.querySelector('#webbook-audio-controls');
        const after = tocButton ? tocButton.nextSibling : toolbar.firstChild;
        toolbar.insertBefore(audio, after);
        // The time and slider come first, above the buttons. The reader's toolbar already has them
        // (hidden on a page without narration), so add them only if they're missing.
        if (newPosition && !toolbar.querySelector('#webbook-narration-position'))
            toolbar.insertBefore(document.importNode(newPosition, true), toolbar.firstChild);
        if (newControls && !toolbar.querySelector('#webbook-audio-controls'))
            toolbar.insertBefore(document.importNode(newControls, true), audio.nextSibling);
    }
    if (!audio) return;

    audio.replaceChildren(...Array.from(newAudio.childNodes, node => document.importNode(node, true)));
    const src = newAudio.getAttribute('src');
    if (src) audio.setAttribute('src', src);
    else audio.removeAttribute('src');
    // Starts loading the new source; anything playing stops until the page says to go on
    audio.load();
}

function startPage({ audioTime }) {
    resetPageEntry();
    recordPageVisit();
    startPlayerForPage({ audioTime });
    startCaptionModeForPage();
}

// Back and Forward return to a scroll position, but images without a set size are 0 high until they
// load, so the page is still short and the position comes out short (about 240 px on English for
// Today's pages with nothing cached). The position is applied again as images in <main> load, until
// they all have, or the reader scrolls, or a few seconds have passed.
let imageScrollAbort = null;
function keepScrollWhileImagesLoad(scrollY) {
    imageScrollAbort?.abort();
    const pending = Array.from(document.querySelectorAll('main img')).filter(img => !img.complete);
    if (!pending.length) return;
    const abort = imageScrollAbort = new AbortController();
    const stop = () => abort.abort();
    for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
        window.addEventListener(type, stop, { once: true, passive: true, signal: abort.signal });
    }
    setTimeout(stop, 5000);
    let left = pending.length;
    for (const img of pending) {
        const settle = () => {
            if (abort.signal.aborted) return;
            scrollToReading(scrollY);
            if (--left === 0) stop();
        };
        img.addEventListener('load', settle, { once: true, signal: abort.signal });
        img.addEventListener('error', settle, { once: true, signal: abort.signal });
    }
}

// Where a newly loaded page would put the reader: at the link's target, or at the top. Going back,
// focus goes to the link they had followed from here.
function placeReader(hash, moveFocus, scrollY, returnLink = null) {
    const id = hash ? decodeURIComponent(hash.slice(1)) : '';
    const target = id ? document.getElementById(id) : null;
    if (typeof scrollY === 'number') {
        scrollToReading(scrollY);
        keepScrollWhileImagesLoad(scrollY);
    } else if (target) {
        target.scrollIntoView();
    } else {
        scrollToReading(0);
    }
    const main = document.querySelector('main');
    // Not into the page text while caption mode hides it
    if (!moveFocus || main?.getAttribute('aria-hidden') === 'true') return;

    // Focus goes where the page starts, as a page load would put a screen reader there: the link's
    // target, or the first heading, so the new page is announced by name
    const focusTarget = returnLink || target || main?.querySelector('h1, h2, h3, h4, h5, h6') || main;
    if (!focusTarget) return;
    if (!focusTarget.matches('a[href], button, input, select, textarea, [tabindex]')) {
        focusTarget.setAttribute('tabindex', '-1');
    }
    focusTarget.focus({ preventScroll: true });
}

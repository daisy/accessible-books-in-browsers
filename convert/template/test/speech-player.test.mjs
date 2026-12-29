import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { initEscapability } from '../src/js/escapability.js';
import { initCaptionMode } from '../src/js/caption-mode.js';
import { initInPlaceNavigation } from '../src/js/in-place-navigation.js';
import { initMediaSessionControls } from '../src/js/media-session.js';
import { initPlayer, startPlayerForPage } from '../src/js/player.js';
import { initReaderActionStatus, runAction } from '../src/js/reader-actions.js';
import { resetSpeechPage } from '../src/js/speech-player.js';
import { initSpeechPlayer as initSpeechForBrowser } from '../src/js/speech-player.js?browser-availability';

const en = { lang: 'en-US', name: 'Local English', localService: true };
const enDefault = { ...en, name: 'Default English', default: true };
const fr = { lang: 'fr-CA', name: 'Local French', localService: true, default: true };
const remote = { ...enDefault, name: 'Remote English', localService: false };
const marker = '<meta name="webbook-narration" content="none">';
const audio = '<audio src="recorded.mp3"><track kind="metadata"></audio>';
const url = 'https://books.example/book/index.html';

function html({ main = '<p>First sentence. Second sentence.</p><p id="third">Third sentence.</p>',
    next, marked = true, recorded = false, lang = 'en' } = {}) {
    return `<!doctype html><html lang="${lang}" data-webbook-contract="0"><head>
        <title>Book</title><meta name="webbook-book-id" content="book">${marked ? marker : ''}</head><body>
        <main>${main}</main>
        <nav id="webbook-spine-nav">${next ? `<a rel="next" href="${next}">Next</a>` : ''}</nav>
        <input id="webbook-caption-mode-toggle" type="checkbox">
        <section id="webbook-settings"></section>
        <div id="webbook-escape-container"><div id="webbook-escape-status"></div>
          <button id="webbook-escape-btn" hidden disabled>Leave <span id="webbook-escape-label"></span></button></div>
        <section id="webbook-toolbar">${recorded ? audio : ''}
          <div id="webbook-narration-position"><span id="webbook-time"></span><input id="webbook-seek" type="range"></div>
          <div id="webbook-audio-controls"><button id="webbook-previous-phrase"></button>
          <button id="webbook-audio-playpause"></button><button id="webbook-next-phrase"></button></div>
        </section></body></html>`;
}

let fixture;
// After a cancel, speech waits for the engine to settle (Safari). These tests check what is spoken,
// not when, so each reading of the clock is a second later and the wait never applies; one test
// below turns this off to check the wait itself.
let clockStep = 1000;
const realNow = performance.now.bind(performance);
let clockShift = 0;
performance.now = () => realNow() + (clockShift += clockStep);

function setup({ voices = [remote, en, enDefault, fr], page = {}, href = url, routes, rect, reportsCancellation = true } = {}) {
    resetSpeechPage();
    const firstSetup = !fixture;
    const dom = fixture?.dom ?? new JSDOM(html(page), { url: href, pretendToBeVisual: true });
    const { window } = dom;
    for (const key of ['window', 'document', 'history', 'location', 'localStorage', 'Node', 'Element', 'CustomEvent', 'DOMParser', 'requestAnimationFrame', 'HTMLTrackElement']) {
        globalThis[key] = window[key];
    }
    if (!firstSetup) {
        const source = new DOMParser().parseFromString(html(page), 'text/html');
        document.head.replaceChildren(...source.head.childNodes);
        document.documentElement.lang = source.documentElement.lang;
        document.documentElement.className = '';
        $('main').replaceWith(source.querySelector('main'));
        $('#webbook-spine-nav').replaceWith(source.querySelector('#webbook-spine-nav'));
        $('#webbook-action-notice')?.remove();
        $('audio')?.remove();
        if (page.recorded) $('#webbook-toolbar').prepend(source.querySelector('audio'));
        history.replaceState(null, '', href);
        localStorage.clear();
        document.caretRangeFromPoint = undefined;
    }
    globalThis.CSS = { highlights: new Map() };
    globalThis.Highlight = Set;
    Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true });
    const actions = fixture?.actions ?? new Map();
    navigator.mediaSession = { setActionHandler: (name, handler) => actions.set(name, handler) };
    window.scrollTo = () => {};
    window.Range.prototype.getBoundingClientRect = rect;
    const engine = fixture?.engine ?? new window.EventTarget();
    const spoken = [];
    let canceled = 0;
    engine.getVoices = () => voices;
    engine.speak = utterance => spoken.push(utterance);
    engine.cancel = () => {
        canceled++;
        if (reportsCancellation) spoken.at(-1)?.onerror({ error: 'canceled' });
    };
    window.speechSynthesis = engine;
    window.SpeechSynthesisUtterance = class {
        constructor(text) { this.text = text; }
    };
    const recorded = document.querySelector('audio');
    let recordedPlayed = 0;
    if (recorded) {
        recorded.play = () => { recordedPlayed++; return Promise.resolve(); };
        const metadata = new window.EventTarget();
        metadata.cues = [];
        Object.defineProperty(document.querySelector('track'), 'track', { value: metadata });
    }
    globalThis.fetch = window.fetch = async input => {
        const item = await routes?.[new URL(input).pathname.split('/').pop()];
        return { ok: Boolean(item), text: () => Promise.resolve(item) };
    };
    if (firstSetup) {
        initReaderActionStatus();
        initCaptionMode();
        initPlayer();
        initEscapability();
        initMediaSessionControls();
        initInPlaceNavigation();
        fixture = { dom, actions, engine };
    } else {
        startPlayerForPage();
        document.dispatchEvent(new window.Event('webbook:pagechange'));
    }
    return {
        spoken, actions,
        setVoices(next) { voices = next; engine.dispatchEvent(new window.Event('voiceschanged')); },
        last: () => spoken.at(-1), cancels: () => canceled, recordedPlays: () => recordedPlayed
    };
}

const $ = selector => document.querySelector(selector);
const controls = () => $('#webbook-audio-controls');
const play = () => $('#webbook-audio-playpause');
const highlight = () => Array.from(CSS.highlights.get('narration') ?? [], range => range.toString());
const tick = (ms = 0) => new Promise(resolve => setTimeout(resolve, ms));

test('Firefox on macOS bypasses Web Speech initialization', t => {
    const originalWindow = globalThis.window;
    const originalDocument = globalThis.document;
    t.after(() => {
        globalThis.window = originalWindow;
        globalThis.document = originalDocument;
    });
    const agents = [
        ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:161.0) Gecko/20100101 Firefox/161.0', false],
        ['Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:161.0) Gecko/20100101 Firefox/161.0', true],
        ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/27.0 Safari/605.1.15', true],
        ['Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X) AppleWebKit/605.1.15 FxiOS/161.0', true],
        ['Mozilla/5.0 (Android 16; Mobile; rv:161.0) Gecko/161.0 Firefox/161.0', true]
    ];
    for (const [userAgent, available] of agents) {
        const { window } = new JSDOM('');
        globalThis.window = window;
        globalThis.document = window.document;
        Object.defineProperty(window.navigator, 'userAgent', { value: userAgent });
        let accessedSpeech = false;
        Object.defineProperty(window, 'speechSynthesis', { get() {
            accessedSpeech = true;
            return new window.EventTarget();
        } });
        window.SpeechSynthesisUtterance = class {};
        initSpeechForBrowser(() => {});
        assert.equal(accessedSpeech, available, userAgent);
        window.close();
    }
});

test('local speech shares Play, phrase controls, speed and Media Session', () => {
    const player = setup();
    assert.equal(controls().hidden, false);
    assert.equal($('#webbook-narration-position').hidden, true);
    assert.equal($('#webbook-previous-phrase').disabled, true);

    play().click();
    assert.equal(player.last().text, 'First sentence.');
    assert.equal(player.last().voice, enDefault);
    assert.equal(play().ariaLabel ?? play().getAttribute('aria-label'), 'Pause');
    assert.equal(navigator.mediaSession.playbackState, 'playing');
    assert.equal(player.actions.get('nexttrack'), null);
    const canceled = player.last();
    player.actions.get('pause')();
    canceled.onend();
    assert.equal(player.spoken.length, 1);
    assert.equal(navigator.mediaSession.playbackState, 'paused');
    player.actions.get('play')();
    assert.equal(player.last().text, 'First sentence.');
    assert.notEqual(player.last(), canceled);

    localStorage.setItem('webbook-rate', '135');
    player.last().onend();
    assert.equal(player.last().text, 'Second sentence.');
    assert.equal(player.last().rate, 1.35);
    assert.deepEqual(highlight(), ['Second sentence.']);
    assert.equal(runAction('next-phrase'), true);
    assert.equal(player.last().text, 'Third sentence.');
    assert.equal(runAction('next-phrase'), false);
    assert.equal(runAction('play-pause'), true);
    $('#webbook-previous-phrase').click();
    assert.deepEqual(highlight(), ['Second sentence.']);
    assert.equal(player.last().text, 'Third sentence.');
    assert.equal(runAction('play-pause'), true);
    assert.equal(player.last().text, 'Second sentence.');
    assert.equal(player.cancels(), 3, 'only Pause and seeking during speech cancel an utterance');
});

test('speech leaves a gap between list items, and Pause during the gap remembers the next item', t => {
    const player = setup({ page: { main: '<ul><li><p>First sentence. Still item one.</p></li><li>Item two</li><li>Item three</li></ul>' } });
    t.mock.timers.enable({ apis: ['setTimeout'] });
    play().click();
    player.last().onend();
    assert.equal(player.last().text, 'Still item one.');
    player.last().onend();
    assert.equal(play().getAttribute('aria-label'), 'Pause');
    t.mock.timers.tick(449);
    assert.equal(player.spoken.length, 2);
    t.mock.timers.tick(1);
    assert.equal(player.last().text, 'Item two');

    player.last().onend();
    play().click();
    t.mock.timers.tick(450);
    assert.equal(player.spoken.length, 3);
    assert.equal(player.cancels(), 0);
    play().click();
    assert.equal(player.last().text, 'Item three');
    play().click();
});

test('stepping during a list gap speaks the selected item once and navigation clears the gap', t => {
    const player = setup({ page: { main: '<ol><li>Item one</li><li>Item two</li><li>Item three</li></ol>' } });
    t.mock.timers.enable({ apis: ['setTimeout'] });
    play().click();
    player.last().onend();
    assert.equal(runAction('next-phrase'), true);
    t.mock.timers.tick(450);
    assert.deepEqual(player.spoken.map(piece => piece.text), ['Item one', 'Item two']);

    player.last().onend();
    window.dispatchEvent(new window.Event('pagehide'));
    t.mock.timers.tick(450);
    assert.equal(player.spoken.length, 2);
    assert.equal(play().getAttribute('aria-label'), 'Play');
});

test('read-aloud plays the enabled structure sounds once per transition and cancels them on Pause', t => {
    const player = setup({ page: { main: `<h2>Heading, continued.</h2>
        <ol><li>Item one.</li><li>Item two.</li></ol>
        <table><tr><td>Table cell.</td></tr></table><p>After the table.</p>
        <aside class="epubtype_footnote"><p>A footnote.</p></aside>` } });
    const sources = [];
    window.AudioContext = class {
        state = 'running';
        currentTime = 0;
        destination = {};
        createBuffer(channels, length, rate) { return { duration: length / rate, copyToChannel() {} }; }
        createGain() { return { gain: {}, connect() {} }; }
        createBufferSource() {
            const source = { connect(node) { return node; }, disconnect() {}, start() {}, stop() { this.stopped = true; } };
            sources.push(source);
            return source;
        }
    };
    for (const setting of ['headings', 'notes', 'lists-tables']) localStorage.setItem(`webbook-sound-${setting}`, 'true');
    localStorage.setItem('webbook-skip-footnote', 'false');
    startPlayerForPage();
    t.mock.timers.enable({ apis: ['setTimeout'] });

    play().click();
    assert.equal(sources.length, 1);
    assert.equal(player.spoken.length, 0);
    assert.equal(play().getAttribute('aria-label'), 'Pause');
    play().click();
    assert.equal(sources[0].stopped, true);
    t.mock.timers.tick(600);
    assert.equal(player.spoken.length, 0);

    play().click();
    t.mock.timers.tick(600);
    assert.equal(player.last().text, 'Heading,');
    player.last().onend();
    assert.equal(player.last().text, 'continued.');
    assert.equal(sources.length, 2, 'another phrase in the same heading does not repeat the tone');
    player.last().onend();
    const enter = sources[2].buffer;
    t.mock.timers.tick(600);
    assert.equal(player.last().text, 'Item one.');
    player.last().onend();
    t.mock.timers.tick(450);
    assert.equal(player.last().text, 'Item two.');
    assert.equal(sources.length, 3, 'list pacing does not play another knock within the list');

    player.last().onend();
    const exit = sources[3].buffer;
    assert.notEqual(exit, enter);
    assert.equal(sources[4].buffer, enter, 'leaving the list and entering the table play in that order');
    t.mock.timers.tick(650);
    assert.equal(player.last().text, 'Table cell.');
    player.last().onend();
    assert.equal(sources[5].buffer, exit);
    t.mock.timers.tick(650);
    assert.equal(player.last().text, 'After the table.');
    player.last().onend();
    assert.ok(sources[6].buffer.duration > exit.duration, 'the footnote plays the bell');
    t.mock.timers.tick(650);
    assert.equal(player.last().text, 'A footnote.');
    play().click();
});

test('controls respond to late local voices and never use the remote default or a mismatched voice', () => {
    const player = setup({ voices: [], page: { main: '<p>English.</p><p lang="fr">Bonjour.</p><p lang="de">Hallo.</p><p>End.</p>' } });
    assert.equal(controls().hidden, true);
    player.setVoices([remote, fr]);
    assert.equal(controls().hidden, true);
    player.setVoices([remote, en, fr]);
    assert.equal(controls().hidden, false);
    play().click();
    assert.equal(player.last().voice, en);
    player.last().onend();
    assert.equal(player.last().voice, fr);
    assert.equal(player.last().lang, 'fr');
    player.last().onend();
    assert.equal(player.last().text, 'End.');
    assert.equal(player.last().voice, en);
});

test('hash, vertical reading position, focus and pointer can locate a speech piece', () => {
    let player = setup({ href: url + '#third' });
    play().click();
    assert.equal(player.last().text, 'Third sentence.');
    $('p').focus();
    assert.equal(runAction('play-from-here'), true);
    assert.equal(player.last().text, 'First sentence.');
    $('p').blur();
    document.caretRangeFromPoint = () => {
        const range = document.createRange();
        range.setStart($('p').firstChild, 22);
        range.collapse(true);
        return range;
    };
    $('p').dispatchEvent(new window.MouseEvent('pointerdown', { bubbles: true }));
    runAction('play-from-here');
    assert.equal(player.last().text, 'Second sentence.');

    player = setup({ rect() {
        const right = window.innerWidth - (this.toString() === 'First sentence.' ? 0 : 60);
        return { top: 0, bottom: 600, width: 20, height: 600, left: right - 20, right };
    } });
    document.documentElement.classList.add('webbook-vertical');
    document.documentElement.setAttribute('data-webbook-writing-mode', 'vertical-rl');
    play().click();
    assert.equal(player.last().text, 'Second sentence.');
});

test('Play starts from text selected while paused, once', () => {
    const player = setup();
    play().click();
    assert.equal(player.last().text, 'First sentence.');
    play().click();
    const select = (node, offset) => {
        const range = document.createRange();
        range.setStart(node, offset);
        range.setEnd(node, offset + 6);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
        document.dispatchEvent(new window.Event('selectionchange'));
    };
    select($('#third').firstChild, 0);
    play().click();
    assert.equal(player.last().text, 'Third sentence.');
    play().click();
    play().click();
    assert.equal(player.last().text, 'Third sentence.', 'the selection is used once: Play then carries on');
    play().click();
    select($('p').firstChild, 0);
    assert.equal(runAction('previous-phrase'), true);
    assert.equal(player.last().text, 'Third sentence.', 'stepping while paused moves without speaking');
    play().click();
    assert.equal(player.last().text, 'Second sentence.', 'a phrase step after the selection wins');
    play().click();
    window.getSelection().removeAllRanges();
});

test('after a cancel, the next phrase is spoken once the engine settles, and only the last of quick steps', async () => {
    const player = setup();
    play().click();
    assert.equal(player.last().text, 'First sentence.');
    clockStep = 0;
    try {
        runAction('next-phrase');
        runAction('next-phrase');
        assert.deepEqual(highlight(), ['Third sentence.'], 'the highlight moves at once');
        assert.equal(player.last().text, 'First sentence.', 'nothing is spoken straight after the cancel');
        await tick(100);
        assert.deepEqual(player.spoken.map(u => u.text), ['First sentence.', 'Third sentence.']);
    } finally {
        clockStep = 1000;
        play().click();
    }
});

test('page completion carries speech through in-place navigation and announces the end', async () => {
    const player = setup({
        page: { main: '<p>Page one.</p>', next: 'empty.html' },
        routes: {
            'empty.html': html({ main: '<img alt="">', next: 'last.html' }),
            'last.html': html({ main: '<p>Page two.</p>' })
        }
    });
    play().click();
    player.last().onend();
    await tick();
    assert.match(window.location.href, /last\.html/);
    assert.equal(player.last().text, 'Page two.');
    player.last().onend();
    assert.equal(play().getAttribute('aria-label'), 'Play');
    await tick(35);
    assert.equal($('#webbook-action-status').textContent, 'End of book.');
});

test('the images, equations and code setting applies at once, also while reading', () => {
    const player = setup({ page: { main: '<p>Before.</p><p><img alt="A cat"></p><p>After.</p>' } });
    const select = $('#webbook-spoken-objects-options');
    const choose = value => { select.value = value; select.dispatchEvent(new window.Event('change')); };
    assert.equal(select.value, 'describe');
    play().click();
    player.last().onend();
    assert.equal(player.last().text, 'A cat');
    // Outlined, not highlighted: a highlight would hide it
    assert.ok($('img').hasAttribute('data-webbook-narrated-image'));
    assert.deepEqual(highlight(), []);
    const explanation = document.getElementById(select.getAttribute('aria-describedby'));
    assert.match(explanation.textContent, /^Reads the book’s descriptions/);
    choose('name');
    assert.match(explanation.textContent, /^Says only/);
    assert.equal(localStorage.getItem('webbook-spoken-objects'), 'name');
    assert.equal(player.last().text, 'image');
    choose('skip');
    assert.equal(player.last().text, 'After.');
    assert.ok(!$('img').hasAttribute('data-webbook-narrated-image'));
    choose('describe');
    assert.equal(player.last().text, 'After.');
});

test('a manual page change cancels speech before the fetch and refreshes the page marker', async () => {
    let loadPage;
    const fetched = new Promise(resolve => { loadPage = resolve; });
    const player = setup({ page: { next: 'other.html' }, routes: { 'other.html': fetched } });
    play().click();
    const outgoing = player.last();
    $('a[rel="next"]').click();
    outgoing.onend();
    assert.equal(player.spoken.length, 1);
    assert.equal(play().getAttribute('aria-label'), 'Play');
    loadPage(html({ marked: false }));
    await tick();
    assert.match(window.location.href, /other\.html/);
    assert.equal(document.head.querySelector('meta[name="webbook-narration"]'), null);
    assert.equal(controls().hidden, true);
    assert.equal(runAction('play-pause'), false);
});

test('speech errors leave Play available, caption navigation still works, and pagehide cancels', async () => {
    const player = setup();
    play().click();
    player.last().onerror({ error: 'synthesis-failed' });
    await tick(35);
    assert.match($('#webbook-action-status').textContent, /Read aloud stopped/);
    assert.equal(play().getAttribute('aria-label'), 'Play');
    play().click();
    $('#webbook-caption-mode-toggle').click();
    assert.equal(controls().hidden, true);
    assert.equal(runAction('next-phrase'), true);
    assert.match($('#webbook-caption-text').textContent, /Third sentence/);
    $('#webbook-caption-mode-toggle').click();
    assert.equal(controls().hidden, false);
    play().click();
    const leaving = player.last();
    window.dispatchEvent(new window.Event('pagehide'));
    leaving.onend();
    assert.equal(player.last(), leaving);
    assert.equal(play().getAttribute('aria-label'), 'Play');
});

test('a speech engine stuck after Pause or a phrase step restores Play at the requested phrase', t => {
    const player = setup({ reportsCancellation: false });
    t.mock.timers.enable({ apis: ['setTimeout'] });
    play().click();
    player.last().onstart();
    assert.equal(player.cancels(), 0);
    play().click();
    play().click();
    const stalled = player.last();
    assert.equal(player.cancels(), 1);
    t.mock.timers.tick(8000);
    t.mock.timers.tick(30);
    assert.match($('#webbook-action-status').textContent, /Read aloud stopped responding/);
    assert.equal(play().getAttribute('aria-label'), 'Play');
    assert.equal(navigator.mediaSession.playbackState, 'paused');
    assert.equal(player.cancels(), 2);

    play().click();
    assert.equal(player.last().text, stalled.text);
    assert.notEqual(player.last(), stalled);
    stalled.onend();
    stalled.onstart();
    assert.equal(player.spoken.length, 3);
    player.last().onstart();
    assert.equal(runAction('next-phrase'), true);
    assert.equal(player.last().text, 'Second sentence.');
    t.mock.timers.tick(8000);
    assert.equal(play().getAttribute('aria-label'), 'Play');
    assert.equal(player.cancels(), 4);
    play().click();
    assert.equal(player.last().text, 'Second sentence.');
    play().click();
});

test('speech progress stays active and a missing end event keeps the current phrase', t => {
    const player = setup();
    t.mock.timers.enable({ apis: ['setTimeout'] });
    play().click();
    const first = player.last();
    first.onstart();
    t.mock.timers.tick(8000);
    first.onboundary({ charIndex: 6 });
    t.mock.timers.tick(7000);
    assert.equal(play().getAttribute('aria-label'), 'Pause');
    assert.equal(player.cancels(), 0);

    // A normal completion clears its timer before the next phrase starts.
    first.onend();
    const second = player.last();
    assert.equal(second.text, 'Second sentence.');
    second.onstart();
    t.mock.timers.tick(8000);
    assert.equal(play().getAttribute('aria-label'), 'Pause');
    t.mock.timers.tick(8000);
    assert.equal(play().getAttribute('aria-label'), 'Play');
    assert.deepEqual(highlight(), ['Second sentence.']);
    assert.equal(player.cancels(), 1);
    second.onend();
    assert.equal(player.spoken.length, 2);
});

test('recorded narration keeps its audio and timeline, and older conversions stay silent', () => {
    const player = setup({ page: { recorded: true } });
    assert.equal(controls().hidden, false);
    assert.equal($('#webbook-narration-position').hidden, false);
    assert.equal(typeof player.actions.get('nexttrack'), 'function');
    runAction('play-pause');
    assert.equal(player.recordedPlays(), 1);
    assert.equal(player.spoken.length, 0);

    setup({ page: { marked: false } });
    assert.equal(controls().hidden, true);
    assert.equal(runAction('play-pause'), false);
});

const contentsPage = `<p>First sentence. Second sentence.</p><p id="third">Third sentence.</p>
    <p><a id="here" href="#third">Third</a> <a id="there" href="chapter.html#later">Chapter</a></p>`;
const arrived = () => new Promise(resolve => setTimeout(resolve, 80));
// In-place navigation remembers the page an earlier test ended on, so this goes back to the first one
async function setupContents() {
    const options = { page: { main: contentsPage }, routes: {
        'index.html': html({ main: contentsPage }),
        'chapter.html': html({ main: '<p>Chapter start.</p><p id="later">Later on.</p>' })
    } };
    setup(options);
    window.Element.prototype.scrollIntoView = () => {};
    window.dispatchEvent(new window.PopStateEvent('popstate'));
    await arrived();
    return setup(options);
}
const follow = id => document.getElementById(id)
    .dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));

test('a link followed while reading moves reading there; while paused, Play starts there', async () => {
    let player = await setupContents();
    play().click();
    assert.equal(player.last().text, 'First sentence.');
    follow('here');
    assert.equal(player.last().text, 'Third sentence.');
    // Read on, then the same link again
    player.last().onend();
    assert.notEqual(player.last().text, 'Third sentence.');
    follow('here');
    assert.equal(player.last().text, 'Third sentence.');

    player = await setupContents();
    play().click();
    play().click();
    const spoken = player.spoken.length;
    follow('here');
    assert.equal(player.spoken.length, spoken, 'a link does not start reading by itself');
    play().click();
    assert.equal(player.last().text, 'Third sentence.');
});

test('a link to a place on another page keeps reading, from that place, and Back returns', async () => {
    const player = await setupContents();
    play().click();
    player.last().onend();
    assert.equal(player.last().text, 'Second sentence.');
    follow('there');
    await arrived();
    assert.equal(player.last().text, 'Later on.');
    history.back();
    await arrived();
    await arrived();
    assert.equal(player.last().text, 'Second sentence.');
});

test('Leave goes past the table, list or other structure being read, playing or paused', () => {
    const leave = () => $('#webbook-escape-btn');
    const label = () => leave().hidden ? null : $('#webbook-escape-label').textContent;
    const reader = setup({ page: { main: `<p>Before.</p><figure><img alt="Only this"></figure>
        <table><tr><td>One</td><td><ul><li>Two</li></ul></td></tr><tr><td>Three</td></tr></table><p id="after">After.</p>
        <ul><li>Item<ol><li>Inner a</li><li>Inner b</li></ol></li><li>Last</li></ul>` } });
    const finish = () => reader.last().onend();
    assert.equal(label(), null);
    play().click();
    assert.equal(label(), null);
    finish();
    assert.equal(reader.last().text, 'Only this');
    assert.equal(label(), null, 'one phrase: Next phrase leaves it');
    finish();
    assert.equal(label(), 'table');
    finish();
    assert.equal(reader.last().text, 'Two');
    assert.equal(label(), 'table', 'the one-item list in the cell is one phrase');
    leave().click();
    assert.equal(reader.last().text, 'After.');
    assert.equal(label(), null);
    assert.equal(document.activeElement.id, 'after');

    // Back in the table while paused: it moves, and says nothing until Play
    play().click();
    $('#webbook-previous-phrase').click();
    assert.equal(label(), 'table');
    const said = reader.spoken.length;
    assert.equal(runAction('skip-past'), true);
    assert.equal(reader.spoken.length, said);
    assert.deepEqual(highlight(), ['After.']);
    play().click();
    assert.equal(reader.last().text, 'After.');

    // The inner list first, then the outer, which ends the book
    for (let i = 0; i < 2; i++) $('#webbook-next-phrase').click();
    assert.equal(reader.last().text, 'Inner a');
    leave().click();
    assert.equal(reader.last().text, 'Last');
    assert.equal(label(), 'list');
    leave().click();
    assert.equal(label(), null);
    assert.deepEqual(highlight(), []);
    assert.match(play().getAttribute('aria-label') ?? play().textContent, /play/i);
});

test('leaving a structure that ends the page goes to the next page, and reading carries on there', async () => {
    const reader = setup({ page: { main: '<ul><li>One</li><li>Two</li></ul>', next: 'two.html' },
        routes: { 'two.html': html({ main: '<h1>Next page.</h1>' }) } });
    play().click();
    $('#webbook-escape-btn').click();
    await tick(50);
    assert.equal(reader.last().text, 'Next page.');
    assert.equal($('#webbook-escape-btn').hidden, true);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { initInPlaceNavigation, navigateToReadingTarget } from '../src/js/in-place-navigation.js';
import { initTocInPageLinks } from '../src/js/popovers.js';

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
let instance = 0;

async function setup(t, { anchored = true, mainId = false } = {}) {
    const dom = new JSDOM(`<html lang="en"><body><button id="toc-button">Contents</button><button id="search-button">Search</button>
        <main${mainId ? ' id="webbook-main"' : ''}><h1 id="first" tabindex="-1">First section</h1><p>Early passage.</p><h2 id="second">Second section</h2><p>Stargazing practice passage.</p><p>Orbiting practice passage.</p></main>
        <nav id="webbook-toc-nav"><a href="chapter.html#second">Second section</a><a href="chapter.html#missing">Missing</a></nav>
        <section id="webbook-search"><form id="webbook-search-form"><input id="webbook-search-input"></form><ol id="webbook-search-results"></ol></section><p id="outside">Outside passage.</p></body></html>`,
    { url: 'https://books.example/chapter.html' + (anchored ? '#first' : '') });
    t.after(() => dom.window.close());
    for (const name of ['window', 'document', 'history', 'location', 'localStorage', 'sessionStorage', 'Element', 'Node', 'NodeFilter', 'Event', 'CustomEvent']) globalThis[name] = dom.window[name];
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: dom.window.navigator });
    globalThis.CSS = { highlights: new Map() };
    globalThis.Highlight = class extends Set { constructor(...ranges) { super(ranges); } };
    let scroll = 0;
    Object.defineProperty(window, 'scrollY', { get: () => scroll });
    window.scrollTo = options => { scroll = options.top || 0; };
    const main = document.querySelector('main');
    [main, ...main.children].forEach((element, index) => {
        element.scrollIntoView = () => { scroll = index * 300; };
        element.getBoundingClientRect = () => ({ top: index * 300 - scroll, bottom: index * 300 + 100 - scroll });
        element.getClientRects = () => [element.getBoundingClientRect()];
    });
    for (const [panel, button] of [['webbook-toc-nav', 'toc-button'], ['webbook-search', 'search-button']]) {
        document.getElementById(panel).hidePopover = () => {
            // Native popovers can return focus to a toolbar button and move the viewport.
            document.getElementById(button).focus();
            scroll = 0;
        };
    }
    document.getElementById('webbook-search').matches = () => false;
    const searchData = {
        version: 1, lang: 'en', pages: [{ href: 'chapter.html', title: 'Chapter' }],
        passages: [
            { page: 0, id: 'second', text: 'Second section', lang: 'en' },
            { page: 0, text: 'Stargazing practice passage.', lang: 'en', selector: { type: 'CssSelector', value: ':scope > p:nth-of-type(2)' } },
            { page: 0, text: 'Orbiting practice passage.', lang: 'en', selector: { type: 'CssSelector', value: ':scope > p:nth-of-type(3)' } },
            { page: 0, id: 'outside', text: 'Outside passage.', lang: 'en' }
        ]
    };
    globalThis.fetch = window.fetch = async () => ({ ok: true, json: async () => searchData });
    const { initBrowserBookmarks } = await import(`../src/js/browser-bookmarks.js?history=${++instance}`);
    initTocInPageLinks();
    initBrowserBookmarks();
    initInPlaceNavigation();
    // Bookmark tracking holds the incoming reading place for 350 ms during initial layout.
    await wait(400);
    if (anchored) document.getElementById('first').focus();
    scroll = 175;
    const go = async direction => {
        const changed = new Promise(resolve => window.addEventListener('popstate', resolve, { once: true }));
        history[direction]();
        await changed;
        await wait(25);
    };
    return { main, go, setScroll: value => { scroll = value; } };
}

for (const drift of [0.25, -0.5, 1, -1]) {
    test(`id-less history focus survives ${drift}px of settled scroll drift`, async t => {
        const { main, go, setScroll } = await setup(t, { mainId: true });
        const first = main.querySelector('p:nth-of-type(2)');
        const second = main.querySelector('p:nth-of-type(3)');
        navigateToReadingTarget(first);
        const returnedScroll = window.scrollY + drift;
        setScroll(returnedScroll);
        // In generated books, focus points at main's id; scroll tracking then uses the heading.
        history.replaceState(history.state, '', '#second');
        navigateToReadingTarget(second);
        await go('back');
        assert.equal(document.activeElement, first);
        assert.equal(window.scrollY, returnedScroll);
        await go('forward');
        assert.equal(document.activeElement, second);
    });
}

test('repeating an id-less result after one pixel of settling adds no history step', async t => {
    const { main, setScroll } = await setup(t, { mainId: true });
    const target = main.querySelector('p:nth-of-type(2)');
    navigateToReadingTarget(target);
    const length = history.length;
    setScroll(window.scrollY + 1);
    history.replaceState(history.state, '', '#second');
    navigateToReadingTarget(target);
    assert.equal(history.length, length);
    assert.equal(document.activeElement, target);
});

test('scrolling away from an id-less result keeps a separate return place', async t => {
    const { main, go, setScroll } = await setup(t, { mainId: true });
    const target = main.querySelector('p:nth-of-type(2)');
    navigateToReadingTarget(target);
    const length = history.length;
    const returnedScroll = window.scrollY + 125;
    setScroll(returnedScroll);
    history.replaceState(history.state, '', '#second');
    navigateToReadingTarget(target);
    assert.equal(history.length, length + 1);
    await go('back');
    assert.equal(window.scrollY, returnedScroll);
    assert.equal(document.activeElement.id, 'second', 'focus follows the current heading after scrolling away');
});

test('Contents saves the reading place before focus tracking and restores scroll and focus in both directions', async t => {
    const { go } = await setup(t);
    const length = history.length;
    let prevented = false;
    document.addEventListener('click', event => { prevented = event.defaultPrevented; });
    document.querySelector('#webbook-toc-nav a').click();
    assert.equal(prevented, true, 'native navigation must not add a second entry');
    assert.equal(history.length, length + 1);
    assert.equal(location.hash, '#second');
    assert.equal(document.activeElement.id, 'second');
    const destinationScroll = window.scrollY;
    await go('back');
    assert.equal(location.hash, '#first');
    assert.equal(window.scrollY, 175, 'Back restores a place scrolled away from its heading');
    assert.equal(document.activeElement.id, 'first');
    await go('forward');
    assert.equal(location.hash, '#second');
    assert.equal(window.scrollY, destinationScroll);
    assert.equal(document.activeElement.id, 'second');
    document.querySelector('#webbook-toc-nav a').click();
    assert.equal(history.length, length + 1, 'activating the same destination adds no step');
});

test('Search saves a step for id-less passages sharing an address, and for a passage with an id', async t => {
    const { go } = await setup(t);
    const { initSearch } = await import(`../src/js/search.js?history=${instance}`);
    initSearch();
    const search = async text => {
        document.getElementById('webbook-search-input').value = text;
        document.getElementById('webbook-search-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        await wait(30);
        const result = document.querySelector('a[data-search-result]');
        assert(result);
        const event = new window.MouseEvent('click', { bubbles: true, cancelable: true });
        result.dispatchEvent(event);
        assert.equal(event.defaultPrevented, true);
    };
    const length = history.length;
    await search('stargazing');
    const stargazing = document.activeElement;
    assert.equal(stargazing.textContent, 'Stargazing practice passage.');
    assert.equal(history.length, length + 1);
    assert.equal(CSS.highlights.get('search').size, 1);
    const firstScroll = window.scrollY;
    await search('stargazing');
    assert.equal(history.length, length + 1, 'the same result adds no duplicate');
    await search('orbiting');
    assert.equal(location.hash, '#second', 'both id-less passages share a section address');
    assert.equal(history.length, length + 2);
    await go('back');
    assert.equal(document.activeElement, stargazing);
    assert.equal(window.scrollY, firstScroll);
    await go('back');
    assert.equal(location.hash, '#first');
    assert.equal(window.scrollY, 175);
    await search('section');
    assert.equal(document.activeElement.id, 'second');
    assert.equal(CSS.highlights.get('search').size, 1);
    await go('back');
    assert.equal(location.hash, '#first');
    assert.equal(window.scrollY, 175);
    document.getElementById('webbook-search-input').value = 'outside';
    document.getElementById('webbook-search-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await wait(30);
    let handled;
    document.addEventListener('click', event => { handled = event.defaultPrevented; event.preventDefault(); }, { once: true });
    document.querySelector('a[data-search-result]').click();
    assert.equal(handled, false, 'a result outside the book text retains native navigation');
    await wait(25);
});

test('modified Contents clicks and missing targets leave navigation and focus alone', async t => {
    await setup(t);
    const length = history.length;
    const target = document.querySelector('#webbook-toc-nav a');
    for (const options of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }]) {
        const event = new window.MouseEvent('click', { bubbles: true, cancelable: true, ...options });
        // Leave the event observable without asking jsdom to open another page.
        document.addEventListener('click', e => e.preventDefault(), { once: true });
        target.dispatchEvent(event);
        assert.equal(history.length, length);
        assert.equal(document.activeElement.id, 'first');
    }
    let handled;
    document.addEventListener('click', event => { handled = event.defaultPrevented; event.preventDefault(); }, { once: true });
    document.querySelector('#webbook-toc-nav a[href$="#missing"]').click();
    assert.equal(handled, false);
    assert.equal(document.activeElement.id, 'first');
    assert.equal(navigateToReadingTarget(document.createElement('p')), false);
    assert.equal(history.length, length);
});

test('a reading place without an anchor returns focus to main, and malformed history focus is ignored', async t => {
    const { go, main } = await setup(t, { anchored: false });
    navigateToReadingTarget(document.getElementById('second'));
    await go('back');
    assert.equal(document.activeElement, main);
    assert.equal(window.scrollY, 175);
    const errors = [];
    window.addEventListener('error', event => { errors.push(event.error); event.preventDefault(); });
    window.dispatchEvent(new window.PopStateEvent('popstate', { state: { webbookReadingFocus: '[' } }));
    await wait(25);
    assert.deepEqual(errors, []);
});

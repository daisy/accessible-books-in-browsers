import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAudioMap, cueOffsetForFragment, tocHeadingClips } from '../build/audio-map.js';

test('maps pages and top-level chapters onto cumulative book audio time', () => {
    const site = {
        pages: [
            { outputFilename: 'index.html', title: 'Front' },
            { outputFilename: 'one.html', title: 'One' },
            { outputFilename: 'two.html', title: 'Two' }
        ],
        toc: [
            { title: 'One', href: 'one.html#chapter', children: [] },
            { title: 'Two', href: 'two.html', children: [] }
        ]
    };
    const sources = new Map([
        ['index.html', { audio: null, bodyHtml: '<h1>Front</h1>' }],
        ['one.html', { audio: { duration: 20, cues: [{ id: 'before', start: 0 }, { id: 'inside', start: 4 }] },
            bodyHtml: '<p id="before">Before</p><section id="chapter"><p id="inside">Inside</p></section>' }],
        ['two.html', { audio: { duration: 10, cues: [{ id: 'two', start: 0 }] }, bodyHtml: '<h1 id="two">Two</h1>' }]
    ]);

    const result = createAudioMap(site, sources);
    assert.equal(result.duration, 30);
    assert.deepEqual(result.pages.map(({ href, start, duration }) => ({ href, start, duration })), [
        { href: 'index.html', start: 0, duration: 0 },
        { href: 'one.html', start: 0, duration: 20 },
        { href: 'two.html', start: 20, duration: 10 }
    ]);
    assert.deepEqual(result.chapters, [
        { title: 'One', href: 'one.html#chapter', time: 4 },
        { title: 'Two', href: 'two.html', time: 20 }
    ]);
});

test('finds the first cue at, inside, or after a fragment target', () => {
    const html = '<p id="before">Before</p><section id="chapter"><h2>Chapter</h2><p id="inside">Text</p></section><p id="after">After</p>';
    const cues = [{ id: 'before', start: 0 }, { id: 'inside', start: 3 }, { id: 'after', start: 8 }];
    assert.equal(cueOffsetForFragment(html, 'chapter', cues), 3);
    assert.equal(cueOffsetForFragment(html, 'after', cues), 8);
    assert.equal(cueOffsetForFragment(html, 'missing', cues), 0);
});

test('does not create a map without narration, and gives chapters without narration no place', () => {
    const silent = { pages: [{ outputFilename: 'index.html', title: 'Book' }], toc: [] };
    assert.equal(createAudioMap(silent, new Map([['index.html', { audio: null, bodyHtml: '' }]])), null);

    const site = {
        pages: [
            { outputFilename: 'index.html', title: 'Book' },
            { outputFilename: 'one.html', title: 'One' },
            { outputFilename: 'end.html', title: 'End' }
        ],
        toc: [
            { title: 'Book', href: 'index.html', children: [] },
            { title: 'One', href: 'one.html', children: [] },
            { title: 'Silent end', href: 'end.html', children: [] }
        ]
    };
    const sources = new Map([
        ['index.html', { audio: null, bodyHtml: '<h1>Book</h1>' }],
        ['one.html', { audio: { duration: 5, cues: [{ id: 'one', start: 0 }] }, bodyHtml: '<h1 id="one">One</h1>' }],
        ['end.html', { audio: null, bodyHtml: '<h1>End</h1>' }]
    ]);
    assert.deepEqual(createAudioMap(site, sources).chapters.map(chapter => chapter.title), ['One']);
});

test('uses the level below when the top level holds fewer than two narrated chapters', () => {
    const site = {
        pages: [
            { outputFilename: 'index.html', title: 'Cover' },
            { outputFilename: 'one.html', title: 'One' },
            { outputFilename: 'two.html', title: 'Two' }
        ],
        toc: [
            { title: 'Report', href: 'one.html#report', children: [
                { title: 'One', href: 'one.html', children: [] },
                { title: 'Two', href: 'two.html', children: [] }
            ] }
        ]
    };
    const sources = new Map([
        ['index.html', { audio: null, bodyHtml: '<h1>Cover</h1>' }],
        ['one.html', { audio: { duration: 5, cues: [{ id: 'one', start: 0 }] }, bodyHtml: '<h1 id="one">One</h1>' }],
        ['two.html', { audio: { duration: 5, cues: [{ id: 'two', start: 0 }] }, bodyHtml: '<h1 id="two">Two</h1>' }]
    ]);
    assert.deepEqual(createAudioMap(site, sources).chapters.map(chapter => chapter.title), ['One', 'Two']);
});

test('finds where each TOC item\'s heading is spoken, at every level, under the TOC\'s item ids', () => {
    const site = {
        coverHref: 'index.html',
        toc: [
            { title: 'Cover', href: 'index.html', children: [
                { title: 'One', href: 'one.html#one', children: [
                    { title: 'Part two', href: 'one.html#part', children: [] },
                    { title: 'No heading', href: 'one.html#plain', children: [] },
                    { title: 'Silent heading', href: 'one.html#quiet', children: [] }
                ] },
                { title: '2. Header', href: 'two.html', children: [] },
                { title: 'Whole section', href: 'three.html', children: [] },
                { title: 'Inside', href: 'four.html#phrase', children: [] }
            ] }
        ]
    };
    const sources = new Map([
        ['index.html', { audio: null, bodyHtml: '<h1>Cover</h1>' }],
        ['one.html', { audio: { duration: 30, cues: [
            { id: 'h-one', start: 0 }, { id: 'p1', start: 3 },
            { id: 'h-part-a', start: 10 }, { id: 'h-part-b', start: 12 }, { id: 'p2', start: 14 },
            { id: 'p3', start: 20 }, { id: 'p4', start: 25 }
        ] }, bodyHtml: '<section id="one"><h1><span id="h-one">One</span></h1><p id="p1">Text</p>'
            + '<section id="part"><h2><span id="h-part-a">Part</span> <span id="h-part-b">two</span></h2><p id="p2">More</p></section>'
            + '<div id="plain"><p id="p3">Last</p></div>'
            + '<section id="quiet"><h2>Quiet</h2><p id="p4">After</p></section></section>' }],
        ['two.html', { audio: { duration: 5, cues: [{ id: 'header', start: 0 }] },
            bodyHtml: '<header id="header"><h1>Chapter Two: Header</h1></header>' }],
        ['three.html', { audio: { duration: 5, cues: [{ id: 'all', start: 0 }] },
            bodyHtml: '<section id="all"><h1>Three</h1><p>Text</p></section>' }],
        ['four.html', { audio: { duration: 5, cues: [{ id: 'phrase', start: 0 }] },
            bodyHtml: '<h2><span id="phrase">Inside</span></h2>' }]
    ]);

    assert.deepEqual(tocHeadingClips(site, sources), [
        { itemId: 'toc-1-1', title: 'One', page: 'one.html', cues: [0], headingText: 'One' },
        { itemId: 'toc-1-1-1', title: 'Part two', page: 'one.html', cues: [2, 3], headingText: 'Part two' },
        { itemId: 'toc-1-2', title: '2. Header', page: 'two.html', cues: [0], headingText: 'Chapter Two: Header' },
        { itemId: 'toc-1-4', title: 'Inside', page: 'four.html', cues: [0], headingText: 'Inside' }
    ]);
});

test('names the TOC narration file in the map, when there is one', () => {
    const site = { pages: [{ outputFilename: 'one.html', title: 'One' }], toc: [] };
    const sources = new Map([['one.html', { audio: { audioHref: 'audio/one.mp3', duration: 5, cues: [] }, bodyHtml: '' }]]);
    assert.equal(createAudioMap(site, sources).tocNarration, undefined);
    assert.deepEqual(createAudioMap(site, sources, { audio: 'audio/toc.mp3', vtt: 'vtt/toc.vtt' }).tocNarration,
        { audio: 'audio/toc.mp3', vtt: 'vtt/toc.vtt' });
    assert.equal(createAudioMap(site, sources).pages[0].audio, 'audio/one.mp3');
});

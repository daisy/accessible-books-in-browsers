import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { collectSpeechPieces } from '../src/js/speech-text.js';

function pieces(html, canRead) {
    const doc = new JSDOM(html).window.document;
    return collectSpeechPieces(doc.querySelector('main'), canRead);
}

test('speech follows block order and reads inline text as part of the same sentence', () => {
    const content = pieces('<html lang="en"><main><h1>Heading</h1><blockquote><p>First <em>sentence</em>. Second sentence.</p></blockquote><ul><li>Parent <ul><li>Child</li></ul> Tail</li></ul><table><caption>Table</caption><tr><th>Key</th><td><p>Value</p></td></tr></table><dl><dt>Term</dt><dd>Definition</dd></dl></main>');
    assert.deepEqual(content.map(piece => piece.text), ['Heading', 'First sentence.', 'Second sentence.',
        'Parent', 'Child', 'Tail', 'Table', 'Key', 'Value', 'Term', 'Definition']);
    assert.equal(content[1].ranges.length, 1);
    assert.equal(content[1].ranges[0].toString(), 'First sentence.');
    assert.equal(content[1].element.localName, 'p');
});

test('excluded text enters neither speech nor the highlight, even inside one sentence', () => {
    const content = pieces(`<html lang="en"><style>.css-hidden { display: none }</style><main>
        <p>Words <span class="epubtype_note">note</span><em>between</em><span hidden>hidden</span> visible
        <span aria-hidden="true">aria</span><span class="css-hidden">css</span>
        <a class="webbook">bookmark</a><span data-webbook-reader>reader</span>
        <math><mi>Math</mi></math><img alt="Image"> words.</p>
        <aside class="epubtype_note"><p>Skipped note</p></aside>
        <details><summary>Summary</summary><p>Collapsed text</p></details>
    </main>`, element => !element.matches('.epubtype_note'));
    assert.deepEqual(content.map(piece => piece.text), ['Words between visible words.', 'Summary']);
    assert.ok(content[0].ranges.length > 1);
    assert.equal(content[0].ranges.map(range => range.toString()).join('').replace(/\s+/g, ' ').trim(),
        'Words between visible words.');
});

test('different languages and vertical Japanese text retain their reading order', () => {
    const content = pieces(`<html lang="en" class="webbook-vertical"><main lang="ja-jp" style="writing-mode: vertical-rl">
        <p><ruby>本<rt>ほん</rt></ruby>を読みます。次の文です。</p><p lang="fr">Bonjour <span lang="en">friend</span> !</p>
        <p lang="bad_tag">最後です。</p></main>`);
    assert.deepEqual(content.map(({ text, lang }) => [text, lang]), [
        ['本を読みます。', 'ja-JP'], ['次の文です。', 'ja-JP'], ['Bonjour', 'fr'], ['friend', 'en'],
        ['!', 'fr'], ['最後です。', 'ja-JP']
    ]);
});

test('commas split ordinary sentences into phrases with matching DOM ranges', () => {
    const content = pieces(`<main lang="en"><p>We packed <em>lunch,</em> then left. It cost 1,200 dollars.
        He said “go,” and we went.</p><p lang="ja">春です、花が咲きました。</p></main>`);
    const expected = ['We packed lunch,', 'then left.', 'It cost 1,200 dollars.', 'He said “go,”',
        'and we went.', '春です、', '花が咲きました。'];
    assert.deepEqual(content.map(piece => piece.text), expected);
    assert.deepEqual(content.map(piece => piece.ranges[0].toString()), expected);
});

test('long utterances split at clauses, then words, with a Unicode-safe fallback', () => {
    const clause = 'one '.repeat(19).trim() + ';';
    const remaining = 'word '.repeat(47).trim() + '.';
    const token = 'é'.repeat(199) + '𐐀'.repeat(9) + '.';
    const content = pieces(`<main lang="en"><p>${clause} ${remaining}</p><p>${token}</p></main>`);
    assert.equal(content[0].text, clause);
    assert.equal(content.filter(piece => piece.element === content[0].element).map(piece => piece.text).join(' '), `${clause} ${remaining}`);
    assert.equal(content.filter(piece => piece.element !== content[0].element).map(piece => piece.text).join(''), token);
    for (const piece of content) {
        assert.ok(piece.text.length <= 200);
        assert.ok(piece.text.isWellFormed());
        assert.equal(piece.ranges[0].toString(), piece.text);
    }
});

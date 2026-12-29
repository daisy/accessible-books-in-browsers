import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { collectSpeechPieces } from '../src/js/speech-text.js';

function pieces(html, canRead, objects) {
    const { window } = new JSDOM(html);
    const doc = window.document;
    // jsdom can't compute a MathML element's style; the text around it stands in
    const computed = window.getComputedStyle.bind(window);
    window.getComputedStyle = element => computed(element.localName === 'math' ? element.parentElement : element);
    return collectSpeechPieces(doc.querySelector('main'), canRead, objects);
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
        <svg><text>Drawing</text></svg><img alt=""> words.</p>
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

const objects = `<main lang="en"><p>Here <math alttext=" x plus 1 "><mi>x</mi></math> is
    <math><mi>y</mi></math><math alttext="hidden" aria-hidden="true"><mi>w</mi></math> odd.</p>
    <div><span class="webbook-copy-unit" data-webbook-reader><span class="webbook-copy-source" data-webbook-reader><math
        display="block" alttext="a equals b"><mi>a</mi></math></span><button class="webbook">Copy</button></span></div>
    <figure><picture><source><img id="cat" alt="A cat, asleep"></picture><button class="webbook">Enlarge</button><figcaption>Figure 1</figcaption></figure>
    <p><img alt=""><img alt="ornament" role="presentation"><img></p>
    <pre lang="zxx"><code>let x = 1;</code></pre>
    <div class="webbook-copy-unit webbook-copy-code" data-webbook-reader><pre>let y;</pre><button class="webbook">Copy</button></div>
    <p class="epubtype_note"><math alttext="skipped"><mi>n</mi></math><img alt="skipped"></p></main>`;
const canRead = element => !element.matches('.epubtype_note');

test('images and equations are read by their descriptions, and code by what it is', () => {
    const content = pieces(objects, canRead);
    assert.deepEqual(content.map(piece => piece.text), ['Here x plus 1 is equation odd.', 'a equals b',
        'A cat,', 'asleep', 'Figure 1', 'image', 'code block', 'code block']);
    assert.ok(content.every(piece => piece.lang === 'en'));
    // The highlight takes in the whole object, and the words around it stay in order
    assert.equal(content[0].ranges[1].toString(), 'x');
    assert.equal(content[1].ranges.length, 1);
    assert.equal(content[1].ranges[0].startContainer.localName, 'math');
    assert.equal(content[3].ranges[0].cloneContents().firstChild.id, 'cat');
    assert.deepEqual(content.slice(-2).map(piece => piece.ranges[0].toString()), ['let x = 1;', 'let y;']);
});

test('an image whose caption repeats its alt text is only named', () => {
    const read = (alt, caption) => pieces(`<main lang="en"><figure><img alt="${alt}"><figcaption>${caption}</figcaption></figure></main>`)[0].text;
    assert.equal(read('The life of a file.', '<b>Figure 8.</b> The life of a file'), 'image');
    assert.equal(read('The life of a file', 'Figure 8. The lives of files'), 'The life of a file');
    assert.equal(read('Cat', 'Figure 2. Categories'), 'Cat');
    assert.equal(read('猫。', '図1　猫'), 'image');
});

test('images, equations and code can be named only, or skipped', () => {
    assert.deepEqual(pieces(objects, canRead, 'name').map(piece => piece.text), ['Here equation is equation odd.', 'equation',
        'image', 'Figure 1', 'image', 'code block', 'code block']);
    assert.deepEqual(pieces(objects, canRead, 'skip').map(piece => piece.text), ['Here is odd.', 'Figure 1']);
});

test('tables and numbered equations are read, inside the boxes the converter puts them in', () => {
    // As responsive-tables.js and the reader's startup leave them: marked as the reader's
    const box = 'role="region" tabindex="0" data-webbook-reader=""';
    const content = pieces(`<main lang="en"><p>Before.</p>
        <div class="webbook-table-scroll" ${box}><table><caption>Sizes</caption><tr><th>Name</th><th>Size</th></tr>
        <tr><td>Small</td><td><math alttext="x squared"><mi>x</mi></math></td></tr><tr><td></td><td>9</td></tr></table></div>
        <div class="webbook-equation"><span class="webbook-equation-scroll" ${box}><math alttext="a equals b"><mi>a</mi></math></span>
        <span class="webbook-equation-number">(1.6)</span></div>
        <div data-webbook-reader>The reader's own</div><p>After.</p></main>`);
    assert.deepEqual(content.map(piece => piece.text), ['Before.', 'Sizes', 'Name', 'Size', 'Small', 'x squared', '9',
        'a equals b (1.6)', 'After.']);
    assert.equal(content[4].element.localName, 'td');
});

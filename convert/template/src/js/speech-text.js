import { wordsForObject } from './spoken-objects.js';

// Build speech text and its DOM ranges together so excluded inline content cannot leak into an
// utterance or its highlight. This module does not depend on the speech engine.
const BLOCK = 'address, article, aside, blockquote, caption, dd, div, dl, dt, fieldset, figcaption, figure, footer, form, h1, h2, h3, h4, h5, h6, header, hr, legend, li, nav, ol, p, pre, section, table, tbody, td, th, thead, tr, ul, [role="heading"]';
const HIDDEN = '.webbook, [data-webbook-reader], [hidden], [aria-hidden="true" i]';
// The reader's own boxes with the book's content inside: around a display equation or code
// (copy-content.js), and the converter's, for scrolling a wide table or numbered equation
const CONTENT_BOX = '.webbook-copy-unit, .webbook-copy-source, .webbook-table-scroll, .webbook-equation-scroll';
const EXCLUDED = HIDDEN + ', audio, rp, rt, script, style, svg, template, video';
const MAX_UTTERANCE_LENGTH = 200;

function languageTag(value, fallback) {
    if (!value?.trim()) return fallback;
    try { return Intl.getCanonicalLocales(value.trim())[0] ?? fallback; }
    catch { return fallback; }
}

export function speechPageLanguage(main) {
    const fallback = languageTag(main?.ownerDocument.documentElement.lang, '');
    return languageTag(main?.getAttribute('lang'), fallback);
}

export function collectSpeechPieces(main, canRead = () => true, objects = 'describe') {
    if (!main) return [];
    const doc = main.ownerDocument;
    const pieces = [];
    const segmenters = new Map();
    let chunks = [], text = '', group = 0;

    function segmenter(lang, granularity) {
        if (!Intl.Segmenter) return null;
        const key = lang + ':' + granularity;
        if (!segmenters.has(key)) {
            segmenters.set(key, new Intl.Segmenter(lang || undefined, { granularity }));
        }
        return segmenters.get(key);
    }

    function append(value, node) {
        if (!value) return;
        chunks.push({ start: text.length, end: text.length + value.length, node, group });
        text += value;
    }

    let block = main, lang = speechPageLanguage(main);

    function flush() {
        if (text.trim()) {
            // Source indentation and soft wraps do not mark sentence endings in rendered text.
            const unwrapped = text.replace(/\s/gu, ' ');
            const sentences = segmenter(lang, 'sentence')?.segment(unwrapped)
                ?? Array.from(unwrapped.matchAll(/[^.!?。！？]*[.!?。！？]+|[^.!?。！？]+$/gu),
                    match => ({ segment: match[0], index: match.index }));
            let firstChunk = 0;
            for (const { segment, index } of sentences) {
                for (const [start, end] of splitSentence(segment, index, lang, segmenter)) {
                    while (chunks[firstChunk]?.end <= start) firstChunk++;
                    const ranges = rangesForText(doc, chunks, firstChunk, start, end);
                    if (ranges.length) {
                        pieces.push({ text: text.slice(start, end).replace(/\s+/gu, ' '), lang, element: block, ranges });
                    }
                }
            }
        }
        chunks = [];
        text = '';
    }

    function visit(element, parentBlock, parentLang) {
        if ((element.matches(EXCLUDED) && !element.matches(CONTENT_BOX)) || !canRead(element)) {
            if (element.matches('svg')) append(' ', null);
            group++;
            return;
        }
        const style = doc.defaultView.getComputedStyle(element);
        if (style.display === 'none') {
            group++;
            return;
        }
        if (element.localName === 'br') {
            append('\n', null);
            return;
        }
        const ownBlock = element.matches(BLOCK) ? element : parentBlock;
        const words = wordsForObject(element, objects);
        // "Code block" is in the language around the code, whatever the code is marked as
        const ownLang = element.localName === 'pre' ? parentLang : languageTag(element.getAttribute('lang'), parentLang);
        const boundary = block !== ownBlock || lang !== ownLang;
        if (boundary) {
            flush();
            block = ownBlock;
            lang = ownLang;
        }
        const visibleText = style.visibility !== 'hidden' && style.visibility !== 'collapse';
        const summary = element.matches('details:not([open])') ? element.querySelector(':scope > summary') : undefined;
        if (words !== undefined) {
            // One range for the whole object, apart from the text on either side
            append(' ', null);
            group++;
            if (visibleText) append(words, element);
            append(' ', null);
            group++;
        }
        for (const child of words === undefined ? element.childNodes : []) {
            if (summary !== undefined && child !== summary) {
                group++;
            } else if (child.nodeType === 1) {
                visit(child, ownBlock, ownLang);
            } else if (child.nodeType === 3) {
                if (visibleText) append(child.data, child);
                else group++;
            }
        }
        if (boundary) {
            flush();
            block = parentBlock;
            lang = parentLang;
        }
    }

    visit(main, block, lang);
    flush();
    return pieces;
}

function* splitSentence(sentence, offset, lang, segmenter) {
    let start = 0;
    for (const comma of sentence.matchAll(/[,،、，][\p{Pe}\p{Pf}"']*/gu)) {
        const before = sentence.slice(Math.max(0, comma.index - 2), comma.index);
        const after = sentence.slice(comma.index + 1, comma.index + 3);
        if (/\p{Nd}$/u.test(before) && /^\p{Nd}/u.test(after)) continue;
        const end = comma.index + comma[0].length;
        yield* splitLongPhrase(sentence.slice(start, end), offset + start, lang, segmenter);
        start = end;
    }
    yield* splitLongPhrase(sentence.slice(start), offset + start, lang, segmenter);
}

function* splitLongPhrase(phrase, offset, lang, segmenter) {
    let start = phrase.length - phrase.trimStart().length;
    const end = phrase.trimEnd().length;
    if (start >= end) return;

    if (end - start > MAX_UTTERANCE_LENGTH) {
        const clauses = Array.from(phrase.matchAll(/[:;–—-](?=\s|$)|[；：]/gu),
            match => match.index + match[0].length);
        const words = Array.from(segmenter(lang, 'word')?.segment(phrase) ?? phrase.matchAll(/\S+\s*/gu),
            word => word.index + (word.segment ?? word[0]).length);
        while (end - start > MAX_UTTERANCE_LENGTH) {
            const limit = start + MAX_UTTERANCE_LENGTH;
            const clause = clauses.filter(index => index > start && index <= limit).at(-1);
            const word = words.filter(index => index > start && index <= limit).at(-1);
            let cut = clause ?? word ?? limit;
            // Avoid splitting a UTF-16 surrogate pair when a single token exceeds the limit.
            if (!clause && !word && /[\uD800-\uDBFF]/u.test(phrase[cut - 1])) cut--;
            yield [offset + start, offset + start + phrase.slice(start, cut).trimEnd().length];
            start = cut;
            while (start < end && /\s/u.test(phrase[start])) start++;
        }
    }
    if (start < end) yield [offset + start, offset + end];
}

function rangesForText(doc, chunks, firstChunk, start, end) {
    const ranges = [];
    let group = null, range;
    for (let i = firstChunk; i < chunks.length && chunks[i].start < end; i++) {
        const chunk = chunks[i];
        if (!chunk.node) continue;
        if (chunk.node.nodeType === 1) {
            const whole = doc.createRange();
            // An image has no contents. Otherwise its contents, so the range holds when the reader
            // puts a box around the equation or code.
            if (chunk.node.localName === 'img') whole.selectNode(chunk.node);
            else whole.selectNodeContents(chunk.node);
            ranges.push(whole);
            continue;
        }
        if (group !== chunk.group) {
            group = chunk.group;
            range = doc.createRange();
            range.setStart(chunk.node, Math.max(0, start - chunk.start));
            ranges.push(range);
        }
        range.setEnd(chunk.node, Math.min(chunk.end, end) - chunk.start);
    }
    return ranges;
}

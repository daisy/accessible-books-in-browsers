import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseClips } from '../src/js/contents-speech.js';

test('each TOC item spans its cues in the TOC narration, a heading in several phrases included', () => {
    const vtt = `WEBVTT

1
00:00:00.000 --> 00:00:02.500
{"selector":{"type":"FragmentSelector","value":"toc-1","refinedBy":{"type":"CssSelector","value":":scope > a"}}}

2
00:00:02.500 --> 00:00:04.000
{"selector":{"type":"FragmentSelector","value":"toc-1-1","refinedBy":{"type":"CssSelector","value":":scope > a"}}}

3
00:00:04.000 --> 00:01:05.250
{"selector":{"type":"FragmentSelector","value":"toc-1-1","refinedBy":{"type":"CssSelector","value":":scope > a"}}}
`;
    assert.deepEqual(Object.fromEntries(parseClips(vtt)), {
        'toc-1': { start: 0, end: 2.5 },
        'toc-1-1': { start: 2.5, end: 65.25 }
    });
});

import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { CONVERTER_OPTIONS } from '../build/options.js';
import { libraryXpl, optionsTable, pipelineOptions, scriptXpl, XPROC_FOLDER } from '../scripts/pipeline-script.mjs';

const xproc = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../pipeline-module/epub3-to-webbook', XPROC_FOLDER);
const regenerate = 'Run: node convert/scripts/pipeline-script.mjs pipeline-module/epub3-to-webbook';

test('the Pipeline script\'s XProc files are generated from the options list', async () => {
    assert.equal(await fs.readFile(path.join(xproc, 'epub3-to-webbook.xpl'), 'utf8'), scriptXpl(), regenerate);
    assert.equal(await fs.readFile(path.join(xproc, 'library.xpl'), 'utf8'), libraryXpl(), regenerate);
});

test('the Pipeline script offers the web page\'s options and the update channel, with real flags', () => {
    const offered = pipelineOptions().map(option => option.name).sort();
    assert.deepEqual(offered, ['audio-cleanup', 'audio-enhance', 'heading-titles', 'identifier', 'include-non-linear',
        'language', 'publisher-styles', 'remote-ui', 'small-audio', 'split-chapters', 'ui-base-url']);
    const flags = new Set(CONVERTER_OPTIONS.flatMap(option => [option.flag, option.negation?.flag]).filter(Boolean).map(flag => flag.split(' ')[0]));
    for (const line of optionsTable().trim().split('\n')) {
        const [name, kind, flag, negation] = line.split('\t');
        assert(['boolean', 'string'].includes(kind), `${name}: ${kind}`);
        for (const given of [flag, negation].filter(Boolean)) assert(flags.has(given), `${name}: ${given} isn't a converter flag`);
        assert(flag || negation, `${name} has no flag`);
    }
});

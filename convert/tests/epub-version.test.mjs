import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { parse } from '../build/epubParser/package-document.js';

const opf = version => `<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf"${version === undefined ? '' : ` version="${version}"`} unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">test</dc:identifier><dc:title>Test</dc:title><dc:language>en</dc:language></metadata><manifest><item id="chapter" href="chapter.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="chapter"/></spine></package>`;

test('the converter accepts EPUB 3 package documents only', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'webbook-epub-version-'));
    try {
        const file = path.join(dir, 'package.opf');
        for (const version of ['3.0', '3.3']) {
            await fs.writeFile(file, opf(version));
            await assert.doesNotReject(parse(file), `EPUB ${version}`);
        }
        await fs.writeFile(file, opf('2.0'));
        await assert.rejects(parse(file), /This is an EPUB 2\.0 publication\. The converter accepts EPUB 3 publications only\./);
        await fs.writeFile(file, opf(undefined));
        await assert.rejects(parse(file), /no version/);
    } finally {
        await fs.rm(dir, { recursive: true, force: true });
    }
});

import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { JSDOM } from 'jsdom';

const exec = promisify(execFile);
const chapter = (title, lang = 'en') => `<html xmlns="http://www.w3.org/1999/xhtml" lang="${lang}"><head><title>${title}</title></head>
    <body><h1>${title}</h1><p>A sentence.</p></body></html>`;
const packageDoc = overlay => `<package xmlns="http://www.idpf.org/2007/opf" xmlns:dc="http://purl.org/dc/elements/1.1/" version="3.0" unique-identifier="id">
    <metadata><dc:identifier id="id">speech-test</dc:identifier><dc:title>Speech test</dc:title><dc:language>en</dc:language></metadata>
    <manifest><item id="nav" href="nav.xhtml" properties="nav" media-type="application/xhtml+xml"/>
        <item id="front" href="front.xhtml" media-type="application/xhtml+xml"/>
        <item id="chapter" href="chapter.xhtml" media-type="application/xhtml+xml"/>
        <item id="notes" href="notes.xhtml" media-type="application/xhtml+xml"${overlay ? ' media-overlay="smil"' : ''}/>
        ${overlay ? '<item id="smil" href="notes.smil" media-type="application/smil+xml"/>' : ''}
    </manifest><spine><itemref idref="front"/><itemref idref="chapter"/><itemref idref="notes" linear="no"/></spine>
</package>`;

test('the converter marks all reading pages only when the whole EPUB has no Media Overlays', async t => {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'webbook-speech-'));
    t.after(() => fs.rm(directory, { recursive: true, force: true }));
    const source = path.join(directory, 'source');
    await fs.mkdir(path.join(source, 'META-INF'), { recursive: true });
    const files = {
        'META-INF/container.xml': '<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>',
        'nav.xhtml': '<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body><nav epub:type="toc"><ol><li><a href="chapter.xhtml">Chapter</a></li></ol></nav></body></html>',
        'front.xhtml': chapter('Front matter'),
        'chapter.xhtml': chapter('Chapitre', 'fr'),
        'notes.xhtml': chapter('Notes'),
        'notes.smil': '<smil xmlns="http://www.w3.org/ns/SMIL"><body/></smil>'
    };
    await Promise.all(Object.entries(files).map(([file, content]) => fs.writeFile(path.join(source, file), content)));

    for (const overlay of [false, true]) {
        await fs.writeFile(path.join(source, 'book.opf'), packageDoc(overlay));
        const output = path.join(directory, overlay ? 'narrated' : 'unnarrated');
        await exec(process.execPath, ['build/index.js', 'convert', source, output, 'template', '--no-remote-ui'],
            { cwd: new URL('../', import.meta.url) });
        for (const filename of ['index.html', 'chapter.html']) {
            const doc = new JSDOM(await fs.readFile(path.join(output, filename), 'utf8')).window.document;
            assert.equal(doc.head.querySelector('meta[name="webbook-narration"]')?.content, overlay ? undefined : 'none');
            assert.equal(doc.querySelector('audio'), null);
            if (filename === 'chapter.html') assert.equal(doc.querySelector('main').lang, 'fr');
        }
    }
});

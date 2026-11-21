import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../build/index.js', import.meta.url));
const template = fileURLToPath(new URL('../template', import.meta.url));

// An unpacked book whose cover image is a link to a private file outside it
async function linkedBook(dir) {
    const source = path.join(dir, 'book');
    await fs.mkdir(path.join(source, 'META-INF'), { recursive: true });
    await fs.writeFile(path.join(source, 'mimetype'), 'application/epub+zip');
    await fs.writeFile(path.join(source, 'META-INF/container.xml'), '<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="package.opf" media-type="application/oebps-package+xml"/></rootfiles></container>');
    await fs.writeFile(path.join(source, 'package.opf'), '<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">test</dc:identifier><dc:title>Test</dc:title><dc:language>en</dc:language></metadata><manifest><item id="chapter" href="chapter.xhtml" media-type="application/xhtml+xml"/><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="cover" href="cover.png" media-type="image/png"/></manifest><spine><itemref idref="chapter"/></spine></package>');
    await fs.writeFile(path.join(source, 'chapter.xhtml'), '<html xmlns="http://www.w3.org/1999/xhtml"><head><title>Test</title></head><body><h1>Test</h1><img src="cover.png" alt="Cover"/></body></html>');
    await fs.writeFile(path.join(source, 'nav.xhtml'), '<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Contents</title></head><body><nav epub:type="toc"><ol><li><a href="chapter.xhtml">Test</a></li></ol></nav></body></html>');
    await fs.writeFile(path.join(dir, 'private.txt'), 'private');
    await fs.symlink(path.join(dir, 'private.txt'), path.join(source, 'cover.png'));
    return source;
}

const convert = (input, output) =>
    execFileSync(process.execPath, [cli, 'convert', input, output, template, '--no-remote-ui'], { encoding: 'utf8', stdio: 'pipe' });

test('an EPUB with a symbolic link is refused, packed or unpacked, and nothing is written', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'webbook-symlinks-'));
    try {
        const source = await linkedBook(dir);
        const epub = path.join(dir, 'book.epub');
        // --symlinks stores the link itself, as a crafted EPUB would
        execFileSync('zip', ['-q', '-X', '-r', '--symlinks', epub, '.'], { cwd: source });
        for (const [input, name] of [[source, 'from-folder'], [epub, 'from-epub']]) {
            const output = path.join(dir, name);
            assert.throws(() => convert(input, output), error => /symbolic link \(cover\.png\)/.test(error.stderr + error.stdout), name);
            await assert.rejects(fs.access(output), name);
        }
        assert.equal(await fs.readFile(path.join(dir, 'private.txt'), 'utf8'), 'private');
    } finally {
        await fs.rm(dir, { recursive: true, force: true });
    }
});

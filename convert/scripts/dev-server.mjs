// npm run dev: tries the reader in template/ on the books already in the repo, without converting
// them again or writing to them.
//
// Two servers, on this computer only:
//   the books      http://localhost:8710  demos/ and epubtest-books/
//   the template   http://localhost:8711  a reader release built from template/, as an update channel
//
// The books ask daisy.org for reader updates. As each page is served, that address is changed to the
// template's server. A change in template/ builds a new release: reload the page to see it.
// Not 8080: a page that another local server sent from the same address can stay in the browser's
// cache, with its old reader. Other ports: npm run dev -- 9000 9001
import http from 'node:http';
import fs from 'node:fs/promises';
import { createReadStream, watch } from 'node:fs';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream';
import { promisify } from 'node:util';
import os from 'node:os';
import path from 'node:path';

const [booksPort = 8710, templatePort = 8711] = process.argv.slice(2).map(Number);
if (![booksPort, templatePort].every(port => Number.isInteger(port) && port > 0 && port < 65536) || booksPort === templatePort) {
    console.error('Usage: npm run dev -- [port for the books] [port for the template]');
    process.exit(1);
}
const here = name => fileURLToPath(new URL(name, import.meta.url));
const repository = here('../../');
const FOLDERS = ['demos', 'epubtest-books'];
const channelFolder = await fs.mkdtemp(path.join(os.tmpdir(), 'webbook-dev-channel-'));
// The reader accepts a channel without HTTPS only on localhost
const channelURL = `http://localhost:${templatePort}/v0/`;

const TYPES = {
    '.html': 'text/html; charset=utf-8', '.xhtml': 'application/xhtml+xml', '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json',
    '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.gif': 'image/gif', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.mp4': 'video/mp4',
    '.vtt': 'text/vtt; charset=utf-8', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf',
    '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8'
};

// The channel's address in a page, and a line ahead of the page's own scripts that forgets the
// release this book used last. Otherwise a new one would show only on the second reload.
function useTemplate(html) {
    const channel = /(<meta name="webbook-ui-channel" content=")[^"]*(")/;
    if (!channel.test(html)) return html;
    const forget = `<script>try{localStorage.removeItem('webbook-ui:'+new URL('./',location.href).href+':manifest')}catch{}</script>`;
    return html.replace(channel, `$1${channelURL}$2`).replace(/<head\b[^>]*>/i, head => head + forget);
}

function send(response, status, body, type = 'text/plain; charset=utf-8', headers = {}) {
    response.writeHead(status, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(body), 'Cache-Control': 'no-store', ...headers });
    response.end(response.req.method === 'HEAD' ? undefined : body);
}

// Audio and video need byte ranges, in Safari above all
async function sendFile(request, response, file, size, headers) {
    const common = { 'Content-Type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream',
        'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes', ...headers };
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range ?? '');
    let start = 0, end = size - 1, status = 200;
    if (range && (range[1] || range[2])) {
        start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
        end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
        if (start > end) return send(response, 416, '', undefined, { 'Content-Range': `bytes */${size}` });
        status = 206;
        common['Content-Range'] = `bytes ${start}-${end}/${size}`;
    }
    response.writeHead(status, { ...common, 'Content-Length': size ? end - start + 1 : 0 });
    if (request.method === 'HEAD' || !size) return response.end();
    pipeline(createReadStream(file, { start, end }), response, () => {}); // A page left early closes it
}

function serve(port, handle) {
    const server = http.createServer((request, response) => {
        if (request.method !== 'GET' && request.method !== 'HEAD') return send(response, 405, 'Not allowed');
        Promise.resolve().then(() => handle(request, response, decodeURIComponent(new URL(request.url, 'http://localhost').pathname)))
            .catch(error => {
                if (response.headersSent) response.destroy();
                else if (['ENOENT', 'ENOTDIR'].includes(error.code)) send(response, 404, 'Not found');
                else if (error instanceof URIError || error.code === 'ERR_INVALID_URL') send(response, 400, 'Bad address');
                else { console.error(error); send(response, 500, 'Server error'); }
            });
    });
    return new Promise((resolve, reject) => {
        server.once('error', error => reject(error.code === 'EADDRINUSE'
            ? new Error(`Port ${port} is in use. Choose others: npm run dev -- 9000 9001`) : error));
        server.listen(port, 'localhost', () => resolve(server));
    });
}

// A file inside a folder, never one outside it
function inside(folder, pathname) {
    const file = path.resolve(folder, pathname.replace(/^\/+/, ''));
    if (file !== folder && !file.startsWith(folder + path.sep)) throw Object.assign(new Error('Outside'), { code: 'ENOENT' });
    return file;
}

async function bookList() {
    const escape = text => text.replace(/[&<>"]/g, character => `&#${character.charCodeAt(0)};`);
    const sections = await Promise.all(FOLDERS.map(async folder => {
        const names = (await fs.readdir(path.join(repository, folder), { withFileTypes: true })).filter(entry => entry.isDirectory()).map(entry => entry.name);
        const books = [];
        for (const name of names.sort()) {
            const index = path.join(repository, folder, name, 'index.html');
            if (await fs.access(index).then(() => true, () => false)) books.push(`<li><a href="/${folder}/${encodeURIComponent(name)}/index.html">${escape(name)}</a></li>`);
        }
        return `<h2>${folder}</h2><ul>${books.join('')}</ul>`;
    }));
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Books with the reader from template/</title></head><body><main><h1>Books with the reader from template/</h1>${sections.join('')}</main></body></html>`;
}

async function serveBooks(request, response, pathname) {
    if (pathname === '/') return send(response, 200, await bookList(), TYPES['.html']);
    const [, folder, ...rest] = pathname.split('/');
    if (!FOLDERS.includes(folder)) return send(response, 404, 'Not found');
    let file = inside(path.join(repository, folder), rest.join('/'));
    let stat = await fs.stat(file);
    if (stat.isDirectory()) {
        if (!pathname.endsWith('/')) return send(response, 302, '', undefined, { Location: encodeURI(pathname) + '/' });
        file = path.join(file, 'index.html');
        stat = await fs.stat(file);
    }
    if (path.extname(file) === '.html') return send(response, 200, useTemplate(await fs.readFile(file, 'utf8')), TYPES['.html']);
    return sendFile(request, response, file, stat.size);
}

async function serveTemplate(request, response, pathname) {
    const headers = { 'Access-Control-Allow-Origin': '*' };
    if (!pathname.startsWith('/v0/')) return send(response, 404, 'Not found', undefined, headers);
    const file = inside(channelFolder, pathname.slice('/v0/'.length));
    const stat = await fs.stat(file);
    if (!stat.isFile()) return send(response, 404, 'Not found', undefined, headers);
    return sendFile(request, response, file, stat.size, headers);
}

const run = promisify(execFile);
let builds = 0;
async function buildRelease() {
    const version = `dev-${process.pid}-${++builds}`;
    await run(process.execPath, [here('build-ui-release.mjs'), channelFolder, version]);
    // Replaced in one step, so a page never reads half of it
    await fs.copyFile(path.join(channelFolder, 'candidate.json'), path.join(channelFolder, 'current.json.next'));
    await fs.rename(path.join(channelFolder, 'current.json.next'), path.join(channelFolder, 'current.json'));
    return version;
}

// The build's own message, without its stack trace
function buildProblem(error) {
    const text = error.stderr || error.message;
    return /^[^\n]*: ERROR: .*$/m.exec(text)?.[0] ?? text;
}

let building = false, again = false, waiting;
async function rebuild() {
    if (building) { again = true; return; }
    building = true;
    do {
        again = false;
        try {
            console.log(`${new Date().toLocaleTimeString()}  Reader rebuilt (${await buildRelease()}). Reload the page.`);
        } catch (error) {
            console.error(`${new Date().toLocaleTimeString()}  The reader didn't build, so books keep the last one.\n${buildProblem(error)}`);
        }
    } while (again);
    building = false;
}

async function finish(code) {
    await fs.rm(channelFolder, { recursive: true, force: true });
    process.exit(code);
}
process.on('SIGINT', () => finish(0));
process.on('SIGTERM', () => finish(0));

try {
    await buildRelease();
    await serve(templatePort, serveTemplate);
    await serve(booksPort, serveBooks);
} catch (error) {
    console.error(error.stderr || error.message);
    await finish(1);
}
const changed = () => { clearTimeout(waiting); waiting = setTimeout(rebuild, 200); };
watch(here('../template/src'), { recursive: true }, changed);
watch(here('../template/index.html'), changed);
console.log(`
Books:     http://localhost:${booksPort}/
Template:  ${channelURL}

The books use the reader from convert/template/. Save a change there, then reload the page.
Press Ctrl+C to stop.
`);

// Runs axe-core in headless Chrome on converted books (the demos by default) and fails on
// WCAG 2.2 A or AA violations. Each selected page is checked as it opens. The first page of each
// book also gets checks in each preset color, with available panels open, and in a simulation of
// the plain reading layout.
//
//   node scripts/check-accessibility.mjs [folder] [--pages N] [--width N] [--report file.json]
//
// Needs Chrome or Chromium: set CHROME_PATH, or it looks in the usual places. Uses the Chrome
// DevTools Protocol directly, so the only dependency is axe-core.

import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const AXE_SOURCE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const PANELS = ['webbook-toc-nav', 'webbook-settings', 'webbook-info', 'webbook-search', 'webbook-menu', 'webbook-copy'];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
    '.mp3': 'audio/mpeg', '.vtt': 'text/vtt', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml', '.gif': 'image/gif', '.webp': 'image/webp' };

// Books spot-checked on these pages only: the math book has hundreds of pages and thousands of
// equations; its representative page has 243 expressions (AGENTS.md)
const SPOT_CHECKS = { 'math-optimization-ml': ['index.html', '9783111375854_001001-5.html'] };

const args = process.argv.slice(2);
const option = name => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
const pageLimit = Number(option('--pages')) || Infinity;
const viewportWidth = Number(option('--width')) || 1280;
const reportFile = option('--report');
const root = path.resolve(args[0] ?? new URL('../../demos', import.meta.url).pathname);

const books = existsSync(path.join(root, 'index.html')) ? ['.'] : readdirSync(root)
    .filter(name => existsSync(path.join(root, name, 'index.html')))
    .sort();
if (!books.length) {
    console.error(`No converted books (folders with index.html) in ${root}`);
    process.exit(2);
}

const server = await serve(root);
const chrome = await launchChrome(viewportWidth);
const results = [];
try {
    for (const book of books) {
        const all = readdirSync(path.join(root, book)).filter(file => file.endsWith('.html')).sort(indexFirst);
        // A very large book is spot-checked on its representative pages (AGENTS.md), not swept page by page
        const pages = (SPOT_CHECKS[book] ? all.filter(file => SPOT_CHECKS[book].includes(file)) : all).slice(0, pageLimit);
        for (const [i, page] of pages.entries()) {
            const url = `${server.url}/${book}/${page}`;
            results.push(...await checkPage(chrome, url, `${book}/${page}`, { panels: i === 0, themes: i === 0 ? ['light', 'dark', 'cream', 'sepia', 'gray', 'blue'] : ['light'] }));
            if (i === 0) results.push(...await checkWithoutJavaScript(chrome, url, `${book}/${page}`));
        }
        process.stdout.write(`${book}: ${pages.length} pages checked\n`);
    }
} finally {
    chrome.close();
    server.close();
}

const violations = results.flatMap(result => result.violations.map(v => ({ ...v, where: result.where })));
const byRule = new Map();
for (const v of violations) {
    const entry = byRule.get(v.id) ?? { id: v.id, impact: v.impact, help: v.help, helpUrl: v.helpUrl, count: 0, examples: [] };
    entry.count += v.nodes.length;
    if (entry.examples.length < 5) entry.examples.push(`${v.where}: ${v.nodes[0]?.target.join(' ')}`);
    byRule.set(v.id, entry);
}
if (reportFile) writeFileSync(reportFile, JSON.stringify({ checked: results.length, rules: [...byRule.values()], violations }, null, 2));

console.log(`\n${results.length} page states checked in ${books.length} books.`);
if (!byRule.size) {
    console.log('No WCAG 2.2 A or AA violations found by axe.');
    process.exit(0);
}
for (const rule of [...byRule.values()].sort((a, b) => b.count - a.count)) {
    console.log(`\n${rule.impact ?? ''} ${rule.id} (${rule.count}): ${rule.help}\n  ${rule.helpUrl}`);
    for (const example of rule.examples) console.log(`  - ${example}`);
}
process.exit(1);

function indexFirst(a, b) {
    return (a === 'index.html' ? -1 : b === 'index.html' ? 1 : 0) || a.localeCompare(b, undefined, { numeric: true });
}

async function checkPage(chrome, url, where, { panels, themes }) {
    const out = [];
    for (const theme of themes) {
        // Chosen through Colors, as a reader would (a shared choice, so every book on the origin has
        // it): Colors sets the light or dark base itself, and the startup script reads that before the
        // first paint. Setting the old appearance key alone was reset to the system's by Automatic.
        await chrome.navigate(url);
        await chrome.evaluate(`localStorage.clear(); localStorage.setItem('webbook-colors', '${theme}'); localStorage.setItem('webbook-appearance', '${theme === 'dark' || theme === 'gray' || theme === 'blue' ? 'dark' : 'light'}')`);
        await chrome.navigate(url);
        out.push({ where: `${where} (${theme})`, violations: await runAxe(chrome, 'document') });
        if (!panels) continue;
        for (const id of PANELS) {
            const opened = await chrome.evaluate(`(() => { const p = document.getElementById('${id}'); if (!p?.showPopover) return false; p.showPopover(); return true; })()`);
            if (!opened) continue;
            await new Promise(r => setTimeout(r, 300));
            out.push({ where: `${where} (${theme}, #${id} open)`, violations: await runAxe(chrome, `document.getElementById('${id}')`) });
            await chrome.evaluate(`document.getElementById('${id}').hidePopover()`);
        }
    }
    return out;
}

// Simulate the plain reading layout by blocking /src/js/ requests and removing reader classes
// after navigation. JavaScript stays enabled for axe; the startup script and the bootstrap are blocked with the rest.
async function checkWithoutJavaScript(chrome, url, where) {
    await chrome.send('Network.enable');
    await chrome.send('Network.setBlockedURLs', { urls: ['*/src/js/*'] });
    try {
        await chrome.navigate(url, { reader: false });
        await chrome.evaluate(`document.documentElement.classList.remove('webbook-dark', 'webbook-light', 'webbook-js', 'webbook-caption-mode')`);
        const out = [{ where: `${where} (no JavaScript)`, violations: await runAxe(chrome, 'document') }];
        if (await chrome.evaluate(`(() => { const toc = document.getElementById('webbook-toc-nav'); if (!toc?.showPopover) return false; toc.showPopover(); return true; })()`)) {
            out.push({ where: `${where} (no JavaScript, #webbook-toc-nav open)`, violations: await runAxe(chrome, `document.getElementById('webbook-toc-nav')`) });
        }
        return out;
    } finally {
        await chrome.send('Network.setBlockedURLs', { urls: [] });
    }
}

async function runAxe(chrome, context) {
    const result = await chrome.evaluate(`(async () => {
        if (!window.axe) { ${AXE_SOURCE} }
        const r = await axe.run(${context}, { runOnly: { type: 'tag', values: ${JSON.stringify(WCAG_TAGS)} } });
        return r.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, helpUrl: v.helpUrl,
            nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) }));
    })()`);
    return result ?? [];
}

function serve(dir) {
    return new Promise(resolve => {
        const server = createServer((req, res) => {
            const file = path.join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
            if (!file.startsWith(dir) || !existsSync(file) || statSync(file).isDirectory()) {
                res.writeHead(404).end();
                return;
            }
            res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
            res.end(readFileSync(file));
        });
        server.listen(0, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() }));
    });
}

function chromePath() {
    const candidates = [process.env.CHROME_PATH,
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary',
        '/Applications/Chromium.app/Contents/MacOS/Chromium',
        '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
    const found = candidates.find(candidate => candidate && existsSync(candidate));
    if (!found) throw new Error('Chrome not found; set CHROME_PATH');
    return found;
}

async function launchChrome(width) {
    const profile = mkdtempSync(path.join(tmpdir(), 'webbook-axe-'));
    const proc = spawn(chromePath(), ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
        '--no-first-run', '--no-default-browser-check', '--mute-audio', `--window-size=${width},900`, 'about:blank'],
        { stdio: ['ignore', 'ignore', 'pipe'] });
    const wsUrl = await new Promise((resolve, reject) => {
        let buffer = '';
        proc.stderr.on('data', chunk => {
            buffer += chunk;
            const match = buffer.match(/DevTools listening on (ws:\S+)/);
            if (match) resolve(match[1]);
        });
        proc.on('exit', code => reject(new Error(`Chrome exited (${code})`)));
    });
    const browser = await connect(wsUrl);
    const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
    const send = (method, params = {}) => browser.send(method, params, sessionId);
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
    return {
        send,
        async evaluate(expression) {
            const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
            if (r.exceptionDetails) throw new Error(`${r.exceptionDetails.text} ${r.exceptionDetails.exception?.description ?? ''}`);
            return r.result?.value;
        },
        // With the reader, the book's own (?webbook-ui=local: this repository's, not whatever
        // release the update service has, and no network), until it has built its controls and
        // panels: a slow update service left About missing after a set wait, and its check was
        // skipped. Without it (the plain layout's check blocks the reader), only the load.
        async navigate(url, { reader = true } = {}) {
            const target = new URL(url);
            if (reader) target.searchParams.set('webbook-ui', 'local');
            const loaded = browser.once('Page.loadEventFired', sessionId);
            await send('Page.navigate', { url: target.href });
            await loaded;
            if (!reader) return;
            // A page without the reader (about.html, pages.html) is ready once loaded
            const state = `!document.documentElement.hasAttribute('data-webbook-shell') || document.documentElement.hasAttribute('data-webbook-ready') ? 'ready' : document.documentElement.dataset.webbookUi === 'baseline' ? 'baseline' : ''`;
            const deadline = Date.now() + 20000;
            for (let now = await this.evaluate(state); now !== 'ready'; now = await this.evaluate(state)) {
                if (now === 'baseline') throw new Error(`The reader didn't start on ${url}: the page fell back to the plain layout.`);
                if (Date.now() > deadline) throw new Error(`The reader didn't finish starting on ${url} within 20 s.`);
                await new Promise(r => setTimeout(r, 100));
            }
            // Its last asynchronous touches (search on demand, media session) after init
            await new Promise(r => setTimeout(r, 200));
        },
        close() {
            browser.close();
            proc.kill();
        }
    };
}

async function connect(wsUrl) {
    const ws = new WebSocket(wsUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let nextId = 0;
    const pending = new Map();
    const waiters = [];
    ws.onmessage = event => {
        const msg = JSON.parse(event.data);
        if (msg.id && pending.has(msg.id)) {
            const { resolve, reject } = pending.get(msg.id);
            pending.delete(msg.id);
            if (msg.error) reject(new Error(msg.error.message));
            else resolve(msg.result);
        } else if (msg.method) {
            for (const waiter of waiters.filter(w => w.method === msg.method && w.sessionId === msg.sessionId)) {
                waiters.splice(waiters.indexOf(waiter), 1);
                waiter.resolve(msg.params);
            }
        }
    };
    return {
        send(method, params = {}, sessionId) {
            const id = ++nextId;
            ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
            return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
        },
        once(method, sessionId) {
            return new Promise(resolve => waiters.push({ method, sessionId, resolve }));
        },
        close: () => ws.close()
    };
}

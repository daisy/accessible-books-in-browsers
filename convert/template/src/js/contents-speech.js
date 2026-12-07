// Saved preferences must also be listed in settings-file.js (export, import and reset).
import { appendSetting } from './settings-sections.js';
import { registerAction, announceReaderAction } from './reader-actions.js';
import { pageAudio } from './dom-utils.js';
import { speechPlaying } from './speech-player.js';

// In a narrated book, a contents entry speaks its own heading when it gets keyboard focus, in the
// Contents panel and on the Contents page: the narrator's reading of it, cut by the converter into
// the TOC's narration (audio/toc, vtt/toc.vtt), whose cues name the TOC's items (toc-1-2). It plays
// on an audio element of its own, so the page's narration, its controls and its timeline are
// untouched. On by default (user, 2026-12-07).
//
// A screen reader speaks the link too, at the same moment; the setting turns this off.

const STORAGE_KEY = 'webbook-contents-speech';
const TOGGLE_ID = 'webbook-contents-speech-toggle';

let source = null;
let clips = null;
let loadingClips = null;
let clipAudio = null;
let clipEnd = 0;
let frame = 0;

function enabled() {
    try { return localStorage.getItem(STORAGE_KEY) !== 'false'; } catch { return true; }
}

export function initContentsSpeech() {
    const nav = document.querySelector('#webbook-toc-nav');
    const audio = nav?.dataset.webbookContentsAudio;
    const track = nav?.dataset.webbookContentsTrack;
    addSetting(Boolean(audio && track));
    if (!audio || !track) return;
    source = { audio: new URL(audio, window.location.href).href, track: new URL(track, window.location.href).href };

    // Ready before the first entry is reached: on opening the panel, or at once on the Contents page
    nav.addEventListener('toggle', event => {
        if (event.newState === 'open') prepare();
        else stopClip();
    });
    if (document.querySelector('main li[id^="toc-"]')) prepare();

    document.addEventListener('focusin', event => {
        const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
        const item = link?.parentElement?.matches('li') ? link.parentElement : null;
        const id = item && (item.closest('#webbook-toc-nav') ? item.dataset.webbookTocItem
            : item.closest('main') ? item.id : '');
        if (!id) {
            stopClip();
            return;
        }
        // Keyboard focus only: a click on an entry is going there
        if (!link.matches(':focus-visible')) return;
        playClip(id);
    });
    // Narration starting, here or on the page, takes over
    document.addEventListener('play', event => {
        if (event.target !== clipAudio) stopClip();
    }, true);
    document.addEventListener('webbook:pagechange', stopClip);
    window.addEventListener('pagehide', stopClip);
}

function addSetting(available) {
    const row = document.createElement('div');
    const label = document.createElement('label');
    label.htmlFor = TOGGLE_ID;
    label.textContent = 'Speak contents entries';
    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.id = TOGGLE_ID;
    toggle.checked = enabled();
    toggle.addEventListener('change', () => {
        try { localStorage.setItem(STORAGE_KEY, String(toggle.checked)); } catch { /* this session only */ }
        if (!toggle.checked) stopClip();
    });
    row.append(label, toggle);
    // Only in books whose contents have narration
    row.hidden = !available;
    appendSetting('narration', row);
    registerAction({ id: 'toggle-contents-speech', label: 'Speak contents entries on or off', group: 'Narration',
        defaultKeys: [{ code: 'KeyK', alt: true, shift: true }],
        isAvailable: () => available,
        run: () => {
            toggle.click();
            announceReaderAction(`Speak contents entries ${toggle.checked ? 'on' : 'off'}.`);
        } });
}

function prepare() {
    if (!source) return;
    if (!clipAudio) {
        clipAudio = new Audio();
        clipAudio.preload = 'auto';
        clipAudio.src = source.audio;
    }
    loadClips().catch(() => {});
}

function loadClips() {
    loadingClips ??= fetch(source.track, { credentials: 'same-origin' })
        .then(response => {
            if (!response.ok) throw new Error(`${response.status} ${source.track}`);
            return response.text();
        })
        .then(text => { clips = parseClips(text); return clips; });
    loadingClips.catch(() => { loadingClips = null; });
    return loadingClips;
}

// Each item's span in the TOC's narration. An item spoken in several phrases has several cues in a
// row; its span runs from the first's start to the last's end.
export function parseClips(vtt) {
    const time = value => value.split(':').reduce((total, part) => total * 60 + Number(part), 0);
    const spans = new Map();
    const lines = vtt.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
        const times = lines[i].match(/^\s*([\d:.]+)\s+-->\s+([\d:.]+)/);
        if (!times) continue;
        let id = '';
        try { id = JSON.parse(lines[i + 1] ?? '')?.selector?.value ?? ''; } catch { continue; }
        if (!id) continue;
        const start = time(times[1]), end = time(times[2]);
        const span = spans.get(id);
        if (span) span.end = Math.max(span.end, end);
        else spans.set(id, { start, end });
    }
    return spans;
}

function narrationPlaying() {
    const audio = pageAudio();
    return Boolean(audio && !audio.paused && !audio.ended) || speechPlaying();
}

function playClip(id) {
    stopClip();
    if (!enabled() || !source || narrationPlaying()) return;
    prepare();
    const clip = clips?.get(id);
    // Before the timing has loaded, the entry stays silent; the next one speaks
    if (!clip) return;
    let rate = 100;
    try { rate = Number(localStorage.getItem('webbook-rate')) || 100; } catch {}
    clipAudio.playbackRate = Math.max(50, Math.min(200, rate)) / 100;
    clipAudio.currentTime = clip.start;
    clipEnd = clip.end;
    clipAudio.play().then(watchEnd).catch(() => {});
}

// Stopped at the end of its heading, checked every frame: timeupdate comes only every quarter
// second or so, long enough to hear the start of the next entry
function watchEnd() {
    cancelAnimationFrame(frame);
    const check = () => {
        if (!clipAudio || clipAudio.paused) return;
        if (clipAudio.currentTime >= clipEnd) {
            clipAudio.pause();
            return;
        }
        frame = requestAnimationFrame(check);
    };
    frame = requestAnimationFrame(check);
}

function stopClip() {
    cancelAnimationFrame(frame);
    if (clipAudio && !clipAudio.paused) clipAudio.pause();
}

// Saved preferences must also be listed in settings-file.js (export, import and reset).
import { appendSetting } from './settings-sections.js';
import { isContentsPage } from './dom-utils.js';

// Going to a contents entry starts reading there, recorded narration or read aloud alike, when the
// reader turns this on (off by default; user, 2026-12-07). Entries are the Contents panel's links
// and the Contents page's list. player.js acts on it.

const STORAGE_KEY = 'webbook-contents-autoplay';
const TOGGLE_ID = 'webbook-contents-autoplay-toggle';

function enabled() {
    try { return localStorage.getItem(STORAGE_KEY) === 'true'; } catch { return false; }
}

export function initContentsAutoplay() {
    const row = document.createElement('div');
    const label = document.createElement('label');
    label.htmlFor = TOGGLE_ID;
    label.textContent = 'Start reading when going to a contents entry';
    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.id = TOGGLE_ID;
    toggle.checked = enabled();
    toggle.addEventListener('change', () => {
        try { localStorage.setItem(STORAGE_KEY, String(toggle.checked)); } catch { /* this session only */ }
    });
    row.append(label, toggle);
    appendSetting('narration', row);
}

// A link the reader followed that should start reading where it goes
export function startsReadingFrom(link) {
    if (!enabled() || !link) return false;
    return Boolean(link.closest('#webbook-toc-nav') || (isContentsPage() && link.closest('main')));
}

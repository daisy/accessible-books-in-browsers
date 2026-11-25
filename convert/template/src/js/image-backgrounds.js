// Saved preferences must also be listed in settings-file.js (export, import and reset).
// Image backgrounds: a book's images as published, or on white. Black line art on a transparent
// background (math, diagrams) disappears on a dark page; white behind it keeps it readable without
// changing any of the image's colors. Paused by As published, like the page colors (layout.css).

import { appendSetting } from './settings-sections.js';
import { optionElement, readSetting, writeSetting } from './stored-settings.js';

const KEY = 'webbook-image-background';
const VALUES = [
    ['', 'As published'],
    ['white', 'White']
];

function apply(value) {
    if (value) document.documentElement.setAttribute('data-webbook-image-background', value);
    else document.documentElement.removeAttribute('data-webbook-image-background');
}

// The UI creates this setting itself, so books converted before it existed get it too
function buildSetting() {
    let select = document.getElementById('webbook-image-background-options');
    if (select) return select;
    const row = document.createElement('div');
    row.id = 'webbook-image-background';
    const label = document.createElement('label');
    label.htmlFor = 'webbook-image-background-options';
    label.textContent = 'Image backgrounds';
    select = document.createElement('select');
    select.id = 'webbook-image-background-options';
    for (const [value, text] of VALUES) select.append(optionElement(value, text));
    row.append(label, select);
    appendSetting('colors', row);
    return select;
}

export function initImageBackgrounds() {
    const saved = readSetting(KEY);
    const value = VALUES.some(([v]) => v === saved) ? saved : '';
    apply(value);
    const select = buildSetting();
    if (!select) return;
    select.value = value;
    select.addEventListener('change', () => {
        writeSetting(KEY, select.value || null);
        apply(select.value);
    });
}

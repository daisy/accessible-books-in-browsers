// Enlarging a book image. Each image with a text alternative and at least 48px each way gets an
// Enlarge image button; it opens a modal dialog with the image fitted to the screen, Zoom out,
// Fit and Zoom in buttons, and the zoom announced in the dialog. Zoomed in, the image scrolls
// inside the dialog (scrolling, arrow keys, dragging with a mouse), so it never ends up off screen.
// Decorative images (empty alt) and small ones get no button. The button goes after the image, or
// after the link an image is in, never inside a link; nothing is wrapped, so narration's element
// paths don't change. Where CSS anchor positioning works, the button sits on the image's corner.

import { registerAction } from './reader-actions.js';
import { pageAudio } from './dom-utils.js';
import { cancelNotePause } from './notes-in-place.js';
import { pauseSpeech, playSpeech } from './speech-player.js';
import { cancelSoundPause, pausedForSound } from './structure-sounds.js';

const MIN_SIZE = 48;
// Zoom levels, as a share of the fitted size: up to 4 times
const LEVELS = [1, 1.5, 2, 3, 4];
const BUTTON_CLASS = 'webbook-image-enlarge';
let dialog = null;
let frame = null;
let viewImage = null;
let status = null;
let zoomOutButton = null;
let zoomInButton = null;
let level = 0;
let fitSize = { width: 0, height: 0 };
let anchorCount = 0;
let resumeReading = null;
const anchorSupported = typeof CSS !== 'undefined' && CSS.supports?.('anchor-name: --a');

function icon() {
    // A magnifying glass with a plus
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '20');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    for (const [name, attrs] of [
        ['circle', { cx: '10.5', cy: '10.5', r: '6.5', stroke: 'currentColor', 'stroke-width': '2' }],
        ['path', { d: 'M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round' }]
    ]) {
        const shape = document.createElementNS(svgNS, name);
        for (const [key, value] of Object.entries(attrs)) shape.setAttribute(key, value);
        svg.append(shape);
    }
    return svg;
}

function enlargeable(img) {
    if (img.closest('.webbook, [data-webbook-reader]')) return false;
    // Decorative: no button
    if (img.getAttribute('alt') === '' || img.getAttribute('role') === 'presentation' || img.closest('[aria-hidden="true"]')) return false;
    const rect = img.getBoundingClientRect();
    return rect.width >= MIN_SIZE && rect.height >= MIN_SIZE;
}

function addButton(img) {
    if (img.webbookEnlarge || !enlargeable(img)) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `${BUTTON_CLASS} webbook`;
    button.dataset.webbookReader = '';
    button.setAttribute('aria-label', 'Enlarge image');
    button.title = 'Enlarge image';
    button.append(icon());
    button.addEventListener('click', () => openViewer(img));
    if (anchorSupported) {
        const name = `--webbook-image-${++anchorCount}`;
        img.style.setProperty('anchor-name', name);
        button.style.setProperty('position-anchor', name);
        button.classList.add('webbook-image-enlarge-anchored');
    }
    (img.closest('main a[href]') || img).after(button);
    img.webbookEnlarge = button;
}

function enhanceImages() {
    for (const img of document.querySelectorAll('main img')) {
        if (img.complete) addButton(img);
        else img.addEventListener('load', () => addButton(img), { once: true });
    }
}

function buildViewer() {
    if (dialog) return;
    dialog = document.createElement('dialog');
    dialog.id = 'webbook-image-viewer';
    dialog.className = 'webbook';
    dialog.dataset.webbookReader = '';
    frame = document.createElement('div');
    frame.className = 'webbook-image-viewer-frame';
    // A scrolling area must be reachable by keyboard, to scroll it with the arrow keys
    frame.tabIndex = 0;
    frame.setAttribute('role', 'region');
    viewImage = document.createElement('img');
    frame.append(viewImage);
    const controls = document.createElement('div');
    controls.className = 'webbook-image-viewer-controls';
    const button = (label, text, run) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.setAttribute('aria-label', label);
        b.title = label;
        b.addEventListener('click', run);
        return b;
    };
    zoomOutButton = button('Zoom out', '−', () => zoomBy(-1));
    const fitButton = button('Fit to screen', '=', () => setLevel(0));
    zoomInButton = button('Zoom in', '+', () => zoomBy(1));
    status = document.createElement('p');
    status.className = 'webbook-image-viewer-status';
    status.setAttribute('role', 'status');
    const close = button('Close', 'Close', () => dialog.close());
    close.removeAttribute('aria-label');
    close.removeAttribute('title');
    controls.append(zoomOutButton, fitButton, zoomInButton, status, close);
    dialog.append(frame, controls);
    document.body.append(dialog);
    dialog.addEventListener('close', () => {
        viewImage.removeAttribute('src');
        resumeReading?.();
        resumeReading = null;
    });
    window.addEventListener('resize', () => { if (dialog.open) fit(); });
    initDragging();
}

// The image's size when fitted to the frame, keeping its proportions
function fit() {
    const natural = { width: viewImage.naturalWidth, height: viewImage.naturalHeight };
    const ratio = natural.width && natural.height ? natural.width / natural.height : (viewImage.dataset.ratio ? Number(viewImage.dataset.ratio) : 1);
    const box = { width: frame.clientWidth, height: frame.clientHeight };
    fitSize = box.width / box.height > ratio
        ? { width: box.height * ratio, height: box.height }
        : { width: box.width, height: box.width / ratio };
    applyLevel(false);
}

function applyLevel(announce = true) {
    const zoom = LEVELS[level];
    // Keep the middle of what's shown in the middle
    const centerX = (frame.scrollLeft + frame.clientWidth / 2) / Math.max(1, frame.scrollWidth);
    const centerY = (frame.scrollTop + frame.clientHeight / 2) / Math.max(1, frame.scrollHeight);
    viewImage.style.width = `${Math.floor(fitSize.width * zoom)}px`;
    viewImage.style.height = `${Math.floor(fitSize.height * zoom)}px`;
    frame.scrollLeft = centerX * frame.scrollWidth - frame.clientWidth / 2;
    frame.scrollTop = centerY * frame.scrollHeight - frame.clientHeight / 2;
    // A focused button that gets disabled drops focus to the page behind: keep it in the viewer
    const focused = document.activeElement;
    zoomOutButton.disabled = level === 0;
    zoomInButton.disabled = level === LEVELS.length - 1;
    if (focused?.disabled) frame.focus();
    const text = level === 0 ? 'Fitted to screen' : `${Math.round(zoom * 100)}%`;
    if (announce) status.textContent = text;
    frame.setAttribute('aria-label', `${viewImage.alt || 'Image'}, ${text.toLowerCase()}`);
}

function setLevel(next) {
    if (!dialog?.open) return;
    level = Math.max(0, Math.min(LEVELS.length - 1, next));
    applyLevel();
}

function zoomBy(delta) {
    setLevel(level + delta);
}

// Reading, recorded or by the device's voice, waits while an image is enlarged, then carries on
function pauseReading() {
    if (pauseSpeech()) return playSpeech;
    const audio = pageAudio();
    if (!audio) return null;
    // A brief pause of the reader's own, for a sound or at a note, counts as playing
    const waiting = pausedForSound();
    cancelSoundPause();
    const atNote = cancelNotePause();
    if (audio.paused && !waiting && !atNote) return null;
    audio.pause();
    return () => { audio.play().catch(() => {}); };
}

function openViewer(img) {
    buildViewer();
    resumeReading = pauseReading();
    level = 0;
    status.textContent = '';
    const rect = img.getBoundingClientRect();
    viewImage.dataset.ratio = rect.width && rect.height ? String(rect.width / rect.height) : '';
    viewImage.alt = img.alt || '';
    dialog.setAttribute('aria-label', img.alt ? `Image: ${img.alt}` : 'Image');
    viewImage.src = img.currentSrc || img.src;
    dialog.showModal();
    const ready = () => { fit(); frame.focus(); };
    if (viewImage.complete) ready();
    else viewImage.addEventListener('load', ready, { once: true });
}

// A mouse can drag the image around; touch scrolls it natively
function initDragging() {
    let drag = null;
    frame.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        drag = { x: e.clientX, y: e.clientY, left: frame.scrollLeft, top: frame.scrollTop };
        frame.setPointerCapture(e.pointerId);
        e.preventDefault();
    });
    frame.addEventListener('pointermove', e => {
        if (!drag) return;
        frame.scrollLeft = drag.left - (e.clientX - drag.x);
        frame.scrollTop = drag.top - (e.clientY - drag.y);
    });
    const end = () => { drag = null; };
    frame.addEventListener('pointerup', end);
    frame.addEventListener('pointercancel', end);
}

export function imageViewerOpen() {
    return Boolean(dialog?.open);
}

export function initImageViewer() {
    const open = () => imageViewerOpen();
    for (const [id, label, defaultKeys, run] of [
        ['image-zoom-in', 'Zoom image in', [{ code: 'Equal', shift: true }, { code: 'NumpadAdd' }], () => zoomBy(1)],
        ['image-zoom-out', 'Zoom image out', [{ code: 'Minus' }, { code: 'NumpadSubtract' }], () => zoomBy(-1)],
        ['image-zoom-fit', 'Fit image to screen', [{ code: 'Equal' }], () => setLevel(0)]
    ]) {
        registerAction({ id, label, group: 'Reading', defaultKeys, isAvailable: open, inImageViewer: true, run });
    }
    enhanceImages();
    document.addEventListener('webbook:pagechange', () => {
        // Reading on the page the image was on ended with that page
        resumeReading = null;
        if (dialog?.open) dialog.close();
        enhanceImages();
    });
    document.addEventListener('webbook:playerready', enhanceImages);
    document.addEventListener('webbook:layoutchange', enhanceImages);
}

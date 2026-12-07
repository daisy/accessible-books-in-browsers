export function isInteractiveTarget(target) {
    if (!(target instanceof Element)) return false;
    return Boolean(target.closest('input, select, textarea, button, [contenteditable="true"], [contenteditable=""]'));
}

// Controls where typing a character means entering text, so a single-key shortcut mustn't fire
export function isTextEntryTarget(target) {
    if (!(target instanceof Element)) return false;
    if (target.closest('textarea, select, [contenteditable="true"], [contenteditable=""]')) return true;
    const input = target.closest('input');
    return Boolean(input && !['checkbox', 'radio', 'range', 'button', 'submit', 'reset', 'color'].includes(input.type));
}

export function isAnyPopoverOpen() {
    try {
        return Boolean(document.querySelector('.webbook[popover]:popover-open'));
    } catch {
        return false;
    }
}

// The narration's audio element: the one in the toolbar, which the reader keeps across in-place
// page loads. Not just the first <audio> on the page, which a book's own content could have.
export function pageAudio() {
    return document.querySelector('#webbook-toolbar audio');
}

// The Contents page (toc.html): a reader page, but not in the book's reading order, so it's never
// saved as the reading position, has no place on the book's timeline and never loads in place
export function isContentsPage(doc = document) {
    return doc.documentElement.hasAttribute('data-webbook-navigation');
}

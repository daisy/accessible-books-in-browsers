// What read aloud with the device's voice says at an image, an equation or a code block: its
// description, only what it is, or nothing. One setting for all three (user, 2026-12-26). Code has no
// description, so there it says what it is. Recorded narration reads what was recorded.
// Saved preferences must also be listed in settings-file.js (export, import and reset).
import { appendSetting } from './settings-sections.js';
import { optionElement, readSetting, writeSetting } from './stored-settings.js';

const STORAGE_KEY = 'webbook-spoken-objects';
const SELECT_ID = 'webbook-spoken-objects-options';
const CHOICES = [['describe', 'Read the description'], ['name', 'Say what it is'], ['skip', 'Skip']];
// What each choice does, shown under the setting
const EXPLANATIONS = {
    describe: 'Reads the book’s descriptions of images and equations. If there isn’t one, or an image’s caption repeats it, says only “image” or “equation.” For code, says “code block.”',
    name: 'Says only “image,” “equation,” or “code block.” Captions are still read.',
    skip: 'Says nothing at images, equations, or code. Captions are still read.'
};

export function spokenObjects() {
    const stored = readSetting(STORAGE_KEY);
    return CHOICES.some(([value]) => value === stored) ? stored : 'describe';
}

// What to say at this element: '' for nothing, undefined if it isn't one of these
export function wordsForObject(element, mode) {
    let name, description;
    if (element.localName === 'img') {
        // Decorative
        if (element.getAttribute('alt')?.trim() === '' || element.matches('[role="presentation"], [role="none"]')) return '';
        name = 'image';
        description = element.getAttribute('alt');
    } else if (element.localName === 'math') {
        name = 'equation';
        description = element.getAttribute('alttext');
    } else if (element.localName === 'pre') {
        name = 'code block';
    } else {
        return undefined;
    }
    if (mode === 'skip') return '';
    // A caption that repeats the description is read right after it: once is enough (user, 2026-12-27)
    if (name === 'image' && captionRepeats(element, description)) return name;
    return (mode === 'describe' && description?.trim()) || name;
}

const plainWords = text => ` ${(text ?? '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim()} `;

function captionRepeats(image, description) {
    const caption = image.closest('figure')?.querySelector('figcaption');
    const words = plainWords(description);
    return Boolean(caption && !caption.contains(image) && words.trim() && plainWords(caption.textContent).includes(words));
}

export function initSpokenObjects(onChange) {
    if (document.getElementById(SELECT_ID)) return;
    const row = document.createElement('div');
    const label = document.createElement('label');
    label.htmlFor = SELECT_ID;
    label.textContent = 'Images, equations, and code in read aloud';
    const select = document.createElement('select');
    select.id = SELECT_ID;
    select.append(...CHOICES.map(([value, text]) => optionElement(value, text)));
    select.value = spokenObjects();
    const explanation = document.createElement('p');
    explanation.id = 'webbook-spoken-objects-explanation';
    // Announced when the choice changes it, and read with the setting
    explanation.setAttribute('aria-live', 'polite');
    select.setAttribute('aria-describedby', explanation.id);
    const explain = () => { explanation.textContent = EXPLANATIONS[select.value]; };
    explain();
    select.addEventListener('change', () => {
        writeSetting(STORAGE_KEY, select.value);
        explain();
        onChange();
    });
    row.append(label, select, explanation);
    appendSetting('narration', row);
}

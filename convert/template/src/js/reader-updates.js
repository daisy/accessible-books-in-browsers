import { uiKey } from './bootstrap-policy.js';
import { prepareReload, clearReturnState } from './settings-transfer.js';
import { registerAction, announceReaderAction } from './reader-actions.js';
// Which reader this page is using, and if it's the book's own, why: so a tester without a console
// can report it. The bootstrap leaves window.webbookUIStatus (older bootstraps don't).
function runningReader() {
    const status = window.webbookUIStatus;
    if (status?.version) return `This page uses reader release ${status.version}, from the update service.`;
    if (status?.reason) return `This page uses the book's own reader, because ${status.reason}.`;
    return '';
}
export function initReaderUpdates() {
    const panel = document.querySelector('#webbook-info .webbook-info-body');
    if (!panel || document.getElementById('webbook-reader-updates')) return;
    const key = uiKey(new URL('./', location.href).href);
    let override;
    const read = name => { try { return window[name].getItem(key + ':override'); } catch { return null; } };
    override = read('sessionStorage');
    const section = document.createElement('section'); section.id = 'webbook-reader-updates';
    const heading = document.createElement('h3'); heading.textContent = 'Reader updates';
    // On or off at a glance; which reader this page uses, and why, when the reader opens it
    // (user, 2026-12-07)
    const status = document.createElement('p');
    status.id = 'webbook-reader-updates-state';
    const channel = document.querySelector('meta[name="webbook-ui-channel"]')?.content;
    const [state, detail] = !channel ? ['Off', "This book keeps the reader it was converted with; it doesn't get updates."]
        // Only the address sets this, for the tab (user, 2026-12-08: say why)
        : override === 'local' ? ['Off for this tab', 'Turned off by ?webbook-ui=local in the address, so this tab uses the reader the book was converted with. A new tab gets updates again.']
        : override?.startsWith('release:') ? ['On, pinned for this tab', `This tab is pinned to reader release ${override.slice(8)}.`]
        : override === 'remote' ? ['On', `This tab checks for a new reader on every page load. ${runningReader()}`.trim()]
        : ['On', runningReader()];
    status.textContent = state;
    const more = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Which reader this page uses';
    const explanation = document.createElement('p');
    explanation.id = 'webbook-reader-updates-detail';
    explanation.textContent = detail;
    more.append(summary, explanation);
    more.hidden = !detail;
    const restore = document.createElement('button'); restore.type = 'button'; restore.id = 'webbook-reader-updates-auto';
    restore.textContent = 'Return to automatic updates'; restore.hidden = !override || !channel;
    restore.addEventListener('click', () => {
        try {
            const reload = prepareReload('Automatic reader updates restored', heading.id, 'webbook-info');
            const url = new URL(location.href); url.searchParams.set('webbook-ui', 'auto');
            history.replaceState(history.state, '', url); reload();
        } catch { clearReturnState(); announceReaderAction('Reader updates could not be changed. Try adding ?webbook-ui=auto to this book’s address.'); }
    });
    heading.id = 'webbook-reader-updates-heading'; heading.tabIndex = -1;
    section.setAttribute('aria-labelledby', heading.id); section.append(heading, status, more, restore);
    const offline = panel.querySelector('#webbook-offline'); if (offline) offline.after(section); else panel.append(section);
    registerAction({ id:'automatic-reader-updates', label:'Return to automatic reader updates', group:'Reader updates', isAvailable:()=>!restore.hidden, run:()=>restore.click() });
}

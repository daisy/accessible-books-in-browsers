// Runs before the first paint, from the <head> of every page of the book (a plain, blocking
// <script src>, so it's cached once per book). It's the book's own copy: reader updates can't
// change it, so what it reads is fixed by the contract (convert/contracts/v0.md, "Startup script").
(() => {
    // The reader's layout from the first paint, instead of the plain page's until bootstrap.js
    // (deferred) runs. Same rule as baselineDecision in bootstrap-policy.js; bootstrap.js still
    // decides, and if it never runs (it failed to load), the plain page comes back.
    try {
        const root = document.documentElement;
        const url = new URL(location.href);
        let failed = null;
        try { failed = sessionStorage.getItem('webbook-ui:' + new URL('./', url).href + ':baseline'); } catch { }
        const auto = url.searchParams.get('webbook-ui') === 'auto';
        if (!(location.protocol === 'file:' || (failed || url.searchParams.get('webbook-baseline') === '1') && !auto)) {
            root.classList.add('webbook-js');
            addEventListener('load', () => { if (!window.webbookBootstrapStarted) root.classList.remove('webbook-js'); });
        }
    } catch { }
    try {
        const root = document.documentElement;
        const appearance = localStorage.getItem('webbook-appearance') || 'auto';
        const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
        const dark = appearance === 'dark' || (appearance === 'auto' && prefersDark);
        root.classList.toggle('webbook-dark', dark);
        root.classList.toggle('webbook-light', !dark);

        const storedSize = parseInt(localStorage.getItem('webbook-font-size') || '100', 10);
        const size = Number.isFinite(storedSize) ? Math.min(200, Math.max(50, storedSize)) : 100;
        root.style.setProperty('--webbook-main-font-size', `${size}%`);
        root.style.setProperty('--webbook-font-scale', String(size / 100));

        const storedFont = localStorage.getItem('webbook-font-family') || 'system-ui';
        const font = ['system-ui', 'sans-serif', 'serif', 'luciole'].includes(storedFont) ? storedFont : 'system-ui';
        // Serif and sans serif as settings.js sets them (FONT_STACKS: keep the two the same)
        const stacks = { serif: 'Charter, "Bitstream Charter", serif', 'sans-serif': '"Avenir Next", Verdana, sans-serif', luciole: 'Luciole, "Avenir Next", Verdana, sans-serif' };
        root.style.setProperty('--webbook-main-font-family', stacks[font] ?? font);

        // Line length, as text-spacing.js sets it (keep the two the same), so the text
        // doesn't change width when the reader starts
        const floor = 'min(100%, 20rem)', narrow = `max(min(50ch, 50%), ${floor})`;
        const lengths = { narrow, medium: `max(min(65ch, 75%), ${narrow})`, wide: '100%' };
        const storedLength = localStorage.getItem('webbook-line-length');
        const length = Object.hasOwn(lengths, storedLength) ? storedLength : 'medium';
        root.setAttribute('data-webbook-line-length', length);
        root.style.setProperty('--webbook-line-length', lengths[length]);

        root.classList.toggle('webbook-caption-mode', localStorage.getItem('webbook-caption-mode') === 'true');

        // As published, saved per book (appearance.js)
        const bookId = document.querySelector('meta[name="webbook-book-id"]')?.content?.trim() || '';
        const published = root.hasAttribute('data-webbook-has-published')
            && localStorage.getItem('webbook-appearance:' + bookId) === 'published';
        if (published) root.setAttribute('data-webbook-appearance', 'published');

        // Page colors as the reader last applied them (page-colors.js saves them), so the page
        // paints in them from the start rather than in the plain light or dark theme first
        let colors = null;
        try { colors = JSON.parse(localStorage.getItem('webbook-page-colors') || 'null'); } catch { }
        if (colors && typeof colors === 'object') {
            let applied = false;
            for (const [name, value] of Object.entries(colors)) {
                if (/^--webbook-page-[a-z-]+$/.test(name) && /^(#[0-9a-f]{6}|light|dark)$/i.test(String(value))) {
                    root.style.setProperty(name, value);
                    applied = true;
                }
            }
            if (applied) root.setAttribute('data-webbook-colors', '');
        }

        // Vertical text (writing-mode.js): always as published, else unless the reader chose horizontal
        const writing = root.getAttribute('data-webbook-writing-mode');
        const vertical = (writing === 'vertical-rl' || writing === 'vertical-lr')
            && (published || localStorage.getItem('webbook-writing-mode') !== 'horizontal');
        root.classList.toggle('webbook-vertical', vertical);
        root.classList.toggle('webbook-vertical-lr', vertical && writing === 'vertical-lr');
    } catch { }
})();

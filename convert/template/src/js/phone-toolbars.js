// On a phone the page arrows were in the top toolbar's corner, out of the thumb's reach (user,
// 2026-12-07). There they go to the bottom toolbar's outer edges, and the table of contents and
// Settings buttons go up to the top toolbar to make room. That was too many buttons for the top
// toolbar (user, 2026-12-07), so About, Where am I and Go to page go under a More button: a native
// popover listing them with their names. The elements move, not just their pictures, so the order
// keyboards and screen readers follow is the order on screen. A wider window puts everything back.
// Their keyboard shortcuts work wherever the buttons are.

const PHONE = '(max-width: 45rem)';
const CHEVRON = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';

export function initPhoneToolbars() {
    const toolbar = document.querySelector('#webbook-toolbar');
    const topToolbar = document.querySelector('#webbook-top-toolbar');
    const spineNav = document.querySelector('#webbook-spine-nav');
    const audioControls = toolbar?.querySelector('#webbook-audio-controls');
    if (!toolbar || !topToolbar || !spineNav || !window.matchMedia) return;
    const panelButton = (bar, id) => bar.querySelector(`:scope > button[popovertarget="${id}"]`);
    const toc = panelButton(toolbar, 'webbook-toc-nav');
    const about = panelButton(toolbar, 'webbook-info');
    const settings = panelButton(toolbar, 'webbook-settings');
    const whereAmI = topToolbar.querySelector(':scope > #webbook-where-am-i');
    const goToPage = panelButton(topToolbar, 'webbook-menu');
    const inMore = [about, whereAmI, goToPage].filter(Boolean);
    // Fixed names on screen: Go to page's own label changes to the current print page
    // (current-print-page.js), which the list shows after the name
    const names = new Map([[about, 'About this publication'], [whereAmI, 'Where am I?'], [goToPage, 'Go to page']]);
    // Where each one is on a wide screen, put back in reverse order so every next sibling is there
    const homes = [spineNav, toc, about, settings, whereAmI, goToPage].filter(Boolean)
        .map(node => ({ node, parent: node.parentNode, next: node.nextSibling }));

    const more = document.createElement('div');
    more.id = 'webbook-more';
    more.className = 'webbook';
    more.setAttribute('popover', '');
    more.setAttribute('aria-label', 'More');
    const moreButton = document.createElement('button');
    moreButton.type = 'button';
    moreButton.id = 'webbook-more-button';
    moreButton.title = 'More';
    moreButton.setAttribute('aria-label', 'More');
    moreButton.setAttribute('popovertarget', more.id);
    moreButton.innerHTML = CHEVRON;
    // Where am I doesn't open a panel of its own: the list closes once it has spoken
    whereAmI?.addEventListener('click', () => {
        if (!more.matches(':popover-open')) return;
        setTimeout(() => {
            more.hidePopover();
            moreButton.focus({ preventScroll: true });
        }, 0);
    });

    // A panel opened from the list sits above it, the list its parent; closing the panel closes the
    // list too, back to the reading, with focus on More (a tap had left it nowhere)
    for (const button of inMore) {
        const panel = document.getElementById(button.getAttribute('popovertarget') ?? '');
        panel?.addEventListener('toggle', event => {
            if (event.newState !== 'closed' || !more.matches(':popover-open')) return;
            more.hidePopover();
            moreButton.focus({ preventScroll: true });
        });
    }

    const phone = window.matchMedia(PHONE);
    const arrange = () => {
        if (phone.matches) {
            topToolbar.prepend(...[toc].filter(Boolean));
            toc?.classList.add('webbook-phone-toc');
            topToolbar.append(...[settings, moreButton].filter(Boolean));
            for (const button of inMore) {
                // Named on screen as well as for screen readers, which already have its label
                const name = document.createElement('span');
                name.className = 'webbook-more-name';
                name.textContent = names.get(button) ?? '';
                name.setAttribute('aria-hidden', 'true');
                button.append(name);
                more.append(button);
            }
            document.body.append(more);
            toolbar.insertBefore(spineNav, audioControls ?? toolbar.firstChild);
        } else {
            if (more.matches(':popover-open')) more.hidePopover();
            toc?.classList.remove('webbook-phone-toc');
            more.querySelectorAll('.webbook-more-name').forEach(name => name.remove());
            for (const { node, parent, next } of [...homes].reverse()) {
                parent.insertBefore(node, next?.parentNode === parent ? next : null);
            }
            moreButton.remove();
            more.remove();
        }
    };
    arrange();
    // Moving an element takes focus off it: crossing the width the toolbars change at keeps it on
    // the same control, or the visible one standing for it: About for More, which a wide screen
    // doesn't have; More for a button now in its closed list
    phone.addEventListener?.('change', () => {
        const focused = document.activeElement;
        arrange();
        if (!(focused instanceof HTMLElement) || focused === document.activeElement || focused === document.body) return;
        const shown = element => element?.isConnected && element.getClientRects().length > 0;
        const target = shown(focused) ? focused
            : focused === moreButton ? about
            : more.contains(focused) && shown(moreButton) ? moreButton
            : null;
        target?.focus({ preventScroll: true });
    });
}

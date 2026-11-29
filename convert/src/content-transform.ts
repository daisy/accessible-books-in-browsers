import path from 'path';
import { PublisherSelectors } from './publisher-selectors.js';
import { JSDOM } from 'jsdom';
import type { ImageAssetRegistry } from './assets.js';
import type { SiteModel, SitePage } from './model.js';
import { fragmentKey, normalizeSourcePath, rewriteSourceHref } from './model.js';
import { ensureHeadingIds, extractDocumentPiece, removeIdsNotOwnedByPage } from './chapter-split.js';
import * as fileio from './file-io.js';
import * as utils from './utils.js';
import type { SearchData } from './create-search-index.js';
import { collectSearchPassages } from './create-search-index.js';
import { applyStructureIds, type NarrationSelector } from './structure-ids.js';
import { cleanPublicationMarkup, removeActiveContent, renameCollidingIds } from './markup-cleanup.js';
import { cssReferencedIds, isExternalHref } from './ids.js';
import type { ConversionReport } from './conversion-report.js';
import { cleanLeftoverAnchors } from './conversion-rules.js';
import { publisherStyles, captureInlineStyles } from './publisher-styles.js';
import { applyWritingStyles, readPageStylesheets, type WritingStyles } from './book-styles.js';

export type TransformedContent = {
    bodyAttributes: Array<{ name: string; value: string }>;
    language?: string;
    bodyHtml: string;
    title: string;
    narrationSelectors: Map<string, NarrationSelector>;
    renamedIds: Map<string, string>;
    writingStyles: WritingStyles;
    publisherCss?: string;
};

export type ContentCleanupOptions = {
    publisherStyles?: boolean;
    cleanup: boolean;
    report: ConversionReport;
    reservedIds: Set<string>;
    responsiveTables: boolean;
};

async function transformContent(
    page: SitePage,
    site: SiteModel,
    imageRegistry: ImageAssetRegistry,
    searchData?: SearchData,
    narratedTargetIds: string[] = [],
    externallyReferencedIds: string[] = [],
    keepAllIds = false,
    cleanupOptions?: ContentCleanupOptions
): Promise<TransformedContent> {
    const source = await fileio.readToString(page.sourcePath);
    const dom = new JSDOM(source);
    const doc = dom.window.document;

    stripXmlNamespaceAttributes(doc);
    // On the whole source page, before splitting and cleanup, so the book's selectors match as written
    const includePublisherStyles = cleanupOptions?.publisherStyles !== false;
    const sheets = await readPageStylesheets(doc, page.sourcePath, message => cleanupOptions?.report.warning('Book stylesheet', message, page.outputFilename));
    const rootIds = [doc.documentElement.id, doc.body.id].filter(Boolean);
    const stylesheetIds = sheets.flatMap(sheet => cssReferencedIds(sheet.css));
    const selectors = includePublisherStyles ? new PublisherSelectors(doc, sheets, message => cleanupOptions?.report.warning('Publisher styles selector', message, page.outputFilename)) : null;
    const writingStyles = applyWritingStyles(doc, sheets,
        { report: cleanupOptions?.report, page: page.outputFilename, repaired: true });
    const inlineStyles = selectors ? captureInlineStyles(doc) : [];
    if (!selectors) doc.querySelectorAll('[style]').forEach(elm => { if (!elm.closest('svg, math')) elm.removeAttribute('style'); });
    let publisherCss: string | undefined;
    // The rewritten head style is the only publisher CSS in the output; an unscoped
    // style/link in the source body must not be able to style reader controls.
    doc.querySelectorAll('style, link[rel~="stylesheet" i]').forEach(elm => { if (!elm.closest('svg, math')) elm.remove(); });
    // The book's scripts never run in the web book (removeActiveContent)
    const active = removeActiveContent(doc);
    cleanupOptions?.report.change('Scripts removed', page.outputFilename, active.scripts);
    cleanupOptions?.report.change('Event handler attributes removed', page.outputFilename, active.handlers);
    cleanupOptions?.report.change('Script links removed', page.outputFilename, active.links);
    for (const name of Array.from(doc.documentElement.classList)) doc.body.classList.add(name);
    for (const elm of Array.from(doc.querySelectorAll('*'))) {
        const types = elm.getAttribute('epub:type');
        if (types) elm.setAttribute('data-webbook-epub-type', types);
    }
    translateEpubTypes(doc);
    rewriteImageReferences(doc, page, imageRegistry);
    ensureHeadingIds(doc);
    selectors?.checkpoint('cleanup');
    if (page.split) extractDocumentPiece(doc, page.split, page.split.piece);
    selectors?.checkpoint('splitting');
    removeIdsOwnedByOtherPages(doc, page, site);
    rewriteInternalLinks(doc, page, site);
    const navigationIds = [
        ...navigationFragmentIds(site, page.outputFilename),
        ...externallyReferencedIds,
        ...stylesheetIds
    ];
    const markupOptions = cleanupOptions ? {
        bookLanguage: site.metadata.language,
        cleanup: cleanupOptions.cleanup,
        page: page.outputFilename,
        protectedIds: navigationIds,
        narratedTargetIds,
        responsiveTables: cleanupOptions.responsiveTables,
        report: cleanupOptions.report,
        publisherStyled: selectors ? (elm: Element) => selectors.styledElement(elm) || elm.hasAttribute('data-webbook-inline-style') : undefined,
        onTransform: (stage: 'cleanup' | 'table wrapper') => selectors?.checkpoint(stage)
    } : undefined;
    if (markupOptions) cleanPublicationMarkup(doc, markupOptions);
    if (markupOptions?.cleanup) {
        const emptyHeadings = Array.from(doc.querySelectorAll('h1, h2, h3, h4, h5, h6'))
            .filter(heading => !(heading.textContent ?? '').trim()).length;
        markupOptions.report.change('Empty heading permalinks omitted', page.outputFilename, emptyHeadings);
    }
    selfAnchorHeadings(doc, cleanupOptions?.cleanup === true);
    selectors?.checkpoint('permalink');
    if (page.split && cleanupOptions) {
        const cut = page.split.cutIds[page.split.piece - (page.split.leading ? 1 : 0)];
        if (cut && page.split.blockBoundaryIds?.includes(cut)) {
            cleanupOptions.report.change('Chapter boundaries kept outside blocks', page.outputFilename);
        }
    }
    // The shell owns #webbook-main. Keep referenced source-root ids as top anchors,
    // before building narration paths or freezing child/sibling selectors.
    for (const root of [doc.documentElement, doc.body]) {
        if (!root.id) continue;
        const anchor = doc.createElement('span'); anchor.id = root.id;
        root.removeAttribute('id'); doc.body.prepend(anchor);
    }
    selectors?.checkpoint('cleanup');
    if (searchData) collectSearchPassages(searchData, doc, page, narratedTargetIds);
    // The CSS paths in narration selectors are worked out here, on the cleaned-up markup, which
    // is what the book contains
    const narrationSelectors = applyStructureIds(doc, narratedTargetIds, navigationIds, keepAllIds,
        markupOptions?.cleanup ? targets => cleanLeftoverAnchors(doc, markupOptions, targets) : undefined);
    // After the structure-id pass, so only ids that stay in the book are renamed
    const renamedIds = cleanupOptions
        ? renameCollidingIds(doc, narrationSelectors, cleanupOptions.reservedIds, page.outputFilename, cleanupOptions.report)
        : new Map<string, string>();
    if (selectors) {
        selectors.checkpoint('cleanup');
        const counts = selectors.finish();
        cleanupOptions?.report.publisherRules(page.outputFilename, counts);
        publisherCss = await publisherStyles(doc, sheets, imageRegistry,
            message => cleanupOptions?.report.warning('Book stylesheet', message, page.outputFilename),
            page.sourcePath, { rootIds, renamedIds, selectors: selectors, inlineStyles, page: page.outputFilename });

    }
    // HTML-root classes frozen after cleanup must reach the publication's main element too.
    for (const name of Array.from(doc.documentElement.classList)) doc.body.classList.add(name);
    if (searchData) updateNarratedSearchSelectors(searchData, page.index, narrationSelectors);

    return {
        bodyAttributes: Array.from(doc.body.attributes, attribute => ({ name: attribute.name, value: attribute.value })),
        language: doc.documentElement.getAttribute('lang')?.trim() || undefined,
        bodyHtml: doc.body.innerHTML,
        title: doc.querySelector('title')?.textContent?.trim() ?? '',
        narrationSelectors,
        renamedIds,
        writingStyles,
        publisherCss
    };
}


function navigationFragmentIds(site: SiteModel, outputFilename: string): string[] {
    const entries: Array<{ href: string }> = [...site.pageList];
    const addToc = (toc: SiteModel['toc']) => toc.forEach(entry => { entries.push({ href: entry.href }); addToc(entry.children); });
    addToc(site.toc);
    return entries.filter(entry => utils.getWithoutFrag(entry.href) === outputFilename)
        .map(entry => utils.getFrag(entry.href)).filter(Boolean);
}

function updateNarratedSearchSelectors(data: SearchData, pageIndex: number, selectors: Map<string, NarrationSelector>): void {
    data.passages.filter(passage => passage.page === pageIndex && passage.id).forEach(passage => {
        const selector = selectors.get(passage.id!);
        if (!selector) return;
        // A phrase that keeps its own id is still found by it (renamed, if it was)
        if (selector.type === 'FragmentSelector' && !selector.refinedBy) {
            passage.id = selector.value;
            return;
        }
        delete passage.id;
        passage.selector = selector;
    });
}

function stripXmlNamespaceAttributes(doc: Document): void {
    doc.querySelectorAll('*').forEach(elm => {
        elm.removeAttribute('xmlns');
        elm.removeAttribute('xmlns:epub');
    });
}

function translateEpubTypes(doc: Document): void {
    // A role the source gave its endnotes, which DPUB-ARIA 1.1 deprecated
    doc.querySelectorAll('[role="doc-endnote"]').forEach(elm => elm.removeAttribute('role'));
    doc.querySelectorAll('*').forEach(elm => {
        const epubType = elm.getAttribute('epub:type');
        if (!epubType) return;

        // EPUB 3 replaced rearnotes/rearnote with endnotes/endnote; treat the old terms as the new
        const types = epubType.split(/\s+/).filter(Boolean).flatMap(type =>
            type === 'rearnotes' ? [type, 'endnotes'] : type === 'rearnote' ? [type, 'endnote'] : [type]);
        types.forEach(type => elm.classList.add(`epubtype_${type.replace(/:/g, '_')}`));
        applyDpubAria(elm, types);
        applyAccessibleStructureName(elm, types);
        elm.removeAttribute('epub:type');
    });
}

// No role for endnotes: DPUB-ARIA 1.1 deprecated doc-endnote (and doc-endnotes' items are plain list
// items); the epubtype_endnote class still marks them for the reader
const EPUB_TYPE_ROLE_PRIORITY = [
    { type: 'footnote', role: 'doc-footnote' },
    // The section of endnotes: a landmark, so screen reader users can go to it
    { type: 'endnotes', role: 'doc-endnotes' },
    { type: 'noteref', role: 'doc-noteref' },
    { type: 'pagebreak', role: 'doc-pagebreak' }
];

const EPUB_TYPE_LABELS = [
    { type: 'sidebar', label: 'sidebar' },
    { type: 'note', label: 'note' }
];

function applyDpubAria(elm: Element, types: string[]): void {
    const mappedRole = EPUB_TYPE_ROLE_PRIORITY.find(({ type }) => types.includes(type))?.role;
    if (mappedRole && !elm.hasAttribute('role')) {
        elm.setAttribute('role', mappedRole);
    }

    if (types.includes('pagebreak')) {
        const label = pagebreakPrintLabel(elm);
        if (!elm.hasAttribute('aria-label')) {
            elm.setAttribute('aria-label', label ? `Page ${label}` : 'Page break');
        }
        // DAISY-derived EPUBs (the common case) mark pagebreaks as empty spans with the
        // printed page label only in `title` — verified against every real sample EPUB in
        // source-epubs/ except moby-dick (which has no pagebreaks at all). Without this,
        // the pagebreak renders as an empty, invisible box for sighted readers too.
        if (label && !(elm.textContent ?? '').trim()) {
            elm.textContent = label;
        }
    }
}

function pagebreakPrintLabel(elm: Element): string {
    const raw = elm.getAttribute('title') || elm.textContent || '';
    return raw.trim().replace(/\s+/g, ' ').replace(/^page[-\s]*/i, '');
}

function applyAccessibleStructureName(elm: Element, types: string[]): void {
    if (hasAccessibleStructureName(elm)) return;

    const label = EPUB_TYPE_LABELS.find(({ type }) => types.includes(type))?.label;
    if (label) elm.setAttribute('aria-label', label);
}

function hasAccessibleStructureName(elm: Element): boolean {
    if (elm.getAttribute('aria-label')?.trim()) return true;
    if (elm.getAttribute('aria-labelledby')?.trim()) return true;
    return Boolean(elm.firstElementChild?.matches('h1, h2, h3, h4, h5, h6'));
}

function rewriteInternalLinks(doc: Document, page: SitePage, site: SiteModel): void {
    doc.querySelectorAll('a[href]').forEach(link => {
        const href = link.getAttribute('href');
        if (!href || isExternalHref(href)) return;
        if (href.startsWith('#')) {
            const fragment = utils.getFrag(href);
            const output = site.idToOutput.get(fragmentKey(page.sourcePath, fragment));
            if (output && output !== page.outputFilename) link.setAttribute('href', `${output}#${fragment}`);
            return;
        }

        const absoluteHref = resolveContentHref(page.sourcePath, href);
        const rewrittenHref = rewriteSourceHref(absoluteHref, site.sourceToOutput, site.idToOutput, site.cutPointToOutput);
        if (rewrittenHref) link.setAttribute('href', rewrittenHref);
        // The book's own navigation document isn't a page in the web book: its table of contents is
        // toc.html (a part of it that's in no page, such as a fragment, has no counterpart)
        else if (site.navigationSource && utils.getWithoutFrag(absoluteHref) === site.navigationSource) link.setAttribute('href', 'toc.html');
    });
}

function removeIdsOwnedByOtherPages(doc: Document, page: SitePage, site: SiteModel): void {
    if (!page.split) return;
    removeIdsNotOwnedByPage(doc, page.sourcePath, page.outputFilename, site.idToOutput);
}

function rewriteImageReferences(doc: Document, page: SitePage, imageRegistry: ImageAssetRegistry): void {
    rewriteUrlAttribute(doc, page, imageRegistry, 'img[src]', 'src');
    rewriteUrlAttribute(doc, page, imageRegistry, 'math[altimg]', 'altimg');
    rewriteUrlAttribute(doc, page, imageRegistry, 'image[href]', 'href');
    rewriteUrlAttribute(doc, page, imageRegistry, 'image[xlink\\:href]', 'xlink:href');
    // The book's own audio and video (not its narration, which is in its media overlays) are copied
    // the same way, with their captions and posters
    for (const selector of ['audio[src]', 'video[src]', 'source[src]', 'track[src]'])
        rewriteUrlAttribute(doc, page, imageRegistry, selector, 'src');
    rewriteUrlAttribute(doc, page, imageRegistry, 'video[poster]', 'poster');

    doc.querySelectorAll('img[srcset], source[srcset]').forEach(elm => {
        const srcset = elm.getAttribute('srcset');
        if (!srcset) return;
        elm.setAttribute('srcset', rewriteSrcset(srcset, page.sourcePath, imageRegistry));
    });
}

function rewriteUrlAttribute(
    doc: Document,
    page: SitePage,
    imageRegistry: ImageAssetRegistry,
    selector: string,
    attributeName: string
): void {
    doc.querySelectorAll(selector).forEach(elm => {
        const value = elm.getAttribute(attributeName);
        if (!value || isExternalHref(value)) return;

        const frag = utils.getFrag(value);
        const sourcePath = normalizeSourcePath(resolveContentHref(page.sourcePath, utils.getWithoutFrag(value)));
        const asset = imageRegistry.register(sourcePath);
        elm.setAttribute(attributeName, frag ? `${asset.href}#${frag}` : asset.href);
    });
}

function rewriteSrcset(srcset: string, sourcePath: string, imageRegistry: ImageAssetRegistry): string {
    return srcset.split(',')
        .map(candidate => {
            const parts = candidate.trim().split(/\s+/);
            const imagePath = parts.shift();
            if (!imagePath || isExternalHref(imagePath)) return candidate.trim();

            const asset = imageRegistry.register(resolveContentHref(sourcePath, imagePath));
            return [asset.href, ...parts].join(' ');
        })
        .join(', ');
}

function selfAnchorHeadings(doc: Document, skipEmpty = false): void {
    ensureHeadingIds(doc);
    const headings = Array.from(doc.querySelectorAll('h1, h2, h3, h4, h5, h6'));
    headings.forEach(heading => {
        if (skipEmpty && !(heading.textContent ?? '').trim()) return;
        const headingId = heading.id;
        // Same-page anchor targets aren't natively focusable, so activating a link to one
        // is normally a silent no-op for a screen reader user (no scroll, no focus change,
        // nothing perceptible happens). tabindex="-1" makes the heading a real focus target
        // without adding it to the tab order — the standard fix for this class of link.
        if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');

        const hasSelfAnchor = Array.from(heading.children).some(child =>
            child.tagName.toLowerCase() === 'a'
            && child.getAttribute('href') === `#${headingId}`
        );
        if (hasSelfAnchor) return;

        const anchor = doc.createElement('a');
        const headingLabel = (heading.textContent ?? '').trim().replace(/\s+/g, ' ') || 'heading';
        const anchorLabel = `Link to ${headingLabel}`;
        anchor.setAttribute('href', `#${headingId}`);
        anchor.setAttribute('rel', 'bookmark');
        anchor.setAttribute('class', 'webbook');
        anchor.setAttribute('title', anchorLabel);
        anchor.setAttribute('aria-label', anchorLabel);
        anchor.innerHTML = selfAnchorSvg();
        heading.appendChild(anchor);
    });
}

function selfAnchorSvg(): string {
    return '<svg aria-hidden="true" role="img" width="24" height="24" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><g transform="rotate(135 12 12)"><path d="M9 7a1 1 0 0 1 .117 1.993L9 9H7a3 3 0 0 0-.176 5.995L7 15h2a1 1 0 0 1 .117 1.993L9 17H7a5 5 0 0 1-.217-9.995L7 7h2Zm8 0a5 5 0 0 1 .217 9.995L17 17h-2a1 1 0 0 1-.117-1.993L15 15h2a3 3 0 0 0 .176-5.995L17 9h-2a1 1 0 0 1-.117-1.993L15 7h2ZM7 11h10a1 1 0 0 1 .117 1.993L17 13H7a1 1 0 0 1-.117-1.993L7 11h10H7Z" fill="currentColor"/></g></svg>';
}

function resolveContentHref(sourcePath: string, href: string): string {
    const baseDir = path.dirname(sourcePath);
    const noFrag = utils.getWithoutFrag(href);
    const frag = utils.getFrag(href);
    const resolved = utils.resolveHrefPath(baseDir, noFrag);
    return frag ? `${resolved}#${frag}` : resolved;
}

export { rewriteInternalLinks, selfAnchorHeadings, transformContent };

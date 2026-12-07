import fs from 'fs-extra';
import { JSDOM } from 'jsdom';
import type { PageAudioAssets } from './audio.js';
import type { OutputPaths } from './output.js';
import { outputPath } from './output.js';
import { collapseWhitespace, type SiteModel } from './model.js';
import { tocItems } from './template.js';
import * as utils from './utils.js';
import { resolveNarrationSelector } from './structure-ids.js';

export type AudioMapPage = {
    href: string;
    title: string;
    start: number;
    duration: number;
    // The page's narration file, when it has narration
    audio?: string;
};

export type AudioMapChapter = {
    title: string;
    href: string;
    time: number;
};

// Where the TOC's narration is: one file of each entry's spoken heading, in TOC order, whose cues
// point at the TOC's items (toc-1-2 and so on)
export type AudioMapTocNarration = {
    audio: string;
    vtt: string;
};

export type AudioMap = {
    version: 1;
    duration: number;
    pages: AudioMapPage[];
    chapters: AudioMapChapter[];
    tocNarration?: AudioMapTocNarration;
};

type MapCue = { id: string; selector?: import('./structure-ids.js').NarrationSelector; start: number };

export type PageAudioMapSource = {
    audio: PageAudioAssets | null;
    bodyHtml: string;
};

function createAudioMap(
    site: SiteModel,
    sources: Map<string, PageAudioMapSource>,
    tocNarration?: AudioMapTocNarration | null
): AudioMap | null {
    let elapsed = 0;
    const pages = site.pages.map(page => {
        const audio = sources.get(page.outputFilename)?.audio;
        const duration = audio?.duration ?? 0;
        const mapped: AudioMapPage = { href: page.outputFilename, title: page.title, start: elapsed, duration };
        if (audio && duration > 0) mapped.audio = audio.audioHref;
        elapsed += duration;
        return mapped;
    });
    if (elapsed <= 0) return null;

    const pageByHref = new Map(pages.map(page => [page.href, page]));
    const chapters: AudioMapChapter[] = [];
    const included = new Set<string>();
    let lastTime = -Infinity;
    for (const entry of chapterLevel(site.toc, pageByHref)) {
        if (!entry.href || included.has(entry.href)) continue;
        const pageHref = utils.getWithoutFrag(entry.href);
        const page = pageByHref.get(pageHref);
        // Only chapters with narration: a silent one has no place on the timeline of its own
        if (!page || page.duration <= 0) continue;
        const fragment = utils.getFrag(entry.href);
        const source = sources.get(pageHref);
        const offset = fragment && source?.audio
            ? cueOffsetForFragment(source.bodyHtml, fragment, source.audio.cues)
            : 0;
        const time = page.start + offset;
        included.add(entry.href);
        if (time <= lastTime) continue;
        chapters.push({ title: entry.title, href: entry.href, time });
        lastTime = time;
    }

    return { version: 1, duration: elapsed, pages, chapters, ...(tocNarration ? { tocNarration } : {}) };
}

// A TOC item's spoken heading: which of its page's cues speak it, and the heading's text
export type TocHeadingClip = {
    itemId: string;
    title: string;
    page: string;
    cues: number[];
    headingText: string;
};

// Every TOC item, at every level, whose heading is spoken. An item whose heading has no narration
// of its own gets none: its first phrase after the heading would be the chapter's text, not its title.
function tocHeadingClips(
    site: Pick<SiteModel, 'toc' | 'coverHref'>,
    sources: Map<string, PageAudioMapSource>
): TocHeadingClip[] {
    const parsed = new Map<string, { doc: Document; cueElements: Array<Element | null> }>();
    const clips: TocHeadingClip[] = [];
    for (const { entry, id } of tocItems(site.toc, site.coverHref)) {
        if (!entry.href) continue;
        const pageHref = utils.getWithoutFrag(entry.href);
        const source = sources.get(pageHref);
        if (!source?.audio?.cues.length) continue;
        let pageDoc = parsed.get(pageHref);
        if (!pageDoc) {
            const doc = new JSDOM(`<body>${source.bodyHtml}</body>`).window.document;
            pageDoc = { doc, cueElements: source.audio.cues.map(cue => cueElement(doc, cue)) };
            parsed.set(pageHref, pageDoc);
        }
        const spoken = spokenHeading(pageDoc.doc, utils.getFrag(entry.href), pageDoc.cueElements);
        if (spoken) clips.push({ itemId: id, title: entry.title, page: pageHref, ...spoken });
    }
    return clips;
}

function cueElement(doc: Document, cue: MapCue): Element | null {
    return cue.selector ? resolveNarrationSelector(doc, cue.selector) : doc.getElementById(cue.id);
}

// The heading at a TOC target (the target, the heading it's in, or the first heading in it) and the cues that speak
// it: phrases inside it, or one phrase that is the heading and nothing more (a header element holding
// just the heading, say). A phrase that holds the heading and more of the text isn't the heading.
function spokenHeading(
    doc: Document,
    fragment: string,
    cueElements: Array<Element | null>
): { cues: number[]; headingText: string } | null {
    const target = fragment ? doc.getElementById(fragment) : doc.body;
    if (!target) return null;
    const headings = 'h1, h2, h3, h4, h5, h6, [role="heading"]';
    const heading = target.closest(headings) ?? target.querySelector(headings);
    if (!heading) return null;
    const headingText = collapseWhitespace(heading.textContent ?? '');
    const cues = cueElements.flatMap((elm, index) => elm && (heading.contains(elm)
        || elm.contains(heading) && collapseWhitespace(elm.textContent ?? '') === headingText) ? [index] : []);
    return cues.length ? { cues, headingText } : null;
}

// The chapters are the TOC's top level, unless it holds fewer than two narrated entries (a book whose
// TOC is one entry, the book itself, with its chapters inside): then the level below, and so on, as
// chapter splitting does
function chapterLevel(toc: SiteModel['toc'], pageByHref: Map<string, { duration: number }>): SiteModel['toc'] {
    const narrated = (entry: SiteModel['toc'][number]) =>
        Boolean(entry.href && (pageByHref.get(utils.getWithoutFrag(entry.href))?.duration ?? 0) > 0);
    let level = toc;
    while (level.filter(narrated).length < 2) {
        const below = level.flatMap(entry => entry.children);
        if (!below.length) break;
        level = below;
    }
    return level;
}

function cueOffsetForFragment(
    bodyHtml: string,
    fragment: string,
    cues: Array<{ id: string; selector?: import('./structure-ids.js').NarrationSelector; start: number }>
): number {
    const doc = new JSDOM(`<body>${bodyHtml}</body>`).window.document;
    const target = doc.getElementById(fragment);
    if (!target) return 0;
    for (const cue of cues) {
        // The fallback keeps programmatic callers and pre-structure-id data working.
        const cueTarget = cue.selector
            ? resolveNarrationSelector(doc, cue.selector)
            : doc.getElementById(cue.id);
        if (cueTarget && (cueTarget === target || target.contains(cueTarget)
            || Boolean(target.compareDocumentPosition(cueTarget) & target.DOCUMENT_POSITION_FOLLOWING))) {
            return cue.start;
        }
    }
    return 0;
}

async function generateAudioMap(
    site: SiteModel,
    sources: Map<string, PageAudioMapSource>,
    outputPaths: OutputPaths,
    tocNarration?: AudioMapTocNarration | null
): Promise<void> {
    const audioMap = createAudioMap(site, sources, tocNarration);
    if (audioMap) await fs.writeJson(outputPath(outputPaths, 'audio-map.json'), audioMap, { spaces: 2 });
}

export { createAudioMap, cueOffsetForFragment, generateAudioMap, tocHeadingClips };

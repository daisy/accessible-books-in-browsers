// A page's markup, readable: each element of the head, and each of the reader's own block
// elements, on its own line and indented, so someone viewing the page's source sees its structure.
// The book's content (<main>) is left exactly as it was, with the publication's own line breaks:
// whitespace in running text can change what's shown. Navigation pages, which the reader writes in
// full, are formatted inside <main> too. Line breaks go only between the elements of a container
// that holds nothing but block-level elements, where whitespace isn't shown. Text, preformatted
// text, scripts, styles, SVG and MathML are never touched.

const INDENT = '  ';
// Elements a line break may go before or after without changing what's shown
const BLOCKISH = new Set([
    'html', 'head', 'body', 'meta', 'link', 'title', 'style', 'script', 'base', 'noscript',
    'div', 'section', 'nav', 'header', 'footer', 'aside', 'article', 'main', 'address',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'hr',
    'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'caption', 'colgroup', 'col',
    'figure', 'figcaption', 'blockquote', 'details', 'summary', 'dialog', 'form', 'fieldset',
    'legend', 'audio', 'video', 'track', 'source', 'datalist', 'option', 'progress', 'template',
]);
// Never formatted inside
const UNTOUCHED = new Set(['pre', 'textarea', 'script', 'style', 'svg', 'math', 'template']);
// The reader's containers whose children are laid out as blocks or flex items whatever their
// element, so whitespace between them isn't shown: the body (skip link, navigation, book, toolbar)
// and the plain navigation links, a flex row when shown
const LAID_OUT = (element: Element) =>
    element.localName === 'body' || element.id === 'webbook-basic-nav';

function isBlank(node: Node): boolean {
    return node.nodeType === 3 /* text */ && !/\S/.test(node.nodeValue || '');
}

function format(element: Element, depth: number, withMain: boolean): void {
    const name = element.localName;
    if (UNTOUCHED.has(name) || (name === 'main' && !withMain)) return;
    const children = Array.from(element.childNodes);
    const laidOut = LAID_OUT(element);
    // A line break shows as a space only between two inline neighbors: next to a block, or at the
    // start or end of the container, it falls at a line's edge and isn't shown. So a container may
    // hold an inline element (a cover image) between blocks, never two inline ones side by side.
    // Only inside a block: inside an inline element, a break at its edge can sit mid-line.
    const content = children.filter(node => !isBlank(node) && node.nodeType !== 8 /* comment */);
    const inline = (node: Node) => !laidOut && !BLOCKISH.has((node as Element).localName);
    const allBlocks = (laidOut || BLOCKISH.has(name)) && content.length > 0
        && content.every(node => node.nodeType === 1)
        && content.every((node, i) => i === 0 || !(inline(node) && inline(content[i - 1])));
    if (allBlocks) {
        const doc = element.ownerDocument;
        for (const node of children) if (isBlank(node)) node.remove();
        for (const node of Array.from(element.childNodes)) {
            element.insertBefore(doc.createTextNode('\n' + INDENT.repeat(depth + 1)), node);
        }
        element.append(doc.createTextNode('\n' + INDENT.repeat(depth)));
    }
    for (const child of Array.from(element.children)) format(child, depth + 1, withMain);
}

// The template's comments are notes for its developers, not for someone reading a book's page:
// they go, except in the book's own content
function removeReaderComments(doc: Document, withMain: boolean): void {
    const walker = doc.createTreeWalker(doc.documentElement, 128 /* NodeFilter.SHOW_COMMENT */);
    const comments: Node[] = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (withMain || !node.parentElement?.closest('main')) comments.push(node);
    }
    for (const node of comments) node.parentNode?.removeChild(node);
}

// withMain: the page's <main> is the reader's own (navigation pages), not the book's
export function serializePage(doc: Document, { withMain = false } = {}): string {
    removeReaderComments(doc, withMain);
    format(doc.documentElement, 0, withMain);
    return '<!DOCTYPE html>\n' + doc.documentElement.outerHTML + '\n';
}

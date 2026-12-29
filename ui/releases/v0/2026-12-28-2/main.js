var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// convert/template/src/js/settings-sections.js
function initSettingsSections() {
  const panel = document.getElementById("webbook-settings");
  if (!panel || panel.querySelector(".webbook-settings-section")) return;
  const description = document.createElement("p");
  description.className = "webbook-settings-scope";
  description.textContent = "These settings apply to every book on this website, except as noted.";
  const jump = document.createElement("nav");
  jump.className = "webbook-settings-jump";
  jump.setAttribute("aria-label", "Jump to settings sections");
  const label = document.createElement("p");
  label.id = "webbook-settings-jump-label";
  label.tabIndex = -1;
  label.textContent = "Jump to";
  const links2 = document.createElement("ul");
  jump.append(label, links2);
  panel.append(description, jump);
  for (const [name, title] of SECTIONS) {
    const section = document.createElement("div");
    section.className = "webbook-settings-section";
    section.dataset.settingsSection = name;
    const heading = document.createElement("h3");
    heading.id = `webbook-settings-${name}-hd`;
    heading.tabIndex = -1;
    heading.textContent = title;
    const rows = document.createElement("div");
    rows.className = "webbook-settings-rows";
    const back = document.createElement("a");
    back.className = "webbook-settings-top";
    back.href = `#${label.id}`;
    back.textContent = "Back to top";
    back.addEventListener("click", (event) => {
      event.preventDefault();
      label.focus({ preventScroll: true });
      label.scrollIntoView({ block: "start" });
    });
    section.append(heading, rows, back);
    panel.append(section);
    const item = document.createElement("li");
    item.dataset.settingsLink = name;
    const link = document.createElement("a");
    link.href = `#${heading.id}`;
    link.textContent = title;
    link.addEventListener("click", (event) => {
      event.preventDefault();
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: "start" });
    });
    item.append(link);
    links2.append(item);
  }
  let skip = panel.querySelector("#webbook-skip-settings");
  if (!skip && panel.querySelector("#webbook-skip-pagebreak-toggle")) {
    skip = document.createElement("fieldset");
    skip.id = "webbook-skip-settings";
    const legend = document.createElement("legend");
    legend.textContent = "Exclude from narration";
    skip.append(legend);
    for (const kind of ["pagebreak", "footnote", "sidebar"]) {
      const row = panel.querySelector(`#webbook-skip-${kind}-toggle`)?.closest("div");
      if (row) skip.append(row);
    }
    panel.append(skip);
  }
  const skipLegend = skip?.querySelector("legend");
  if (skipLegend) skipLegend.textContent = "Exclude from narration";
  for (const [name, , selectors] of SECTIONS) {
    for (const selector of selectors) {
      for (const element of panel.querySelectorAll(selector)) {
        const row = element.matches("input, select") ? element.closest("div") : element;
        appendSetting(name, row);
      }
    }
  }
  for (const group of panel.querySelectorAll(":scope > fieldset")) {
    if (!group.querySelector("input, select, button")) group.remove();
  }
  updateSettingsSections();
  const observer3 = new window.MutationObserver(updateSettingsSections);
  observer3.observe(panel, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
}
function settingsSection(name) {
  initSettingsSections();
  return document.querySelector(`#webbook-settings [data-settings-section="${name}"] > .webbook-settings-rows`);
}
function appendSetting(name, row) {
  const rows = settingsSection(name);
  if (!rows || !row) return;
  const selectors = SECTIONS.find((section) => section[0] === name)[2];
  const rank = (element) => {
    const index = selectors.findIndex((selector) => element.matches(selector) || element.querySelector(selector));
    return index < 0 ? selectors.length : index;
  };
  const next = Array.from(rows.children).find((other) => other !== row && rank(other) > rank(row));
  rows.insertBefore(row, next ?? null);
}
function updateSettingsSections() {
  const panel = document.getElementById("webbook-settings");
  if (!panel) return;
  for (const [name] of SECTIONS) {
    const section = panel.querySelector(`[data-settings-section="${name}"]`);
    if (!section) continue;
    const visible = Array.from(section.querySelectorAll("input, select, button")).some((control) => {
      for (let node = control; node && node !== section; node = node.parentElement) {
        if (node.hidden || node.classList.contains("webbook-appearance-hidden")) return false;
      }
      return true;
    });
    if (section.hidden === visible) section.hidden = !visible;
    const item = panel.querySelector(`[data-settings-link="${name}"]`);
    if (item && item.hidden === visible) item.hidden = !visible;
  }
}
var SECTIONS;
var init_settings_sections = __esm({
  "convert/template/src/js/settings-sections.js"() {
    "use strict";
    SECTIONS = [
      // Only in books with publisher styles (appearance.js); the section hides itself otherwise
      ["appearance", "Appearance option", ["#webbook-publisher-appearance"]],
      ["colors", "Colors", ["#webbook-colors", "#webbook-colors-custom", "#webbook-appearance", "#webbook-color", "#webbook-highlight-style", "#webbook-image-background"]],
      ["text", "Text", ["#webbook-font-family", "#webbook-font-size", "#webbook-writing-mode", "#webbook-text-spacing", "#webbook-copy-math", "#webbook-dialog-blur-toggle", "#webbook-toolbar-auto-hide"]],
      ["narration", "Narration", ["#webbook-rate", "#webbook-caption-mode-toggle", "#webbook-skip-settings", "#webbook-spoken-objects-options", "#webbook-structure-sounds", "#webbook-contents-speech-toggle", "#webbook-contents-autoplay-toggle"]],
      ["notes", "Notes", ["#webbook-note-references-options", "#webbook-note-wait-sound-toggle", "#webbook-note-auto-return-toggle"]],
      ["position", "Reading position", ["#webbook-resume-toggle"]],
      ["keyboard", "Keyboard", ["#webbook-keyboard-shortcuts-toggle", ".webbook-keyboard-shortcuts-row"]],
      ["all", "All settings", [".webbook-agent-tools-row", "#webbook-settings-transfer"]]
    ];
  }
});

// convert/template/src/js/reader-actions.js
function registerAction(action) {
  const defaultKeys = (action.defaultKeys ?? []).map((key) => ({ shift: false, alt: false, ctrl: false, meta: false, ...key }));
  const same = (a, b) => a.code === b.code && ["shift", "alt", "ctrl", "meta"].every((name) => a[name] === b[name]);
  for (const other of actions.values()) {
    if (other.id !== action.id && other.defaultKeys.some((key) => defaultKeys.some((mine) => same(key, mine)))) {
      console.warn(`Reader actions ${other.id} and ${action.id} share a default key`);
    }
  }
  actions.set(action.id, { isAvailable: () => true, ...action, defaultKeys });
}
function getActions() {
  return Array.from(actions.values());
}
function runAction(id) {
  const action = actions.get(id);
  if (!action?.isAvailable()) return false;
  action.run();
  return true;
}
function initReaderActionStatus() {
  if (document.getElementById("webbook-action-status")) return;
  const status3 = document.createElement("div");
  status3.id = "webbook-action-status";
  status3.className = "sr-only";
  status3.setAttribute("role", "status");
  status3.setAttribute("aria-atomic", "true");
  document.body.append(status3);
}
function announceReaderAction(message, { show: show2 = true, action } = {}) {
  const status3 = document.getElementById("webbook-action-status");
  if (!status3) return;
  clearTimeout(announcementTimer);
  status3.textContent = "";
  announcementTimer = setTimeout(() => {
    status3.textContent = message;
  }, 30);
  if (show2) showNotice(message, action);
}
function showNotice(message, action) {
  let notice = document.getElementById("webbook-action-notice");
  if (!notice) {
    notice = document.createElement("div");
    notice.id = "webbook-action-notice";
    notice.className = "webbook";
    notice.setAttribute("aria-hidden", "true");
    notice.setAttribute("popover", "manual");
    document.body.append(notice);
  }
  if (action && !notice.contains(document.activeElement)) noticeReturnFocus = document.activeElement;
  notice.textContent = message;
  if (action && message.includes(action.label)) {
    const index = message.indexOf(action.label), button2 = document.createElement("button");
    button2.type = "button";
    button2.textContent = action.label;
    button2.addEventListener("click", () => {
      hideNotice();
      action.run();
    });
    notice.replaceChildren(document.createTextNode(message.slice(0, index)), button2, document.createTextNode(message.slice(index + action.label.length)));
    notice.removeAttribute("aria-hidden");
  } else notice.setAttribute("aria-hidden", "true");
  notice.hidden = false;
  showOnTop(notice);
  clearTimeout(noticeTimer);
  if (!action) noticeTimer = setTimeout(() => {
    notice.hidden = true;
    hidePopover(notice);
  }, NOTICE_SECONDS * 1e3);
}
function showOnTop(notice) {
  if (typeof notice.showPopover !== "function") return;
  hidePopover(notice);
  try {
    notice.showPopover();
  } catch {
  }
}
function hidePopover(notice) {
  try {
    if (notice.matches(":popover-open")) notice.hidePopover();
  } catch {
  }
}
function hideNotice() {
  const notice = document.getElementById("webbook-action-notice");
  if (!notice || notice.hidden) return false;
  clearTimeout(noticeTimer);
  notice.hidden = true;
  hidePopover(notice);
  if (notice.contains(document.activeElement) && noticeReturnFocus?.isConnected) noticeReturnFocus.focus({ preventScroll: true });
  return true;
}
function initReaderActionNotice() {
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (!hideNotice()) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, { capture: true });
  window.addEventListener("pointerdown", (event) => {
    if (event.target.closest?.("#webbook-action-notice button")) return;
    hideNotice();
  }, { capture: true });
}
var actions, announcementTimer, noticeTimer, noticeReturnFocus, NOTICE_SECONDS;
var init_reader_actions = __esm({
  "convert/template/src/js/reader-actions.js"() {
    "use strict";
    actions = /* @__PURE__ */ new Map();
    NOTICE_SECONDS = 5;
  }
});

// convert/template/src/js/reading-axis.js
function textWritingMode() {
  const r = root();
  if (!r.classList.contains("webbook-vertical")) return "horizontal-tb";
  return r.getAttribute("data-webbook-writing-mode") === "vertical-lr" ? "vertical-lr" : "vertical-rl";
}
function isVerticalText() {
  return textWritingMode() !== "horizontal-tb";
}
function readingScroll() {
  const mode = textWritingMode();
  if (mode === "vertical-rl") return Math.max(0, -window.scrollX);
  if (mode === "vertical-lr") return Math.max(0, window.scrollX);
  return window.scrollY;
}
function scrollToReading(position, behavior = "auto") {
  const mode = textWritingMode();
  const value = Math.max(0, position);
  if (mode === "vertical-rl") window.scrollTo({ left: -value, top: 0, behavior });
  else if (mode === "vertical-lr") window.scrollTo({ left: value, top: 0, behavior });
  else window.scrollTo({ top: value, left: 0, behavior });
}
function scrollAlongText(amount, behavior = "auto") {
  scrollToReading(readingScroll() + amount, behavior);
}
function viewportLength() {
  return isVerticalText() ? window.innerWidth : window.innerHeight;
}
function readingStart(rect) {
  const mode = textWritingMode();
  if (mode === "vertical-rl") return window.innerWidth - rect.right;
  if (mode === "vertical-lr") return rect.left;
  return rect.top;
}
function readingEnd(rect) {
  const mode = textWritingMode();
  if (mode === "vertical-rl") return window.innerWidth - rect.left;
  if (mode === "vertical-lr") return rect.right;
  return rect.bottom;
}
function readingLength(rect) {
  return isVerticalText() ? rect.width : rect.height;
}
var root;
var init_reading_axis = __esm({
  "convert/template/src/js/reading-axis.js"() {
    "use strict";
    root = () => document.documentElement;
  }
});

// convert/template/src/js/reader-shell.js
function loadNavigation(name) {
  if (!navigation.has(name))
    navigation.set(
      name,
      fetch(new URL(name, location.href), { signal: AbortSignal.timeout(3e3) }).then((response) => {
        if (!response.ok) throw new Error(`Could not load ${name}`);
        return response.text();
      }).then((text) => new DOMParser().parseFromString(text, "text/html"))
    );
  return navigation.get(name);
}
async function prepareReaderShell() {
  if (document.querySelector("#webbook-top-toolbar") || !document.documentElement.hasAttribute("data-webbook-shell"))
    return;
  return preparation ??= (async () => {
    const text = true ? `
    
    <!-- Basic navigation for reading without JavaScript; hidden when the reader's script runs -->
    
    <section id="webbook-top-toolbar" class="webbook" aria-label="Top toolbar">
        <button type="button" popovertarget="webbook-search" title="Search" aria-label="Search">
            <svg role="img" aria-hidden="true" width="24" height="24" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M10 2.5a7.5 7.5 0 0 1 5.964 12.048l4.743 4.745a1 1 0 0 1-1.32 1.497l-.094-.083-4.745-4.743A7.5 7.5 0 1 1 10 2.5Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z" fill="currentColor"></path></svg>
        </button>
        <button type="button" popovertarget="webbook-menu" title="Go to page" aria-label="Go to page">
            <svg role="img" aria-hidden="true" width="24" height="24" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="m11.256 13 .238-1.5h1.481l-.237 1.5h-1.482Z" fill="currentColor"></path><path d="M17.75 2.001a2.25 2.25 0 0 1 2.245 2.096L20 4.25v15.498a2.25 2.25 0 0 1-2.096 2.245l-.154.005H6.25a2.25 2.25 0 0 1-2.245-2.096L4 19.75V4.251a2.25 2.25 0 0 1 2.096-2.245l.154-.005h11.5Zm-5.355 13.16a.75.75 0 1 0 1.482.234l.142-.895h.731a.75.75 0 0 0 0-1.5h-.494l.238-1.5h.756a.75.75 0 0 0 0-1.5h-.519l.162-1.025a.75.75 0 1 0-1.481-.234l-.2 1.259h-1.48l.161-1.025a.75.75 0 1 0-1.481-.234l-.2 1.259H9.25a.75.75 0 1 0 0 1.5h.725L9.738 13H8.75a.75.75 0 1 0 0 1.5h.75l-.105.66a.75.75 0 0 0 1.482.235l.142-.895H12.5l-.105.66Z" fill="currentColor"></path></svg>
        </button>
    </section>

    

    <nav id="webbook-spine-nav" aria-label="Spine navigation">
        <a id="webbook-previous-document" hidden="">
            <svg role="img" aria-hidden="true" width="36" height="36" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M15.707 4.293a1 1 0 0 1 0 1.414L9.414 12l6.293 6.293a1 1 0 0 1-1.414 1.414l-7-7a1 1 0 0 1 0-1.414l7-7a1 1 0 0 1 1.414 0Z" fill="currentColor"></path></svg>
        </a>
        <a id="webbook-next-document" href="chapter-1.html" title="Next: Chapter 1. Flimble Sprout" aria-label="Next: Chapter 1. Flimble Sprout" class="webbook-lightup" rel="next">
            <svg role="img" aria-hidden="true" width="36" height="36" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M8.293 4.293a1 1 0 0 0 0 1.414L14.586 12l-6.293 6.293a1 1 0 1 0 1.414 1.414l7-7a1 1 0 0 0 0-1.414l-7-7a1 1 0 0 0-1.414 0Z" fill="currentColor"></path></svg>
        </a>
    </nav>

    <nav popover="" id="webbook-toc-nav" class="webbook" aria-labelledby="webbook-toc-nav-hd">
        <div id="webbook-toc-header">
            <h2 id="webbook-toc-nav-hd">Table of Contents</h2>
            <button type="button" class="webbook-basic-close" popovertarget="webbook-toc-nav" popovertargetaction="hide">Close</button>
            <a id="webbook-cover-link" href="index.html" aria-current="page">Cover</a>
        </div>
        <ol></ol>
    </nav>

    <div id="webbook-escape-container">
        
        <button type="button" id="webbook-escape-btn" hidden="" disabled="">
            Leave <span id="webbook-escape-label"></span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.293 5.293a1 1 0 0 1 1.414 0L12 10.586l5.293-5.293a1 1 0 1 1 1.414 1.414L13.414 12l5.293 5.293a1 1 0 0 1-1.414 1.414L12 13.414l-5.293 5.293a1 1 0 0 1-1.414-1.414L10.586 12 5.293 6.707a1 1 0 0 1 0-1.414Z"></path></svg>
        </button>
    </div>

    

    <section id="webbook-toolbar" class="webbook" aria-label="Toolbar">
        <div id="webbook-narration-position" role="group" aria-label="Narration position">
            <span id="webbook-time" aria-hidden="true">0:00</span>
            <input type="range" id="webbook-seek" min="0" max="0" step="any" value="0" aria-label="Seek">
        </div>
        <button type="button" popovertarget="webbook-toc-nav" title="Table of contents" aria-label="Table of contents">
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24" aria-hidden="true" role="img" xmlns="http://www.w3.org/2000/svg"><path d="M3 17h18a1 1 0 0 1 .117 1.993L21 19H3a1 1 0 0 1-.117-1.993L3 17h18H3Zm0-6 18-.002a1 1 0 0 1 .117 1.993l-.117.007L3 13a1 1 0 0 1-.117-1.993L3 11l18-.002L3 11Zm0-6h18a1 1 0 0 1 .117 1.993L21 7H3a1 1 0 0 1-.117-1.993L3 5h18H3Z" fill="currentColor"></path></svg>
        </button>
        
        <div id="webbook-audio-controls" role="group" aria-label="Audio playback">
            <button type="button" id="webbook-previous-phrase" title="Previous phrase" aria-label="Previous phrase" disabled="">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10.78 6.47a.75.75 0 0 1 0 1.06L7.06 11.25H19a.75.75 0 0 1 0 1.5H7.06l3.72 3.72a.75.75 0 1 1-1.06 1.06l-5-5a.75.75 0 0 1 0-1.06l5-5a.75.75 0 0 1 1.06 0Z"></path></svg>
            </button>
            <button type="button" id="webbook-audio-playpause" title="Play" aria-label="Play"></button>
            <button type="button" id="webbook-next-phrase" title="Next phrase" aria-label="Next phrase" disabled="">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.22 6.47a.75.75 0 0 1 1.06 0l5 5a.75.75 0 0 1 0 1.06l-5 5a.75.75 0 1 1-1.06-1.06l3.72-3.72H5a.75.75 0 0 1 0-1.5h11.94l-3.72-3.72a.75.75 0 0 1 0-1.06Z"></path></svg>
            </button>
        </div>
        <button type="button" popovertarget="webbook-info" title="About this publication" aria-label="About this publication">
            <svg role="img" aria-hidden="true" width="24" height="24" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H18a2.5 2.5 0 0 1 2.5 2.5v14.25a.75.75 0 0 1-.75.75H5.5a1 1 0 0 0 1 1h13.25a.75.75 0 0 1 0 1.5H6.5A2.5 2.5 0 0 1 4 19.5v-15ZM12.25 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm-.75 1.75v5a.75.75 0 0 0 1.5 0v-5a.75.75 0 0 0-1.5 0Z" fill="currentColor"></path></svg>
        </button>
        <button type="button" popovertarget="webbook-settings" title="Settings" aria-label="Settings">
            <svg role="img" aria-hidden="true" width="24" height="24" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12.012 2.25c.734.008 1.465.093 2.182.253a.75.75 0 0 1 .582.649l.17 1.527a1.384 1.384 0 0 0 1.927 1.116l1.401-.615a.75.75 0 0 1 .85.174 9.792 9.792 0 0 1 2.204 3.792.75.75 0 0 1-.271.825l-1.242.916a1.381 1.381 0 0 0 0 2.226l1.243.915a.75.75 0 0 1 .272.826 9.797 9.797 0 0 1-2.204 3.792.75.75 0 0 1-.848.175l-1.407-.617a1.38 1.38 0 0 0-1.926 1.114l-.169 1.526a.75.75 0 0 1-.572.647 9.518 9.518 0 0 1-4.406 0 .75.75 0 0 1-.572-.647l-.168-1.524a1.382 1.382 0 0 0-1.926-1.11l-1.406.616a.75.75 0 0 1-.849-.175 9.798 9.798 0 0 1-2.204-3.796.75.75 0 0 1 .272-.826l1.243-.916a1.38 1.38 0 0 0 0-2.226l-1.243-.914a.75.75 0 0 1-.271-.826 9.793 9.793 0 0 1 2.204-3.792.75.75 0 0 1 .85-.174l1.4.615a1.387 1.387 0 0 0 1.93-1.118l.17-1.526a.75.75 0 0 1 .583-.65c.717-.159 1.45-.243 2.201-.252ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" fill="currentColor"></path></svg>
        </button>
    </section>

    <section popover="" id="webbook-menu" class="webbook" aria-label="Go to page">
        <label for="goto-page">Go to page</label>
        <input type="text" list="pages" id="goto-page" inputmode="numeric">
        <button type="button" id="webbook-goto-page-go" title="Go" aria-label="Go">
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2.001c5.524 0 10 4.477 10 10s-4.476 10-10 10c-5.522 0-10-4.477-10-10s4.478-10 10-10Zm.781 5.469-.084-.073a.75.75 0 0 0-.883-.007l-.094.08-.072.084a.75.75 0 0 0-.007.883l.08.094 2.719 2.72H7.75l-.102.006a.75.75 0 0 0-.641.642L7 12l.007.102a.75.75 0 0 0 .641.641l.102.007h6.69l-2.72 2.72-.073.085a.75.75 0 0 0 1.05 1.05l.083-.073 4.002-4 .072-.085a.75.75 0 0 0 .008-.882l-.08-.094-4-4.001-.085-.073.084.073Z" fill="currentColor"></path></svg>
        </button>
        <datalist id="pages"></datalist>
    </section>

    <section popover="" id="webbook-search" class="webbook" aria-labelledby="webbook-search-hd">
        <h2 id="webbook-search-hd">Search</h2>
        <form id="webbook-search-form" role="search">
            <input type="search" id="webbook-search-input" placeholder="Search..." aria-label="Search book">
            <button type="submit" title="Search" aria-label="Search">
                <svg role="img" aria-hidden="true" width="20" height="20" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M10 2.5a7.5 7.5 0 0 1 5.964 12.048l4.743 4.745a1 1 0 0 1-1.32 1.497l-.094-.083-4.745-4.743A7.5 7.5 0 1 1 10 2.5Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z" fill="currentColor"></path></svg>
            </button>
        </form>
        <ol id="webbook-search-results" aria-live="polite" aria-label="Search results"></ol>
    </section>

    <section id="webbook-info" aria-labelledby="webbook-info-hd" popover="" class="webbook">
        <img id="webbook-cover" alt="Abstract paper collage cover for Gibberish Field Notes">
        <div class="webbook-info-body">
            <h2 id="webbook-info-hd">About</h2>
            
            <section id="webbook-progress" aria-label="Reading progress">
                <h3>Progress</h3>
                <p id="webbook-current-page-label"></p>
                <progress id="webbook-reading-progress" max="100" value="0" aria-label="Reading progress">0%</progress>
                <p id="webbook-progress-count">0%</p>
            </section>
        </div>
    </section>

    <section popover="" id="webbook-settings" class="webbook" aria-labelledby="webbook-settings-hd">
        <h2 id="webbook-settings-hd">Settings</h2>
        <div id="webbook-color">
            <label for="webbook-highlight-auto-toggle">Auto highlight color</label>
            <input type="checkbox" id="webbook-highlight-auto-toggle" checked="">
            <label for="webbook-color-picker">Custom color</label>
            <input type="color" id="webbook-color-picker" disabled="">
        </div>
        <div id="webbook-font-size">
            <label for="webbook-font-size-range">Font size</label>
            <input type="range" id="webbook-font-size-range" min="50" max="200" value="100" step="5">
            <p id="webbook-font-size-value">100%</p>
            <button type="button" id="webbook-reset-font-size">Reset</button>
        </div>
        <div id="webbook-font-family">
            <label for="webbook-font-family-options">Font</label>
            <select id="webbook-font-family-options">
                <option value="system-ui">System UI</option>
                <option value="sans-serif">Sans-serif</option>
                <option value="serif">Serif</option>
                <option value="luciole">Luciole</option>
            </select>
            <p id="webbook-font-credit"><a href="https://www.luciole-vision.com/">Luciole</a> \xA9 Laurent Bourcellier &amp; Jonathan Perez, 2019, under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
        </div>
        <div id="webbook-appearance">
            <label for="webbook-appearance-options">Appearance</label>
            <select id="webbook-appearance-options">
                <option value="auto">Auto (system)</option>
                <option value="dark">Dark</option>
                <option value="light">Light</option>
            </select>
        </div>
        <div>
            <label for="webbook-dialog-blur-toggle">Blur background behind dialogs</label>
            <input type="checkbox" id="webbook-dialog-blur-toggle" checked="">
        </div>
        <div>
            <label for="webbook-caption-mode-toggle">Caption mode</label>
            <input type="checkbox" id="webbook-caption-mode-toggle">
        </div>
        <div id="webbook-rate">
            <label for="webbook-rate-range">Playback rate</label>
            <input type="range" id="webbook-rate-range" min="50" max="200" value="100" step="5">
            <p id="webbook-rate-value">100%</p>
            <button type="button" id="webbook-reset-rate">Reset</button>
        </div>
        <div>
            <label for="webbook-skip-pagebreak-toggle">Page numbers</label>
            <input type="checkbox" id="webbook-skip-pagebreak-toggle">
        </div>
        <div>
            <label for="webbook-skip-footnote-toggle">Notes</label>
            <input type="checkbox" id="webbook-skip-footnote-toggle">
        </div>
        <div>
            <label for="webbook-skip-sidebar-toggle">Sidebars</label>
            <input type="checkbox" id="webbook-skip-sidebar-toggle">
        </div>
        <div>
            <label for="webbook-resume-toggle">Resume last position on open</label>
            <input type="checkbox" id="webbook-resume-toggle" checked="">
        </div>
    </section>

    



` : await fetch(new URL("src/reader-shell.html", location.href), {
      signal: AbortSignal.timeout(5e3)
    }).then((response) => {
      if (!response.ok) throw new Error("Reader controls unavailable");
      return response.text();
    });
    const [toc2, about, pages] = await Promise.all([
      loadNavigation("toc.html").catch(() => null),
      loadNavigation("about.html").catch(() => null),
      document.querySelector('#webbook-basic-nav a[href="pages.html"]') ? loadNavigation("pages.html").catch(() => null) : null
    ]);
    preparation = { text, toc: toc2, about, pages };
    enhanceDocument(document, preparation);
  })();
}
function enhanceDocument(doc, data = shellData) {
  if (!data || !doc.documentElement.hasAttribute("data-webbook-shell") || doc.querySelector("#webbook-top-toolbar"))
    return;
  shellData = data;
  const fragment = doc.createElement("template");
  fragment.innerHTML = data.text;
  const spine = doc.querySelector("#webbook-spine-nav");
  const arrows = fragment.content.querySelector("#webbook-spine-nav");
  for (const [id, rel] of [
    ["webbook-previous-document", "prev"],
    ["webbook-next-document", "next"]
  ]) {
    const target = arrows?.querySelector("#" + id), source2 = spine?.querySelector(`a[rel="${rel}"][href]`);
    if (!target) continue;
    target.removeAttribute("href");
    target.removeAttribute("rel");
    target.hidden = !source2;
    if (source2) {
      target.href = source2.getAttribute("href");
      target.rel = rel;
      target.setAttribute("aria-label", rel === "prev" ? "Previous page" : "Next page");
    }
  }
  spine?.remove();
  const audio2 = doc.querySelector("#webbook-toolbar audio"), toolbar = doc.querySelector("#webbook-toolbar");
  const escape = doc.querySelector("#webbook-escape-status"), resume = doc.querySelector("#webbook-resume-banner");
  toolbar?.remove();
  doc.body.append(fragment.content);
  const top = doc.querySelector("#webbook-top-toolbar");
  if (top) doc.body.insertBefore(top, doc.querySelector("main"));
  if (audio2) {
    audio2.removeAttribute("controls");
    doc.querySelector("#webbook-toolbar")?.append(audio2);
  }
  if (escape) doc.querySelector("#webbook-escape-container")?.prepend(escape);
  if (resume) doc.body.append(resume);
  if (data.toc) {
    const ol = data.toc.querySelector("main > ol");
    if (ol) {
      const list2 = doc.importNode(ol, true);
      for (const item of list2.querySelectorAll("li[id]")) {
        item.dataset.webbookTocItem = item.id;
        item.removeAttribute("id");
      }
      doc.querySelector("#webbook-toc-nav ol")?.replaceWith(list2);
    }
    const tocAudio = data.toc.querySelector("#webbook-toolbar audio[src]");
    const tocTrack = tocAudio?.querySelector("track[src]");
    const nav = doc.querySelector("#webbook-toc-nav");
    if (nav && tocAudio && tocTrack) {
      nav.dataset.webbookContentsAudio = tocAudio.getAttribute("src");
      nav.dataset.webbookContentsTrack = tocTrack.getAttribute("src");
    }
    const cover = data.toc.querySelector("main > #webbook-contents-cover");
    const placeholder = doc.querySelector("#webbook-toc-nav #webbook-cover-link");
    if (cover) {
      const link = doc.importNode(cover, true);
      link.id = "webbook-cover-link";
      placeholder?.replaceWith(link);
    } else placeholder?.remove();
    for (const a of doc.querySelectorAll("#webbook-toc-nav a[href]")) {
      a.removeAttribute("aria-current");
      if (a.getAttribute("href")?.split("#")[0] === (doc.querySelector('meta[name="webbook-page-file"]')?.content || location.pathname.split("/").pop() || "index.html"))
        a.setAttribute("aria-current", "page");
    }
  }
  if (data.about) {
    const body = doc.querySelector("#webbook-info .webbook-info-body");
    for (const child of data.about.querySelectorAll("main > :not(h1):not(#webbook-cover)")) {
      const imported = doc.importNode(child, true);
      const first = imported.matches("dl") ? body?.querySelector("#webbook-cover-link, #webbook-progress") : null;
      if (first) body.insertBefore(imported, first);
      else body?.append(imported);
    }
    const size = data.about.querySelector('meta[name="webbook-download-size"]')?.content;
    if (size) doc.querySelector("#webbook-info")?.setAttribute("data-webbook-download-size", size);
    const cover = data.about.querySelector("#webbook-cover");
    if (cover)
      doc.querySelector("#webbook-info #webbook-cover")?.replaceWith(doc.importNode(cover, true));
    else doc.querySelector("#webbook-info #webbook-cover")?.setAttribute("hidden", "");
  }
  if (data.pages)
    for (const a of data.pages.querySelectorAll("#webbook-page-list a")) {
      const option = doc.createElement("option");
      option.value = a.textContent;
      option.textContent = a.textContent;
      option.dataset.href = a.getAttribute("href");
      doc.querySelector("#pages")?.append(option);
    }
  for (const [name, file] of [
    ["webbook-toc-nav", "toc.html"],
    ["webbook-info", "about.html"],
    ["webbook-menu", "pages.html"]
  ]) {
    if (name === "webbook-toc-nav" && data.toc || name === "webbook-info" && data.about || name === "webbook-menu" && data.pages)
      continue;
    for (const button2 of doc.querySelectorAll(`[popovertarget="${name}"]`)) {
      if (button2.getAttribute("popovertargetaction") === "hide") continue;
      if (name === "webbook-menu" && !doc.querySelector('#webbook-basic-nav a[href="pages.html"]')) {
        button2.hidden = true;
        continue;
      }
      const a = doc.createElement("a");
      a.className = "webbook-ui-nav-fallback";
      a.href = file;
      a.textContent = button2.getAttribute("aria-label") || file;
      button2.replaceWith(a);
    }
  }
  const progress = doc.querySelector("#webbook-progress");
  if (progress) {
    const number = Number(doc.querySelector('meta[name="webbook-page-number"]')?.content), count = Number(doc.querySelector('meta[name="webbook-page-count"]')?.content);
    progress.hidden = !(number > 0 && count > 0);
    progress.dataset.webbookPageNumber = number;
    progress.dataset.webbookPageCount = count;
    progress.querySelector("#webbook-current-page-label").textContent = doc.querySelector('meta[name="webbook-page-label"]')?.content || "";
    const percent2 = count ? Math.round(number / count * 100) : 0;
    const bar = progress.querySelector("progress");
    if (bar) {
      bar.value = percent2;
      bar.setAttribute("aria-valuetext", percent2 + "%");
    }
    progress.querySelector("#webbook-progress-count").textContent = percent2 + "%";
  }
}
var preparation, navigation, shellData;
var init_reader_shell = __esm({
  "convert/template/src/js/reader-shell.js"() {
    "use strict";
    navigation = /* @__PURE__ */ new Map();
  }
});

// convert/template/src/js/stored-settings.js
function readSetting(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeSetting(key, value) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
  }
}
function optionElement(value, text) {
  const element = document.createElement("option");
  element.value = value;
  element.textContent = text;
  return element;
}
var init_stored_settings = __esm({
  "convert/template/src/js/stored-settings.js"() {
    "use strict";
  }
});

// convert/template/src/js/settings-filter.js
function keywordsFor(element) {
  return Object.entries(KEYWORDS).filter(([selector]) => element.matches(selector) || element.querySelector(selector)).map(([, words]) => words).join(" ");
}
function searchText(element) {
  const names = Array.from(element.querySelectorAll("[aria-label], [title]"), (node) => `${node.getAttribute("aria-label") || ""} ${node.getAttribute("title") || ""}`);
  return normalize(`${element.textContent} ${names.join(" ")} ${keywordsFor(element)}`);
}
function matches(text, words) {
  return words.every((word) => text.includes(word));
}
function filterRow(row, words, sectionText) {
  const groupRows = row.matches("fieldset") ? Array.from(row.querySelectorAll(":scope > div")) : [];
  if (matches(`${sectionText} ${searchText(row)}`, words) && !groupRows.length) return show(row, true);
  if (!groupRows.length) return show(row, false);
  const legend = normalize(`${row.querySelector(":scope > legend")?.textContent || ""} ${keywordsFor(row)}`);
  if (words.every((word) => `${sectionText} ${legend}`.includes(word))) {
    groupRows.forEach((groupRow) => show(groupRow, true));
    return show(row, true);
  }
  let any = false;
  for (const groupRow of groupRows) {
    const found = matches(`${sectionText} ${legend} ${searchText(groupRow)}`, words);
    show(groupRow, found);
    any ||= found && !groupRow.closest("[hidden], .webbook-appearance-hidden");
  }
  return show(row, any);
}
function show(element, visible) {
  element.classList.toggle(FILTERED, !visible);
  return visible && !element.closest("[hidden], .webbook-appearance-hidden");
}
function applySettingsFilter(query) {
  const panel = document.getElementById("webbook-settings");
  if (!panel) return 0;
  const words = normalize(query).split(" ").filter(Boolean);
  const filtering = words.length > 0;
  panel.classList.toggle("webbook-settings-filtering", filtering);
  let count = 0;
  for (const section of panel.querySelectorAll(".webbook-settings-section")) {
    const title = normalize(section.querySelector("h3")?.textContent);
    let found = 0;
    for (const row of section.querySelectorAll(":scope > .webbook-settings-rows > *")) {
      if (!filtering) {
        row.classList.remove(FILTERED);
        row.querySelectorAll(`.${FILTERED}`).forEach((node) => node.classList.remove(FILTERED));
        continue;
      }
      if (row.id === "webbook-publisher-appearance") {
        if (show(row, matches(`${title} ${searchText(row)}`, words))) found++;
        continue;
      }
      if (filterRow(row, words, title)) found += row.matches("fieldset") ? Array.from(row.querySelectorAll(`:scope > div:not(.${FILTERED})`)).filter((node) => !node.closest("[hidden], .webbook-appearance-hidden")).length : 1;
    }
    section.classList.toggle(FILTERED, filtering && found === 0);
    if (!section.hidden) count += found;
  }
  const status3 = document.getElementById(STATUS_ID);
  if (status3) {
    clearTimeout(announceTimer);
    const message = !filtering ? "" : count === 0 ? "No settings match." : count === 1 ? "1 setting found." : `${count} settings found.`;
    announceTimer = setTimeout(() => {
      status3.textContent = message;
    }, filtering ? 500 : 0);
  }
  return count;
}
function initSettingsFilter() {
  const panel = document.getElementById("webbook-settings");
  if (!panel || document.getElementById(INPUT_ID)) return;
  const wrapper = document.createElement("div");
  wrapper.className = "webbook-settings-filter";
  wrapper.setAttribute("role", "search");
  const label = document.createElement("label");
  label.htmlFor = INPUT_ID;
  label.textContent = "Find a setting";
  const input = document.createElement("input");
  input.type = "search";
  input.id = INPUT_ID;
  input.autocomplete = "off";
  input.spellcheck = false;
  input.setAttribute("aria-describedby", STATUS_ID);
  const status3 = document.createElement("p");
  status3.id = STATUS_ID;
  status3.setAttribute("role", "status");
  wrapper.append(label, input, status3);
  const anchor = panel.querySelector(".webbook-settings-jump") || panel.querySelector(".webbook-settings-section");
  if (anchor) anchor.before(wrapper);
  else panel.append(wrapper);
  input.addEventListener("input", () => applySettingsFilter(input.value));
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !input.value) return;
    event.preventDefault();
    event.stopPropagation();
    input.value = "";
    applySettingsFilter("");
  });
  panel.addEventListener("toggle", (event) => {
    if (event.newState !== "closed" || !input.value) return;
    input.value = "";
    applySettingsFilter("");
  });
}
var INPUT_ID, STATUS_ID, FILTERED, KEYWORDS, normalize, announceTimer;
var init_settings_filter = __esm({
  "convert/template/src/js/settings-filter.js"() {
    "use strict";
    INPUT_ID = "webbook-settings-filter";
    STATUS_ID = "webbook-settings-filter-status";
    FILTERED = "webbook-settings-filtered";
    KEYWORDS = {
      "#webbook-publisher-appearance": "colors colour font size spacing line length writing direction publisher original",
      "#webbook-colors": "theme dark light mode contrast background appearance",
      "#webbook-colors-custom": "theme colour color background text",
      "#webbook-color": "highlight narration colour color",
      "#webbook-highlight-style": "highlight underline narration",
      "#webbook-image-background": "images pictures transparent white dark contrast math diagrams",
      "#webbook-font-family": "typeface font serif luciole low vision dyslexia",
      "#webbook-font-size": "text size zoom bigger larger smaller",
      "#webbook-writing-mode": "vertical horizontal japanese chinese columns direction",
      "#webbook-text-spacing": "line height spacing length width column",
      "#webbook-rate": "speed playback faster slower narration",
      "#webbook-caption-mode-toggle": "captions subtitles phrase large",
      "#webbook-skip-settings": "skip exclude narration page numbers notes sidebars",
      "#webbook-spoken-objects-options": "images pictures alt text alternative description math equations code block skip speech voice",
      "#webbook-structure-sounds": "sounds earcons tones audio cues",
      "#webbook-contents-autoplay-toggle": "table of contents toc chapter autoplay start play automatically",
      "#webbook-contents-speech-toggle": "table of contents toc headings chapters narration speak hear",
      "#webbook-toolbar-auto-hide": "toolbar hide show",
      "#webbook-resume-toggle": "resume bookmark position remember",
      "#webbook-keyboard-shortcuts-toggle": "keys keyboard shortcuts hotkeys",
      ".webbook-keyboard-shortcuts-row": "keys keyboard shortcuts hotkeys edit",
      "#webbook-settings-transfer": "export import reset backup file"
    };
    normalize = (text) => (text || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  }
});

// convert/template/src/js/appearance-state.js
function publishedAppearanceActive() {
  return document.documentElement.getAttribute("data-webbook-appearance") === "published";
}
var init_appearance_state = __esm({
  "convert/template/src/js/appearance-state.js"() {
    "use strict";
  }
});

// convert/template/src/js/writing-mode.js
function bookWritingMode() {
  const mode = document.documentElement.getAttribute("data-webbook-writing-mode");
  return mode === "vertical-rl" || mode === "vertical-lr" ? mode : null;
}
function applyWritingMode() {
  const root2 = document.documentElement;
  const book = bookWritingMode();
  const vertical = Boolean(book) && (publishedAppearanceActive() || readSetting(KEY) !== "horizontal");
  const changed = vertical !== root2.classList.contains("webbook-vertical");
  root2.classList.toggle("webbook-vertical", vertical);
  root2.classList.toggle("webbook-vertical-lr", vertical && book === "vertical-lr");
  const row = document.getElementById(ROW_ID);
  if (row) row.hidden = !book;
  const select = document.getElementById(SELECT_ID);
  if (select) select.value = readSetting(KEY) === "horizontal" ? "horizontal" : "vertical";
  if (changed) document.dispatchEvent(new CustomEvent("webbook:layoutchange"));
}
function buildSetting() {
  if (document.getElementById(ROW_ID) || !settingsSection("text")) return;
  const row = document.createElement("div");
  row.id = ROW_ID;
  const label = document.createElement("label");
  label.htmlFor = SELECT_ID;
  label.textContent = "Writing direction";
  const select = document.createElement("select");
  select.id = SELECT_ID;
  select.append(optionElement("vertical", "Vertical"), optionElement("horizontal", "Horizontal"));
  row.append(label, select);
  appendSetting("text", row);
  select.addEventListener("change", () => {
    writeSetting(KEY, select.value === "horizontal" ? "horizontal" : "");
    applyWritingMode();
    if (!publishedAppearanceActive()) scrollToReading(0);
  });
}
function wheelBelongsElsewhere(target) {
  if (!(target instanceof Element)) return false;
  if (!target.closest("main")) return true;
  for (let elm = target; elm && elm.tagName !== "MAIN"; elm = elm.parentElement) {
    const style = getComputedStyle(elm);
    if (/(auto|scroll)/.test(style.overflowY) && elm.scrollHeight > elm.clientHeight) return true;
  }
  return false;
}
function onWheel(event) {
  if (!isVerticalText() || event.ctrlKey || event.defaultPrevented) return;
  if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
  if (wheelBelongsElsewhere(event.target)) return;
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewportLength() : 1;
  event.preventDefault();
  scrollAlongText(event.deltaY * unit);
}
function isTextEntry(target) {
  return target instanceof Element && Boolean(target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));
}
function onKeyDown(event) {
  if (!isVerticalText() || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  if (isTextEntry(event.target) || document.querySelector("[popover]:popover-open")) return;
  const target = event.target instanceof Element ? event.target : null;
  if (target && !target.closest("main") && target !== document.body && target !== document.documentElement) return;
  const page2 = viewportLength() * 0.85;
  const step = 48;
  const moves = {
    PageDown: page2,
    PageUp: -page2,
    " ": event.shiftKey ? -page2 : page2,
    ArrowDown: step,
    ArrowUp: -step
  };
  if (event.key === "Home" || event.key === "End") {
    event.preventDefault();
    scrollToReading(event.key === "Home" ? 0 : Number.MAX_SAFE_INTEGER / 4);
    return;
  }
  if (!(event.key in moves)) return;
  if (event.key === " " && target?.closest('a[href], button, summary, [role="button"]')) return;
  event.preventDefault();
  scrollAlongText(moves[event.key], event.repeat ? "auto" : "smooth");
}
function initWritingMode() {
  buildSetting();
  applyWritingMode();
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKeyDown);
}
var KEY, ROW_ID, SELECT_ID;
var init_writing_mode = __esm({
  "convert/template/src/js/writing-mode.js"() {
    "use strict";
    init_appearance_state();
    init_settings_sections();
    init_stored_settings();
    init_reading_axis();
    KEY = "webbook-writing-mode";
    ROW_ID = "webbook-writing-mode-row";
    SELECT_ID = "webbook-writing-mode";
  }
});

// convert/template/src/js/dom-utils.js
function isTextEntryTarget(target) {
  if (!(target instanceof Element)) return false;
  if (target.closest('textarea, select, [contenteditable="true"], [contenteditable=""]')) return true;
  const input = target.closest("input");
  return Boolean(input && !["checkbox", "radio", "range", "button", "submit", "reset", "color"].includes(input.type));
}
function isAnyPopoverOpen() {
  try {
    return Boolean(document.querySelector(".webbook[popover]:popover-open"));
  } catch {
    return false;
  }
}
function pageAudio() {
  return document.querySelector("#webbook-toolbar audio");
}
function isContentsPage(doc = document) {
  return doc.documentElement.hasAttribute("data-webbook-navigation");
}
var init_dom_utils = __esm({
  "convert/template/src/js/dom-utils.js"() {
    "use strict";
  }
});

// convert/template/src/js/cue-selector.js
function selectElm(selector) {
  if (selector.type === "FragmentSelector") {
    const anchor = document.getElementById(selector.value);
    return selector.refinedBy ? anchor?.querySelector(selector.refinedBy.value) ?? null : anchor;
  }
  if (selector.type === "CssSelector") {
    const root2 = selector.value.startsWith(":scope") ? document.querySelector("main") : document;
    if (selector.value === ":scope") return root2;
    return root2?.querySelector(selector.value) ?? null;
  }
  return null;
}
function cueAtTime(cues, time) {
  return cues.find((cue) => cue.startTime <= time && time < cue.endTime) ?? null;
}
function cueForElement(cues, target) {
  return cues.find((cue) => {
    const elm = elmForCue(cue);
    return elm && (elm === target || elm.contains(target) || target.contains(elm));
  }) ?? null;
}
function cacheCueElements(track) {
  for (const cue of Array.from(track?.cues || [])) elmForCue(cue);
}
function elmForCue(cue) {
  const remembered = elementByCue.get(cue);
  if (remembered?.isConnected) return remembered;
  try {
    const elm = selectElm(JSON.parse(cue.text).selector);
    if (elm) elementByCue.set(cue, elm);
    return elm;
  } catch {
    return null;
  }
}
function cueNeedsTime(cue, elm) {
  try {
    const selector = JSON.parse(cue.text).selector;
    return !(selector?.type === "FragmentSelector" && !selector.refinedBy && selector.value === elm?.id);
  } catch {
    return true;
  }
}
var elementByCue;
var init_cue_selector = __esm({
  "convert/template/src/js/cue-selector.js"() {
    "use strict";
    elementByCue = /* @__PURE__ */ new WeakMap();
  }
});

// convert/template/src/js/narration-position.js
function lastNarratedElement() {
  return lastNarratedElm?.isConnected ? lastNarratedElm : null;
}
function highlightElm(elm, placement = "nearest") {
  const range = document.createRange();
  range.selectNodeContents(elm);
  highlight(elm, [range], placement);
}
function highlightRanges(ranges, elm) {
  highlight(elm, ranges, "nearest", true);
}
function highlight(elm, ranges, placement, useRangeBounds = false) {
  const changed = lastNarratedElm !== elm;
  lastNarratedElm = elm;
  if (changed) document.dispatchEvent(new CustomEvent("webbook:narrationpositionchange", { detail: { element: elm } }));
  markImages(ranges.map(selectedImage).filter(Boolean));
  const highlights = customHighlightRegistry();
  if (highlights) {
    if (!currentNarrationHighlight || highlights.get(NARRATION_HIGHLIGHT_NAME) !== currentNarrationHighlight) {
      currentNarrationHighlight = new Highlight();
      highlights.set(NARRATION_HIGHLIGHT_NAME, currentNarrationHighlight);
    }
    const previous = currentNarrationHighlight.size ? lastHighlightedElm : null;
    currentNarrationHighlight.clear();
    for (const range of ranges) if (!selectedImage(range)) currentNarrationHighlight.add(range);
    if (previous && (previous !== elm || useRangeBounds)) repaintAround(previous);
    lastHighlightedElm = elm;
  }
  highlightedRanges = useRangeBounds ? ranges : null;
  if (useRangeBounds) lastHighlightedElm = elm;
  const rect = highlightedRanges ? rangeBounds(highlightedRanges) : elm.getBoundingClientRect();
  const viewport = readingViewport();
  if (placement === "reading-line") {
    scrollToReadingLine(elm);
  } else if (placement !== "none" && rect && (readingStart(rect) < viewport.top || readingEnd(rect) > viewport.bottom)) {
    scrollIntoReadingViewport(rect, viewport);
  }
}
function selectedImage({ startContainer, startOffset, endContainer, endOffset }) {
  if (startContainer !== endContainer || endOffset !== startOffset + 1) return null;
  const node = startContainer.childNodes[startOffset];
  return node?.localName === "img" ? node : null;
}
function markImages(images) {
  for (const image of markedImages) if (!images.includes(image)) image.removeAttribute(IMAGE_MARK);
  for (const image of images) image.setAttribute(IMAGE_MARK, "");
  markedImages = images;
}
function rangeBounds(ranges) {
  let bounds = null;
  for (const range of ranges) {
    const rect = range.getBoundingClientRect?.();
    if (!rect || !rect.width && !rect.height) continue;
    bounds = bounds ? {
      top: Math.min(bounds.top, rect.top),
      bottom: Math.max(bounds.bottom, rect.bottom),
      left: Math.min(bounds.left, rect.left),
      right: Math.max(bounds.right, rect.right)
    } : { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right };
  }
  if (!bounds) return null;
  return { ...bounds, width: bounds.right - bounds.left, height: bounds.bottom - bounds.top };
}
function repaintAround(elm) {
  if (!elm.isConnected) return;
  const block = elm.closest("p, li, dd, dt, td, th, figcaption, caption, blockquote, h1, h2, h3, h4, h5, h6, aside, section, main") ?? elm;
  if (block.style.outline || block === document.activeElement) return;
  block.style.outline = "4px solid transparent";
  requestAnimationFrame(() => requestAnimationFrame(() => block.style.removeProperty("outline")));
}
function keepHighlightInView() {
  document.addEventListener("webbook:layoutchange", () => {
    requestAnimationFrame(() => {
      const elm = highlightedElement();
      if (!elm) return;
      const rect = highlightedRanges ? rangeBounds(highlightedRanges) : elm.getBoundingClientRect();
      const viewport = readingViewport();
      if (rect && (readingStart(rect) < viewport.top || readingEnd(rect) > viewport.bottom)) scrollIntoReadingViewport(rect, viewport);
    });
  });
}
function highlightedElement() {
  return lastHighlightedElm?.isConnected ? lastHighlightedElm : null;
}
function clearNarrationHighlight() {
  if (lastHighlightedElm && currentNarrationHighlight?.size) repaintAround(lastHighlightedElm);
  lastHighlightedElm = null;
  highlightedRanges = null;
  markImages([]);
  currentNarrationHighlight?.clear();
  const highlights = customHighlightRegistry();
  const registeredHighlight = highlights?.get?.(NARRATION_HIGHLIGHT_NAME);
  if (registeredHighlight && registeredHighlight !== currentNarrationHighlight) registeredHighlight.clear?.();
}
function customHighlightRegistry() {
  if (typeof CSS === "undefined" || !CSS.highlights || typeof Highlight === "undefined") return null;
  return CSS.highlights;
}
function readingViewport() {
  if (isVerticalText()) {
    const gutter = sideGutter();
    return { top: gutter, bottom: Math.max(gutter, viewportLength() - gutter) };
  }
  const top = visibleOverlayHeight("#webbook-top-toolbar");
  const bottomToolbarHeight = visibleOverlayHeight("#webbook-toolbar");
  const bottom = window.innerHeight - bottomToolbarHeight;
  return {
    top,
    bottom: Math.max(top, bottom)
  };
}
function visibleOverlayHeight(selector) {
  const overlay = document.querySelector(selector);
  if (!overlay) return 0;
  const style = window.getComputedStyle?.(overlay);
  if (style?.display === "none" || style?.visibility === "hidden") return 0;
  const opacity = style ? parseFloat(style.opacity) : 1;
  const isVisible2 = overlay.classList.contains("visible") || overlay.contains(document.activeElement) || Number.isFinite(opacity) && opacity > 0.01;
  if (!isVisible2) return 0;
  return overlay.getBoundingClientRect().height || overlay.offsetHeight || 0;
}
function sideGutter() {
  return 16;
}
function scrollIntoReadingViewport(rect, viewport) {
  const elementCenter = readingScroll() + readingStart(rect) + readingLength(rect) / 2;
  const viewportCenter = viewport.top + (viewport.bottom - viewport.top) / 2;
  const start = readingScroll() + readingStart(rect) - viewport.top;
  scrollToReading(Math.min(elementCenter - viewportCenter, start));
}
function readingLine() {
  if (isVerticalText()) return sideGutter() + 24;
  const bottom = document.querySelector("#webbook-top-toolbar")?.getBoundingClientRect().bottom || 0;
  return Math.max(0, bottom) + 48;
}
function scrollToReadingLine(elm) {
  const rect = elm.getBoundingClientRect();
  scrollToReading(readingScroll() + readingStart(rect) - readingLine());
}
function settlePositionUrlPlacement() {
  const elm = pendingReadingLineElement;
  pendingReadingLineElement = null;
  if (!elm || !new URL(window.location.href).searchParams.has("t")) return;
  if (typeof window.requestAnimationFrame !== "function") {
    if (elm.isConnected) scrollToReadingLine(elm);
    return;
  }
  window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
    if (elm.isConnected) scrollToReadingLine(elm);
  }));
}
function positionAnchor(elm) {
  const main = document.querySelector("main");
  if (!elm || !main?.contains(elm)) return null;
  const own = elm.closest("[id]");
  if (own && main.contains(own)) return own;
  const positionAnchors = [
    "h1[id]",
    "h2[id]",
    "h3[id]",
    "h4[id]",
    "h5[id]",
    "h6[id]",
    '[role="heading"][id]',
    "section[id]",
    "article[id]",
    '[role="doc-chapter"][id]',
    '[role="doc-part"][id]',
    '[role="doc-preface"][id]',
    '[role="doc-appendix"][id]',
    '[epub\\:type~="chapter"][id]',
    '[epub\\:type~="part"][id]',
    '[epub\\:type~="preface"][id]',
    '[epub\\:type~="appendix"][id]'
  ].join(",");
  let previous = null;
  for (const candidate of main.querySelectorAll(positionAnchors)) {
    if (candidate === elm || candidate.contains(elm) || candidate.compareDocumentPosition(elm) & Node.DOCUMENT_POSITION_FOLLOWING) previous = candidate;
    else break;
  }
  return previous;
}
function positionUrlForElement(elm, time) {
  const anchor = positionAnchor(elm);
  const hasTime = typeof time === "number" && Number.isFinite(time);
  if (!anchor?.id && !hasTime) return null;
  const url = new URL(window.location.href);
  if (hasTime) url.searchParams.set("t", String(Math.round(time * 1e3) / 1e3));
  else url.searchParams.delete("t");
  url.hash = anchor?.id ? encodeURIComponent(anchor.id) : "";
  return url;
}
function syncPositionUrl(elm, time) {
  const url = positionUrlForElement(elm, time);
  if (!url || url.href === window.location.href) return false;
  history.replaceState(history.state, "", url.href);
  return true;
}
function positionFromUrl(url = new URL(window.location.href)) {
  const raw = url.searchParams.get("t");
  const time = raw === null ? null : Number(raw);
  const id = url.hash ? decodeURIComponent(url.hash.slice(1)) : "";
  return { anchor: id ? document.getElementById(id) : null, time: Number.isFinite(time) ? time : null };
}
function readingPositionTime(audio2) {
  const cues = Array.from(audio2?.textTracks?.[0]?.cues || []);
  const { anchor, time } = positionFromUrl();
  const target = time ?? (anchor ? cueForTarget(anchor, cues)?.startTime : void 0);
  if (typeof target !== "number") return audio2.currentTime;
  const narrating = cueAtTime(cues, audio2.currentTime);
  return narrating && narrating === cueAtTime(cues, target) ? audio2.currentTime : target;
}
function seekToHashTarget(audio2, track, hash = window.location.hash, { place = true } = {}) {
  const id = decodeURIComponent((hash || "").replace(/^#/, ""));
  const position = positionFromUrl();
  const target = id ? document.getElementById(id) : null;
  if (id && !target) return false;
  if (position.time !== null) {
    const cue2 = cueAtTime(Array.from(track.cues || []), position.time);
    const elm = cue2 ? elmForCue(cue2) : null;
    if (elm && (!target || target === elm || target.contains(elm) || positionAnchor(elm) === target)) {
      audio2.currentTime = position.time;
      highlightElm(elm, place ? "reading-line" : "none");
      pendingReadingLineElement = place ? elm : null;
      return true;
    }
  }
  if (!target) return false;
  const cue = cueForTarget(target, Array.from(track.cues || []));
  if (!cue) return false;
  audio2.currentTime = cue.startTime;
  return true;
}
function cueForTarget(target, cues) {
  const cueElms = cues.map((cue) => ({ cue, elm: elmForCue(cue) })).filter(({ elm }) => elm);
  const match = cueElms.find(({ elm }) => elm === target) || cueElms.find(({ elm }) => target.contains(elm)) || cueElms.find(({ elm }) => elm.contains(target)) || cueElms.find(({ elm }) => target.compareDocumentPosition(elm) & Node.DOCUMENT_POSITION_FOLLOWING);
  return match?.cue ?? null;
}
var NARRATION_HIGHLIGHT_NAME, currentNarrationHighlight, lastNarratedElm, pendingReadingLineElement, IMAGE_MARK, markedImages, lastHighlightedElm, highlightedRanges;
var init_narration_position = __esm({
  "convert/template/src/js/narration-position.js"() {
    "use strict";
    init_cue_selector();
    init_reading_axis();
    NARRATION_HIGHLIGHT_NAME = "narration";
    currentNarrationHighlight = null;
    lastNarratedElm = null;
    pendingReadingLineElement = null;
    IMAGE_MARK = "data-webbook-narrated-image";
    markedImages = [];
    lastHighlightedElm = null;
    highlightedRanges = null;
  }
});

// convert/template/src/js/appearance.js
function areaStart() {
  return textWritingMode() === "horizontal-tb" ? Math.max(0, document.getElementById("webbook-top-toolbar")?.getBoundingClientRect().bottom || 0) + 8 : 16;
}
function capturePosition() {
  if (document.documentElement.classList.contains("webbook-caption-mode")) return null;
  const main = document.querySelector("main");
  if (!main) return null;
  const audio2 = pageAudio();
  let element = audio2 && !audio2.paused ? lastNarratedElement() : null;
  let range = null;
  if (!element) {
    const start = areaStart();
    element = Array.from(main.querySelectorAll("p, li, h1, h2, h3, h4, h5, h6, td, th, pre, blockquote, figcaption")).find((elm) => elm.textContent.trim() && elm.getClientRects().length && readingEnd(elm.getBoundingClientRect()) > start);
    if (element) {
      const rect2 = element.getBoundingClientRect(), vertical = textWritingMode() !== "horizontal-tb";
      const x = vertical ? textWritingMode() === "vertical-rl" ? window.innerWidth - start : start : Math.max(rect2.left + 4, 4);
      const y = vertical ? Math.max(rect2.top + 4, 4) : start;
      if (document.caretRangeFromPoint) range = document.caretRangeFromPoint(x, y);
      else if (document.caretPositionFromPoint) {
        const caret = document.caretPositionFromPoint(x, y);
        if (caret) {
          range = document.createRange();
          range.setStart(caret.offsetNode, caret.offset);
          range.collapse(true);
        }
      }
      if (range && !main.contains(range.startContainer)) range = null;
      if (range?.collapsed && range.startContainer.nodeType === 3) {
        const node = range.startContainer, offset = range.startOffset;
        if (offset < node.length) range.setEnd(node, offset + 1);
        else if (offset) range.setStart(node, offset - 1);
      }
      const box = range?.getBoundingClientRect?.();
      if (range && box && !box.width && !box.height) range = null;
    }
  }
  if (!element) return null;
  const rect = range?.getBoundingClientRect?.() ?? element.getBoundingClientRect();
  return { element, range, offset: readingStart(rect), mode: textWritingMode(), area: areaStart() };
}
function restorePosition(position) {
  if (!position?.element.isConnected) return;
  const rect = position.range?.getBoundingClientRect?.() ?? position.element.getBoundingClientRect();
  const desired = position.mode === textWritingMode() ? position.offset : areaStart() + Math.min(Math.max(0, position.offset - position.area), Math.max(0, viewportLength() - areaStart() - 40));
  scrollToReading(readingScroll() + readingStart(rect) - desired);
}
function updateAppearanceControls() {
  const active = publishedAppearanceActive();
  for (const row of document.querySelectorAll(REPLACED_ROWS)) row.classList.toggle("webbook-appearance-hidden", active);
  const note = document.getElementById("webbook-publisher-appearance-note");
  if (note) note.hidden = !active;
  updateSettingsSections();
  const filter = document.getElementById("webbook-settings-filter");
  if (filter) applySettingsFilter(filter.value);
}
function applyAppearance({ preservePosition = false, announce = false, persist } = {}) {
  const position = preservePosition ? capturePosition() : null;
  const root2 = document.documentElement;
  const enabled5 = root2.hasAttribute("data-webbook-has-published") && (persist ?? readSetting(bookKey()) === "published");
  if (persist !== void 0) writeSetting(bookKey(), persist ? "published" : "settings");
  if (enabled5) root2.setAttribute("data-webbook-appearance", "published");
  else root2.removeAttribute("data-webbook-appearance");
  const group = document.getElementById("webbook-publisher-appearance");
  if (group) group.hidden = !root2.hasAttribute("data-webbook-has-published");
  for (const radio of group?.querySelectorAll("input") ?? []) radio.checked = radio.value === (enabled5 ? "published" : "settings");
  applyWritingMode();
  updateAppearanceControls();
  document.dispatchEvent(new window.CustomEvent("webbook:appearancechange"));
  document.dispatchEvent(new window.CustomEvent("webbook:layoutchange"));
  const token = ++generation;
  if (position) {
    restorePosition(position);
    window.requestAnimationFrame?.(() => {
      if (generation === token) restorePosition(position);
    });
    document.fonts?.ready?.then(() => {
      if (generation === token) restorePosition(position);
    });
  }
  if (announce) announceReaderAction(enabled5 ? "As published" : "My settings");
}
function initAppearance() {
  initSettingsSections();
  const panel = document.getElementById("webbook-settings");
  if (!panel || document.getElementById("webbook-publisher-appearance")) return;
  if (!document.documentElement.hasAttribute("data-webbook-has-published")) {
    applyAppearance();
    return;
  }
  const group = document.createElement("fieldset");
  group.id = "webbook-publisher-appearance";
  group.setAttribute("aria-labelledby", "webbook-settings-appearance-hd");
  const scope = document.createElement("p");
  scope.id = "webbook-publisher-appearance-scope";
  scope.textContent = "Remembered for this book.";
  group.setAttribute("aria-describedby", scope.id);
  group.append(scope);
  for (const [value, text] of [["settings", "My settings"], ["published", "As published"]]) {
    const row = document.createElement("div");
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "webbook-publisher-appearance";
    radio.value = value;
    radio.id = `webbook-appearance-${value}`;
    const label = document.createElement("label");
    label.htmlFor = radio.id;
    label.textContent = text;
    radio.addEventListener("change", () => {
      if (radio.checked) applyAppearance({ persist: value === "published", preservePosition: true });
    });
    row.append(radio, label);
    group.append(row);
  }
  const note = document.createElement("p");
  note.id = "webbook-publisher-appearance-note";
  note.textContent = "Colors, font, text size, spacing and writing direction are as published. Choose My settings to change them.";
  group.append(note);
  appendSetting("appearance", group);
  registerAction({
    id: "switch-appearance",
    label: "Switch between As published and My settings",
    group: "Reading",
    inPanels: true,
    defaultKeys: [{ code: "KeyD", alt: true, shift: true }],
    isAvailable: () => document.documentElement.hasAttribute("data-webbook-has-published"),
    run: () => applyAppearance({ persist: !publishedAppearanceActive(), preservePosition: true, announce: true })
  });
  applyAppearance();
  document.addEventListener("webbook:pagechange", () => applyAppearance());
  for (const event of ["wheel", "touchmove", "pointerdown", "keydown"]) document.addEventListener(event, (e) => {
    if (e.target?.closest?.("main") || e.target === document.body) generation++;
  }, { passive: true });
  document.addEventListener("webbook:pageplacing", () => {
    generation++;
  });
}
var KEY_PREFIX, bookKey, generation, REPLACED_ROWS;
var init_appearance = __esm({
  "convert/template/src/js/appearance.js"() {
    "use strict";
    init_stored_settings();
    init_settings_sections();
    init_settings_filter();
    init_reader_actions();
    init_appearance_state();
    init_writing_mode();
    init_dom_utils();
    init_narration_position();
    init_reading_axis();
    KEY_PREFIX = "webbook-appearance:";
    bookKey = () => KEY_PREFIX + (document.querySelector('meta[name="webbook-book-id"]')?.content?.trim() || "");
    generation = 0;
    REPLACED_ROWS = "#webbook-colors, #webbook-colors-custom, #webbook-image-background, #webbook-font-family, #webbook-font-size, #webbook-writing-mode-row, #webbook-text-spacing";
  }
});

// convert/template/src/js/resume-position.js
function getBookId() {
  return document.querySelector('meta[name="webbook-book-id"]')?.content?.trim() || "";
}
function resumeStorageKey(bookId) {
  return `webbook-resume:${bookId}`;
}
function currentPageFilename() {
  return location.pathname.split("/").pop() || "index.html";
}
function isEntryPage() {
  return !isContentsPage() && !document.querySelector("#webbook-previous-document[href]");
}
function readResumePosition(bookId) {
  try {
    const raw = localStorage.getItem(resumeStorageKey(bookId));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function writeResumePosition(bookId, fields) {
  if (!bookId) return;
  const existing = readResumePosition(bookId) || {};
  localStorage.setItem(resumeStorageKey(bookId), JSON.stringify({ ...existing, ...fields, ts: Date.now() }));
}
function initResumeSetting() {
  const toggle = document.querySelector("#webbook-resume-toggle");
  if (!toggle) return;
  toggle.checked = localStorage.getItem(RESUME_ENABLED_KEY) !== "false";
  toggle.addEventListener("change", () => {
    localStorage.setItem(RESUME_ENABLED_KEY, toggle.checked);
  });
}
function showResumeBanner() {
  const el = document.querySelector("#webbook-resume-banner");
  if (!el) return;
  el.hidden = false;
  el.textContent = RESUME_BANNER_TEXT;
  clearTimeout(showResumeBanner._timer);
  showResumeBanner._timer = setTimeout(() => {
    el.hidden = true;
  }, 4e3);
}
function initResumePosition() {
  const bookId = getBookId();
  if (localStorage.getItem(RESUME_BANNER_PENDING_KEY) === "true") {
    localStorage.removeItem(RESUME_BANNER_PENDING_KEY);
    showResumeBanner();
  }
  if (!bookId) return false;
  const alreadyCheckedThisSession = sessionStorage.getItem(RESUME_SESSION_CHECKED_KEY) === "true";
  sessionStorage.setItem(RESUME_SESSION_CHECKED_KEY, "true");
  const resumeEnabled = localStorage.getItem(RESUME_ENABLED_KEY) !== "false";
  const hasExplicitPosition = Boolean(window.location.hash || new URL(window.location.href).searchParams.has("t"));
  if (resumeEnabled && !hasExplicitPosition && !alreadyCheckedThisSession && isEntryPage()) {
    const saved = readResumePosition(bookId);
    if (saved?.page && saved.page !== currentPageFilename()) {
      localStorage.setItem(RESUME_BANNER_PENDING_KEY, "true");
      const anchorId = saved.anchorId || saved.elementId;
      window.location.href = anchorId ? `${saved.page}?t=${saved.audioTime ?? 0}#${anchorId}` : saved.page;
      return true;
    }
  }
  recordPageVisit();
  return false;
}
function recordPageVisit() {
  if (isContentsPage()) return;
  writeResumePosition(getBookId(), {
    page: currentPageFilename(),
    anchorId: void 0,
    elementId: void 0,
    audioTime: void 0
  });
}
function recordResumePosition(elm, audio2) {
  const bookId = getBookId();
  const anchor = positionAnchor(elm);
  if (!bookId || !anchor?.id || isContentsPage()) return;
  writeResumePosition(bookId, {
    page: currentPageFilename(),
    anchorId: anchor.id,
    elementId: void 0,
    audioTime: audio2?.currentTime ?? 0
  });
}
function applyResumeAudioTimeIfMatching(audio2) {
  const bookId = getBookId();
  if (!bookId) return;
  const saved = readResumePosition(bookId);
  const hashId = decodeURIComponent((window.location.hash || "").replace(/^#/, ""));
  const anchorId = saved?.anchorId || saved?.elementId;
  if (saved?.page === currentPageFilename() && anchorId && anchorId === hashId && typeof saved.audioTime === "number") {
    audio2.currentTime = saved.audioTime;
  }
}
var RESUME_ENABLED_KEY, RESUME_BANNER_PENDING_KEY, RESUME_SESSION_CHECKED_KEY, RESUME_BANNER_TEXT;
var init_resume_position = __esm({
  "convert/template/src/js/resume-position.js"() {
    "use strict";
    init_narration_position();
    init_dom_utils();
    RESUME_ENABLED_KEY = "webbook-resume-enabled";
    RESUME_BANNER_PENDING_KEY = "webbook-resume-banner-pending";
    RESUME_SESSION_CHECKED_KEY = "webbook-resume-checked";
    RESUME_BANNER_TEXT = "Loaded last position.";
  }
});

// convert/template/src/js/structure-sounds.js
function enabled({ key }) {
  try {
    return localStorage.getItem(key) === "true";
  } catch {
    return false;
  }
}
function usesAudioCues() {
  return SETTINGS.some(enabled) || readSetting("webbook-note-references") === "pause" && readSetting("webbook-note-wait-sound") === "true";
}
function renderNote(data, [frequency, start, length, timbre]) {
  const from = Math.round(start * RATE);
  const count = Math.round(length * RATE);
  for (let i = 0; i < count && from + i < data.length; i++) {
    const t = i / RATE;
    const attack = Math.min(1, i / (RATE * 4e-3));
    let sample;
    if (timbre === "bell") {
      sample = Math.exp(-t * 7) * (Math.sin(2 * Math.PI * frequency * t) + 0.5 * Math.sin(2 * Math.PI * frequency * 2.76 * t) * Math.exp(-t * 14));
    } else if (timbre === "wood") {
      sample = Math.exp(-t * 60) * (Math.sin(2 * Math.PI * frequency * t) + 0.6 * Math.sin(2 * Math.PI * frequency * 1.58 * t));
    } else {
      sample = Math.exp(-t * 9) * (Math.sin(2 * Math.PI * frequency * t) + 0.4 * Math.sin(4 * Math.PI * frequency * t) + 0.15 * Math.sin(6 * Math.PI * frequency * t));
    }
    data[from + i] += attack * sample;
  }
}
function buffer(ctx, name) {
  if (!buffers[name]) {
    const notes = SOUNDS[name];
    const length = Math.max(...notes.map(([, start, len]) => start + len)) + 0.02;
    const data = new Float32Array(Math.ceil(length * RATE));
    notes.forEach((note) => renderNote(data, note));
    const peak = data.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0) || 1;
    for (let i = 0; i < data.length; i++) data[i] /= peak;
    buffers[name] = ctx.createBuffer(1, data.length, RATE);
    buffers[name].copyToChannel(data, 0);
  }
  return buffers[name];
}
function audioContext() {
  if (!context) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context = new AudioContextClass();
  }
  return context;
}
function play(names, sources) {
  if (!names.length) return 0;
  const ctx = audioContext();
  if (!ctx) return 0;
  if (ctx.state !== "running") ctx.resume().catch(() => {
  });
  const start = ctx.currentTime;
  let when = start;
  for (const name of names) {
    const source2 = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.gain.value = VOLUME;
    source2.buffer = buffer(ctx, name);
    source2.connect(gain).connect(ctx.destination);
    sources?.push(source2);
    source2.start(when);
    when += source2.buffer.duration + 0.05;
  }
  return when - start;
}
function playNoteWaitSound(seconds) {
  const sources = [];
  const audio2 = pageAudio();
  let gain = null;
  const level2 = () => {
    if (gain) gain.gain.value = 0.08 * (audio2?.muted ? 0 : audio2?.volume ?? 1);
  };
  const stop = () => {
    audio2?.removeEventListener("volumechange", level2);
    for (const source2 of sources.splice(0)) {
      try {
        source2.stop();
      } catch {
      }
      source2.disconnect();
    }
    gain?.disconnect();
    gain = null;
  };
  if (!Number.isFinite(seconds) || seconds <= 0) return stop;
  try {
    const ctx = audioContext();
    if (!ctx) return stop;
    playEvenOnSilent();
    if (ctx.state !== "running") ctx.resume().catch(() => {
    });
    gain = ctx.createGain();
    level2();
    gain.connect(ctx.destination);
    audio2?.addEventListener("volumechange", level2);
    const start = ctx.currentTime;
    for (let offset = 0; offset < seconds; offset += 0.5) {
      const source2 = ctx.createBufferSource();
      source2.buffer = buffer(ctx, "tick");
      source2.connect(gain);
      sources.push(source2);
      source2.start(start + offset);
    }
  } catch {
    stop();
  }
  return stop;
}
function pausedForSound() {
  return Boolean(soundPause);
}
function cancelSoundPause() {
  if (!soundPause) return;
  clearTimeout(soundPause);
  soundPause = null;
}
function keepSoundsForSeek() {
  expectedSeek = "keep";
}
function cuesOf(audio2) {
  return Array.from(audio2.querySelector("track")?.track?.cues || []);
}
function cueAt(audio2, time) {
  return cueAtTime(cuesOf(audio2), time);
}
function headingLevel(heading) {
  const level2 = Number(heading.getAttribute("aria-level") || heading.tagName.slice(1));
  return Number.isFinite(level2) && level2 > 0 ? level2 : 2;
}
function listsAndTablesAround(elm) {
  const found = [];
  for (let node = elm?.closest(LIST_OR_TABLE_SELECTOR); node; node = node.parentElement?.closest(LIST_OR_TABLE_SELECTOR)) {
    if (!node.closest(`${NOTE_SELECTOR}, ${NOTES_SECTION_SELECTOR}`) && !node.querySelector(NOTE_SELECTOR)) found.push(node);
  }
  return found;
}
function soundsFor(from, to) {
  const sounds = [];
  if (enabled(LISTS_AND_TABLES)) {
    const before = listsAndTablesAround(from);
    const now = listsAndTablesAround(to);
    if (before.some((structure) => !now.includes(structure))) sounds.push("exit");
    if (now.some((structure) => !before.includes(structure))) sounds.push("enter");
  }
  const heading = to?.closest(HEADING_SELECTOR);
  const note = to?.closest(NOTE_SELECTOR);
  if (heading && heading !== from?.closest(HEADING_SELECTOR) && enabled(HEADINGS)) sounds.push(`heading-${Math.min(3, headingLevel(heading))}`);
  else if (note && note !== from?.closest(NOTE_SELECTOR) && enabled(NOTES)) sounds.push("note");
  return sounds;
}
function playSpeechStructureSounds(from, to) {
  const sources = [];
  const stop = () => {
    for (const source2 of sources.splice(0)) {
      try {
        source2.stop();
      } catch {
      }
      source2.disconnect();
    }
  };
  try {
    const duration = play(soundsFor(from, to), sources);
    if (duration) return { delay: duration * 1e3, stop };
  } catch {
    stop();
  }
  return null;
}
function soundBefore(audio2, elm, resumeAt) {
  const sounds = soundsFor(lastElm, elm);
  lastElm = elm;
  if (!play(sounds)) return false;
  clearTimeout(nextSound);
  cancelSoundPause();
  soundPause = setTimeout(() => {
    soundPause = null;
    if (!audio2.paused) return;
    expectedSeek = "own";
    audio2.currentTime = resumeAt;
    audio2.play().catch(() => {
    });
  }, (PAUSE_SECONDS + PAUSE_SECONDS_PER_EXTRA_SOUND * (sounds.length - 1)) * 1e3);
  audio2.pause();
  return true;
}
function scheduleNextSound(audio2) {
  clearTimeout(nextSound);
  if (!SETTINGS.some(enabled) || audio2.paused || soundPause) return;
  const next = cuesOf(audio2).find((cue) => cue.startTime > audio2.currentTime + 0.01);
  const elm = next && elmForCue(next);
  if (!elm || !canPlay(elm) || !soundsFor(lastElm, elm).length) return;
  nextSound = setTimeout(() => {
    if (audio2.paused || soundPause) return;
    if (audio2.currentTime < next.startTime - 0.3 || audio2.currentTime > next.startTime + 0.15) return scheduleNextSound(audio2);
    soundBefore(audio2, elm, next.startTime);
  }, Math.max(0, ((next.startTime - audio2.currentTime) / (audio2.playbackRate || 1) - 0.03) * 1e3));
}
function soundForNarratedPhrase(elm) {
  const audio2 = pageAudio();
  if (!audio2 || audio2.paused) return;
  if (elm !== lastElm) {
    const cue = cueAt(audio2, audio2.currentTime);
    if (soundBefore(audio2, elm, cue && elmForCue(cue) === elm ? cue.startTime : audio2.currentTime)) return;
  }
  scheduleNextSound(audio2);
}
function handlePlay(audio2) {
  cancelSoundPause();
  const cue = cueAt(audio2, audio2.currentTime);
  const elm = cue && elmForCue(cue);
  if (elm && elm !== lastElm && canPlay(elm) && soundBefore(audio2, elm, audio2.currentTime - cue.startTime < 0.35 ? cue.startTime : audio2.currentTime)) return;
  scheduleNextSound(audio2);
}
function handleSeeking(audio2) {
  clearTimeout(nextSound);
  const kind = expectedSeek;
  expectedSeek = null;
  if (audio2.paused) return;
  if (kind === "own") return scheduleNextSound(audio2);
  const cue = cueAt(audio2, audio2.currentTime);
  const elm = cue && elmForCue(cue);
  if (kind === "keep") {
    if (elm && canPlay(elm) && audio2.currentTime - cue.startTime < 0.05 && soundBefore(audio2, elm, cue.startTime)) return;
  } else {
    const landed = elm || elmForCue(cuesOf(audio2).find((cue2) => cue2.startTime > audio2.currentTime) || {});
    if (landed) lastElm = landed;
  }
  scheduleNextSound(audio2);
}
function unlockOnPress() {
  const unlock = () => {
    if (!usesAudioCues()) return;
    const ctx = audioContext();
    if (!ctx) return;
    if (ctx.state !== "running") {
      ctx.resume().catch(() => {
      });
      const source2 = ctx.createBufferSource();
      source2.buffer = ctx.createBuffer(1, 1, RATE);
      source2.connect(ctx.destination);
      source2.start();
      return;
    }
    UNLOCK_EVENTS.forEach((type) => document.removeEventListener(type, unlock, true));
  };
  UNLOCK_EVENTS.forEach((type) => document.addEventListener(type, unlock, true));
}
function playEvenOnSilent() {
  try {
    if (navigator.audioSession && usesAudioCues()) navigator.audioSession.type = "playback";
  } catch {
  }
}
function buildSettings() {
  const fieldset = settingsSection("narration");
  if (!fieldset) return;
  const group = document.createElement("fieldset");
  group.id = "webbook-structure-sounds";
  const legend = document.createElement("legend");
  legend.textContent = "Structure sounds";
  group.append(legend);
  for (const setting of SETTINGS) {
    if (document.getElementById(setting.id)) continue;
    const row = document.createElement("div");
    const label = document.createElement("label");
    label.htmlFor = setting.id;
    label.textContent = setting.label;
    const toggle = document.createElement("input");
    toggle.type = "checkbox";
    toggle.id = setting.id;
    toggle.checked = enabled(setting);
    toggle.addEventListener("change", () => {
      try {
        localStorage.setItem(setting.key, String(toggle.checked));
      } catch {
      }
      if (toggle.checked) {
        playEvenOnSilent();
        play([setting.sample]);
      }
    });
    row.append(label, toggle);
    group.append(row);
  }
  appendSetting("narration", group);
}
function initStructureSounds() {
  buildSettings();
  playEvenOnSilent();
  unlockOnPress();
  const on = (type, handler) => document.addEventListener(type, (e) => {
    if (e.target === pageAudio()) handler(e.target);
  }, { capture: true });
  on("play", (audio2) => {
    if (!audio2.paused) handlePlay(audio2);
  });
  on("pause", () => clearTimeout(nextSound));
  on("seeking", handleSeeking);
  on("ratechange", (audio2) => scheduleNextSound(audio2));
}
var NOTE_SELECTOR, NOTES_SECTION_SELECTOR, HEADING_SELECTOR, LIST_OR_TABLE_SELECTOR, RATE, VOLUME, PAUSE_SECONDS, PAUSE_SECONDS_PER_EXTRA_SOUND, SOUNDS, SETTINGS, HEADINGS, NOTES, LISTS_AND_TABLES, context, buffers, lastElm, soundPause, nextSound, expectedSeek, UNLOCK_EVENTS;
var init_structure_sounds = __esm({
  "convert/template/src/js/structure-sounds.js"() {
    "use strict";
    init_settings_sections();
    init_cue_selector();
    init_dom_utils();
    init_skippability();
    init_stored_settings();
    NOTE_SELECTOR = '.epubtype_footnote, .epubtype_endnote, .epubtype_note, [role="doc-footnote"], [role="doc-endnote"]';
    NOTES_SECTION_SELECTOR = '.epubtype_endnotes, [role="doc-endnotes"]';
    HEADING_SELECTOR = 'h1, h2, h3, h4, h5, h6, [role="heading"]';
    LIST_OR_TABLE_SELECTOR = 'ul, ol, dl, table, [role="list"], [role="table"], [role="grid"]';
    RATE = 44100;
    VOLUME = 0.35;
    PAUSE_SECONDS = 0.3;
    PAUSE_SECONDS_PER_EXTRA_SOUND = 0.25;
    SOUNDS = {
      "heading-1": [[392, 0, 0.35, "piano"], [523.25, 0.09, 0.4, "piano"]],
      "heading-2": [[440, 0, 0.3, "piano"], [587.33, 0.08, 0.35, "piano"]],
      "heading-3": [[523.25, 0, 0.25, "piano"], [659.25, 0.07, 0.3, "piano"]],
      note: [[1760, 0, 0.45, "bell"]],
      enter: [[520, 0, 0.07, "wood"], [700, 0.11, 0.07, "wood"]],
      exit: [[700, 0, 0.07, "wood"], [520, 0.11, 0.07, "wood"]],
      tick: [[1100, 0, 0.035, "wood"]]
    };
    SETTINGS = [
      { key: "webbook-sound-headings", id: "webbook-sound-headings-toggle", label: "Tone before headings", sample: "heading-1" },
      { key: "webbook-sound-notes", id: "webbook-sound-notes-toggle", label: "Bell before footnotes and endnotes", sample: "note" },
      { key: "webbook-sound-lists-tables", id: "webbook-sound-lists-tables-toggle", label: "Knocks entering and leaving lists and tables", sample: "enter" }
    ];
    [HEADINGS, NOTES, LISTS_AND_TABLES] = SETTINGS;
    context = null;
    buffers = {};
    lastElm = null;
    soundPause = null;
    nextSound = null;
    expectedSeek = null;
    UNLOCK_EVENTS = ["pointerup", "touchend", "click", "keydown"];
  }
});

// convert/template/src/js/autoplay.js
function normalizeAutoplayUrl(href) {
  try {
    const url = new URL(href, window.location.href);
    url.hash = "";
    url.search = "";
    return url.href;
  } catch {
    return "";
  }
}
function clearAutoplayRequest() {
  localStorage.removeItem(AUTOPLAY_STORAGE_KEY);
  localStorage.removeItem(AUTOPLAY_TARGET_STORAGE_KEY);
}
function requestAutoplayForForwardSpineLink(link) {
  if (!link?.matches?.("#webbook-spine-nav a[rel=next][href]")) return;
  requestAutoplayForLink(link);
}
function requestAutoplayForLink(link) {
  const target = normalizeAutoplayUrl(link?.href);
  if (!target) return;
  localStorage.setItem(AUTOPLAY_STORAGE_KEY, "true");
  localStorage.setItem(AUTOPLAY_TARGET_STORAGE_KEY, target);
}
function consumeAutoplayRequest() {
  const requested = localStorage.getItem(AUTOPLAY_STORAGE_KEY) === "true";
  const target = localStorage.getItem(AUTOPLAY_TARGET_STORAGE_KEY);
  clearAutoplayRequest();
  return requested && Boolean(target) && target === normalizeAutoplayUrl(window.location.href);
}
var AUTOPLAY_STORAGE_KEY, AUTOPLAY_TARGET_STORAGE_KEY;
var init_autoplay = __esm({
  "convert/template/src/js/autoplay.js"() {
    "use strict";
    AUTOPLAY_STORAGE_KEY = "webbook-autoplay";
    AUTOPLAY_TARGET_STORAGE_KEY = "webbook-autoplay-target";
  }
});

// convert/template/src/js/spoken-objects.js
function spokenObjects() {
  const stored = readSetting(STORAGE_KEY);
  return CHOICES.some(([value]) => value === stored) ? stored : "describe";
}
function wordsForObject(element, mode) {
  let name, description;
  if (element.localName === "img") {
    if (element.getAttribute("alt")?.trim() === "" || element.matches('[role="presentation"], [role="none"]')) return "";
    name = "image";
    description = element.getAttribute("alt");
  } else if (element.localName === "math") {
    name = "equation";
    description = element.getAttribute("alttext");
  } else if (element.localName === "pre") {
    name = "code block";
  } else {
    return void 0;
  }
  if (mode === "skip") return "";
  if (name === "image" && captionRepeats(element, description)) return name;
  return mode === "describe" && description?.trim() || name;
}
function captionRepeats(image, description) {
  const caption = image.closest("figure")?.querySelector("figcaption");
  const words = plainWords(description);
  return Boolean(caption && !caption.contains(image) && words.trim() && plainWords(caption.textContent).includes(words));
}
function initSpokenObjects(onChange2) {
  if (document.getElementById(SELECT_ID2)) return;
  const row = document.createElement("div");
  const label = document.createElement("label");
  label.htmlFor = SELECT_ID2;
  label.textContent = "Images, equations, and code in read aloud";
  const select = document.createElement("select");
  select.id = SELECT_ID2;
  select.append(...CHOICES.map(([value, text]) => optionElement(value, text)));
  select.value = spokenObjects();
  const explanation = document.createElement("p");
  explanation.id = "webbook-spoken-objects-explanation";
  explanation.setAttribute("aria-live", "polite");
  select.setAttribute("aria-describedby", explanation.id);
  const explain = () => {
    explanation.textContent = EXPLANATIONS[select.value];
  };
  explain();
  select.addEventListener("change", () => {
    writeSetting(STORAGE_KEY, select.value);
    explain();
    onChange2();
  });
  row.append(label, select, explanation);
  appendSetting("narration", row);
}
var STORAGE_KEY, SELECT_ID2, CHOICES, EXPLANATIONS, plainWords;
var init_spoken_objects = __esm({
  "convert/template/src/js/spoken-objects.js"() {
    "use strict";
    init_settings_sections();
    init_stored_settings();
    STORAGE_KEY = "webbook-spoken-objects";
    SELECT_ID2 = "webbook-spoken-objects-options";
    CHOICES = [["describe", "Read the description"], ["name", "Say what it is"], ["skip", "Skip"]];
    EXPLANATIONS = {
      describe: "Reads the book\u2019s descriptions of images and equations. If there isn\u2019t one, or an image\u2019s caption repeats it, says only \u201Cimage\u201D or \u201Cequation.\u201D For code, says \u201Ccode block.\u201D",
      name: "Says only \u201Cimage,\u201D \u201Cequation,\u201D or \u201Ccode block.\u201D Captions are still read.",
      skip: "Says nothing at images, equations, or code. Captions are still read."
    };
    plainWords = (text) => ` ${(text ?? "").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim()} `;
  }
});

// convert/template/src/js/speech-text.js
function languageTag(value, fallback) {
  if (!value?.trim()) return fallback;
  try {
    return Intl.getCanonicalLocales(value.trim())[0] ?? fallback;
  } catch {
    return fallback;
  }
}
function speechPageLanguage(main) {
  const fallback = languageTag(main?.ownerDocument.documentElement.lang, "");
  return languageTag(main?.getAttribute("lang"), fallback);
}
function collectSpeechPieces(main, canRead = () => true, objects = "describe") {
  if (!main) return [];
  const doc = main.ownerDocument;
  const pieces = [];
  const segmenters = /* @__PURE__ */ new Map();
  let chunks = [], text = "", group = 0;
  function segmenter(lang2, granularity) {
    if (!Intl.Segmenter) return null;
    const key = lang2 + ":" + granularity;
    if (!segmenters.has(key)) {
      segmenters.set(key, new Intl.Segmenter(lang2 || void 0, { granularity }));
    }
    return segmenters.get(key);
  }
  function append(value, node) {
    if (!value) return;
    chunks.push({ start: text.length, end: text.length + value.length, node, group });
    text += value;
  }
  let block = main, lang = speechPageLanguage(main);
  function flush() {
    if (text.trim()) {
      const unwrapped = text.replace(/\s/gu, " ");
      const sentences = segmenter(lang, "sentence")?.segment(unwrapped) ?? Array.from(
        unwrapped.matchAll(/[^.!?。！？]*[.!?。！？]+|[^.!?。！？]+$/gu),
        (match) => ({ segment: match[0], index: match.index })
      );
      let firstChunk = 0;
      for (const { segment, index } of sentences) {
        for (const [start, end] of splitSentence(segment, index, lang, segmenter)) {
          while (chunks[firstChunk]?.end <= start) firstChunk++;
          const ranges = rangesForText(doc, chunks, firstChunk, start, end);
          if (ranges.length) {
            pieces.push({ text: text.slice(start, end).replace(/\s+/gu, " "), lang, element: block, ranges });
          }
        }
      }
    }
    chunks = [];
    text = "";
  }
  function visit(element, parentBlock, parentLang) {
    if (element.matches(EXCLUDED) && !element.matches(CONTENT_BOX) || !canRead(element)) {
      if (element.matches("svg")) append(" ", null);
      group++;
      return;
    }
    const style = doc.defaultView.getComputedStyle(element);
    if (style.display === "none") {
      group++;
      return;
    }
    if (element.localName === "br") {
      append("\n", null);
      return;
    }
    const ownBlock = element.matches(BLOCK) ? element : parentBlock;
    const words = wordsForObject(element, objects);
    const ownLang = element.localName === "pre" ? parentLang : languageTag(element.getAttribute("lang"), parentLang);
    const boundary = block !== ownBlock || lang !== ownLang;
    if (boundary) {
      flush();
      block = ownBlock;
      lang = ownLang;
    }
    const visibleText2 = style.visibility !== "hidden" && style.visibility !== "collapse";
    const summary = element.matches("details:not([open])") ? element.querySelector(":scope > summary") : void 0;
    if (words !== void 0) {
      append(" ", null);
      group++;
      if (visibleText2) append(words, element);
      append(" ", null);
      group++;
    }
    for (const child of words === void 0 ? element.childNodes : []) {
      if (summary !== void 0 && child !== summary) {
        group++;
      } else if (child.nodeType === 1) {
        visit(child, ownBlock, ownLang);
      } else if (child.nodeType === 3) {
        if (visibleText2) append(child.data, child);
        else group++;
      }
    }
    if (boundary) {
      flush();
      block = parentBlock;
      lang = parentLang;
    }
  }
  visit(main, block, lang);
  flush();
  return pieces;
}
function* splitSentence(sentence, offset, lang, segmenter) {
  let start = 0;
  for (const comma of sentence.matchAll(/[,،、，][\p{Pe}\p{Pf}"']*/gu)) {
    const before = sentence.slice(Math.max(0, comma.index - 2), comma.index);
    const after = sentence.slice(comma.index + 1, comma.index + 3);
    if (/\p{Nd}$/u.test(before) && /^\p{Nd}/u.test(after)) continue;
    const end = comma.index + comma[0].length;
    yield* splitLongPhrase(sentence.slice(start, end), offset + start, lang, segmenter);
    start = end;
  }
  yield* splitLongPhrase(sentence.slice(start), offset + start, lang, segmenter);
}
function* splitLongPhrase(phrase, offset, lang, segmenter) {
  let start = phrase.length - phrase.trimStart().length;
  const end = phrase.trimEnd().length;
  if (start >= end) return;
  if (end - start > MAX_UTTERANCE_LENGTH) {
    const clauses = Array.from(
      phrase.matchAll(/[:;–—-](?=\s|$)|[；：]/gu),
      (match) => match.index + match[0].length
    );
    const words = Array.from(
      segmenter(lang, "word")?.segment(phrase) ?? phrase.matchAll(/\S+\s*/gu),
      (word) => word.index + (word.segment ?? word[0]).length
    );
    while (end - start > MAX_UTTERANCE_LENGTH) {
      const limit = start + MAX_UTTERANCE_LENGTH;
      const clause = clauses.filter((index) => index > start && index <= limit).at(-1);
      const word = words.filter((index) => index > start && index <= limit).at(-1);
      let cut = clause ?? word ?? limit;
      if (!clause && !word && /[\uD800-\uDBFF]/u.test(phrase[cut - 1])) cut--;
      yield [offset + start, offset + start + phrase.slice(start, cut).trimEnd().length];
      start = cut;
      while (start < end && /\s/u.test(phrase[start])) start++;
    }
  }
  if (start < end) yield [offset + start, offset + end];
}
function rangesForText(doc, chunks, firstChunk, start, end) {
  const ranges = [];
  let group = null, range;
  for (let i = firstChunk; i < chunks.length && chunks[i].start < end; i++) {
    const chunk = chunks[i];
    if (!chunk.node) continue;
    if (chunk.node.nodeType === 1) {
      const whole = doc.createRange();
      if (chunk.node.localName === "img") whole.selectNode(chunk.node);
      else whole.selectNodeContents(chunk.node);
      ranges.push(whole);
      continue;
    }
    if (group !== chunk.group) {
      group = chunk.group;
      range = doc.createRange();
      range.setStart(chunk.node, Math.max(0, start - chunk.start));
      ranges.push(range);
    }
    range.setEnd(chunk.node, Math.min(chunk.end, end) - chunk.start);
  }
  return ranges;
}
var BLOCK, HIDDEN, CONTENT_BOX, EXCLUDED, MAX_UTTERANCE_LENGTH;
var init_speech_text = __esm({
  "convert/template/src/js/speech-text.js"() {
    "use strict";
    init_spoken_objects();
    BLOCK = 'address, article, aside, blockquote, caption, dd, div, dl, dt, fieldset, figcaption, figure, footer, form, h1, h2, h3, h4, h5, h6, header, hr, legend, li, nav, ol, p, pre, section, table, tbody, td, th, thead, tr, ul, [role="heading"]';
    HIDDEN = '.webbook, [data-webbook-reader], [hidden], [aria-hidden="true" i]';
    CONTENT_BOX = ".webbook-copy-unit, .webbook-copy-source, .webbook-table-scroll, .webbook-equation-scroll";
    EXCLUDED = HIDDEN + ", audio, rp, rt, script, style, svg, template, video";
    MAX_UTTERANCE_LENGTH = 200;
  }
});

// convert/template/src/js/speech-player.js
function isMacFirefox() {
  const userAgent = window.navigator.userAgent;
  return /\bMacintosh\b/.test(userAgent) && /\bFirefox\//.test(userAgent);
}
function initSpeechPlayer(onStateChange) {
  if (isMacFirefox()) return;
  if (typeof window.SpeechSynthesisUtterance !== "function" || !window.speechSynthesis) return;
  engine = window.speechSynthesis;
  onChange = onStateChange;
  initSpokenObjects(() => refreshPage());
  engine.addEventListener("voiceschanged", () => refreshPage());
  document.addEventListener("webbook:layoutchange", () => refreshPage());
  document.addEventListener("webbook:skippabilitychange", () => refreshPage());
  document.addEventListener("webbook:captionmodechange", () => refreshPage());
  document.addEventListener("pointerdown", rememberPointer, { capture: true });
  window.addEventListener("scroll", () => {
    if (!speechAvailable() || page.current || scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      if (speechAvailable() && !page.current) onChange();
    });
  }, { passive: true });
  window.addEventListener("pagehide", () => {
    if (!page) return;
    page.autoplay = false;
    page.leaving = false;
    pauseSpeech();
  });
}
function startSpeechPage(autoplay) {
  const main = document.querySelector("main");
  if (!engine || !main || !document.head.querySelector(SPEECH_PAGE_MARKER)) return;
  page = {
    main,
    autoplay,
    leaving: false,
    hash: window.location.hash,
    pointer: null,
    language: speechPageLanguage(main),
    pieces: [],
    current: null,
    lastSpokenElement: null
  };
  refreshPage();
}
function stopSpeechForNavigation() {
  if (!page) return;
  page.leaving = true;
  page.autoplay = false;
  pauseSpeech();
}
function resetSpeechPage() {
  if (!page) return;
  stopSpeechForNavigation();
  page = null;
}
function primaryLanguage(lang) {
  return lang?.toLowerCase().split("-")[0];
}
function localVoiceFor(voices, lang) {
  const primary = primaryLanguage(lang);
  if (!primary) return null;
  const matches2 = voices.filter((voice) => voice.localService === true && primaryLanguage(voice.lang) === primary);
  return matches2.find((voice) => voice.default) ?? matches2[0] ?? null;
}
function refreshPage() {
  if (!page || page.leaving) return;
  const voices = engine.getVoices();
  const hasPageVoice = localVoiceFor(voices, page.language);
  const captionMode = page.main.getAttribute("aria-hidden") === "true";
  const previous = page.current;
  const collected = hasPageVoice && !captionMode ? collectSpeechPieces(page.main, canPlay, spokenObjects()) : [];
  const voicesByLanguage = /* @__PURE__ */ new Map();
  page.pieces = collected.filter((piece) => {
    if (!voicesByLanguage.has(piece.lang)) voicesByLanguage.set(piece.lang, localVoiceFor(voices, piece.lang));
    return voicesByLanguage.get(piece.lang) !== null;
  });
  if (previous) {
    const start = previous.ranges[0];
    const replacement = page.pieces.find((piece) => piece.text === previous.text && piece.lang === previous.lang && piece.ranges.length === previous.ranges.length && piece.ranges.every((range, i) => sameRange(range, previous.ranges[i])));
    if (replacement) {
      page.current = replacement;
    } else {
      const wasSpeaking = speechPlaying();
      pauseSpeech();
      clearNarrationHighlight();
      page.current = captionMode ? previous : pieceAtPoint(start.startContainer, start.startOffset);
      if (wasSpeaking && page.current && !captionMode) speakPiece(page.current);
    }
  }
  for (const { element } of page.pieces) {
    if (!element.matches("a[href], button, input, select, textarea, [tabindex]")) element.setAttribute("tabindex", "-1");
  }
  onChange();
  if (page.autoplay && (captionMode || voices.length)) {
    const arriving = page;
    queueMicrotask(() => {
      if (page !== arriving || !page.autoplay || page.leaving) return;
      page.autoplay = false;
      if (page.pieces.length) speakPiece(page.current ?? pieceAtHash() ?? page.pieces[0]);
      else if (hasPageVoice && !captionMode) finishPage();
    });
  }
}
function sameRange(first, second) {
  return first.startContainer === second.startContainer && first.startOffset === second.startOffset && first.endContainer === second.endContainer && first.endOffset === second.endOffset;
}
function speechAvailable() {
  return Boolean(page?.pieces.length);
}
function speechPlaying() {
  return utterance !== null || transition !== null;
}
function pauseSpeech() {
  if (!speechPlaying()) return false;
  if (transition) {
    if (transition.advanceOnPause) page.current = followingPiece() ?? page.current;
    clearTransition();
  } else {
    clearUtterance({ cancel: true });
  }
  onChange();
  return true;
}
function playSpeech() {
  if (!speechAvailable() || page.leaving || speechPlaying()) return false;
  return speakPiece(page.current ?? defaultPiece());
}
function setSpeechHash(hash) {
  if (!page || page.leaving || page.hash === hash) return;
  moveToHash(hash);
}
function followSpeechLink(hash) {
  positionLeft = void 0;
  if (!page || page.leaving) return;
  const position = speechPosition();
  if (moveToHash(hash)) positionLeft = position;
}
function moveToHash(hash) {
  page.hash = hash;
  if (speechPlaying()) {
    const piece = pieceAtHash();
    return piece ? speakPiece(piece) : false;
  }
  page.current = null;
  clearNarrationHighlight();
  onChange();
  return true;
}
function speechPosition() {
  const index = page?.pieces.indexOf(page.current) ?? -1;
  return index >= 0 ? index : void 0;
}
function takeSpeechPositionLeft() {
  const position = positionLeft;
  positionLeft = void 0;
  return position;
}
function returnSpeechTo(position) {
  const piece = page && !page.leaving ? page.pieces[position] : null;
  if (!piece) return;
  page.hash = window.location.hash;
  if (speechPlaying()) {
    speakPiece(piece);
    return;
  }
  page.current = piece;
  clearNarrationHighlight();
  onChange();
}
function pieceAtHash() {
  try {
    return pieceAtPoint(document.getElementById(decodeURIComponent(page.hash.slice(1))));
  } catch {
    return null;
  }
}
function pieceAtPoint(node, offset = 0) {
  if (!node || !page.main.contains(node)) return null;
  return page.pieces.find((piece) => piece.ranges.some((range) => {
    if (node === range.endContainer && offset === range.endOffset) return false;
    return range.comparePoint(node, offset) <= 0;
  })) ?? null;
}
function defaultPiece() {
  const line = readingLine();
  return pieceAtHash() ?? page.pieces.find((piece) => {
    const rect = rangeBounds(piece.ranges);
    return rect && readingEnd(rect) > line;
  }) ?? page.pieces[0];
}
function rememberPointer(event) {
  if (!speechAvailable() || !page.main.contains(event.target) || event.button !== 0) return;
  const caret = document.caretPositionFromPoint?.(event.clientX, event.clientY);
  const range = caret ? null : document.caretRangeFromPoint?.(event.clientX, event.clientY);
  const node = caret?.offsetNode ?? range?.startContainer;
  page.pointer = {
    target: event.target,
    node: node && event.target.contains(node) ? node : event.target,
    offset: node && event.target.contains(node) ? caret?.offset ?? range.startOffset : 0
  };
}
function playSpeechAt(node, offset = 0) {
  if (!speechAvailable() || page.leaving || speechPlaying()) return false;
  const piece = pieceAtPoint(node, offset);
  return piece ? speakPiece(piece) : false;
}
function isSpeechPiece(element) {
  return Boolean(page?.pieces.some((piece) => piece.element === element));
}
function playSpeechFromHere() {
  if (!speechAvailable() || page.leaving) return false;
  const focused = document.activeElement;
  const selection = window.getSelection?.();
  const selected = selection?.rangeCount && !selection.isCollapsed ? selection.getRangeAt(0) : null;
  const pointer = page.pointer;
  const point = pointer && (!page.main.contains(focused) || focused === pointer.target || focused.contains(pointer.target)) ? pieceAtPoint(pointer.node, pointer.offset) : null;
  const piece = pieceAtPoint(selected?.startContainer, selected?.startOffset) ?? point ?? pieceAtPoint(focused) ?? defaultPiece();
  return speakPiece(piece);
}
function steppedPiece(delta) {
  if (!speechAvailable() || page.leaving) return null;
  const index = page.pieces.indexOf(page.current ?? defaultPiece());
  return page.pieces[index + delta] ?? null;
}
function canStepSpeech(delta) {
  return Boolean(steppedPiece(delta));
}
function stepSpeech(delta) {
  const piece = steppedPiece(delta);
  if (!piece) return false;
  if (speechPlaying()) return speakPiece(piece, { structureSounds: false });
  page.current = piece;
  highlightCurrentSpeechPiece();
  onChange();
  return true;
}
function currentSpeechElement() {
  return page?.current?.element ?? null;
}
function speechPieceAfter(structure) {
  const inside = (piece) => structure.contains(piece.ranges[0].startContainer);
  if (page.pieces.filter(inside).length < 2) return void 0;
  return page.pieces.slice(page.pieces.indexOf(page.current) + 1).find((piece) => !inside(piece)) ?? null;
}
function moveSpeechTo(piece) {
  if (speechPlaying()) {
    speakPiece(piece);
    return;
  }
  page.current = piece;
  highlightCurrentSpeechPiece();
  onChange();
}
function endSpeech() {
  pauseSpeech();
  page.current = null;
  page.lastSpokenElement = null;
  clearNarrationHighlight();
  onChange();
}
function highlightCurrentSpeechPiece() {
  const piece = page?.current;
  if (piece) highlightRanges(piece.ranges, piece.element);
}
function speakPiece(piece, { structureSounds = true } = {}) {
  const voice = localVoiceFor(engine.getVoices(), piece.lang);
  if (!voice) {
    pauseSpeech();
    refreshPage();
    announceReaderAction("A local voice for this text is unavailable.");
    return false;
  }
  page.current = piece;
  page.autoplay = false;
  clearTransition();
  if (utterance) clearUtterance({ cancel: true });
  const cue = structureSounds && playSpeechStructureSounds(page.lastSpokenElement, piece.element);
  if (cue) {
    waitForTransition(() => speakPiece(page.current, { structureSounds: false }), cue);
    highlightCurrentSpeechPiece();
    onChange();
    return true;
  }
  try {
    const next = new window.SpeechSynthesisUtterance(piece.text);
    next.lang = piece.lang;
    next.voice = voice;
    let rate = 100;
    try {
      rate = Number(localStorage.getItem("webbook-rate")) || 100;
    } catch {
    }
    next.rate = Math.max(50, Math.min(200, rate)) / 100;
    next.onstart = () => watchCompletion(next, 0);
    let lastBoundary = 0;
    next.onboundary = (e) => {
      if (e.charIndex > lastBoundary) {
        lastBoundary = e.charIndex;
        watchCompletion(next, lastBoundary);
      }
    };
    next.onend = () => {
      if (utterance !== next) return;
      clearUtterance();
      continueAfterPhrase();
    };
    next.onerror = () => {
      if (utterance === next) speechFailed();
    };
    utterance = next;
    page.lastSpokenElement = piece.element;
    highlightRanges(piece.ranges, piece.element);
    onChange();
    watchUtterance(next, START_TIMEOUT_MS);
    const wait2 = canceledAt + AFTER_CANCEL_MS - performance.now();
    if (wait2 > 0) {
      pendingSpeak = setTimeout(() => {
        if (utterance !== next) return;
        try {
          engine.speak(next);
        } catch {
          speechFailed();
        }
      }, wait2);
    } else {
      engine.speak(next);
    }
    return true;
  } catch {
    speechFailed();
    return false;
  }
}
function continueAfterPhrase() {
  const following = followingPiece();
  if (!following) {
    const cue = playSpeechStructureSounds(page.lastSpokenElement, null);
    if (cue) waitForTransition(finishPage, cue);
    else finishPage();
    return;
  }
  const listItem = 'li, [role~="listitem"]';
  const currentItem = page.current.element.closest(listItem);
  const followingItem = following.element.closest(listItem);
  if (currentItem && followingItem && currentItem !== followingItem) {
    waitForTransition(() => {
      const upcoming = followingPiece();
      if (upcoming) speakPiece(upcoming);
      else continueAfterPhrase();
    }, { delay: LIST_ITEM_PAUSE_MS, advanceOnPause: true });
  } else {
    speakPiece(following);
  }
}
function followingPiece() {
  const index = page.pieces.indexOf(page.current);
  return index < 0 ? null : page.pieces[index + 1];
}
function waitForTransition(continueReading, { delay, stop, advanceOnPause = false }) {
  const timer = setTimeout(() => {
    clearTransition();
    continueReading();
  }, delay);
  transition = { timer, stop, advanceOnPause };
}
function clearTransition() {
  if (!transition) return;
  const { timer, stop } = transition;
  transition = null;
  clearTimeout(timer);
  stop?.();
}
function watchCompletion(next, charIndex) {
  const remaining = Math.max(0, next.text.length - charIndex);
  watchUtterance(next, FINISH_MARGIN_MS + remaining * SLOW_CHARACTER_MS / next.rate);
}
function watchUtterance(next, timeout) {
  if (utterance !== next) return;
  clearTimeout(speechTimer);
  speechTimer = setTimeout(() => {
    if (utterance === next) speechFailed({ stalled: true });
  }, timeout);
}
function clearUtterance({ cancel = false } = {}) {
  clearTimeout(speechTimer);
  clearTimeout(pendingSpeak);
  utterance = null;
  if (cancel) {
    engine.cancel();
    canceledAt = performance.now();
  }
}
function speechFailed({ stalled = false } = {}) {
  clearUtterance({ cancel: stalled });
  onChange();
  announceReaderAction(stalled ? "Read aloud stopped responding. Press Play to try again." : "Read aloud stopped. Press Play to try again.");
}
function finishPage() {
  page.current = null;
  page.lastSpokenElement = null;
  clearNarrationHighlight();
  onChange();
  if (page.leaving) return;
  const next = document.querySelector("#webbook-spine-nav a[rel=next][href]");
  if (next) {
    requestAutoplayForForwardSpineLink(next);
    next.click();
  } else {
    announceReaderAction(isContentsPage() ? "End of contents." : "End of book.");
  }
}
var SPEECH_PAGE_MARKER, START_TIMEOUT_MS, FINISH_MARGIN_MS, SLOW_CHARACTER_MS, LIST_ITEM_PAUSE_MS, engine, onChange, page, utterance, speechTimer, AFTER_CANCEL_MS, pendingSpeak, canceledAt, transition, scrollFrame, positionLeft;
var init_speech_player = __esm({
  "convert/template/src/js/speech-player.js"() {
    "use strict";
    init_autoplay();
    init_narration_position();
    init_reading_axis();
    init_reader_actions();
    init_skippability();
    init_speech_text();
    init_spoken_objects();
    init_structure_sounds();
    init_dom_utils();
    SPEECH_PAGE_MARKER = 'meta[name="webbook-narration"][content="none"]';
    START_TIMEOUT_MS = 8e3;
    FINISH_MARGIN_MS = 1e4;
    SLOW_CHARACTER_MS = 250;
    LIST_ITEM_PAUSE_MS = 450;
    page = null;
    utterance = null;
    AFTER_CANCEL_MS = 60;
    canceledAt = -Infinity;
    transition = null;
    scrollFrame = 0;
  }
});

// convert/template/src/js/notes-in-place.js
function storedSetting(key, fallback) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}
function referenceMode() {
  const mode = storedSetting(REFERENCES_KEY, "button");
  return REFERENCE_MODES.includes(mode) ? mode : "button";
}
function autoReturnEnabled() {
  return storedSetting(AUTO_RETURN_KEY, "true") !== "false";
}
function referenceLabel(reference) {
  return reference.textContent.trim().replace(/^\[|\]$/g, "") || "Note";
}
function referenceContext(reference) {
  const passage = reference.closest("p, li, blockquote, figcaption, dd, dt") || reference.parentElement;
  if (!passage) return "";
  const clone = passage.cloneNode(true);
  const index = Array.from(passage.querySelectorAll("a[href]")).indexOf(reference);
  const clonedReference = clone.querySelectorAll("a[href]")[index];
  if (!clonedReference) return "";
  clonedReference.replaceWith(" WEBBOOKNOTE ");
  clone.querySelectorAll("a[href]").forEach((link) => link.remove());
  const before = clone.textContent.replace(/\s+/g, " ").split("WEBBOOKNOTE")[0] ?? "";
  const words = before.trim().split(/\s+/).filter(Boolean);
  return words.length ? `${words.length > 4 ? "\u2026" : ""}${words.slice(-4).join(" ")}` : "";
}
function noteUrl(reference) {
  try {
    return new URL(reference.href, window.location.href);
  } catch {
    return null;
  }
}
function noteFromDocument(doc, url) {
  const id = url?.hash ? decodeURIComponent(url.hash.slice(1)) : "";
  const target = id ? doc.getElementById(id) : null;
  return target?.matches(NOTE_SELECTOR2) ? target : target?.closest(NOTE_SELECTOR2);
}
function entryFromDocument(doc, url) {
  const id = url?.hash ? decodeURIComponent(url.hash.slice(1)) : "";
  const target = id ? doc.getElementById(id) : null;
  return target && !target.matches(ENTRY_SECTION_SELECTOR) && target.closest(ENTRY_SECTION_SELECTOR) ? target : null;
}
async function resolveEntry(reference) {
  const url = noteUrl(reference);
  if (!url) return false;
  if (url.pathname === new URL(window.location.href).pathname) return Boolean(entryFromDocument(document, url));
  try {
    return Boolean(entryFromDocument(await fetchPage(url), url));
  } catch {
    return false;
  }
}
function goToEntry(reference, origin) {
  const url = noteUrl(reference);
  if (!url) return;
  hidePhraseNotes();
  lastNoteReturn = origin;
  const id = decodeURIComponent(url.hash.slice(1));
  const samePage = url.pathname === new URL(window.location.href).pathname;
  if (!samePage) document.addEventListener("webbook:pagechange", () => markLanding(id), { once: true });
  navigateTo(url.href, { state: { webbookNoteReturn: origin }, moveFocus: true, followedLink: origin.linkIndex });
  if (samePage) markLanding(id);
  setTimeout(showBackToText, 0);
}
function markLanding(id) {
  clearLanding();
  if (!id || !document.getElementById(id) || !("adoptedStyleSheets" in document)) return;
  try {
    landingSheet ??= new CSSStyleSheet();
    landingSheet.replaceSync(`[id="${CSS.escape(id)}"] { animation: webbook-landed 3.6s forwards; }`);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, landingSheet];
  } catch {
  }
}
function clearLanding() {
  if (landingSheet) document.adoptedStyleSheets = document.adoptedStyleSheets.filter((sheet) => sheet !== landingSheet);
}
async function resolveNote(reference) {
  const url = noteUrl(reference);
  if (!url) return null;
  const here = new URL(window.location.href);
  if (url.origin === here.origin && url.pathname === here.pathname) {
    const note = noteFromDocument(document, url);
    return note ? { note, url, samePage: true } : null;
  }
  try {
    const doc = await fetchPage(url);
    const note = noteFromDocument(doc, url);
    return note ? { note, url, samePage: false } : null;
  } catch {
    return null;
  }
}
function noteCueRange(note) {
  const track = pageAudio()?.querySelector("track")?.track;
  const cues = Array.from(track?.cues || []).filter((cue) => {
    const elm = elmForCue(cue);
    return elm && (note === elm || note.contains(elm));
  });
  return cues.length ? { start: cues[0].startTime, end: cues[cues.length - 1].endTime } : null;
}
function returnRecord(reference) {
  const audio2 = pageAudio();
  const playing = Boolean(audio2 && (!audio2.paused || notePause));
  return {
    href: window.location.href.split("#")[0] + (reference.id ? `#${encodeURIComponent(reference.id)}` : ""),
    scrollY: readingScroll(),
    audioTime: notePause ? notePause.resumeAt : playing ? audio2?.currentTime : referenceTime(reference, audio2),
    autoplay: playing,
    // Many references have no id (glossary and bibliography links often), so the reference is
    // found again by its place among the page's links, and focus returns to it
    linkIndex: mainLinkIndex(reference),
    speechPosition: speechPosition()
  };
}
function referenceTime(reference, audio2) {
  const cues = Array.from(audio2?.querySelector("track")?.track?.cues || []);
  return cueForElement(cues, reference)?.startTime ?? audio2?.currentTime;
}
function goToNote(reference, overrides = {}) {
  const url = noteUrl(reference);
  if (!url) return;
  openNote(url, { ...returnRecord(reference), ...overrides });
}
function openNote(url, origin) {
  hidePhraseNotes();
  origin.noteId = decodeURIComponent(url.hash.slice(1));
  lastNoteReturn = origin;
  allowPlaybackOf(origin.noteId);
  const audio2 = pageAudio();
  const samePage = url.pathname === new URL(window.location.href).pathname;
  if (samePage) {
    navigateTo(url.href, { state: { webbookNoteReturn: origin }, autoplay: false, followedLink: origin.linkIndex });
    markLanding(origin.noteId);
    if (origin.autoplay) readNoteThenReturn();
  } else {
    document.addEventListener("webbook:pagechange", () => markLanding(origin.noteId), { once: true });
    navigateTo(url.href, {
      state: { webbookNoteReturn: origin },
      autoplay: origin.autoplay,
      moveFocus: true,
      followedLink: origin.linkIndex
    });
    if (origin.autoplay) document.addEventListener("webbook:pagechange", () => readNoteThenReturn(), { once: true });
  }
  if (!origin.autoplay) audio2?.pause();
  setTimeout(showBackToText, 0);
}
function readNoteThenReturn() {
  const note = noteOfReturn();
  const audio2 = pageAudio();
  const trackEl2 = audio2?.querySelector("track");
  if (note && trackEl2 && trackEl2.readyState < 2) {
    trackEl2.addEventListener("load", () => readNoteThenReturn(), { once: true });
    return;
  }
  const range = note && noteCueRange(note);
  if (!audio2 || !range) {
    audio2?.pause();
    return;
  }
  autoReturn = { note, end: range.end, stop: !autoReturnEnabled() };
  cancelSkipPreroll(audio2);
  keepSoundsForSeek();
  audio2.currentTime = range.start;
  audio2.play().catch(() => {
  });
  scheduleNoteEnd();
}
function delayUntil(audio2, time) {
  return Math.max(0, ((time - audio2.currentTime) / (audio2.playbackRate || 1) - 0.08) * 1e3);
}
function scheduleNoteEnd() {
  clearTimeout(noteEndTimer);
  const audio2 = pageAudio();
  if (!autoReturn || !audio2 || audio2.paused) return;
  noteEndTimer = setTimeout(handleTimeUpdate, delayUntil(audio2, autoReturn.end));
}
function handleTimeUpdate() {
  const audio2 = pageAudio();
  if (!autoReturn || !audio2 || audio2.paused) return;
  if (audio2.currentTime < autoReturn.end - 0.25) {
    if (!noteEndTimer) scheduleNoteEnd();
    return;
  }
  const { stop } = autoReturn;
  autoReturn = null;
  clearTimeout(noteEndTimer);
  noteEndTimer = 0;
  if (!stop) {
    backToText({ continueNotes: true });
    return;
  }
  pausingForNote = true;
  audio2.pause();
}
function cueEndOf(elm) {
  const audio2 = pageAudio();
  const track = audio2?.querySelector("track")?.track;
  const cues = Array.from(track?.activeCues || []).concat(Array.from(track?.cues || []));
  const cue = cues.find((cue2) => elmForCue(cue2) === elm && cue2.endTime > audio2.currentTime) || cues.find((cue2) => elmForCue(cue2) === elm);
  return cue ? cue.endTime : null;
}
function schedulePhraseEnd() {
  clearTimeout(phraseEndTimer);
  const audio2 = pageAudio();
  if (!phraseEnd || phraseEnd.done || !audio2 || audio2.paused || referenceMode() === "button") return;
  phraseEndTimer = setTimeout(handlePhraseEnd, delayUntil(audio2, phraseEnd.end));
}
function handlePhraseEnd() {
  const audio2 = pageAudio();
  if (!phraseEnd || phraseEnd.done || !audio2 || audio2.paused || !phraseReferences.length) return;
  if (currentReturn()) return;
  if (audio2.currentTime < phraseEnd.end - 0.25) return schedulePhraseEnd();
  phraseEnd.done = true;
  const cues = Array.from(audio2.querySelector("track")?.track?.cues || []);
  const next = cues.find((cue) => {
    if (cue.startTime < phraseEnd.end - 1e-3) return false;
    const elm = elmForCue(cue);
    return !elm || canPlay(elm);
  });
  const resumeAt = next?.startTime ?? Math.max(phraseEnd.end, cues.at(-1)?.endTime ?? 0);
  const mode = referenceMode();
  if (mode === "follow") {
    const links2 = Array.from(document.querySelectorAll("main a[href]"));
    followQueue = phraseReferences.slice(1).map((reference) => links2.indexOf(reference)).filter((index) => index >= 0);
    goToNote(phraseReferences[0], { audioTime: resumeAt, autoplay: true });
  } else if (mode === "pause") {
    pausingForNote = true;
    audio2.pause();
    const waiting = { resumeAt, stopSound: storedSetting(WAIT_SOUND_KEY, "false") === "true" ? playNoteWaitSound(NOTE_PAUSE_SECONDS) : () => {
    } };
    notePause = waiting;
    waiting.timer = setTimeout(() => {
      if (notePause !== waiting) return;
      endNotePause();
      if (pageAudio() === audio2) {
        cancelSkipPreroll(audio2);
        audio2.currentTime = resumeAt;
        audio2.play().catch(() => {
        });
      }
    }, NOTE_PAUSE_SECONDS * 1e3);
  }
}
function endNotePause() {
  if (!notePause) return false;
  clearTimeout(notePause.timer);
  notePause.stopSound();
  notePause = null;
  return true;
}
function handlePlay2(e) {
  if (e.target !== pageAudio()) return;
  endNotePause();
  scheduleNoteEnd();
  schedulePhraseEnd();
}
function handlePause(e) {
  if (e.target !== pageAudio()) return;
  clearTimeout(noteEndTimer);
  noteEndTimer = 0;
  clearTimeout(phraseEndTimer);
  if (pausingForNote) {
    pausingForNote = false;
    return;
  }
  endNotePause();
  if (pausedForSound()) return;
  if (autoReturn) autoReturn.stop = true;
}
function noteOfReturn() {
  const origin = currentReturn();
  if (!origin) return null;
  return origin.noteId && document.getElementById(origin.noteId) || noteFromDocument(document, new URL(window.location.href));
}
function currentReturn() {
  return history.state?.webbookNoteReturn || null;
}
function showBackToText() {
  const button2 = document.getElementById("webbook-back-to-text");
  if (button2) button2.hidden = !currentReturn();
  if (button2 && !button2.hidden) showShortcutHint(button2, "back-to-text");
  document.documentElement.classList.toggle("webbook-note-return", Boolean(currentReturn()));
  refreshCurrentEscape();
}
function cameFromLink() {
  return Boolean(history.state?.webbookFromLink);
}
function goBack() {
  if (currentReturn()) return backToText();
  history.back();
}
function dismissReturn() {
  autoReturn = null;
  followQueue = [];
  clearPlaybackException();
  if (!currentReturn()) return;
  history.replaceState({ ...history.state, webbookNoteReturn: void 0 }, "");
  showBackToText();
  lastNoteReturn = null;
}
async function backToText({ keepPlaying = false, continueNotes = false } = {}) {
  const stored = currentReturn();
  if (!stored) return false;
  const origin = keepPlaying ? { ...stored, autoplay: true } : stored;
  autoReturn = null;
  clearPlaybackException();
  if (continueNotes && followQueue.length && origin.autoplay) {
    const doc = new URL(origin.href).pathname === location.pathname ? document : await fetchPage(new URL(origin.href)).catch(() => null);
    const reference = doc?.querySelectorAll("main a[href]")[followQueue.shift()];
    const url = reference && new URL(reference.getAttribute("href"), origin.href);
    if (url) {
      openNote(url, { ...origin });
      return true;
    }
  }
  followQueue = [];
  clearLanding();
  await navigateTo(origin.href, {
    push: false,
    replace: true,
    moveFocus: true,
    scrollY: origin.scrollY,
    audioTime: origin.audioTime,
    autoplay: origin.autoplay,
    state: null,
    focusLink: origin.linkIndex,
    // Following a note leaves read aloud where it is; a glossary or bibliography entry moves it
    speechPosition: origin.noteId ? void 0 : origin.speechPosition
  });
  lastNoteReturn = null;
  showBackToText();
  return true;
}
function canReturnFromNote(structure) {
  const note = noteOfReturn();
  return Boolean(note && structure && (structure === note || structure.contains(note)));
}
function referencesInPhrase(elm) {
  return Array.from(elm.querySelectorAll("a[href]"));
}
function openPhraseNotes() {
  if (phraseReferences.length === 1) {
    goToNote(phraseReferences[0]);
    return true;
  }
  const heading = document.createElement("h2");
  heading.id = "webbook-note-menu-heading";
  heading.textContent = "Notes in this phrase";
  const list2 = document.createElement("ul");
  phraseMenu.replaceChildren(heading, list2);
  phraseReferences.forEach((reference, index) => {
    const item = document.createElement("li");
    const button2 = document.createElement("button");
    button2.type = "button";
    const label = document.createElement("span");
    label.className = "webbook-note-menu-label";
    label.textContent = `Note ${referenceLabel(reference)}`;
    const context2 = document.createElement("span");
    context2.className = "webbook-note-menu-context";
    context2.textContent = referenceContext(reference);
    button2.append(label, context2);
    button2.addEventListener("click", () => {
      phraseMenu.hidePopover();
      goToNote(reference);
    });
    item.append(button2);
    list2.append(item);
    if (!index) setTimeout(() => button2.focus(), 0);
  });
  phraseMenu.showPopover();
  return true;
}
async function handleNarratedPhrase(elm) {
  soundForNarratedPhrase(elm);
  if (currentReturn() && !autoReturn && !elm.closest(`${NOTE_SELECTOR2}, ${NOTES_SECTION_SELECTOR2}`)) dismissReturn();
  const request = ++phraseRequest;
  phraseEnd = null;
  clearTimeout(phraseEndTimer);
  const candidates = referencesInPhrase(elm);
  const resolved = await Promise.all(candidates.map((reference) => resolveNote(reference)));
  if (request !== phraseRequest) return;
  const references = candidates.filter((reference, index) => resolved[index]);
  const changed = references.length !== phraseReferences.length || references.some((ref, i) => ref !== phraseReferences[i]);
  phraseReferences = references;
  if (!references.length) return hidePhraseNotes();
  const end = cueEndOf(elm);
  if (end !== null) {
    phraseEnd = { elm, end };
    schedulePhraseEnd();
  }
  phraseButton.hidden = false;
  phraseButton.disabled = false;
  phraseButton.textContent = references.length === 1 ? `Note ${referenceLabel(references[0])}` : `Notes (${references.length})`;
  if (changed) status.textContent = `${phraseButton.textContent} available.`;
  showShortcutHint(phraseButton, "go-to-phrase-note");
}
function hidePhraseNotes() {
  endNotePause();
  phraseRequest++;
  phraseReferences = [];
  phraseEnd = null;
  clearTimeout(phraseEndTimer);
  if (phraseButton) {
    phraseButton.hidden = true;
    phraseButton.disabled = true;
  }
  if (status) status.textContent = "";
}
function buildUi() {
  const escapeContainer = document.getElementById("webbook-escape-container");
  phraseButton = document.createElement("button");
  phraseButton.id = "webbook-note-phrase-btn";
  phraseButton.type = "button";
  phraseButton.hidden = true;
  phraseButton.disabled = true;
  phraseButton.addEventListener("click", openPhraseNotes);
  status = document.createElement("span");
  status.id = "webbook-note-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  phraseMenu = document.createElement("div");
  phraseMenu.id = "webbook-note-menu";
  phraseMenu.className = "webbook";
  phraseMenu.setAttribute("popover", "auto");
  phraseMenu.setAttribute("aria-labelledby", "webbook-note-menu-heading");
  phraseMenu.addEventListener("toggle", (event) => {
    if (event.newState === "closed" && (!document.activeElement || document.activeElement === document.body || phraseMenu.contains(document.activeElement))) {
      phraseButton.focus({ preventScroll: true });
    }
  });
  escapeContainer?.append(status, phraseButton);
  const back = document.createElement("button");
  back.id = "webbook-back-to-text";
  back.type = "button";
  back.textContent = "Back to text";
  back.hidden = true;
  back.addEventListener("click", backToText);
  document.body.append(phraseMenu);
  escapeContainer.append(back);
}
function buildSettings2() {
  const fieldset = settingsSection("notes");
  if (!fieldset || document.getElementById("webbook-note-references-options")) return;
  const referencesRow = document.createElement("div");
  const referencesLabel = document.createElement("label");
  referencesLabel.htmlFor = "webbook-note-references-options";
  referencesLabel.textContent = "At a phrase with notes";
  const select = document.createElement("select");
  select.id = "webbook-note-references-options";
  for (const [value, text] of [["button", "Keep reading"], ["pause", "Pause briefly"], ["follow", "Go to the notes"]]) {
    select.append(new Option(text, value));
  }
  select.value = referenceMode();
  select.addEventListener("change", () => {
    try {
      localStorage.setItem(REFERENCES_KEY, select.value);
    } catch {
    }
    waitSoundToggle.disabled = select.value !== "pause";
    if (notePause) {
      endNotePause();
      pageAudio()?.play().catch(() => {
      });
    }
    schedulePhraseEnd();
  });
  referencesRow.append(referencesLabel, select);
  const waitSoundRow = document.createElement("div");
  const waitSoundLabel = document.createElement("label");
  waitSoundLabel.htmlFor = "webbook-note-wait-sound-toggle";
  waitSoundLabel.textContent = "Play ticking sound while paused";
  const waitSoundToggle = document.createElement("input");
  waitSoundToggle.type = "checkbox";
  waitSoundToggle.id = "webbook-note-wait-sound-toggle";
  waitSoundToggle.checked = storedSetting(WAIT_SOUND_KEY, "false") === "true";
  waitSoundToggle.disabled = select.value !== "pause";
  waitSoundToggle.addEventListener("change", () => {
    try {
      localStorage.setItem(WAIT_SOUND_KEY, String(waitSoundToggle.checked));
    } catch {
    }
    if (!waitSoundToggle.checked) notePause?.stopSound();
  });
  waitSoundRow.append(waitSoundLabel, waitSoundToggle);
  const returnRow = document.createElement("div");
  const returnLabel = document.createElement("label");
  returnLabel.htmlFor = "webbook-note-auto-return-toggle";
  returnLabel.textContent = "Go back to the text after a note";
  const toggle = document.createElement("input");
  toggle.type = "checkbox";
  toggle.id = "webbook-note-auto-return-toggle";
  toggle.checked = autoReturnEnabled();
  toggle.addEventListener("change", () => {
    try {
      localStorage.setItem(AUTO_RETURN_KEY, String(toggle.checked));
    } catch {
    }
    if (autoReturn) autoReturn.stop = !toggle.checked;
  });
  returnRow.append(returnLabel, toggle);
  appendSetting("notes", referencesRow);
  appendSetting("notes", waitSoundRow);
  appendSetting("notes", returnRow);
}
async function handleNoteClick(e, capturing2) {
  if (e.defaultPrevented) return;
  const link = e.target instanceof Element ? e.target.closest("a[href]") : null;
  if (!link || link.closest("#webbook-note-menu")) return;
  if (e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || link.target && link.target !== "_self" || link.hasAttribute("download")) return;
  if (link.matches(BACKLINK_SELECTOR) && currentReturn()) {
    if (!capturing2) return;
    e.preventDefault();
    backToText();
    return;
  }
  if (!link.closest("main")) {
    if (capturing2 && currentReturn()) dismissReturn();
    return;
  }
  const semantic = link.matches('.epubtype_noteref, [role="doc-noteref"]');
  const local = noteUrl(link);
  const here = new URL(location.href);
  const inBook = local && local.origin === here.origin && (local.hash || local.pathname !== here.pathname && /\.html?$/i.test(local.pathname)) && local.pathname.slice(0, local.pathname.lastIndexOf("/")) === here.pathname.slice(0, here.pathname.lastIndexOf("/"));
  const localNote = inBook && local.pathname === here.pathname && noteFromDocument(document, local);
  const clearlyNote = semantic || Boolean(localNote);
  if (capturing2) {
    clearLanding();
    pendingOrigin = inBook && !clearlyNote ? { link, record: returnRecord(link) } : null;
  }
  if (capturing2 !== clearlyNote) return;
  if (!inBook) {
    if (currentReturn()) dismissReturn();
    return;
  }
  if (clearlyNote) {
    e.preventDefault();
    if (currentReturn()) dismissReturn();
    goToNote(link);
    return;
  }
  e.preventDefault();
  const origin = pendingOrigin?.link === link ? pendingOrigin.record : returnRecord(link);
  pendingOrigin = null;
  if (currentReturn()) dismissReturn();
  if (await resolveNote(link)) goToNote(link);
  else if (link.matches(ENTRY_REFERENCE_SELECTOR) || await resolveEntry(link)) goToEntry(link, origin);
  else navigateTo(link.href, { state: { webbookFromLink: true }, followedLink: origin.linkIndex, leftAt: origin });
}
function initNotesInPlace() {
  buildUi();
  buildSettings2();
  initStructureSounds();
  document.addEventListener("click", (e) => handleNoteClick(e, true), { capture: true });
  document.addEventListener("click", (e) => handleNoteClick(e, false));
  document.addEventListener("timeupdate", handleTimeUpdate, { capture: true });
  document.addEventListener("play", handlePlay2, { capture: true });
  document.addEventListener("pause", handlePause, { capture: true });
  for (const type of ["seeking", "ended", "emptied", "error"]) {
    document.addEventListener(type, (event) => {
      if (event.target === pageAudio()) endNotePause();
    }, { capture: true });
  }
  document.addEventListener("webbook:pageplacing", endNotePause);
  window.addEventListener("popstate", clearLanding);
  window.addEventListener("pagehide", endNotePause);
  for (const type of ["ratechange", "seeked"]) {
    document.addEventListener(type, (e) => {
      if (e.target !== pageAudio()) return;
      scheduleNoteEnd();
      schedulePhraseEnd();
    }, { capture: true });
  }
  window.addEventListener("popstate", (e) => {
    endNotePause();
    autoReturn = null;
    followQueue = [];
    showBackToText();
    if (e.state?.webbookNoteReturn || !lastNoteReturn) return;
    const origin = lastNoteReturn;
    if (new URL(origin.href).pathname !== location.pathname) return;
    setTimeout(() => {
      scrollToReading(origin.scrollY);
      const reference = new URL(origin.href).hash ? document.getElementById(decodeURIComponent(new URL(origin.href).hash.slice(1))) : null;
      reference?.focus({ preventScroll: true });
      const audio2 = pageAudio();
      if (audio2 && typeof origin.audioTime === "number") audio2.currentTime = origin.audioTime;
      if (audio2 && origin.autoplay) audio2.play().catch(() => {
      });
      lastNoteReturn = null;
    }, 0);
  });
  document.addEventListener("webbook:pagechange", showBackToText);
  document.addEventListener("webbook:skippast", (e) => {
    const structure = e.detail?.structure;
    if (!canReturnFromNote(structure)) return;
    e.preventDefault();
    backToText({ keepPlaying: true });
  });
  window.addEventListener("scroll", () => {
    if (!currentReturn() || autoReturn) return;
    const note = noteOfReturn();
    if (!note) return;
    const rect = (note.closest(NOTES_SECTION_SELECTOR2) || note).getBoundingClientRect();
    if (readingEnd(rect) < -viewportLength() || readingStart(rect) > viewportLength() * 2) dismissReturn();
  }, { passive: true });
  registerAction({
    id: "go-to-phrase-note",
    label: "Go to note in this phrase",
    group: "Narration",
    defaultKeys: [{ code: "KeyE", alt: true, shift: true }],
    run: openPhraseNotes,
    isAvailable: () => phraseReferences.length > 0
  });
  registerAction({
    id: "back-to-text",
    label: "Back to text",
    group: "Navigation",
    defaultKeys: [{ code: "Backspace", alt: true, shift: true }],
    run: goBack,
    isAvailable: () => Boolean(currentReturn()) || cameFromLink()
  });
  showBackToText();
}
var NOTE_SELECTOR2, NOTES_SECTION_SELECTOR2, BACKLINK_SELECTOR, ENTRY_SECTION_SELECTOR, ENTRY_REFERENCE_SELECTOR, REFERENCES_KEY, REFERENCE_MODES, AUTO_RETURN_KEY, WAIT_SOUND_KEY, NOTE_PAUSE_SECONDS, phraseButton, phraseMenu, status, phraseReferences, lastNoteReturn, phraseRequest, autoReturn, noteEndTimer, phraseEnd, phraseEndTimer, notePause, followQueue, pausingForNote, pendingOrigin, landingSheet;
var init_notes_in_place = __esm({
  "convert/template/src/js/notes-in-place.js"() {
    "use strict";
    init_reading_axis();
    init_settings_sections();
    init_in_place_navigation();
    init_cue_selector();
    init_reader_actions();
    init_skippability();
    init_dom_utils();
    init_speech_player();
    init_structure_sounds();
    init_keyboard_shortcuts();
    init_escapability();
    NOTE_SELECTOR2 = '.epubtype_footnote, .epubtype_endnote, .epubtype_note, [role="doc-footnote"], [role="doc-endnote"]';
    NOTES_SECTION_SELECTOR2 = '.epubtype_endnotes, [role="doc-endnotes"]';
    BACKLINK_SELECTOR = '[role="doc-backlink"], .epubtype_backlink';
    ENTRY_SECTION_SELECTOR = '[role="doc-glossary"], .epubtype_glossary, [role="doc-bibliography"], .epubtype_bibliography';
    ENTRY_REFERENCE_SELECTOR = '[role="doc-glossref"], .epubtype_glossref, [role="doc-biblioref"], .epubtype_biblioref';
    REFERENCES_KEY = "webbook-note-references";
    REFERENCE_MODES = ["button", "pause", "follow"];
    AUTO_RETURN_KEY = "webbook-note-auto-return";
    WAIT_SOUND_KEY = "webbook-note-wait-sound";
    NOTE_PAUSE_SECONDS = 2;
    phraseReferences = [];
    lastNoteReturn = null;
    phraseRequest = 0;
    autoReturn = null;
    noteEndTimer = 0;
    phraseEnd = null;
    phraseEndTimer = 0;
    notePause = null;
    followQueue = [];
    pausingForNote = false;
    pendingOrigin = null;
    landingSheet = null;
  }
});

// convert/template/src/js/escapability.js
function findEscapableStructure(elm) {
  if (isContentsPage()) return null;
  const main = document.querySelector("main");
  let node = elm;
  while (node && node !== main) {
    if (node.matches(NOTES_SECTION_SELECTOR3)) return { elm: node, label: "notes" };
    const section = node.closest(NOTES_SECTION_SELECTOR3);
    const rule = ESCAPABLE_STRUCTURE_RULES.find((rule2) => matchesStructureRule(node, rule2));
    if (rule) {
      const noteAncestor = node.parentElement?.closest('li, .epubtype_endnote, .epubtype_footnote, .epubtype_note, [role="doc-endnote"], [role="doc-footnote"]');
      const organizingList = section && rule.label === "list" && (!noteAncestor || !section.contains(noteAncestor));
      if (!(section && rule.label === "note") && !organizingList) return { elm: node, label: rule.label };
    }
    node = node.parentElement;
  }
  return null;
}
function matchesStructureRule(elm, rule) {
  return rule.tags.includes(elm.tagName) || rule.classes.some((c) => elm.classList.contains(c)) || rule.roles?.some((role) => (elm.getAttribute("role") || "").split(/\s+/).includes(role));
}
function getEscapeTarget(ancestor, track, fromIdx) {
  const cues = Array.from(track.cues);
  for (let i = fromIdx + 1; i < cues.length; i++) {
    const elm = elmForCue(cues[i]);
    if (elm && !ancestor.contains(elm) && canPlay(elm)) return { cue: cues[i], elm, track };
  }
  const nextPage = nextPageLink();
  if (nextPage) return { nextPage };
  return cues.length ? { endTime: cues[cues.length - 1].endTime } : null;
}
function nextPageLink() {
  return document.querySelector("#webbook-spine-nav a[rel=next][href]");
}
function showEscape(structure, escapeTime, announce) {
  const label = structure.label;
  if (escapeLabelEl) escapeLabelEl.textContent = label;
  if (escapeBtn) {
    escapeBtn.hidden = Boolean(escapeTarget?.noteReturn);
    escapeBtn.disabled = escapeBtn.hidden;
    if (escapeTime !== null) escapeBtn.dataset.escapeTime = escapeTime;
    showShortcutHint(escapeBtn, "skip-past");
  }
  if (escapeStatus) {
    if (escapeTarget?.noteReturn) escapeStatus.textContent = "";
    else if (announce) escapeStatus.textContent = `Inside ${label}. Leave ${label} button available.`;
  }
}
function hideEscape() {
  if (escapeBtn) {
    escapeBtn.hidden = true;
    escapeBtn.disabled = true;
    delete escapeBtn.dataset.escapeTime;
  }
  if (escapeLabelEl) escapeLabelEl.textContent = "";
  if (escapeStatus) escapeStatus.textContent = "";
  currentEscapableStructure = null;
  escapeTarget = null;
}
function activateEscape() {
  const target = escapeTarget;
  const structure = currentEscapableStructure;
  const audio2 = pageAudio();
  if (!target || !(audio2 || speechAvailable())) {
    hideEscape();
    return;
  }
  const skipping2 = new CustomEvent("webbook:skippast", { cancelable: true, detail: { structure } });
  if (!document.dispatchEvent(skipping2)) {
    hideEscape();
    return;
  }
  if (target.noteReturn) {
    hideEscape();
    return;
  }
  if (target.endOfSpeech) {
    hideEscape();
    endSpeech();
    announceReaderAction("End of book.");
    return;
  }
  if (typeof target.endTime === "number") {
    cancelSkipPreroll(audio2);
    audio2.pause();
    audio2.currentTime = Math.min(target.endTime, audio2.duration || target.endTime);
    hideEscape();
    clearNarrationHighlight();
    clearCaption();
    announceReaderAction("End of book.");
    return;
  }
  if (target.nextPage) {
    if (audio2) cancelSkipPreroll(audio2);
    hideEscape();
    target.nextPage.click();
    return;
  }
  const active = document.activeElement;
  const moveFocus = !active || active === document.body || escapeBtn.contains(active) || Boolean(structure?.contains(active)) || Boolean(document.querySelector("main")?.contains(active));
  if (target.piece) {
    hideEscape();
    moveSpeechTo(target.piece);
  } else {
    cancelSkipPreroll(audio2);
    keepSoundsForSeek();
    audio2.currentTime = target.cue.startTime;
    hideEscape();
    highlightElm(target.elm);
    showCaptionForCue(target.cue, target.track);
  }
  if (moveFocus) {
    if (!target.elm.hasAttribute("tabindex")) target.elm.setAttribute("tabindex", "-1");
    target.elm.focus({ preventScroll: true });
  }
}
function canActivateCurrentEscape() {
  return Boolean(currentEscapableStructure && escapeTarget && (pageAudio() || speechAvailable()));
}
function activateCurrentEscape() {
  if (!canActivateCurrentEscape()) return false;
  activateEscape();
  return true;
}
function handleEscapableStructure(elm, track, activeCueIdx) {
  const escapableStructure = findEscapableStructure(elm);
  if (!escapableStructure) {
    hideEscape();
    return;
  }
  const target = canReturnFromNote(escapableStructure.elm) ? { noteReturn: true } : getEscapeTarget(escapableStructure.elm, track, activeCueIdx);
  if (!target) {
    hideEscape();
    return;
  }
  const isNew = escapableStructure.elm !== currentEscapableStructure;
  currentEscapableStructure = escapableStructure.elm;
  escapeTarget = target;
  showEscape(escapableStructure, target.cue ? target.cue.startTime : target.noteReturn ? "note-return" : typeof target.endTime === "number" ? target.endTime : "next-page", isNew);
}
function handleSpeechStructure() {
  let structure = findEscapableStructure(currentSpeechElement());
  let piece = structure && speechPieceAfter(structure.elm);
  while (structure && piece === void 0 && !canReturnFromNote(structure.elm)) {
    structure = findEscapableStructure(structure.elm.parentElement);
    piece = structure && speechPieceAfter(structure.elm);
  }
  if (!structure) {
    hideEscape();
    return;
  }
  const nextPage = nextPageLink();
  escapeTarget = canReturnFromNote(structure.elm) ? { noteReturn: true } : piece ? { piece, elm: piece.element } : nextPage ? { nextPage } : { endOfSpeech: true };
  const isNew = structure.elm !== currentEscapableStructure;
  currentEscapableStructure = structure.elm;
  showEscape(structure, null, isNew);
}
function refreshCurrentEscape() {
  if (speechAvailable()) {
    handleSpeechStructure();
    return;
  }
  const audio2 = pageAudio();
  const track = audio2?.querySelector("track")?.track;
  const cues = Array.from(track?.cues || []);
  const index = cues.findIndex((cue) => cue.startTime <= audio2.currentTime && audio2.currentTime < cue.endTime);
  const elm = index >= 0 ? elmForCue(cues[index]) : null;
  if (elm) handleEscapableStructure(elm, track, index);
  else hideEscape();
}
function initEscapability() {
  escapeBtn = document.querySelector("#webbook-escape-btn");
  escapeStatus = document.querySelector("#webbook-escape-status");
  escapeLabelEl = document.querySelector("#webbook-escape-label");
  if (escapeBtn) {
    const prefix = Array.from(escapeBtn.childNodes).find((node) => node.nodeType === 3 && node.textContent.trim());
    if (prefix) prefix.textContent = "Leave ";
    escapeBtn.addEventListener("click", activateEscape);
  }
  document.addEventListener("webbook:speechstatechange", () => {
    if (speechAvailable()) handleSpeechStructure();
    else if (!pageAudio()) hideEscape();
  });
  registerAction({
    id: "skip-past",
    label: "Leave current table, list, note or other structure",
    group: "Narration",
    defaultKeys: [{ code: "Escape" }],
    run: activateCurrentEscape,
    isAvailable: canActivateCurrentEscape
  });
}
var ESCAPABLE_STRUCTURE_RULES, NOTES_SECTION_SELECTOR3, escapeBtn, escapeStatus, escapeLabelEl, currentEscapableStructure, escapeTarget;
var init_escapability = __esm({
  "convert/template/src/js/escapability.js"() {
    "use strict";
    init_cue_selector();
    init_reader_actions();
    init_narration_position();
    init_caption_mode();
    init_skippability();
    init_dom_utils();
    init_structure_sounds();
    init_keyboard_shortcuts();
    init_notes_in_place();
    init_speech_player();
    ESCAPABLE_STRUCTURE_RULES = [
      // An equation narration reads on its own (user, 2026-11-11). MathML keeps its tag name lowercase
      // in an HTML page. webbook-equation: a numbered display equation (plan 24).
      { classes: ["webbook-equation"], tags: ["math"], label: "equation" },
      { classes: ["epubtype_table"], tags: ["TABLE"], label: "table" },
      { classes: ["epubtype_list"], tags: ["OL", "UL"], label: "list" },
      { classes: ["epubtype_figure"], tags: ["FIGURE"], label: "figure" },
      { classes: ["epubtype_sidebar"], tags: [], label: "sidebar" },
      { classes: ["epubtype_footnote"], tags: [], roles: ["doc-footnote"], label: "note" },
      { classes: ["epubtype_endnote"], tags: [], roles: ["doc-endnote"], label: "note" },
      { classes: ["epubtype_note"], tags: [], label: "note" }
    ];
    NOTES_SECTION_SELECTOR3 = '.epubtype_endnotes, [role="doc-endnotes"]';
    currentEscapableStructure = null;
    escapeTarget = null;
  }
});

// convert/template/src/js/skippability.js
function skipping({ key, skipByDefault }) {
  let stored = null;
  try {
    stored = localStorage.getItem(key);
  } catch {
  }
  return stored === null ? Boolean(skipByDefault) : stored === "true";
}
function canPlay(elm) {
  if (elm.closest("[hidden], .webbook-style-hidden")) return false;
  if (elm.closest(".webbook-style-invisible, .webbook-style-visible")?.classList.contains("webbook-style-invisible")) return false;
  if (playableExceptionId && elm.closest(`[id="${CSS.escape(playableExceptionId)}"]`)) return true;
  for (const rule of SKIPPABLE_STRUCTURE_RULES) {
    if (findClosestWithAnyClass(elm, rule.classes)) return !skipping(rule);
  }
  return true;
}
function allowPlaybackOf(id) {
  playableExceptionId = id || "";
}
function clearPlaybackException() {
  playableExceptionId = "";
}
function allNarrationSkipped(track) {
  const cues = Array.from(track?.cues || []);
  return cues.length > 0 && cues.every((cue) => {
    const elm = elmForCue(cue);
    return elm && !canPlay(elm);
  });
}
function findNextPlayableCue(cues, fromIdx) {
  for (let i = fromIdx + 1; i < cues.length; i++) {
    const elm = elmForCue(cues[i]);
    if (!elm || canPlay(elm)) return cues[i];
  }
  return null;
}
function skipCue(audio2, track, fromIdx, cue) {
  const nextCue = findNextPlayableCue(Array.from(track.cues), fromIdx);
  if (nextCue) {
    skipSeekIgnoreUntil = nextCue.startTime + SKIP_UNMUTE_BEFORE_TARGET_SECONDS;
    skipMuteUntil = Math.max(0, nextCue.startTime - SKIP_UNMUTE_BEFORE_TARGET_SECONDS);
    if (!audio2.muted) {
      audio2.dataset.webbookMutedForSkip = "true";
      audio2.muted = true;
    }
    keepSoundsForSeek();
    audio2.currentTime = Math.max(0, nextCue.startTime - SKIP_SEEK_PREROLL_SECONDS);
    audio2.addEventListener("seeked", () => scheduleUnmute(audio2), { once: true });
  } else {
    skipSeekIgnoreUntil = 0;
    skipMuteUntil = 0;
    if (allNarrationSkipped(track)) {
      cancelSkipPreroll(audio2);
      audio2.pause();
      hideEscape();
      return;
    }
    keepSoundsForSeek();
    audio2.currentTime = Math.min(cue.endTime, audio2.duration || cue.endTime);
  }
  hideEscape();
}
function restoreSkipMute(audio2) {
  if (!skipMuteUntil || audio2.currentTime < skipMuteUntil) return;
  clearSkipMute(audio2);
}
function cancelSkipPreroll(audio2) {
  skipSeekIgnoreUntil = 0;
  skipMuteUntil = 0;
  clearSkipMute(audio2);
}
function scheduleUnmute(audio2) {
  clearTimeout(unmuteTimer);
  if (!skipMuteUntil) return;
  const left = (skipMuteUntil + SKIP_UNMUTE_BEFORE_TARGET_SECONDS - 0.01 - audio2.currentTime) / (audio2.playbackRate || 1);
  unmuteTimer = setTimeout(() => clearSkipMute(audio2), Math.max(0, left * 1e3));
}
function clearSkipMute(audio2) {
  clearTimeout(unmuteTimer);
  skipMuteUntil = 0;
  if (audio2.dataset.webbookMutedForSkip === "true") {
    audio2.muted = false;
    delete audio2.dataset.webbookMutedForSkip;
  }
}
function findClosestWithAnyClass(elm, classes) {
  const main = document.querySelector("main");
  let node = elm;
  while (node && node !== main) {
    if (classes.some((c) => node.classList.contains(c))) return node;
    node = node.parentElement;
  }
  return null;
}
function handleCuePlayability(elm, audio2, track, activeCueIdx, cue) {
  clearTimeout(skipAheadTimer);
  if (!canPlay(elm)) {
    if (audio2.currentTime >= skipSeekIgnoreUntil) skipCue(audio2, track, activeCueIdx, cue);
    return false;
  }
  skipSeekIgnoreUntil = 0;
  scheduleSkipAhead(audio2, track, activeCueIdx, cue);
  return true;
}
function scheduleSkipAhead(audio2, track, activeCueIdx, cue) {
  const cues = track.cues;
  const next = cues?.[activeCueIdx + 1];
  const nextElm = next ? elmForCue(next) : null;
  if (!nextElm || canPlay(nextElm)) return;
  const check = () => {
    if (audio2.paused || track !== (audio2.querySelector("track")?.track ?? track)) return;
    const time = audio2.currentTime;
    if (time < cue.startTime - 0.05 || time > cue.endTime + 0.25) return;
    const left2 = (cue.endTime - time) / (audio2.playbackRate || 1);
    if (left2 > SKIP_AHEAD_MARGIN_SECONDS + 0.01) {
      skipAheadTimer = setTimeout(check, Math.max(10, (left2 - SKIP_AHEAD_MARGIN_SECONDS) * 1e3));
      return;
    }
    skipCue(audio2, track, activeCueIdx, cue);
  };
  const left = (cue.endTime - audio2.currentTime) / (audio2.playbackRate || 1);
  skipAheadTimer = setTimeout(check, Math.max(0, (left - SKIP_AHEAD_MARGIN_SECONDS) * 1e3));
}
function initSkippability() {
  for (const { key, id } of SKIPPABLE_STRUCTURE_RULES) {
    const toggle = document.querySelector(`#${id}`);
    if (!toggle) continue;
    const label = document.querySelector(`label[for="${id}"]`);
    if (label) label.textContent = id.includes("pagebreak") ? "Page numbers" : id.includes("footnote") ? "Notes" : "Sidebars";
    toggle.checked = skipping(SKIPPABLE_STRUCTURE_RULES.find((rule) => rule.key === key));
    toggle.addEventListener("change", () => {
      localStorage.setItem(key, toggle.checked);
      document.dispatchEvent(new document.defaultView.Event("webbook:skippabilitychange"));
      if (captionModeEnabled) showCaptionForCurrentState();
    });
  }
}
var SKIP_SEEK_PREROLL_SECONDS, SKIP_UNMUTE_BEFORE_TARGET_SECONDS, SKIPPABLE_STRUCTURE_RULES, skipSeekIgnoreUntil, skipMuteUntil, playableExceptionId, unmuteTimer, skipAheadTimer, SKIP_AHEAD_MARGIN_SECONDS;
var init_skippability = __esm({
  "convert/template/src/js/skippability.js"() {
    "use strict";
    init_cue_selector();
    init_escapability();
    init_caption_mode();
    init_structure_sounds();
    SKIP_SEEK_PREROLL_SECONDS = 0.2;
    SKIP_UNMUTE_BEFORE_TARGET_SECONDS = 0.05;
    SKIPPABLE_STRUCTURE_RULES = [
      { classes: ["epubtype_pagebreak"], key: "webbook-skip-pagebreak", id: "webbook-skip-pagebreak-toggle" },
      // All notes in one setting (user, 2026-11-10): the generic note type (epub:type="note") is
      // rare (one note in 52 EPUBs surveyed) and reads to a reader as the same thing
      { classes: ["epubtype_footnote", "epubtype_endnote", "epubtype_endnotes", "epubtype_note"], key: "webbook-skip-footnote", id: "webbook-skip-footnote-toggle", skipByDefault: true },
      { classes: ["epubtype_sidebar"], key: "webbook-skip-sidebar", id: "webbook-skip-sidebar-toggle" }
    ];
    skipSeekIgnoreUntil = 0;
    skipMuteUntil = 0;
    playableExceptionId = "";
    unmuteTimer = 0;
    skipAheadTimer = 0;
    SKIP_AHEAD_MARGIN_SECONDS = 0.03;
  }
});

// convert/template/src/js/page-entry.js
function consumePageEntry() {
  if (pageEntry === void 0) {
    const entry = localStorage.getItem(PAGE_ENTRY_STORAGE_KEY);
    localStorage.removeItem(PAGE_ENTRY_STORAGE_KEY);
    pageEntry = entry === "first" || entry === "last" ? entry : null;
  }
  return pageEntry;
}
function resetPageEntry() {
  pageEntry = void 0;
}
function adjacentPageLink(delta) {
  return document.querySelector(`#webbook-spine-nav a[rel=${delta > 0 ? "next" : "prev"}][href]`);
}
function initPageActions() {
  for (const [id, label, delta, code] of [
    ["previous-page", "Previous page", -1, "BracketLeft"],
    ["next-page", "Next page", 1, "BracketRight"]
  ]) {
    registerAction({
      id,
      label,
      group: "Navigation",
      defaultKeys: [{ code, shift: true }],
      run: () => adjacentPageLink(delta)?.click(),
      isAvailable: () => Boolean(adjacentPageLink(delta))
    });
  }
  registerAction({
    id: "contents-page",
    label: "Contents page",
    group: "Navigation",
    defaultKeys: [{ code: "KeyH", alt: true, shift: true }],
    run: () => {
      window.location.href = new URL("toc.html", window.location.href).href;
    },
    isAvailable: () => !isContentsPage()
  });
}
function stepAcrossPageBoundary(delta) {
  const link = adjacentPageLink(delta);
  if (!link) return false;
  localStorage.setItem(PAGE_ENTRY_STORAGE_KEY, delta > 0 ? "first" : "last");
  const audio2 = pageAudio();
  if (audio2 && !audio2.paused && !audio2.ended) {
    requestAutoplayForLink(link);
  } else {
    clearAutoplayRequest();
  }
  link.click();
  return true;
}
var PAGE_ENTRY_STORAGE_KEY, pageEntry;
var init_page_entry = __esm({
  "convert/template/src/js/page-entry.js"() {
    "use strict";
    init_autoplay();
    init_reader_actions();
    init_dom_utils();
    PAGE_ENTRY_STORAGE_KEY = "webbook-caption-entry";
  }
});

// convert/template/src/js/caption-mode.js
function initCaptionMode() {
  ensureCaptionView();
  const toggle = document.querySelector("#webbook-caption-mode-toggle");
  captionModeEnabled = localStorage.getItem(CAPTION_STORAGE_KEY) === "true";
  captionBoundaryEntry = consumePageEntry();
  if (toggle) {
    toggle.checked = captionModeEnabled;
    toggle.addEventListener("change", () => setCaptionMode(toggle.checked));
  }
  setCaptionMode(captionModeEnabled, { persist: false });
  document.addEventListener("keydown", handleCaptionKeydown);
  registerAction({
    id: "toggle-caption-mode",
    label: "Caption mode on or off",
    group: "Reading",
    defaultKeys: [{ code: "Backslash", shift: true }],
    isAvailable: () => Boolean(toggle && !toggle.disabled),
    run: () => {
      toggle.click();
      announceReaderAction(`Caption mode ${toggle.checked ? "on" : "off"}.`);
    }
  });
}
function startCaptionModeForPage() {
  captionItems = [];
  captionIndex = -1;
  captionBoundaryEntry = consumePageEntry();
  if (!captionModeEnabled) return;
  refreshCaptionItems();
  showCaptionForCurrentState();
}
function ensureCaptionView() {
  if (captionView) return;
  captionView = document.createElement("section");
  captionView.id = "webbook-caption-view";
  captionView.className = "webbook";
  captionView.setAttribute("aria-label", "Caption mode");
  captionView.hidden = true;
  captionText = document.createElement("p");
  captionText.id = "webbook-caption-text";
  captionText.setAttribute("role", "status");
  captionText.setAttribute("aria-live", "polite");
  captionView.append(captionText);
  document.body.append(captionView);
}
function setCaptionMode(enabled5, options = {}) {
  captionModeEnabled = enabled5;
  if (options.persist !== false) {
    localStorage.setItem(CAPTION_STORAGE_KEY, String(enabled5));
  }
  document.documentElement.classList.toggle("webbook-caption-mode", enabled5);
  document.body.classList.toggle("webbook-caption-mode", enabled5);
  const main = document.querySelector("main");
  if (main) {
    if (enabled5) main.setAttribute("aria-hidden", "true");
    else main.removeAttribute("aria-hidden");
  }
  if (captionView) captionView.hidden = !enabled5;
  document.dispatchEvent(new document.defaultView.Event("webbook:captionmodechange"));
  if (enabled5) {
    refreshCaptionItems();
    showCaptionForCurrentState();
  } else {
    captionBoundaryEntry = null;
    clearCaption();
  }
}
function clearCaption() {
  if (captionText) captionText.textContent = "";
}
function getReaderAudio() {
  return pageAudio();
}
function hasUsableAudio(audio2) {
  return Boolean(audio2 && (audio2.getAttribute("src") || audio2.currentSrc || audio2.querySelector("source[src]")));
}
function getReaderTextTrack(audio2 = getReaderAudio()) {
  return audio2?.textTracks?.[0] || audio2?.querySelector("track")?.track || null;
}
function refreshCaptionItems() {
  const trackItems = captionItemsForTrack(getReaderTextTrack());
  captionItems = trackItems.length ? trackItems : collectManualCaptionItems();
  if (captionIndex >= captionItems.length) captionIndex = captionItems.length - 1;
}
function refreshCaptionItemsFromTrack(track) {
  const trackItems = captionItemsForTrack(track);
  if (!trackItems.length) return;
  captionItems = trackItems;
  if (captionIndex >= captionItems.length) captionIndex = captionItems.length - 1;
  if (captionModeEnabled) showCaptionForCurrentState();
}
function captionItemsForTrack(track) {
  if (!track?.cues?.length) return [];
  return Array.from(track.cues).map((cue) => {
    const elm = elmForCue(cue);
    return elm ? { elm, cue } : null;
  }).filter(Boolean);
}
function collectManualCaptionItems() {
  const main = document.querySelector("main");
  if (!main) return [];
  return Array.from(main.querySelectorAll(CAPTION_CANDIDATE_SELECTOR)).filter((elm) => !elm.closest("[hidden]") && Boolean(captionTextForElement(elm))).map((elm) => ({ elm }));
}
function isNoteReference(reference) {
  if (reference.matches('.epubtype_noteref, [role~="doc-noteref"]')) return true;
  try {
    const url = new URL(reference.getAttribute("href"), window.location.href);
    const here = new URL(window.location.href);
    if (!url.hash || url.origin !== here.origin || url.pathname !== here.pathname) return false;
    return Boolean(document.getElementById(decodeURIComponent(url.hash.slice(1)))?.closest(NOTE_TARGET_SELECTOR));
  } catch {
    return false;
  }
}
function captionContentForElement(elm) {
  const content = document.createDocumentFragment();
  function append(source2, target, superscript = false) {
    if (source2.nodeType === 3) {
      target.append(document.createTextNode(source2.textContent.replace(/\s+/g, " ")));
      return;
    }
    if (source2.nodeType !== 1 || source2.matches("script, style, template")) return;
    const reference = source2.matches(NOTE_REFERENCE_SELECTOR) && isNoteReference(source2);
    if (!superscript && (source2.tagName === "SUP" || reference)) {
      const sup = document.createElement("sup");
      target.append(sup);
      for (const child of source2.childNodes) append(child, sup, true);
    } else {
      for (const child of source2.childNodes) append(child, target, superscript);
    }
  }
  const enclosing = elm.closest(NOTE_REFERENCE_SELECTOR);
  if (enclosing && isNoteReference(enclosing) && elm.tagName !== "SUP") {
    const sup = document.createElement("sup");
    content.append(sup);
    append(elm, sup, true);
  } else append(elm, content);
  if (!content.textContent.trim() || elm.classList.contains("epubtype_pagebreak")) {
    content.replaceChildren(document.createTextNode(captionTextForElement(elm)));
  }
  return content;
}
function captionTextForElement(elm) {
  if (elm.classList.contains("epubtype_pagebreak")) {
    const label = elm.getAttribute("aria-label");
    if (label) return label.trim();
  }
  const text = (elm.textContent || "").replace(/\s+/g, " ").trim();
  if (text) return text;
  const images = elm.tagName === "IMG" ? [elm] : Array.from(elm.querySelectorAll("img"));
  return images.map((img) => (img.getAttribute("alt") || "").trim()).filter(Boolean).join(" ");
}
function playableCaptionItems() {
  return captionItems.filter((item) => item.elm && canPlay(item.elm) && Boolean(captionTextForElement(item.elm)));
}
function showCaptionForCurrentState() {
  if (!captionModeEnabled) return;
  if (!captionItems.length) refreshCaptionItems();
  if (showCaptionForBoundaryEntry()) return;
  const currentCueItem = findCaptionItemAtCurrentTime();
  if (currentCueItem) {
    showCaptionItem(currentCueItem);
    return;
  }
  const currentItem = captionItems[captionIndex];
  if (currentItem && canPlay(currentItem.elm)) {
    showCaptionItem(currentItem);
    return;
  }
  const nextIndex = captionIndex >= 0 ? findNextCaptionIndex(captionIndex, 1) : -1;
  if (nextIndex >= 0) {
    showCaptionItem(captionItems[nextIndex]);
    return;
  }
  showCaptionItem(playableCaptionItems()[0] || null);
}
function showCaptionForBoundaryEntry() {
  if (!captionBoundaryEntry) return false;
  const visibleItems = playableCaptionItems();
  const item = captionBoundaryEntry === "last" ? visibleItems[visibleItems.length - 1] : visibleItems[0];
  if (!item) return false;
  showCaptionItem(item);
  syncAudioToCaptionItem(item);
  if (item.cue || !hasPendingCaptionTrack()) captionBoundaryEntry = null;
  return true;
}
function hasPendingCaptionTrack() {
  const audio2 = getReaderAudio();
  const trackEl2 = audio2?.querySelector("track");
  const readyState = typeof trackEl2?.readyState === "number" ? trackEl2.readyState : 0;
  return hasUsableAudio(audio2) && Boolean(trackEl2) && !captionItems.some((item) => item.cue) && readyState < 2;
}
function findCaptionItemAtCurrentTime() {
  const audio2 = getReaderAudio();
  if (!hasUsableAudio(audio2)) return null;
  const activeItem = captionItems.find(
    (item) => item.cue && canPlay(item.elm) && item.cue.startTime <= audio2.currentTime && item.cue.endTime > audio2.currentTime
  );
  if (activeItem) return activeItem;
  return captionItems.find(
    (item) => item.cue && canPlay(item.elm) && item.cue.startTime > audio2.currentTime
  ) || null;
}
function showCaptionForCue(cue, track) {
  if (!captionModeEnabled) return;
  if (!captionItems.some((item2) => item2.cue === cue)) refreshCaptionItemsFromTrack(track);
  const item = captionItems.find((item2) => item2.cue === cue);
  if (item && canPlay(item.elm)) showCaptionItem(item);
}
function showCaptionItem(item) {
  if (!captionModeEnabled || !captionText) return;
  if (!item) {
    clearCaption();
    return;
  }
  captionIndex = captionItems.indexOf(item);
  captionText.replaceChildren(captionContentForElement(item.elm));
}
function handleCaptionKeydown(e) {
  if (!captionModeEnabled || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)) return;
  if (e.target.closest?.('input, select, textarea, [contenteditable="true"], [contenteditable=""]') || isAnyPopoverOpen()) return;
  e.preventDefault();
  const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
  stepPhrase(delta);
}
function canStepCaption(delta) {
  if (!captionModeEnabled) return false;
  if (!captionItems.length) refreshCaptionItems();
  return findNextCaptionIndex(captionIndex, delta) >= 0 || Boolean(adjacentPageLink(delta));
}
function stepCaption(delta) {
  if (!captionModeEnabled) return false;
  if (!captionItems.length) refreshCaptionItems();
  const nextIndex = findNextCaptionIndex(captionIndex, delta);
  if (nextIndex < 0) {
    return stepAcrossPageBoundary(delta);
  }
  const item = captionItems[nextIndex];
  syncAudioToCaptionItem(item);
  highlightElm(item.elm);
  showCaptionItem(item);
  return true;
}
function syncAudioToCaptionItem(item) {
  const audio2 = getReaderAudio();
  if (item?.cue && hasUsableAudio(audio2)) {
    cancelSkipPreroll(audio2);
    audio2.currentTime = item.cue.startTime;
  }
}
function findNextCaptionIndex(fromIndex, delta) {
  let index = fromIndex < 0 ? delta > 0 ? -1 : 0 : fromIndex;
  while (true) {
    index += delta;
    if (index < 0 || index >= captionItems.length) return -1;
    if (canPlay(captionItems[index].elm)) return index;
  }
}
function currentCaptionElement() {
  if (!captionModeEnabled) return null;
  const elm = captionItems[captionIndex]?.elm;
  return elm?.isConnected ? elm : null;
}
var CAPTION_STORAGE_KEY, CAPTION_CANDIDATE_SELECTOR, captionModeEnabled, captionBoundaryEntry, captionItems, captionIndex, captionView, captionText, NOTE_REFERENCE_SELECTOR, NOTE_TARGET_SELECTOR;
var init_caption_mode = __esm({
  "convert/template/src/js/caption-mode.js"() {
    "use strict";
    init_cue_selector();
    init_skippability();
    init_narration_position();
    init_page_entry();
    init_player();
    init_dom_utils();
    init_reader_actions();
    CAPTION_STORAGE_KEY = "webbook-caption-mode";
    CAPTION_CANDIDATE_SELECTOR = "h1, h2, h3, h4, h5, h6, p, li, blockquote, figcaption, caption, th, td, .epubtype_pagebreak";
    captionModeEnabled = false;
    captionBoundaryEntry = null;
    captionItems = [];
    captionIndex = -1;
    captionView = null;
    captionText = null;
    NOTE_REFERENCE_SELECTOR = '.epubtype_noteref, [role~="doc-noteref"], a[href]';
    NOTE_TARGET_SELECTOR = '.epubtype_footnote, .epubtype_endnote, .epubtype_note, [role="doc-footnote"], [role="doc-endnote"]';
  }
});

// convert/template/src/js/continue-playing.js
function playOrOfferToContinue(audio2) {
  audio2.play().catch((error2) => {
    if (error2?.name === "NotAllowedError") showContinueButton(audio2);
  });
}
function showContinueButton(audio2) {
  if (continueButton) return;
  continueButton = document.createElement("button");
  continueButton.type = "button";
  continueButton.id = "webbook-continue-playing";
  continueButton.className = "webbook";
  continueButton.textContent = "Continue playing";
  continueButton.addEventListener("click", () => {
    audio2.play().catch(() => {
    });
  });
  document.body.append(continueButton);
  const remove2 = () => {
    continueButton?.remove();
    continueButton = null;
    audio2.removeEventListener("play", remove2);
    document.removeEventListener("keydown", dismissOnEscape);
  };
  const dismissOnEscape = (e) => {
    if (e.key === "Escape") remove2();
  };
  audio2.addEventListener("play", remove2);
  document.addEventListener("keydown", dismissOnEscape);
  continueButton.focus({ preventScroll: true });
}
var continueButton;
var init_continue_playing = __esm({
  "convert/template/src/js/continue-playing.js"() {
    "use strict";
    continueButton = null;
  }
});

// convert/template/src/js/book-timeline.js
function initBookTimeline(context2) {
  ui = context2.ui;
  player = context2;
  requestBookAudioMap();
  document.addEventListener("webbook:pagechange", requestBookAudioMap);
}
function requestBookAudioMap() {
  const audio2 = document.querySelector("#webbook-toolbar audio");
  const narrated = Boolean(audio2 && (audio2.getAttribute("src") || audio2.querySelector("source[src]")));
  if (audioMapRequested || !narrated || isContentsPage()) return;
  audioMapRequested = true;
  loadBookAudioMap();
}
function hasBookTimeline() {
  return Boolean(bookAudioMap);
}
function resetBookTimeline() {
  if (!ui.seekRange || !bookAudioMap) return;
  ui.seekRange.max = bookAudioMap.duration;
  ui.seekRange.step = "any";
  updateBookTimeline(true);
}
function canAnnounceTimeLeft() {
  return Boolean(bookAudioMap && currentAudioMapPage() && player.getAudio());
}
function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}
function formatBookTime(secs) {
  const total = Math.max(0, Math.floor(secs));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total % 3600 / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return bookAudioMap?.duration >= 3600 ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${Math.floor(total / 60)}:${seconds}`;
}
async function loadBookAudioMap() {
  try {
    const response = await fetch(new URL("audio-map.json", window.location.href), { credentials: "same-origin" });
    if (!response.ok) return;
    const data = await response.json();
    if (data?.version !== 1 || !(data.duration > 0) || !Array.isArray(data.pages) || !Array.isArray(data.chapters)) return;
    bookAudioMap = data;
    player.onReady();
  } catch {
  }
}
function enhanceBookTimeline() {
  if (!ui.seekRange || ui.timelineWrapper) return;
  initTimeDisplayToggle();
  const wrapper = document.createElement("div");
  wrapper.id = "webbook-book-timeline";
  ui.seekRange.before(wrapper);
  wrapper.append(ui.seekRange);
  const label = document.createElement("span");
  label.id = "webbook-timeline-label";
  label.hidden = true;
  wrapper.append(label);
  ui.timelineWrapper = wrapper;
  ui.timelineLabel = label;
  wrapper.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    ui.timelineHovered = true;
    const rect = ui.seekRange.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    showTimelineLabel(ratio * bookAudioMap.duration, ratio * 100);
  });
  wrapper.addEventListener("pointerleave", () => {
    ui.timelineHovered = false;
    if (!timelineLabelWanted()) hideTimelineLabel();
  });
  ui.seekRange.addEventListener("pointerup", (event) => {
    if (event.pointerType === "touch") setTimeout(() => {
      if (!ui.seeking) hideTimelineLabel();
    }, 0);
  });
  ui.seekRange.addEventListener("focus", () => showTimelineValue(Number(ui.seekRange.value)));
  ui.seekRange.addEventListener("blur", () => {
    setTimeout(() => {
      if (!wrapper.matches(":hover") && !ui.seeking) hideTimelineLabel();
    }, 0);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !label.hidden) hideTimelineLabel();
  });
}
function updateBookTimeline(forceSpoken = false) {
  const audio2 = player.getAudio();
  if (!ui.seekRange || !player.getAudio() || !bookAudioMap) return;
  const page2 = currentAudioMapPage();
  const time = Math.max(0, Math.min(bookAudioMap.duration, (page2?.start ?? 0) + player.getAudio().currentTime));
  ui.seekRange.value = time;
  updateTimeDisplay(time);
  const second = Math.floor(time);
  if (forceSpoken || second !== lastSpokenBookSecond) {
    setBookSeekValueText(time);
    lastSpokenBookSecond = second;
  }
  if (document.activeElement === ui.seekRange && ui.timelineLabel && !ui.timelineLabel.hidden) showTimelineValue(time);
}
function timelineLabelWanted() {
  return Boolean(ui.seeking || ui.timelineHovered || ui.seekRange?.matches(":focus-visible"));
}
function currentAudioMapPage() {
  const filename = window.location.pathname.split("/").pop() || "index.html";
  return bookAudioMap?.pages.find((page2) => page2.href === filename);
}
function bookTimelineStatus() {
  const audio2 = player.getAudio();
  const page2 = currentAudioMapPage();
  if (!bookAudioMap || !audio2 || !page2) return null;
  const time = Math.max(0, Math.min(bookAudioMap.duration, page2.start + audio2.currentTime));
  const left = timeLeftAt(time);
  return { time, duration: bookAudioMap.duration, timeLeft: left.book };
}
function pageForBookTime(time) {
  const narrated = bookAudioMap.pages.filter((page2) => page2.duration > 0);
  return narrated.find((page2) => time < page2.start + page2.duration) || narrated.at(-1) || null;
}
function chapterForBookTime(time) {
  let chapter = null;
  for (const candidate of bookAudioMap.chapters) {
    if (candidate.time > time) break;
    chapter = candidate;
  }
  return chapter;
}
function bookTimeDestination(time) {
  if (!bookAudioMap) return null;
  const target = Math.max(0, Math.min(bookAudioMap.duration, Number(time) || 0));
  const page2 = pageForBookTime(target);
  const chapter = chapterForBookTime(target);
  return page2 ? { href: page2.href, title: chapter?.title || page2.title, samePage: currentAudioMapPage()?.href === page2.href } : null;
}
function setBookSeekValueText(time) {
  if (!ui.seekRange) return;
  const chapter = chapterForBookTime(time);
  const page2 = pageForBookTime(time);
  const title = chapter?.title || page2?.title || "Book";
  const chapterTime = Math.max(0, time - (chapter?.time ?? page2?.start ?? 0));
  ui.seekRange.setAttribute(
    "aria-valuetext",
    `${title}, ${formatTime(chapterTime)}. ${formatBookTime(time)} of ${formatBookTime(bookAudioMap.duration)}`
  );
}
function showTimelineValue(time) {
  if (timelineLabelWanted()) showTimelineLabel(time, time / bookAudioMap.duration * 100);
  setBookSeekValueText(time);
  updateTimeDisplay(time);
}
function initTimeDisplayToggle() {
  if (!ui.timeDisplay || ui.timeToggle) return;
  let mode = "elapsed";
  try {
    const stored = localStorage.getItem(TIME_DISPLAY_STORAGE_KEY);
    if (TIME_DISPLAY_MODES.includes(stored)) mode = stored;
  } catch {
  }
  ui.timeDisplayMode = mode;
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.id = "webbook-time-mode";
  ui.timeDisplay.replaceWith(toggle);
  toggle.append(ui.timeDisplay);
  ui.timeDisplay.removeAttribute("aria-hidden");
  toggle.addEventListener("click", () => {
    const index = TIME_DISPLAY_MODES.indexOf(ui.timeDisplayMode);
    ui.timeDisplayMode = TIME_DISPLAY_MODES[(index + 1) % TIME_DISPLAY_MODES.length];
    try {
      localStorage.setItem(TIME_DISPLAY_STORAGE_KEY, ui.timeDisplayMode);
    } catch {
    }
    updateBookTimeline(true);
  });
  const hint = "Switches between elapsed time, time left in the chapter and time left in the book";
  toggle.setAttribute("aria-description", hint);
  toggle.title = hint;
  ui.timeToggle = toggle;
}
function timeLeftAt(bookTime) {
  const page2 = pageForBookTime(bookTime);
  const pageTime = Math.max(0, bookTime - (page2?.start ?? 0));
  const rate = player.getAudio()?.playbackRate > 0 ? player.getAudio().playbackRate : 1;
  const chapter = Math.max(0, (page2?.duration ?? 0) - pageTime) / rate;
  const book = Math.max(0, bookAudioMap.duration - bookTime) / rate;
  const pageIndex = bookAudioMap.pages.indexOf(page2);
  const hasUnnarratedPagesAfter = bookAudioMap.pages.slice(pageIndex + 1).some((candidate) => candidate.duration === 0);
  return { chapter, book, hasUnnarratedPagesAfter };
}
function formatRemainingTime(seconds) {
  return formatBookTime(Math.ceil(Math.max(0, seconds)));
}
function spokenTimeLeft(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  if (total < 60) return `${total} ${total === 1 ? "second" : "seconds"}`;
  const minutes = Math.ceil(total / 60);
  if (minutes < 60) return `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return `${hours} ${hours === 1 ? "hour" : "hours"}${remainder ? ` ${remainder} ${remainder === 1 ? "minute" : "minutes"}` : ""}`;
}
function updateTimeDisplay(bookTime) {
  if (!ui.timeDisplay || !bookAudioMap) return;
  const left = timeLeftAt(bookTime);
  if (ui.timeDisplayMode === "chapter") {
    ui.timeDisplay.textContent = `Remaining in chapter: ${formatRemainingTime(left.chapter)}`;
  } else if (ui.timeDisplayMode === "book") {
    ui.timeDisplay.textContent = `${left.hasUnnarratedPagesAfter ? "Left in book audio" : "Left in book"}: ${formatRemainingTime(left.book)}`;
  } else {
    ui.timeDisplay.textContent = `Elapsed: ${formatBookTime(bookTime)}`;
  }
}
function announceTimeLeft() {
  if (!bookAudioMap || !player.getAudio()) return;
  const page2 = currentAudioMapPage();
  const left = timeLeftAt((page2?.start ?? 0) + player.getAudio().currentTime);
  const bookKind = left.hasUnnarratedPagesAfter ? " of narrated time" : "";
  announceReaderAction(`${spokenTimeLeft(left.chapter)} left in this chapter, ${spokenTimeLeft(left.book)}${bookKind} left in the book.`);
}
function showTimelineLabel(time, position) {
  if (!ui.timelineLabel) return;
  const chapter = chapterForBookTime(time);
  const page2 = pageForBookTime(time);
  ui.timelineLabel.textContent = `${chapter?.title || page2?.title || "Book"} \u2014 ${formatBookTime(time)}`;
  ui.timelineLabel.hidden = false;
  const wrapperWidth = ui.timelineWrapper.clientWidth;
  const halfLabel = ui.timelineLabel.offsetWidth / 2;
  const trackStart = ui.seekRange.offsetLeft;
  const desired = trackStart + ui.seekRange.offsetWidth * Math.max(0, Math.min(100, position)) / 100;
  ui.timelineLabel.style.insetInlineStart = `${Math.max(halfLabel, Math.min(wrapperWidth - halfLabel, desired))}px`;
}
function hideTimelineLabel() {
  if (ui.timelineLabel) ui.timelineLabel.hidden = true;
}
function handleBookTimelineKeydown(event) {
  if (!bookAudioMap || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const current = currentAudioMapPage();
  const position = (current?.start ?? 0) + (player.getAudio()?.currentTime ?? 0);
  let target;
  if (event.key === "ArrowLeft") target = position - 10;
  else if (event.key === "ArrowRight") target = position + 10;
  else if (event.key === "ArrowDown") target = position - ASSISTIVE_STEP;
  else if (event.key === "ArrowUp") target = position + ASSISTIVE_STEP;
  else if (event.key === "Home") target = 0;
  else if (event.key === "End") target = bookAudioMap.duration;
  else if (event.key === "PageUp") {
    target = [...bookAudioMap.chapters].reverse().find((chapter) => chapter.time < position - 0.01)?.time ?? 0;
  } else if (event.key === "PageDown") {
    target = bookAudioMap.chapters.find((chapter) => chapter.time > position + 0.01)?.time ?? bookAudioMap.duration;
  } else return;
  event.preventDefault();
  seekBookTime(target, Boolean(player.getAudio() && !player.getAudio().paused && !player.getAudio().ended));
}
function stepFromAssistiveTechnology() {
  const current = currentAudioMapPage();
  const position = (current?.start ?? 0) + (player.getAudio()?.currentTime ?? 0);
  const requested = Number(ui.seekRange.value);
  if (requested === position) return;
  const target = position + Math.sign(requested - position) * ASSISTIVE_STEP;
  seekBookTime(target, Boolean(player.getAudio() && !player.getAudio().paused && !player.getAudio().ended));
}
function seekBookTime(time, autoplay) {
  if (!bookAudioMap) return;
  const target = Math.max(0, Math.min(bookAudioMap.duration, time));
  const page2 = pageForBookTime(target);
  if (!page2) return;
  const pageTime = Math.max(0, Math.min(page2.duration, target - page2.start));
  showTimelineValue(target);
  const current = currentAudioMapPage();
  if (current?.href === page2.href) {
    cancelSkipPreroll(player.getAudio());
    player.getAudio().currentTime = pageTime;
    player.updatePhraseButtons();
    return Promise.resolve();
  }
  return Promise.resolve().then(() => (init_in_place_navigation(), in_place_navigation_exports)).then(({ navigateTo: navigateTo2 }) => {
    return navigateTo2(page2.href, { audioTime: pageTime, autoplay, moveFocus: false });
  });
}
var TIME_DISPLAY_STORAGE_KEY, TIME_DISPLAY_MODES, ASSISTIVE_STEP, bookAudioMap, lastSpokenBookSecond, ui, player, audioMapRequested;
var init_book_timeline = __esm({
  "convert/template/src/js/book-timeline.js"() {
    "use strict";
    init_skippability();
    init_reader_actions();
    init_dom_utils();
    TIME_DISPLAY_STORAGE_KEY = "webbook-time-display";
    TIME_DISPLAY_MODES = ["elapsed", "chapter", "book"];
    ASSISTIVE_STEP = 30;
    bookAudioMap = null;
    lastSpokenBookSecond = -1;
    ui = {};
    player = { getAudio: () => null, updatePhraseButtons: () => {
    }, onReady: () => {
    } };
    audioMapRequested = false;
  }
});

// convert/template/src/js/contents-autoplay.js
function enabled2() {
  try {
    return localStorage.getItem(STORAGE_KEY2) === "true";
  } catch {
    return false;
  }
}
function initContentsAutoplay() {
  const row = document.createElement("div");
  const label = document.createElement("label");
  label.htmlFor = TOGGLE_ID;
  label.textContent = "Start reading when going to a contents entry";
  const toggle = document.createElement("input");
  toggle.type = "checkbox";
  toggle.id = TOGGLE_ID;
  toggle.checked = enabled2();
  toggle.addEventListener("change", () => {
    try {
      localStorage.setItem(STORAGE_KEY2, String(toggle.checked));
    } catch {
    }
  });
  row.append(label, toggle);
  appendSetting("narration", row);
}
function startsReadingFrom(link) {
  if (!enabled2() || !link) return false;
  return Boolean(link.closest("#webbook-toc-nav") || isContentsPage() && link.closest("main"));
}
var STORAGE_KEY2, TOGGLE_ID;
var init_contents_autoplay = __esm({
  "convert/template/src/js/contents-autoplay.js"() {
    "use strict";
    init_settings_sections();
    init_dom_utils();
    STORAGE_KEY2 = "webbook-contents-autoplay";
    TOGGLE_ID = "webbook-contents-autoplay-toggle";
  }
});

// convert/template/src/js/narration-loading.js
function reportFailure(retry) {
  initReaderActionStatus();
  announceReaderAction(MESSAGE, { action: { label: "Try again", run: retry } });
}
function watchNarrationLoading(audio2) {
  audio2.addEventListener("error", failed);
  if (audio2.error) failed();
  function failed() {
    if (!audio2.error || audio2.error.code === MediaError.MEDIA_ERR_ABORTED) return;
    const src = audio2.currentSrc || audio2.getAttribute("src");
    const play2 = !audio2.paused;
    if (retried.get(audio2) !== src) {
      retried.set(audio2, src);
      reload(audio2, play2);
      return;
    }
    reportFailure(() => reload(audio2, play2));
  }
  audio2.addEventListener("loadedmetadata", () => retried.delete(audio2));
}
function playAfterFailure(audio2) {
  if (!audio2.error || audio2.error.code === MediaError.MEDIA_ERR_ABORTED) return false;
  reload(audio2, true);
  return true;
}
function watchTimingLoading(trackEl2) {
  const report = () => reportFailure(() => location.reload());
  if (trackEl2.readyState === HTMLTrackElement.ERROR) report();
  else if (trackEl2.readyState !== HTMLTrackElement.LOADED) trackEl2.addEventListener("error", report, { once: true });
}
function reload(audio2, play2) {
  const time = audio2.currentTime;
  audio2.load();
  if (time) audio2.addEventListener("loadedmetadata", () => {
    audio2.currentTime = time;
  }, { once: true });
  if (play2) audio2.play().catch(() => {
  });
}
var MESSAGE, retried;
var init_narration_loading = __esm({
  "convert/template/src/js/narration-loading.js"() {
    "use strict";
    init_reader_actions();
    MESSAGE = "The narration couldn't load. Check the connection, then Try again.";
    retried = /* @__PURE__ */ new WeakMap();
  }
});

// convert/template/src/js/player.js
function initPlayer() {
  keepHighlightInView();
  initSpeechPlayer(updateSpeechControls);
  registerAction({
    id: "play-pause",
    label: "Play or pause",
    group: "Narration",
    defaultKeys: [{ code: "Backslash" }],
    run: togglePlayback,
    isAvailable: () => Boolean(metadataTrack) || speechAvailable()
  });
  for (const [id, label, code, delta] of [
    ["previous-phrase", "Previous phrase", "BracketLeft", -1],
    ["next-phrase", "Next phrase", "BracketRight", 1]
  ]) {
    registerAction({
      id,
      label,
      group: "Narration",
      defaultKeys: [{ code }],
      run: () => stepPhrase(delta),
      isAvailable: () => {
        if (speechAvailable()) return canStepSpeech(delta);
        const cues = pageCues();
        if (!cues.length) return canStepCaption(delta);
        return Boolean(cues.length && (playableCueIndex(cues, cueIndexAtOrBefore(audio.currentTime, cues), delta) >= 0 || adjacentPageLink(delta)));
      }
    });
  }
  registerAction({
    id: "go-to-narration",
    label: "Go to narration position",
    group: "Narration",
    defaultKeys: [{ code: "KeyP", alt: true, shift: true }],
    run: goToNarrationPosition,
    isAvailable: () => Boolean(narrationPositionElement()) && document.querySelector("main")?.getAttribute("aria-hidden") !== "true"
  });
  registerAction({
    id: "play-from-here",
    label: "Play from here",
    group: "Narration",
    defaultKeys: [{ code: "KeyR", alt: true, shift: true }],
    run: playFromHere,
    isAvailable: () => speechAvailable() || pageCues().length > 0
  });
  registerAction({
    id: "announce-time-left",
    label: "Announce time left",
    group: "Narration",
    defaultKeys: [{ code: "KeyL", alt: true, shift: true }],
    run: announceTimeLeft,
    isAvailable: canAnnounceTimeLeft
  });
  initDocumentListeners();
  startPlayerForPage();
  initBookTimeline({
    ui: ui2,
    getAudio: () => audio,
    updatePhraseButtons,
    onReady: () => {
      if (!ui2.seekRange) return;
      enhanceBookTimeline();
      resetTimeline();
    }
  });
}
function startPlayerForPage({ audioTime } = {}) {
  resetSpeechPage();
  speechControls = false;
  returnToTime = typeof audioTime === "number" ? audioTime : null;
  shouldAutoplayThisPage = consumeAutoplayRequest();
  startsPartway = Boolean(window.location.hash) || consumePageEntry() !== null;
  phraseStepper = null;
  metadataTrack = null;
  trackEl = null;
  const thisPageAudio = pageAudio();
  if (thisPageAudio && thisPageAudio !== audio) {
    audio = thisPageAudio;
    initAudioElement();
  }
  const controls = document.querySelectorAll("#webbook-narration-position, #webbook-audio-controls");
  if (audio) {
    applyStoredPlaybackRate();
    if (!controlsReady) initControls();
    resetTimeline();
  }
  const hasAudioSource = Boolean(thisPageAudio?.getAttribute("src") || thisPageAudio?.querySelector("source[src]"));
  updateSpeechNotice(hasAudioSource);
  if (!hasAudioSource) {
    controls.forEach((group) => group.setAttribute("hidden", ""));
    speechControls = true;
    startSpeechPage(shouldAutoplayThisPage);
    return;
  }
  controls.forEach((group) => group.removeAttribute("hidden"));
  trackEl = audio.querySelector("track");
  if (!trackEl) return;
  watchTimingLoading(trackEl);
  metadataTrack = trackEl.track || audio.textTracks?.[0];
  if (!metadataTrack) return;
  if (metadataTrack.mode === "disabled") metadataTrack.mode = "hidden";
  metadataTrack.addEventListener("cuechange", handleCueChange);
  phraseStepper = stepPhraseOnPage;
  if (trackEl.readyState >= 2) {
    handleTrackReady();
  } else {
    const pageTrackEl = trackEl;
    pageTrackEl.addEventListener("load", () => {
      if (pageTrackEl === trackEl) handleTrackReady();
    }, { once: true });
  }
  if (shouldAutoplayThisPage && !startsPartway) playOrOfferToContinue(audio);
  updatePhraseButtons();
}
function initAudioElement() {
  watchNarrationLoading(audio);
  audio.addEventListener("play", updatePlayPause);
  audio.addEventListener("play", explainExcludedPage);
  audio.addEventListener("pause", updatePlayPause);
  audio.addEventListener("playing", catchUpHighlight);
  audio.addEventListener("loadedmetadata", setSeekMax);
  audio.addEventListener("ratechange", () => updateTimelineFromAudio(true));
  audio.addEventListener("timeupdate", () => {
    restoreSkipMute(audio);
    if (ui2.seekRange && !ui2.seeking) {
      updateTimelineFromAudio();
    }
  });
  audio.addEventListener("seeked", updatePhraseButtons);
  audio.addEventListener("seeked", () => {
    const cues = pageCues();
    const index = cues.findIndex((cue2) => cue2.startTime <= audio.currentTime && audio.currentTime < cue2.endTime);
    const cue = cues[index];
    const elm = cue && elmForCue(cue);
    if (elm) handleCuePlayability(elm, audio, metadataTrack, index, cue);
  });
  audio.addEventListener("play", () => {
    placeWhilePaused = null;
  });
  audio.addEventListener("seeking", () => {
    placeWhilePaused = null;
  });
  audio.addEventListener("ended", () => {
    cancelSkipPreroll(audio);
    clearNarrationHighlight();
    updatePlayPause();
    const next = document.querySelector("#webbook-spine-nav a[rel=next][href]");
    if (next) {
      requestAutoplayForForwardSpineLink(next);
      next.click();
    }
  });
}
function applyStoredPlaybackRate() {
  let percent2 = 100;
  try {
    percent2 = Number(localStorage.getItem("webbook-rate")) || 100;
  } catch {
  }
  audio.playbackRate = Math.max(50, Math.min(200, percent2)) / 100;
}
function initControls() {
  controlsReady = true;
  ui2.previousPhraseBtn = document.querySelector("#webbook-previous-phrase");
  ui2.playPauseBtn = document.querySelector("#webbook-audio-playpause");
  ui2.nextPhraseBtn = document.querySelector("#webbook-next-phrase");
  ui2.seekRange = document.querySelector("#webbook-seek");
  ui2.timeDisplay = document.querySelector("#webbook-time");
  ui2.seeking = false;
  ui2.playPauseBtn?.addEventListener("click", togglePlayback);
  if (ui2.seekRange) {
    ui2.seekRange.addEventListener("pointerdown", () => {
      ui2.seeking = true;
    });
    ui2.seekRange.addEventListener("pointerup", () => setTimeout(() => {
      if (!ui2.seeking) return;
      ui2.seeking = false;
      updateTimelineFromAudio();
    }, 0));
    ui2.seekRange.addEventListener("pointercancel", () => {
      ui2.seeking = false;
      updateTimelineFromAudio();
    });
    ui2.seekRange.addEventListener("input", () => {
      if (hasBookTimeline()) {
        if (ui2.seeking) showTimelineValue(Number(ui2.seekRange.value));
        else stepFromAssistiveTechnology();
        return;
      }
      cancelSkipPreroll(audio);
      audio.currentTime = ui2.seekRange.value;
      setSeekValueText(ui2.seekRange.value);
      updatePhraseButtons();
    });
    ui2.seekRange.addEventListener("change", () => {
      if (!hasBookTimeline() || !ui2.seeking) return;
      const wasPlaying = Boolean(audio && !audio.paused && !audio.ended);
      ui2.seeking = false;
      seekBookTime(Number(ui2.seekRange.value), wasPlaying);
    });
    ui2.seekRange.addEventListener("keydown", handleBookTimelineKeydown);
  }
  ui2.previousPhraseBtn?.addEventListener("click", () => stepPhrase(-1));
  ui2.nextPhraseBtn?.addEventListener("click", () => stepPhrase(1));
  if (hasBookTimeline()) enhanceBookTimeline();
}
function initDocumentListeners() {
  trackReaderFocus();
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const link = e.target instanceof Element ? e.target.closest("a[href]") : null;
    if (!link || link.target && link.target !== "_self") return;
    let url;
    try {
      url = new URL(link.href, window.location.href);
    } catch {
      return;
    }
    if (url.origin !== window.location.origin) return;
    const samePage = normalizeAutoplayUrl(url.href) === normalizeAutoplayUrl(window.location.href);
    const startReading = startsReadingFrom(link);
    if (speechControls) {
      if (url.hash && samePage) followSpeechLink(url.hash);
      if (startReading && samePage) playSpeech();
      else if (!samePage && (startReading || speechPlaying() && !link.matches("#webbook-spine-nav a[rel=prev]"))) {
        requestAutoplayForLink(link);
      }
      return;
    }
    if (!audio) return;
    const playing = !audio.paused && !audio.ended;
    if (samePage) {
      if (url.hash) seekToHash(url.hash);
      if (startReading && !playing) audio.play().catch(() => {
      });
    } else if (startReading) {
      requestAutoplayForLink(link);
    } else if (link.matches("#webbook-spine-nav a[rel=next]")) {
      if (playing) {
        requestAutoplayForForwardSpineLink(link);
      } else if (!audio.ended) {
        clearAutoplayRequest();
      }
    } else if (link.matches("#webbook-spine-nav a")) {
    } else if (playing) {
      requestAutoplayForLink(link);
    }
  });
  window.addEventListener("hashchange", () => {
    if (speechControls) setSpeechHash(window.location.hash);
    else seekToHash(window.location.hash);
  });
}
function resetTimeline() {
  if (ui2.seekRange) {
    if (hasBookTimeline()) {
      resetBookTimeline();
    } else {
      ui2.seekRange.value = 0;
      ui2.seekRange.max = isFinite(audio.duration) ? audio.duration : 0;
      setSeekValueText(0);
    }
  }
  if (ui2.timeDisplay && !hasBookTimeline()) ui2.timeDisplay.textContent = formatTime(0);
  updatePlayPause();
}
function setSeekValueText(time) {
  if (!ui2.seekRange) return;
  const numericTime = typeof time === "number" ? time : parseFloat(String(time));
  ui2.seekRange.setAttribute("aria-valuetext", formatTime(Number.isFinite(numericTime) ? numericTime : 0));
}
function updateTimelineFromAudio(forceSpoken = false) {
  if (!ui2.seekRange || !audio) return;
  if (hasBookTimeline()) {
    updateBookTimeline(forceSpoken);
    return;
  }
  ui2.seekRange.value = audio.currentTime;
  setSeekValueText(audio.currentTime);
  if (ui2.timeDisplay) ui2.timeDisplay.textContent = formatTime(audio.currentTime);
}
function setSeekMax() {
  if (ui2.seekRange && !hasBookTimeline() && isFinite(audio.duration)) ui2.seekRange.max = audio.duration;
}
function updatePlayPause() {
  if (!ui2.playPauseBtn || !speechControls && !audio) return;
  const paused = speechControls ? !speechPlaying() : audio.paused || audio.ended;
  ui2.playPauseBtn.innerHTML = paused ? PLAY_SVG : PAUSE_SVG;
  ui2.playPauseBtn.title = paused ? "Play" : "Pause";
  ui2.playPauseBtn.setAttribute("aria-label", paused ? "Play" : "Pause");
}
function updateSpeechNotice(hasAudioSource) {
  if (!isMacFirefox()) return;
  const show2 = !hasAudioSource && Boolean(document.head.querySelector(SPEECH_PAGE_MARKER));
  const existing = document.getElementById("webbook-speech-notice");
  if (existing) {
    existing.hidden = !show2;
    return;
  }
  const body = document.querySelector("#webbook-info .webbook-info-body");
  if (!show2 || !body) return;
  const notice = document.createElement("p");
  notice.id = "webbook-speech-notice";
  notice.textContent = "Read aloud isn\u2019t available in Firefox on Mac. Use Safari or Chrome.";
  body.prepend(notice);
}
function updateSpeechControls() {
  if (!speechControls) return;
  const available = speechAvailable();
  if (available && !controlsReady) initControls();
  const group = document.querySelector("#webbook-audio-controls");
  group?.toggleAttribute("hidden", !available);
  if (available) {
    updatePlayPause();
    updatePhraseButtons();
  }
  document.dispatchEvent(new document.defaultView.Event("webbook:speechstatechange"));
}
function togglePlayback() {
  if (speechAvailable()) {
    if (speechPlaying()) pauseSpeech();
    else {
      const place = takePlaceWhilePaused();
      if (!place || !playSpeechAt(place.node, place.offset)) playSpeech();
    }
    return;
  }
  if (!metadataTrack) return;
  if (audio.paused || audio.ended) {
    if (explainExcludedPage()) return;
    startFromReaderFocus();
    if (!playAfterFailure(audio)) playOrOfferToContinue(audio);
  } else audio.pause();
}
function explainExcludedPage() {
  if (!allNarrationSkipped(metadataTrack)) return false;
  cancelSkipPreroll(audio);
  audio.pause();
  announceReaderAction("All narrated content on this page is being skipped. Check the skip settings in Narration.");
  return true;
}
function narrationPaused() {
  if (speechAvailable()) return !speechPlaying();
  return Boolean(audio) && (audio.paused || audio.ended);
}
function trackReaderFocus() {
  for (const type of ["keydown", "pointerdown"]) {
    document.addEventListener(type, () => {
      lastUserInput = Date.now();
    }, { capture: true });
  }
  document.addEventListener("focusin", (e) => {
    if (!narrationPaused() || !(e.target instanceof Element)) return;
    if (!document.querySelector("main")?.contains(e.target)) return;
    const userMoved = Date.now() - lastUserInput < USER_FOCUS_WINDOW || isSpeechPiece(e.target) || pageCues().some((cue) => elmForCue(cue) === e.target);
    if (userMoved) placeWhilePaused = { node: e.target, offset: 0 };
  });
  document.addEventListener("selectionchange", () => {
    if (!narrationPaused()) return;
    const selection = window.getSelection?.();
    if (!selection?.rangeCount || selection.isCollapsed) return;
    const range = selection.getRangeAt(0);
    if (!document.querySelector("main")?.contains(range.startContainer)) return;
    placeWhilePaused = { node: range.startContainer, offset: range.startOffset };
  });
}
function takePlaceWhilePaused() {
  const place = placeWhilePaused;
  placeWhilePaused = null;
  return place?.node.isConnected ? place : null;
}
function startFromReaderFocus() {
  const place = takePlaceWhilePaused();
  if (!place) return;
  const target = place.node.nodeType === Node.ELEMENT_NODE ? place.node : place.node.parentElement;
  if (!target) return;
  const cues = pageCues();
  const cue = cueForReaderElement(cues, target);
  const current = cues[cueIndexAtOrBefore(audio.currentTime, cues)];
  if (cue && cue !== current) seekToCue(cue);
}
function cueForReaderElement(cues, target) {
  const block = target.closest('h1, h2, h3, h4, h5, h6, [role="heading"], p, li, td, th, dt, dd, figcaption, caption') ?? target;
  return cueForElement(cues, target) ?? cueForElement(cues, block) ?? cues.find((cue) => {
    const elm = elmForCue(cue);
    return elm && Boolean(target.compareDocumentPosition(elm) & Node.DOCUMENT_POSITION_FOLLOWING);
  }) ?? null;
}
function pageCues() {
  return Array.from(metadataTrack?.cues || []);
}
function updatePhraseButtons() {
  if (speechAvailable()) {
    if (ui2.previousPhraseBtn) ui2.previousPhraseBtn.disabled = !canStepSpeech(-1);
    if (ui2.nextPhraseBtn) ui2.nextPhraseBtn.disabled = !canStepSpeech(1);
    return;
  }
  if (!metadataTrack) return;
  const cues = pageCues();
  const currentIdx = cueIndexAtOrBefore(audio.currentTime, cues);
  if (ui2.previousPhraseBtn) {
    ui2.previousPhraseBtn.disabled = playableCueIndex(cues, currentIdx, -1) < 0 && !adjacentPageLink(-1);
  }
  if (ui2.nextPhraseBtn) {
    ui2.nextPhraseBtn.disabled = playableCueIndex(cues, currentIdx, 1) < 0 && !adjacentPageLink(1);
  }
}
function playableCueIndex(cues, fromIdx, delta) {
  for (let i = fromIdx + delta; i >= 0 && i < cues.length; i += delta) {
    const elm = elmForCue(cues[i]);
    if (!elm || canPlay(elm)) return i;
  }
  return -1;
}
function stepPhraseOnPage(delta) {
  const cues = pageCues();
  if (!cues.length) return false;
  const idx = playableCueIndex(cues, cueIndexAtOrBefore(audio.currentTime, cues), delta);
  if (idx < 0) return stepAcrossPageBoundary(delta);
  seekToCue(cues[idx]);
  return true;
}
function seekToCue(cue) {
  cancelSkipPreroll(audio);
  audio.currentTime = cue.startTime;
  updatePhraseButtons();
  const elm = elmForCue(cue);
  if (elm) highlightElm(elm);
  showCaptionForCue(cue, metadataTrack);
}
function narrationPositionElement() {
  const cues = pageCues();
  const idx = cues.length ? Math.max(0, cueIndexAtOrBefore(audio.currentTime, cues)) : -1;
  return lastNarratedElement() ?? (idx >= 0 ? elmForCue(cues[idx]) : null);
}
function goToNarrationPosition() {
  const elm = narrationPositionElement();
  if (!elm) return;
  if (speechAvailable()) highlightCurrentSpeechPiece();
  else highlightElm(elm);
  if (!elm.matches("a[href], button, input, select, textarea, [tabindex]")) elm.setAttribute("tabindex", "-1");
  elm.focus({ preventScroll: true });
}
function cueAtReader(cues) {
  const focused = document.activeElement;
  if (focused && focused !== document.body && document.querySelector("main")?.contains(focused)) {
    const match = cueForReaderElement(cues, focused);
    if (match) return match;
  }
  const located = cues.map((cue) => ({ cue, elm: elmForCue(cue) })).filter(({ elm }) => elm);
  const selection = window.getSelection?.();
  if (selection && selection.rangeCount && !selection.isCollapsed) {
    const node = selection.getRangeAt(0).startContainer;
    const match = located.find(({ elm }) => elm.contains(node)) ?? located.find(({ elm }) => node.compareDocumentPosition(elm) & Node.DOCUMENT_POSITION_FOLLOWING);
    if (match) return match.cue;
  }
  return null;
}
function playFromHere() {
  placeWhilePaused = null;
  if (speechAvailable()) return playSpeechFromHere();
  const cue = cueAtReader(pageCues());
  if (cue) seekToCue(cue);
  playOrOfferToContinue(audio);
}
function makePhrasesFocusable() {
  for (const cue of pageCues()) {
    const elm = elmForCue(cue);
    if (elm && !elm.matches("a[href], button, input, select, textarea, [tabindex]")) elm.setAttribute("tabindex", "-1");
  }
}
function cueIndexAtOrBefore(time, cues) {
  for (let i = 0; i < cues.length; i++) {
    if (cues[i].startTime <= time && cues[i].endTime > time) return i;
    if (cues[i].startTime > time) return i - 1;
  }
  return cues.length - 1;
}
function handleTrackReady() {
  cacheCueElements(metadataTrack);
  refreshCaptionItemsFromTrack(metadataTrack);
  makePhrasesFocusable();
  seekToHashTarget(audio, metadataTrack, window.location.hash, { place: returnToTime === null });
  applyResumeAudioTimeIfMatching(audio);
  seekToPageEntry();
  if (returnToTime !== null) {
    audio.currentTime = returnToTime;
    returnToTime = null;
  } else {
    settlePositionUrlPlacement();
  }
  updatePhraseButtons();
  if ((shouldAutoplayThisPage || !audio.paused) && explainExcludedPage()) {
    document.dispatchEvent(new CustomEvent("webbook:playerready"));
    return;
  }
  if (shouldAutoplayThisPage && startsPartway) playOrOfferToContinue(audio);
  catchUpHighlight();
  document.dispatchEvent(new CustomEvent("webbook:playerready"));
}
function catchUpHighlight() {
  if (!audio || audio.paused || !metadataTrack) return;
  const cue = Array.from(metadataTrack.activeCues || []).pop();
  const elm = cue ? elmForCue(cue) : null;
  if (elm && elm !== highlightedElement()) handleCueChange({ target: metadataTrack });
}
function seekToPageEntry() {
  const entry = consumePageEntry();
  if (!entry) return;
  const cues = pageCues();
  const idx = entry === "last" ? playableCueIndex(cues, cues.length, -1) : playableCueIndex(cues, -1, 1);
  if (idx >= 0) seekToCue(cues[idx]);
}
function seekToHash(hash) {
  if (!metadataTrack) return;
  cancelSkipPreroll(audio);
  if (seekToHashTarget(audio, metadataTrack, hash)) updatePhraseButtons();
}
function handleCueChange(e) {
  const track = e.target;
  if (track !== metadataTrack) return;
  restoreSkipMute(audio);
  const activeCues = Array.from(track.activeCues || []);
  if (activeCues.length > 0) {
    const cue = activeCues[activeCues.length - 1];
    const activeCueIdx = Array.from(track.cues || []).indexOf(cue);
    updatePhraseButtons();
    const elm = elmForCue(cue);
    if (!elm) return;
    if (!handleCuePlayability(elm, audio, track, activeCueIdx, cue)) return;
    highlightElm(elm);
    syncPositionUrl(elm, cueNeedsTime(cue, elm) ? cue.startTime : void 0);
    recordResumePosition(elm, audio);
    showCaptionForCue(cue, track);
    handleEscapableStructure(elm, track, activeCueIdx);
    handleNarratedPhrase(elm);
  } else {
    clearNarrationHighlight();
    hideEscape();
    hidePhraseNotes();
    updatePhraseButtons();
  }
}
function stepPhrase(delta) {
  placeWhilePaused = null;
  if (speechAvailable()) return stepSpeech(delta);
  return phraseStepper ? phraseStepper(delta) : stepCaption(delta);
}
var PLAY_SVG, PAUSE_SVG, audio, metadataTrack, trackEl, shouldAutoplayThisPage, startsPartway, returnToTime, controlsReady, speechControls, ui2, placeWhilePaused, lastUserInput, USER_FOCUS_WINDOW, phraseStepper;
var init_player = __esm({
  "convert/template/src/js/player.js"() {
    "use strict";
    init_cue_selector();
    init_narration_position();
    init_resume_position();
    init_caption_mode();
    init_escapability();
    init_skippability();
    init_continue_playing();
    init_autoplay();
    init_page_entry();
    init_reader_actions();
    init_notes_in_place();
    init_book_timeline();
    init_dom_utils();
    init_contents_autoplay();
    init_narration_loading();
    init_speech_player();
    PLAY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true"><polygon points="5,3 19,12 5,21"/></svg>`;
    PAUSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true"><rect x="5" y="3" width="4" height="18"/><rect x="15" y="3" width="4" height="18"/></svg>`;
    audio = null;
    metadataTrack = null;
    trackEl = null;
    shouldAutoplayThisPage = false;
    startsPartway = false;
    returnToTime = null;
    controlsReady = false;
    speechControls = false;
    ui2 = {};
    placeWhilePaused = null;
    lastUserInput = 0;
    USER_FOCUS_WINDOW = 1e3;
    phraseStepper = null;
  }
});

// convert/template/src/js/in-place-navigation.js
var in_place_navigation_exports = {};
__export(in_place_navigation_exports, {
  fetchPage: () => fetchPage,
  initInPlaceNavigation: () => initInPlaceNavigation,
  mainLinkIndex: () => mainLinkIndex,
  navigateTo: () => navigateTo
});
function mainLinkIndex(link) {
  const index = Array.from(document.querySelectorAll("main a[href]")).indexOf(link);
  return index >= 0 ? index : void 0;
}
function mainLinkAt(index) {
  return typeof index === "number" ? document.querySelectorAll("main a[href]")[index] : null;
}
function rememberFollowedLink(index, leftAt) {
  history.replaceState({
    ...history.state,
    webbookFollowedLink: index,
    webbookScrollY: leftAt?.scrollY,
    webbookAudioTime: leftAt?.audioTime,
    webbookSpeechPosition: takeSpeechPositionLeft()
  }, "");
}
function initInPlaceNavigation() {
  if (!window.fetch || !window.DOMParser || !history.pushState) return;
  currentPage = pagePath(window.location.href);
  document.addEventListener("click", handleLinkClick);
  window.addEventListener("popstate", (e) => {
    if (pagePath(window.location.href) !== currentPage) {
      loadInPlace(new URL(window.location.href), {
        push: false,
        moveFocus: true,
        scrollY: e.state?.webbookScrollY,
        audioTime: e.state?.webbookAudioTime,
        autoplay: e.state?.webbookWasPlaying === true,
        focusLink: e.state?.webbookFollowedLink,
        speechPosition: e.state?.webbookSpeechPosition
      });
      return;
    }
    returnSpeechTo(e.state?.webbookSpeechPosition);
    if (typeof e.state?.webbookFollowedLink === "number") {
      setTimeout(() => {
        if (document.querySelector("main")?.getAttribute("aria-hidden") === "true") return;
        mainLinkAt(e.state.webbookFollowedLink)?.focus({ preventScroll: true });
        if (typeof e.state.webbookScrollY === "number") scrollToReading(e.state.webbookScrollY);
        const audio2 = document.querySelector("#webbook-toolbar audio");
        if (audio2 && typeof e.state.webbookAudioTime === "number") audio2.currentTime = e.state.webbookAudioTime;
      }, 0);
    }
  });
  prefetchNextPage();
}
function navigateTo(href, {
  push = true,
  moveFocus = true,
  audioTime,
  autoplay = false,
  scrollY,
  state = null,
  replace = false,
  followedLink,
  focusLink,
  leftAt,
  speechPosition: speechReturn
} = {}) {
  let url;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return;
  }
  if (currentPage && pagePath(url.href) === currentPage) {
    const audio2 = document.querySelector("#webbook-toolbar audio");
    if (audio2 && typeof audioTime === "number") audio2.currentTime = audioTime;
    if (push) {
      rememberFollowedLink(followedLink, leftAt);
      history.pushState(state, "", url.href);
    } else history.replaceState(state, "", url.href);
    const target = mainLinkAt(focusLink) || (url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null);
    if (typeof scrollY === "number") scrollToReading(scrollY);
    else target?.scrollIntoView();
    if (moveFocus && target) {
      if (!target.matches("a[href], button, input, select, textarea, [tabindex]")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }
    if (autoplay && audio2?.paused) audio2.play().catch(() => {
    });
    returnSpeechTo(speechReturn);
    return;
  }
  if (autoplay) requestAutoplayForLink({ href: url.href });
  if (!currentPage || !isOtherPageOfBook(url)) {
    stopSpeechForNavigation();
    window.location.href = url.href;
    return;
  }
  return loadInPlace(url, {
    push,
    moveFocus,
    audioTime,
    scrollY,
    state,
    replace,
    autoplay,
    followedLink,
    focusLink,
    speechPosition: speechReturn
  });
}
function handleLinkClick(e) {
  if (e.defaultPrevented || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const link = e.target instanceof Element ? e.target.closest("a[href]") : null;
  if (!link || link.target && link.target !== "_self" || link.hasAttribute("download")) return;
  let url;
  try {
    url = new URL(link.href, window.location.href);
  } catch {
    return;
  }
  if (url.hash && currentPage && pagePath(url.href) === currentPage && url.origin === window.location.origin && url.search !== window.location.search) {
    e.preventDefault();
    navigateTo(url.href, { moveFocus: e.isTrusted, followedLink: mainLinkIndex(link) });
    return;
  }
  if (url.hash && currentPage && pagePath(url.href) === currentPage && url.origin === window.location.origin) {
    rememberFollowedLink(mainLinkIndex(link));
    return;
  }
  if (!isOtherPageOfBook(url)) return;
  e.preventDefault();
  loadInPlace(url, { push: true, moveFocus: e.isTrusted, followedLink: mainLinkIndex(link) });
}
function isOtherPageOfBook(url) {
  if (url.origin !== window.location.origin) return false;
  const here = new URL(window.location.href);
  const directory = (path) => path.slice(0, path.lastIndexOf("/") + 1);
  if (directory(url.pathname) !== directory(here.pathname)) return false;
  if (!/(\.html?|\/)$/i.test(url.pathname)) return false;
  return pagePath(url.href) !== currentPage;
}
function pagePath(href) {
  try {
    return new URL(href, window.location.href).pathname.replace(/\/index\.html$/, "/");
  } catch {
    return "";
  }
}
async function loadInPlace(url, {
  push,
  moveFocus,
  scrollY,
  audioTime,
  state = null,
  replace = false,
  autoplay = false,
  followedLink,
  focusLink,
  speechPosition: speechReturn
}) {
  const navigation2 = ++navigationCount;
  const speechWasPlaying = speechPlaying();
  const speechLeft = speechPosition();
  stopSpeechForNavigation();
  let doc;
  try {
    doc = await fetchPage(url);
  } catch {
    doc = null;
  }
  if (navigation2 !== navigationCount) return;
  if (!doc || !canSwapIn(doc)) {
    if (push) window.location.href = url.href;
    else window.location.reload();
    return;
  }
  await prepareDesignStyles(doc);
  if (navigation2 !== navigationCount) return;
  document.dispatchEvent(new CustomEvent("webbook:pageplacing"));
  const focusWasInContent = !document.activeElement || document.activeElement === document.body || Boolean(document.activeElement.closest("main"));
  if (push) {
    const audio2 = document.querySelector("#webbook-toolbar audio");
    const narrated = audio2?.getAttribute("src") || audio2?.querySelector("source[src]");
    const playing = narrated ? !audio2.paused : speechWasPlaying;
    history.replaceState({
      ...history.state,
      webbookScrollY: readingScroll(),
      webbookAudioTime: narrated ? playing ? audio2.currentTime : readingPositionTime(audio2) : void 0,
      webbookWasPlaying: playing,
      webbookFollowedLink: followedLink,
      webbookSpeechPosition: speechLeft
    }, "");
  }
  if (autoplay) requestAutoplayForLink({ href: url.href });
  swapIn(doc);
  if (push) history.pushState(state, "", url.href);
  else if (replace) history.replaceState(state, "", url.href);
  currentPage = pagePath(url.href);
  startPage({ audioTime });
  returnSpeechTo(speechReturn);
  placeReader(url.hash, moveFocus || focusWasInContent, scrollY, mainLinkAt(focusLink));
  document.dispatchEvent(new CustomEvent("webbook:pagechange", { detail: { url: url.href } }));
  prefetchNextPage();
}
function fetchPage(url) {
  const key = pagePath(url.href);
  if (!pageCache.has(key)) {
    const page2 = fetch(url.href, { credentials: "same-origin" }).then((response) => {
      if (!response.ok) throw new Error(`${response.status} ${url.href}`);
      return response.text();
    }).then((html) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      enhanceDocument(doc);
      return doc;
    });
    page2.catch(() => pageCache.delete(key));
    pageCache.set(key, page2);
    while (pageCache.size > PREFETCH_LIMIT) pageCache.delete(pageCache.keys().next().value);
  }
  return pageCache.get(key);
}
function prefetchNextPage() {
  const next = document.querySelector("#webbook-spine-nav a[rel=next][href]");
  if (next) fetchPage(new URL(next.href, window.location.href)).catch(() => {
  });
}
function canSwapIn(doc) {
  if (isContentsPage(doc) || isContentsPage()) return false;
  const root2 = doc.documentElement;
  if (root2.dataset.webbookContract !== document.documentElement.dataset.webbookContract) return false;
  const bookId = (d) => d.querySelector('meta[name="webbook-book-id"]')?.content?.trim() || "";
  if (bookId(doc) !== bookId(document)) return false;
  const stylesheets = (d) => Array.from(d.querySelectorAll('link[rel~="stylesheet"]:not([data-webbook-publisher-style]):not([data-webbook-ui-style])'), (link) => link.getAttribute("href")).join("\n");
  if (stylesheets(doc) !== stylesheets(document)) return false;
  return Boolean(doc.querySelector("main") && doc.querySelector("#webbook-toolbar") && document.querySelector("main"));
}
async function prepareDesignStyles(doc) {
  const incoming = Array.from(doc.querySelectorAll("link[data-webbook-publisher-style]"));
  const hrefs = new Set(incoming.map((link) => link.getAttribute("href")));
  const current = Array.from(document.querySelectorAll("link[data-webbook-publisher-style]"));
  await Promise.all(incoming.filter((link) => !current.some((old) => old.getAttribute("href") === link.getAttribute("href"))).map((link) => new Promise((resolve) => {
    const added = document.importNode(link, true);
    const timer = setTimeout(resolve, 3e3);
    added.addEventListener("load", () => {
      clearTimeout(timer);
      resolve();
    }, { once: true });
    added.addEventListener("error", () => {
      clearTimeout(timer);
      resolve();
    }, { once: true });
    document.head.append(added);
  })));
  current.filter((link) => !hrefs.has(link.getAttribute("href"))).forEach((link) => link.remove());
}
function swapIn(doc) {
  document.querySelectorAll("[popover]").forEach((popover) => {
    if (popover.matches(":popover-open")) popover.hidePopover();
  });
  hideEscape();
  clearNarrationHighlight();
  document.title = doc.title;
  const lang = doc.documentElement.getAttribute("lang");
  if (lang) document.documentElement.setAttribute("lang", lang);
  document.head.querySelector(SPEECH_PAGE_MARKER)?.remove();
  const speechMarker = doc.head.querySelector(SPEECH_PAGE_MARKER);
  if (speechMarker) document.head.append(document.importNode(speechMarker, true));
  for (const name of [
    "data-webbook-writing-mode",
    "data-webbook-line-break",
    "data-webbook-word-break",
    "data-webbook-page-progression",
    "data-webbook-has-published"
  ]) {
    const value = doc.documentElement.getAttribute(name);
    if (doc.documentElement.hasAttribute(name)) document.documentElement.setAttribute(name, value ?? "");
    else document.documentElement.removeAttribute(name);
  }
  applyAppearance();
  const main = document.querySelector("main");
  const newMain = doc.querySelector("main");
  for (const { name } of Array.from(main.attributes)) {
    if (name !== "aria-hidden") main.removeAttribute(name);
  }
  for (const { name, value } of Array.from(newMain.attributes)) {
    if (name !== "aria-hidden") main.setAttribute(name, value);
  }
  main.replaceChildren(...Array.from(newMain.childNodes, (node) => document.importNode(node, true)));
  const spineNav = document.querySelector("#webbook-spine-nav");
  const newSpineNav = doc.querySelector("#webbook-spine-nav");
  if (spineNav && newSpineNav) {
    spineNav.replaceChildren(...Array.from(newSpineNav.childNodes, (node) => document.importNode(node, true)));
  }
  const tocLinks = document.querySelectorAll("#webbook-toc-nav ol a");
  const newTocLinks = doc.querySelectorAll("#webbook-toc-nav ol a");
  if (tocLinks.length === newTocLinks.length) {
    tocLinks.forEach((link, i) => {
      const current = newTocLinks[i].getAttribute("aria-current");
      if (current) link.setAttribute("aria-current", current);
      else link.removeAttribute("aria-current");
    });
  }
  const progress = document.querySelector("#webbook-progress");
  const newProgress = doc.querySelector("#webbook-progress");
  if (progress && newProgress) {
    progress.dataset.webbookPageNumber = newProgress.dataset.webbookPageNumber || "";
    progress.dataset.webbookPageCount = newProgress.dataset.webbookPageCount || "";
    const label = progress.querySelector("#webbook-current-page-label");
    const newLabel = newProgress.querySelector("#webbook-current-page-label");
    if (label && newLabel) label.textContent = newLabel.textContent;
  }
  swapNarration(doc);
}
function swapNarration(doc) {
  const toolbar = document.querySelector("#webbook-toolbar");
  const newAudio = doc.querySelector("#webbook-toolbar audio");
  let audio2 = document.querySelector("#webbook-toolbar audio");
  if (!newAudio) {
    if (audio2) {
      audio2.pause();
      audio2.removeAttribute("src");
      audio2.replaceChildren();
      audio2.load();
    }
    document.querySelectorAll("#webbook-narration-position, #webbook-audio-controls").forEach((group) => group.setAttribute("hidden", ""));
    return;
  }
  if (!audio2 && toolbar) {
    const tocButton = toolbar.querySelector('button[popovertarget="webbook-toc-nav"]');
    audio2 = document.importNode(newAudio, true);
    audio2.replaceChildren();
    audio2.removeAttribute("src");
    const newPosition = doc.querySelector("#webbook-narration-position");
    const newControls = doc.querySelector("#webbook-audio-controls");
    const after = tocButton ? tocButton.nextSibling : toolbar.firstChild;
    toolbar.insertBefore(audio2, after);
    if (newPosition && !toolbar.querySelector("#webbook-narration-position"))
      toolbar.insertBefore(document.importNode(newPosition, true), toolbar.firstChild);
    if (newControls && !toolbar.querySelector("#webbook-audio-controls"))
      toolbar.insertBefore(document.importNode(newControls, true), audio2.nextSibling);
  }
  if (!audio2) return;
  audio2.replaceChildren(...Array.from(newAudio.childNodes, (node) => document.importNode(node, true)));
  const src = newAudio.getAttribute("src");
  if (src) audio2.setAttribute("src", src);
  else audio2.removeAttribute("src");
  audio2.load();
}
function startPage({ audioTime }) {
  resetPageEntry();
  recordPageVisit();
  startPlayerForPage({ audioTime });
  startCaptionModeForPage();
}
function keepScrollWhileImagesLoad(scrollY) {
  imageScrollAbort?.abort();
  const pending = Array.from(document.querySelectorAll("main img")).filter((img) => !img.complete);
  if (!pending.length) return;
  const abort = imageScrollAbort = new AbortController();
  const stop = () => abort.abort();
  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) {
    window.addEventListener(type, stop, { once: true, passive: true, signal: abort.signal });
  }
  setTimeout(stop, 5e3);
  let left = pending.length;
  for (const img of pending) {
    const settle = () => {
      if (abort.signal.aborted) return;
      scrollToReading(scrollY);
      if (--left === 0) stop();
    };
    img.addEventListener("load", settle, { once: true, signal: abort.signal });
    img.addEventListener("error", settle, { once: true, signal: abort.signal });
  }
}
function placeReader(hash, moveFocus, scrollY, returnLink = null) {
  const id = hash ? decodeURIComponent(hash.slice(1)) : "";
  const target = id ? document.getElementById(id) : null;
  if (typeof scrollY === "number") {
    scrollToReading(scrollY);
    keepScrollWhileImagesLoad(scrollY);
  } else if (target) {
    target.scrollIntoView();
  } else {
    scrollToReading(0);
  }
  const main = document.querySelector("main");
  if (!moveFocus || main?.getAttribute("aria-hidden") === "true") return;
  const focusTarget = returnLink || target || main?.querySelector("h1, h2, h3, h4, h5, h6") || main;
  if (!focusTarget) return;
  if (!focusTarget.matches("a[href], button, input, select, textarea, [tabindex]")) {
    focusTarget.setAttribute("tabindex", "-1");
  }
  focusTarget.focus({ preventScroll: true });
}
var PREFETCH_LIMIT, pageCache, currentPage, navigationCount, imageScrollAbort;
var init_in_place_navigation = __esm({
  "convert/template/src/js/in-place-navigation.js"() {
    "use strict";
    init_reading_axis();
    init_reader_shell();
    init_appearance();
    init_writing_mode();
    init_player();
    init_caption_mode();
    init_escapability();
    init_narration_position();
    init_resume_position();
    init_page_entry();
    init_autoplay();
    init_speech_player();
    init_dom_utils();
    PREFETCH_LIMIT = 4;
    pageCache = /* @__PURE__ */ new Map();
    currentPage = "";
    navigationCount = 0;
    imageScrollAbort = null;
  }
});

// convert/template/src/js/color-contrast.js
function parseColor(value) {
  const text = String(value ?? "").trim().toLowerCase();
  if (text === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
  const hex = text.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (hex) {
    const digits = hex[1].length <= 4 ? [...hex[1]].map((digit) => digit + digit).join("") : hex[1];
    const [r, g, b, a = 255] = digits.match(/../g).map((pair) => parseInt(pair, 16));
    return { r, g, b, a: a / 255 };
  }
  const rgb = text.match(/^rgba?\(([^)]*)\)$/);
  if (rgb) {
    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const [r, g, b] = parts.slice(0, 3).map((part) => part.endsWith("%") ? parseFloat(part) * 2.55 : parseFloat(part));
    return finite({ r, g, b, a: alpha(parts[3]) });
  }
  const srgb = text.match(/^color\(srgb\s+([^)]*)\)$/);
  if (srgb) {
    const parts = srgb[1].split(/[\s/]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const [r, g, b] = parts.slice(0, 3).map((part) => (part.endsWith("%") ? parseFloat(part) / 100 : parseFloat(part)) * 255);
    return finite({ r, g, b, a: alpha(parts[3]) });
  }
  return null;
}
function alpha(part) {
  if (part === void 0) return 1;
  return part.endsWith("%") ? parseFloat(part) / 100 : parseFloat(part);
}
function finite(color2) {
  return Object.values(color2).every(Number.isFinite) ? color2 : null;
}
function toHex({ r, g, b }) {
  return `#${[r, g, b].map((channel) => Math.round(Math.max(0, Math.min(255, channel))).toString(16).padStart(2, "0")).join("")}`;
}
function composite(top, bottom) {
  const mix = (channel) => top[channel] * top.a + bottom[channel] * (1 - top.a);
  return { r: mix("r"), g: mix("g"), b: mix("b"), a: 1 };
}
function relativeLuminance({ r, g, b }) {
  const [red, green, blue] = [r, g, b].map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}
function contrastRatio(first, second) {
  const [lighter, darker] = [relativeLuminance(first), relativeLuminance(second)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}
function readableTextOn(background) {
  return contrastRatio(background, BLACK) >= contrastRatio(background, WHITE) ? BLACK : WHITE;
}
function pickHighlight(backgrounds, palette = HIGHLIGHT_PALETTE) {
  const colors = palette.map(parseColor);
  const worst = (color2) => Math.min(...backgrounds.map((background) => contrastRatio(color2, background)));
  const passing = colors.find((color2) => worst(color2) >= MIN_HIGHLIGHT_CONTRAST);
  return passing || colors.reduce((best, color2) => worst(color2) > worst(best) ? color2 : best);
}
function prefersMoreContrast() {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-contrast: more)").matches);
}
function automaticHighlight(backgrounds) {
  const light = !prefersMoreContrast() && backgrounds.length && backgrounds.every((background) => readableTextOn(background) === BLACK);
  if (light) {
    const colors = LIGHT_PAGE_PALETTE.map(parseColor);
    const found = colors.find((color2) => backgrounds.every((background) => contrastRatio(color2, background) >= MIN_LIGHT_PAGE_DIFFERENCE));
    if (found) return found;
  }
  return pickHighlight(backgrounds);
}
function highlightColors(backgrounds, customColor2 = null, style = "background") {
  const custom = customColor2 ? parseColor(customColor2) : null;
  const background = custom?.a === 1 ? custom : automaticHighlight(backgrounds);
  const line = style === "both" ? pickHighlight(backgrounds, LINE_BELOW_PALETTE) : pickHighlight(backgrounds, [toHex(background), ...LINE_BELOW_PALETTE]);
  return { background, text: readableTextOn(background), line };
}
function pageColorTokens(text, background) {
  const narration2 = toHex(automaticHighlight([background]));
  const search2 = pickHighlight([background], SEARCH_PALETTE.filter((color2) => color2 !== narration2));
  return {
    focus: pickHighlight([background], [...FOCUS_PALETTE, toHex(text), "#000000", "#ffffff"]),
    searchBackground: search2,
    searchText: readableTextOn(search2),
    muted: text,
    scheme: relativeLuminance(background) < 0.18 ? "dark" : "light"
  };
}
var HIGHLIGHT_PALETTE, LINE_BELOW_PALETTE, MIN_HIGHLIGHT_CONTRAST, LIGHT_PAGE_PALETTE, MIN_LIGHT_PAGE_DIFFERENCE, MIN_TEXT_CONTRAST, BLACK, WHITE, FOCUS_PALETTE, SEARCH_PALETTE;
var init_color_contrast = __esm({
  "convert/template/src/js/color-contrast.js"() {
    "use strict";
    HIGHLIGHT_PALETTE = ["#ffdd00", "#a14d00", "#7fdbff", "#5b3cc4", "#fff59d", "#1a237e"];
    LINE_BELOW_PALETTE = ["#000000", "#ffffff", ...HIGHLIGHT_PALETTE];
    MIN_HIGHLIGHT_CONTRAST = 3;
    LIGHT_PAGE_PALETTE = ["#ffe066", "#9fd3ff", "#7cc3ff"];
    MIN_LIGHT_PAGE_DIFFERENCE = 1.2;
    MIN_TEXT_CONTRAST = 4.5;
    BLACK = { r: 0, g: 0, b: 0, a: 1 };
    WHITE = { r: 255, g: 255, b: 255, a: 1 };
    FOCUS_PALETTE = ["#005fcc", "#8ec5ff"];
    SEARCH_PALETTE = ["#005fcc", "#d65db1", ...HIGHLIGHT_PALETTE];
  }
});

// convert/template/src/js/highlight-settings.js
function themeBackground() {
  return parseColor(window.getComputedStyle(document.body).backgroundColor);
}
function backgroundBehind(elm) {
  const layers = [];
  for (let node = elm; node?.nodeType === window.Node.ELEMENT_NODE; node = node.parentElement) {
    const style = window.getComputedStyle(node);
    if (style.backgroundImage !== "none" || style.filter !== "none" || style.mixBlendMode !== "normal" || Number(style.opacity) < 1) return null;
    const color2 = parseColor(style.backgroundColor);
    if (!color2) return null;
    if (color2.a > 0) layers.push(color2);
    if (color2.a >= 1) break;
  }
  if (!layers.length || layers.at(-1).a < 1) {
    const theme = themeBackground();
    if (!theme || theme.a < 1) return null;
    layers.push(theme);
  }
  return layers.slice(0, -1).reduceRight((below, layer) => composite(layer, below), layers.at(-1));
}
function updateHighlightColors(elm = lastNarratedElement()) {
  const known = elm ? backgroundBehind(elm) : themeBackground();
  const backgrounds = known?.a === 1 ? [known] : [themeBackground(), WHITE2, BLACK2].filter((color2) => color2?.a === 1);
  const basis = `${customColor}|${highlightStyle}|${prefersMoreContrast()}|${backgrounds.map(toHex).join()}`;
  if (basis === lastBasis) return;
  lastBasis = basis;
  const colors = highlightColors(backgrounds, customColor, highlightStyle);
  const style = document.body.style;
  style.setProperty("--webbook-highlight-bg", toHex(colors.background));
  style.setProperty("--webbook-highlight-fg", toHex(colors.text));
  style.setProperty("--webbook-highlight-line", toHex(colors.line));
}
function applyHighlightStyle(value) {
  highlightStyle = value;
  if (value === "background") document.documentElement.removeAttribute("data-webbook-highlight-style");
  else document.documentElement.setAttribute("data-webbook-highlight-style", value);
  updateHighlightColors();
}
function buildStyleSetting() {
  let select = document.getElementById("webbook-highlight-style-options");
  if (select) return select;
  const colorRow2 = document.getElementById("webbook-color");
  if (!colorRow2) return null;
  const row = document.createElement("div");
  row.id = "webbook-highlight-style";
  const label = document.createElement("label");
  label.htmlFor = "webbook-highlight-style-options";
  label.textContent = "Highlight style";
  select = document.createElement("select");
  select.id = "webbook-highlight-style-options";
  for (const [value, text] of STYLES) select.append(optionElement(value, text));
  row.append(label, select);
  appendSetting("colors", row);
  return select;
}
function initHighlightSettings() {
  const autoToggle = document.querySelector("#webbook-highlight-auto-toggle");
  const colorPicker = document.querySelector("#webbook-color-picker");
  if (autoToggle && colorPicker) {
    const isAuto = readSetting(AUTO_KEY) !== "false";
    colorPicker.value = readSetting(COLOR_KEY) || "#ffdd00";
    autoToggle.checked = isAuto;
    colorPicker.disabled = isAuto;
    customColor = isAuto ? null : colorPicker.value;
    autoToggle.addEventListener("change", () => {
      writeSetting(AUTO_KEY, String(autoToggle.checked));
      colorPicker.disabled = autoToggle.checked;
      customColor = autoToggle.checked ? null : colorPicker.value;
      updateHighlightColors();
    });
    colorPicker.addEventListener("input", () => {
      writeSetting(COLOR_KEY, colorPicker.value);
      customColor = colorPicker.value;
      updateHighlightColors();
    });
  }
  const select = buildStyleSetting();
  const savedStyle = readSetting(STYLE_KEY);
  const styleValue = STYLES.some(([value]) => value === savedStyle) ? savedStyle : "background";
  if (select) {
    select.value = styleValue;
    select.addEventListener("change", () => {
      writeSetting(STYLE_KEY, select.value);
      applyHighlightStyle(select.value);
    });
  }
  applyHighlightStyle(styleValue);
  document.addEventListener("webbook:narrationpositionchange", (e) => updateHighlightColors(e.detail?.element));
  const observer3 = new window.MutationObserver(() => {
    lastBasis = null;
    updateHighlightColors();
  });
  observer3.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  observer3.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  window.matchMedia?.("(prefers-contrast: more)").addEventListener?.("change", () => updateHighlightColors());
}
var AUTO_KEY, COLOR_KEY, STYLE_KEY, STYLES, WHITE2, BLACK2, customColor, highlightStyle, lastBasis;
var init_highlight_settings = __esm({
  "convert/template/src/js/highlight-settings.js"() {
    "use strict";
    init_settings_sections();
    init_color_contrast();
    init_narration_position();
    init_stored_settings();
    AUTO_KEY = "webbook-highlight-auto";
    COLOR_KEY = "webbook-highlight-color";
    STYLE_KEY = "webbook-highlight-style";
    STYLES = [
      ["background", "Background"],
      ["underline", "Underline"],
      ["both", "Background and underline"]
    ];
    WHITE2 = parseColor("#ffffff");
    BLACK2 = parseColor("#000000");
    customColor = null;
    highlightStyle = "background";
    lastBasis = null;
  }
});

// convert/template/src/js/image-backgrounds.js
function apply(value) {
  if (value) document.documentElement.setAttribute("data-webbook-image-background", value);
  else document.documentElement.removeAttribute("data-webbook-image-background");
}
function buildSetting2() {
  let select = document.getElementById("webbook-image-background-options");
  if (select) return select;
  const row = document.createElement("div");
  row.id = "webbook-image-background";
  const label = document.createElement("label");
  label.htmlFor = "webbook-image-background-options";
  label.textContent = "Image backgrounds";
  select = document.createElement("select");
  select.id = "webbook-image-background-options";
  for (const [value, text] of VALUES) select.append(optionElement(value, text));
  row.append(label, select);
  appendSetting("colors", row);
  return select;
}
function initImageBackgrounds() {
  const saved = readSetting(KEY2);
  const value = VALUES.some(([v]) => v === saved) ? saved : "";
  apply(value);
  const select = buildSetting2();
  if (!select) return;
  select.value = value;
  select.addEventListener("change", () => {
    writeSetting(KEY2, select.value || null);
    apply(select.value);
  });
}
var KEY2, VALUES;
var init_image_backgrounds = __esm({
  "convert/template/src/js/image-backgrounds.js"() {
    "use strict";
    init_settings_sections();
    init_stored_settings();
    KEY2 = "webbook-image-background";
    VALUES = [
      ["", "As published"],
      ["white", "White"]
    ];
  }
});

// convert/template/src/js/text-spacing.js
function lineLength(step) {
  const floor = "min(100%, 20rem)";
  const narrow = `max(min(50ch, 50%), ${floor})`;
  if (step === "narrow") return narrow;
  if (step === "wide") return "100%";
  return `max(min(65ch, 75%), ${narrow})`;
}
function stepFor(setting, value) {
  const find = (wanted) => setting.steps.find(([stepValue]) => stepValue === wanted);
  return find(value) || find(setting.initial ?? "") || setting.steps[0];
}
function apply2(setting, value) {
  const [stepValue, , css = stepValue] = stepFor(setting, value);
  const root2 = document.documentElement;
  if (setting.key === "webbook-line-length") root2.setAttribute("data-webbook-line-length", stepValue);
  if (stepValue) {
    root2.style.setProperty(setting.property, css || ({ "webbook-line-height": "1.6", "webbook-letter-spacing": "0em", "webbook-word-spacing": "0em" }[setting.key] ?? css));
    if (setting.flag) root2.setAttribute(setting.flag, "");
  } else {
    root2.style.removeProperty(setting.property);
    if (setting.flag) root2.removeAttribute(setting.flag);
  }
  document.dispatchEvent(new document.defaultView.CustomEvent("webbook:layoutchange"));
}
function buildSettings3() {
  if (document.getElementById("webbook-text-spacing")) return;
  const fieldset = settingsSection("text");
  if (!fieldset) return;
  const group = document.createElement("fieldset");
  group.id = "webbook-text-spacing";
  const legend = document.createElement("legend");
  legend.textContent = "Text spacing";
  group.append(legend);
  for (const setting of SETTINGS2) {
    const row = document.createElement("div");
    const label = document.createElement("label");
    label.htmlFor = setting.id;
    label.textContent = setting.label;
    const select = document.createElement("select");
    select.id = setting.id;
    for (const [value, text] of setting.steps) select.append(optionElement(value, text));
    row.append(label, select);
    group.append(row);
  }
  appendSetting("text", group);
}
function initTextSpacing() {
  buildSettings3();
  for (const setting of SETTINGS2) {
    const stored = readSetting(setting.key);
    const value = stepFor(setting, stored || "")[0];
    apply2(setting, value);
    const select = document.getElementById(setting.id);
    if (!select) continue;
    select.value = value;
    select.addEventListener("change", () => {
      const value2 = select.value;
      writeSetting(setting.key, value2);
      apply2(setting, value2);
    });
  }
}
var SETTINGS2;
var init_text_spacing = __esm({
  "convert/template/src/js/text-spacing.js"() {
    "use strict";
    init_settings_sections();
    init_stored_settings();
    SETTINGS2 = [
      {
        key: "webbook-line-height",
        id: "webbook-line-height-options",
        label: "Line spacing",
        property: "--webbook-line-height",
        flag: "data-webbook-line-height",
        // No 1.5: tighter than the reader's own 1.6
        steps: [["", "1.6"], ["1.8", "1.8"], ["2", "2"]]
      },
      {
        key: "webbook-letter-spacing",
        id: "webbook-letter-spacing-options",
        label: "Letter spacing",
        property: "--webbook-letter-spacing",
        flag: "data-webbook-letter-spacing",
        steps: [["", "No extra"], ["wider", "Wider", "0.05em"], ["widest", "Widest", "0.12em"]]
      },
      {
        key: "webbook-word-spacing",
        id: "webbook-word-spacing-options",
        label: "Word spacing",
        property: "--webbook-word-spacing",
        flag: "data-webbook-word-spacing",
        steps: [["", "No extra"], ["wider", "Wider", "0.16em"], ["widest", "Widest", "0.3em"]]
      },
      // A comfortable number of characters a line, kept apart at large text sizes by fractions of the
      // width the text has (the window, less the page arrows beside it). See lineLength().
      // Medium when nothing's saved (no separate fixed width)
      {
        key: "webbook-line-length",
        id: "webbook-line-length-options",
        label: "Line length",
        property: "--webbook-line-length",
        initial: "medium",
        steps: [
          ["narrow", "Narrow", lineLength("narrow")],
          ["medium", "Medium", lineLength("medium")],
          ["wide", "Wide", lineLength("wide")]
        ]
      }
    ];
  }
});

// convert/template/src/js/published-colors.js
function bookColors() {
  const main = document.querySelector("main");
  if (!main) return null;
  const style = window.getComputedStyle(main);
  let background = parseColor(style.backgroundColor);
  background = !background || background.a === 0 ? WHITE3 : background.a < 1 ? composite(background, WHITE3) : background;
  let text = parseColor(style.color) ?? readableTextOn(background);
  if (text.a < 1) text = composite(text, background);
  if (contrastRatio(text, background) < MIN_TEXT_CONTRAST) text = readableTextOn(background);
  return [text, background];
}
function clear(root2) {
  root2.removeAttribute(ATTRIBUTE);
  for (const property of PROPERTIES) root2.style.removeProperty(property);
}
function applyPublishedColors() {
  const root2 = document.documentElement;
  if (!publishedAppearanceActive()) {
    clear(root2);
    return null;
  }
  clear(root2);
  const pair = bookColors();
  if (!pair) return null;
  const [text, background] = pair;
  const tokens = pageColorTokens(text, background);
  const values = [
    toHex(text),
    toHex(background),
    toHex(tokens.focus),
    toHex(tokens.muted),
    toHex(tokens.searchBackground),
    toHex(tokens.searchText),
    tokens.scheme
  ];
  PROPERTIES.forEach((property, i) => root2.style.setProperty(property, values[i]));
  root2.setAttribute(ATTRIBUTE, "");
  for (const element of [root2, document.body]) {
    element.classList.toggle("webbook-dark", tokens.scheme === "dark");
    element.classList.toggle("webbook-light", tokens.scheme !== "dark");
  }
  updateHighlightColors();
  return tokens.scheme;
}
function watchPublishedStyles(update) {
  for (const link of document.querySelectorAll("link[data-webbook-publisher-style]")) {
    if (link.dataset.webbookColorsWatched) continue;
    link.dataset.webbookColorsWatched = "true";
    link.addEventListener("load", update);
  }
}
var WHITE3, PROPERTIES, ATTRIBUTE;
var init_published_colors = __esm({
  "convert/template/src/js/published-colors.js"() {
    "use strict";
    init_color_contrast();
    init_appearance_state();
    init_highlight_settings();
    WHITE3 = { r: 255, g: 255, b: 255, a: 1 };
    PROPERTIES = [
      "--webbook-published-fg",
      "--webbook-published-bg",
      "--webbook-published-focus",
      "--webbook-published-muted",
      "--webbook-published-search-bg",
      "--webbook-published-search-fg",
      "--webbook-published-scheme"
    ];
    ATTRIBUTE = "data-webbook-published-colors";
  }
});

// convert/template/src/js/page-colors.js
function colorRow(id, text) {
  const label = document.createElement("label");
  label.htmlFor = id;
  label.textContent = text;
  const input = document.createElement("input");
  input.type = "color";
  input.id = id;
  input.setAttribute("aria-describedby", "webbook-colors-contrast");
  return [label, input];
}
function buildSettings4() {
  if (document.getElementById("webbook-colors")) return;
  const appearance = document.getElementById("webbook-appearance");
  if (!appearance) return;
  const row = document.createElement("div");
  row.id = "webbook-colors";
  const label = document.createElement("label");
  label.htmlFor = "webbook-colors-options";
  label.textContent = "Page colors";
  const select = document.createElement("select");
  select.id = "webbook-colors-options";
  select.append(optionElement("", "Automatic (system light or dark)"));
  for (const [value, text] of STANDARD) select.append(optionElement(value, text));
  for (const [value, text] of PRESETS) select.append(optionElement(value, text));
  select.append(optionElement("custom", "Custom"));
  row.append(label, select);
  const custom = document.createElement("div");
  custom.id = "webbook-colors-custom";
  custom.hidden = true;
  const contrast = document.createElement("p");
  contrast.id = "webbook-colors-contrast";
  const autoLabel = document.createElement("label");
  autoLabel.htmlFor = "webbook-colors-text-auto-toggle";
  autoLabel.textContent = "Automatic text color";
  const autoToggle = document.createElement("input");
  autoToggle.type = "checkbox";
  autoToggle.id = "webbook-colors-text-auto-toggle";
  custom.append(
    ...colorRow("webbook-colors-background-picker", "Background color"),
    autoLabel,
    autoToggle,
    ...colorRow("webbook-colors-text-picker", "Text color"),
    contrast
  );
  appearance.remove();
  appendSetting("colors", row);
  appendSetting("colors", custom);
}
function schemeFor(choice, background) {
  if (!choice) return "auto";
  return background ? pageColorTokens(readableTextOn(background), background).scheme : "auto";
}
function applyScheme(scheme) {
  writeSetting(APPEARANCE_KEY, scheme);
  const dark = scheme === "dark" || scheme === "auto" && systemDark();
  for (const element of [document.documentElement, document.body]) {
    element.classList.toggle("webbook-dark", dark);
    element.classList.toggle("webbook-light", !dark);
  }
}
function contrastMessage(text, background) {
  const ratio = Math.floor(contrastRatio(text, background) * 10) / 10;
  return ratio < MIN_CONTRAST ? `Contrast ${ratio}:1. This text may be hard to read.` : `Contrast ${ratio}:1.`;
}
function apply3(text, background) {
  const root2 = document.documentElement;
  const properties = [
    "--webbook-page-fg",
    "--webbook-page-bg",
    "--webbook-page-focus",
    "--webbook-page-muted",
    "--webbook-page-search-bg",
    "--webbook-page-search-fg",
    "--webbook-page-scheme"
  ];
  if (!text || !background) {
    root2.removeAttribute("data-webbook-colors");
    for (const property of properties) root2.style.removeProperty(property);
    writeSetting(APPLIED_KEY, null);
  } else {
    const tokens = pageColorTokens(text, background);
    const values = [
      toHex(text),
      toHex(background),
      toHex(tokens.focus),
      toHex(tokens.muted),
      toHex(tokens.searchBackground),
      toHex(tokens.searchText),
      tokens.scheme
    ];
    properties.forEach((property, i) => root2.style.setProperty(property, values[i]));
    root2.setAttribute("data-webbook-colors", "");
    writeSetting(APPLIED_KEY, JSON.stringify(Object.fromEntries(properties.map((property, i) => [property, values[i]]))));
  }
  updateHighlightColors();
}
function presetColors(value) {
  if (value === "light") return [parseColor("#111111"), parseColor("#fafafa")];
  if (value === "dark") return [parseColor("#ffffff"), parseColor("#000000")];
  const preset = PRESETS.find(([presetValue]) => presetValue === value);
  return preset ? [parseColor(preset[2]), parseColor(preset[3])] : [null, null];
}
function initPageColors() {
  buildSettings4();
  const select = document.getElementById("webbook-colors-options");
  const custom = document.getElementById("webbook-colors-custom");
  const textPicker = document.getElementById("webbook-colors-text-picker");
  const autoToggle = document.getElementById("webbook-colors-text-auto-toggle");
  const backgroundPicker = document.getElementById("webbook-colors-background-picker");
  const contrast = document.getElementById("webbook-colors-contrast");
  if (readSetting(MIGRATED_KEY) === null) {
    const legacy = readSetting(APPEARANCE_KEY);
    if (readSetting(COLORS_KEY) === null && (legacy === "light" || legacy === "dark")) writeSetting(COLORS_KEY, legacy);
    writeSetting(MIGRATED_KEY, "true");
  }
  const saved = readSetting(COLORS_KEY);
  const savedValue = saved === "original" ? "" : saved ?? "";
  const migratedValue = savedValue === "white" ? "light" : savedValue === "black" ? "dark" : savedValue;
  const value = migratedValue === "custom" || STANDARD.some(([choice]) => choice === migratedValue) || PRESETS.some(([presetValue]) => presetValue === migratedValue) ? migratedValue : "";
  const savedText = parseColor(readSetting(TEXT_KEY));
  const savedBackground = parseColor(readSetting(BACKGROUND_KEY));
  const themeText = parseColor(window.getComputedStyle(document.body).color) || parseColor("#111111");
  const themeBackground2 = parseColor(window.getComputedStyle(document.body).backgroundColor) || parseColor("#fafafa");
  if (textPicker) textPicker.value = toHex(savedText?.a === 1 ? savedText : themeText);
  if (backgroundPicker) backgroundPicker.value = toHex(savedBackground?.a === 1 ? savedBackground : themeBackground2);
  if (autoToggle) autoToggle.checked = readSetting(TEXT_AUTO_KEY) !== "false";
  const followBackground = (persist = true) => {
    const auto = autoToggle?.checked ?? false;
    if (textPicker) textPicker.disabled = auto;
    const background = parseColor(backgroundPicker?.value);
    if (!auto || !background || !textPicker) return;
    textPicker.value = toHex(readableTextOn(background));
    if (persist) writeSetting(TEXT_KEY, textPicker.value);
  };
  followBackground(false);
  const current = (choice) => choice === "custom" ? [parseColor(textPicker?.value), parseColor(backgroundPicker?.value)] : presetColors(choice);
  const showChoice = (choice) => {
    if (custom) custom.hidden = choice !== "custom";
    const [text, background] = current(choice);
    apply3(...publishedAppearanceActive() ? [null, null] : [text, background]);
    if (!applyPublishedColors()) applyScheme(schemeFor(choice, background));
    if (contrast && choice === "custom" && text && background) contrast.textContent = contrastMessage(text, background);
  };
  showChoice(value);
  const refresh3 = () => {
    watchPublishedStyles(refresh3);
    showChoice(select?.value ?? value);
  };
  watchPublishedStyles(refresh3);
  document.addEventListener("webbook:appearancechange", refresh3);
  const systemScheme = window.matchMedia?.("(prefers-color-scheme: dark)");
  systemScheme?.addEventListener("change", () => {
    const choice = select?.value ?? value;
    if (!choice) showChoice(choice);
  });
  if (!select) return;
  select.value = value;
  select.addEventListener("change", () => {
    writeSetting(COLORS_KEY, select.value || "auto");
    if (select.value === "custom") {
      writeSetting(TEXT_KEY, textPicker?.value || "");
      writeSetting(BACKGROUND_KEY, backgroundPicker?.value || "");
      writeSetting(TEXT_AUTO_KEY, String(autoToggle?.checked ?? true));
    }
    showChoice(select.value);
  });
  for (const [picker, key] of [[textPicker, TEXT_KEY], [backgroundPicker, BACKGROUND_KEY]]) {
    picker?.addEventListener("input", () => {
      if (picker === backgroundPicker) followBackground();
      writeSetting(key, picker.value);
      showChoice("custom");
    });
    picker?.addEventListener("change", () => {
      if (contrast) announceReaderAction(contrast.textContent, { show: false });
    });
  }
  autoToggle?.addEventListener("change", () => {
    writeSetting(TEXT_AUTO_KEY, String(autoToggle.checked));
    followBackground();
    showChoice("custom");
    if (contrast) announceReaderAction(contrast.textContent, { show: false });
  });
}
var COLORS_KEY, TEXT_KEY, TEXT_AUTO_KEY, BACKGROUND_KEY, PRESETS, STANDARD, MIN_CONTRAST, APPEARANCE_KEY, APPLIED_KEY, MIGRATED_KEY, systemDark;
var init_page_colors = __esm({
  "convert/template/src/js/page-colors.js"() {
    "use strict";
    init_appearance_state();
    init_settings_sections();
    init_color_contrast();
    init_highlight_settings();
    init_published_colors();
    init_reader_actions();
    init_stored_settings();
    COLORS_KEY = "webbook-colors";
    TEXT_KEY = "webbook-colors-text";
    TEXT_AUTO_KEY = "webbook-colors-text-auto";
    BACKGROUND_KEY = "webbook-colors-background";
    PRESETS = [
      ["cream", "Black on cream", "#000000", "#faf4e1"],
      // A real tan, not a second cream: the two looked nearly the same (user, 2026-11-10)
      ["sepia", "Dark brown on sepia", "#3b2a1a", "#e9d8b4"],
      ["gray", "Light gray on dark gray", "#e6e6e6", "#1f1f1f"],
      ["blue", "Yellow on dark blue", "#ffeb3b", "#0b1f4b"]
    ];
    STANDARD = [
      ["light", "Light"],
      ["dark", "Dark"]
    ];
    MIN_CONTRAST = 4.5;
    APPEARANCE_KEY = "webbook-appearance";
    APPLIED_KEY = "webbook-page-colors";
    MIGRATED_KEY = "webbook-appearance-migrated";
    systemDark = () => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  }
});

// convert/template/src/js/settings.js
function keyboardShortcutsEnabled() {
  if (!shortcutsStorageUnavailable) {
    try {
      shortcutsEnabled = localStorage.getItem(KEYBOARD_SHORTCUTS_STORAGE_KEY) !== "false";
    } catch {
      shortcutsStorageUnavailable = true;
    }
  }
  return shortcutsEnabled;
}
function initKeyboardShortcuts() {
  const fieldset = settingsSection("keyboard");
  if (!fieldset) return;
  let toggle = document.querySelector("#webbook-keyboard-shortcuts-toggle");
  if (!toggle) {
    const row = document.createElement("div");
    const label = document.createElement("label");
    label.htmlFor = "webbook-keyboard-shortcuts-toggle";
    label.textContent = "Keyboard shortcuts";
    toggle = document.createElement("input");
    toggle.type = "checkbox";
    toggle.id = "webbook-keyboard-shortcuts-toggle";
    row.append(label, toggle);
    appendSetting("keyboard", row);
  }
  toggle.checked = keyboardShortcutsEnabled();
  toggle.addEventListener("change", () => {
    shortcutsEnabled = toggle.checked;
    try {
      localStorage.setItem(KEYBOARD_SHORTCUTS_STORAGE_KEY, String(toggle.checked));
      shortcutsStorageUnavailable = false;
    } catch {
      shortcutsStorageUnavailable = true;
    }
  });
}
function initPageNavigation() {
  const input = document.querySelector("#goto-page");
  const button2 = document.querySelector("#webbook-goto-page-go");
  const datalist = document.querySelector("#pages");
  if (!input || !button2 || !datalist) return;
  const goToPage = () => {
    const option = findPageOption(input.value, datalist);
    const href = option?.dataset.href;
    if (!href) {
      input.setAttribute("aria-invalid", "true");
      return;
    }
    input.removeAttribute("aria-invalid");
    navigateTo(href);
  };
  button2.addEventListener("click", goToPage);
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    goToPage();
  });
  input.addEventListener("input", (e) => {
    input.removeAttribute("aria-invalid");
    const picked = e.inputType === "insertReplacementText" || e.inputType === void 0;
    if (picked && findPageOption(input.value, datalist)) goToPage();
  });
}
function findPageOption(value, datalist) {
  const normalizedValue = value.trim().toLowerCase();
  if (!normalizedValue) return null;
  return Array.from(datalist.options).find((option) => {
    const optionValue = option.value.trim().toLowerCase();
    const optionLabel = option.label.trim().toLowerCase();
    return optionValue === normalizedValue || optionLabel === normalizedValue;
  }) ?? null;
}
function initFontSize() {
  const range = document.querySelector("#webbook-font-size-range");
  const reset = document.querySelector("#webbook-reset-font-size");
  if (!range) return;
  const saved = readSetting("webbook-font-size");
  const size = saved && saved !== "original" ? saved : "100";
  range.value = size;
  applyFontSize(size, false);
  range.addEventListener("input", () => applyFontSize(range.value));
  reset?.addEventListener("click", () => {
    range.value = "100";
    applyFontSize("100");
  });
}
function applyFontSize(size, persist = true) {
  const numericSize = parseInt(size, 10);
  const normalizedSize = Number.isFinite(numericSize) ? numericSize : 100;
  if (persist) writeSetting("webbook-font-size", String(normalizedSize));
  document.documentElement.toggleAttribute("data-webbook-font-size", true);
  document.documentElement.style.setProperty("--webbook-main-font-size", `${normalizedSize}%`);
  document.documentElement.style.setProperty("--webbook-font-scale", String(normalizedSize / 100));
  const range = document.querySelector("#webbook-font-size-range");
  if (range) range.setAttribute("aria-valuetext", `${normalizedSize}%`);
  const main = document.querySelector("main");
  if (main) main.style.removeProperty("font-size");
  const display = document.querySelector("#webbook-font-size-value");
  if (display) display.textContent = `${normalizedSize}%`;
  document.dispatchEvent(new document.defaultView.CustomEvent("webbook:layoutchange"));
}
function initFontFamily() {
  const select = document.querySelector("#webbook-font-family-options");
  if (!select) return;
  const savedFont = readSetting("webbook-font-family");
  const font = ["system-ui", "sans-serif", "serif", "luciole"].includes(savedFont) ? savedFont : "system-ui";
  select.value = font;
  applyFontFamily(font);
  select.addEventListener("change", () => {
    writeSetting("webbook-font-family", select.value);
    applyFontFamily(select.value);
  });
}
function applyFontFamily(font) {
  document.documentElement.toggleAttribute("data-webbook-font-family", true);
  document.documentElement.style.setProperty("--webbook-main-font-family", FONT_STACKS[font] ?? font);
  const main = document.querySelector("main");
  if (main) main.style.removeProperty("font-family");
  document.dispatchEvent(new document.defaultView.CustomEvent("webbook:layoutchange"));
}
function initDialogBackdropBlur() {
  const toggle = document.querySelector("#webbook-dialog-blur-toggle");
  const enabled5 = localStorage.getItem("webbook-dialog-backdrop-blur") !== "false";
  if (toggle) {
    toggle.checked = enabled5;
    toggle.addEventListener("change", () => {
      localStorage.setItem("webbook-dialog-backdrop-blur", toggle.checked);
      applyDialogBackdropBlur(toggle.checked);
    });
  }
  applyDialogBackdropBlur(enabled5);
}
function applyDialogBackdropBlur(enabled5) {
  document.body.classList.toggle("webbook-dialog-backdrop-blur", enabled5);
}
function initRate() {
  const rateRange = document.querySelector("#webbook-rate-range");
  if (!rateRange) return;
  const rate = localStorage.getItem("webbook-rate") || "100";
  rateRange.value = rate;
  applyRate(rate);
  rateRange.addEventListener("input", () => applyRate(rateRange.value));
  document.querySelector("#webbook-reset-rate")?.addEventListener("click", () => {
    rateRange.value = "100";
    applyRate("100");
  });
}
function applyRate(rate) {
  localStorage.setItem("webbook-rate", rate);
  const display = document.querySelector("#webbook-rate-value");
  if (display) display.textContent = `${rate}%`;
  const range = document.querySelector("#webbook-rate-range");
  if (range) range.setAttribute("aria-valuetext", `${rate}%`);
  const audio2 = pageAudio();
  if (audio2) audio2.playbackRate = parseInt(rate, 10) / 100;
}
function initSettingActions() {
  for (const [id, label, selector, delta, announcement, code] of [
    ["rate-down", "Slower", "#webbook-rate-range", -10, "Narration speed", "Comma"],
    ["rate-up", "Faster", "#webbook-rate-range", 10, "Narration speed", "Period"],
    ["font-smaller", "Smaller text", "#webbook-font-size-range", -10, "Text size", "Minus"],
    ["font-larger", "Larger text", "#webbook-font-size-range", 10, "Text size", "Equal"]
  ]) {
    const nextValue = (range) => Math.max(Number(range.min || 50), Math.min(Number(range.max || 200), Number(range.value) + delta));
    registerAction({
      id,
      label,
      group: id.startsWith("rate-") ? "Narration" : "Reading",
      defaultKeys: [{ code, alt: true, shift: true }],
      isAvailable: () => {
        const range = document.querySelector(selector);
        return Boolean(range && !range.disabled && nextValue(range) !== Number(range.value));
      },
      run: () => {
        const range = document.querySelector(selector);
        range.value = String(nextValue(range));
        range.dispatchEvent(new Event("input", { bubbles: true }));
        announceReaderAction(`${announcement} ${range.value} percent.`);
      }
    });
  }
}
function initSettings() {
  settingsSection("colors");
  initPageNavigation();
  initPageColors();
  initDialogBackdropBlur();
  initHighlightSettings();
  initImageBackgrounds();
  initFontSize();
  initFontFamily();
  initTextSpacing();
  initRate();
  initKeyboardShortcuts();
  initSettingActions();
}
var KEYBOARD_SHORTCUTS_STORAGE_KEY, shortcutsEnabled, shortcutsStorageUnavailable, FONT_STACKS;
var init_settings = __esm({
  "convert/template/src/js/settings.js"() {
    "use strict";
    init_settings_sections();
    init_in_place_navigation();
    init_reader_actions();
    init_dom_utils();
    init_highlight_settings();
    init_image_backgrounds();
    init_text_spacing();
    init_stored_settings();
    init_page_colors();
    KEYBOARD_SHORTCUTS_STORAGE_KEY = "webbook-keyboard-shortcuts";
    shortcutsEnabled = true;
    shortcutsStorageUnavailable = false;
    FONT_STACKS = { serif: 'Charter, "Bitstream Charter", serif', "sans-serif": '"Avenir Next", Verdana, sans-serif', luciole: 'Luciole, "Avenir Next", Verdana, sans-serif' };
  }
});

// convert/template/src/js/search-text.js
function languageRoot(lang = "") {
  return lang.toLowerCase().split("-")[0];
}
function normalizeSearchText(text, lang = "") {
  let normalized = String(text).normalize("NFKC").toLocaleLowerCase(lang || void 0);
  const markRule = LANGUAGE_MARK_RULES[languageRoot(lang)];
  if (markRule) normalized = normalized.replace(markRule, "");
  return normalized;
}
function tokenizeSearchText(text, lang = "") {
  const normalized = normalizeSearchText(text, lang);
  if (typeof Intl?.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(lang || void 0, { granularity: "word" });
    return Array.from(segmenter.segment(normalized)).filter((part) => part.isWordLike).map((part) => part.segment);
  }
  return fallbackTokens(normalized);
}
function fallbackTokens(normalizedText) {
  const tokens = normalizedText.split(FALLBACK_SEPARATOR).filter(Boolean);
  for (const run of normalizedText.match(CJK_RUN) ?? []) {
    const characters = Array.from(run);
    for (let index = 0; index < characters.length - 1; index += 1) {
      tokens.push(characters.slice(index, index + 2).join(""));
    }
  }
  return Array.from(new Set(tokens));
}
function isFuzzySearchTerm(term) {
  return Array.from(term).length >= 5 && FUZZY_SCRIPT.test(term);
}
function createSearchSnippet(text, matchedTerms, lang = "", maximumLength = 120) {
  const terms = new Set(matchedTerms);
  const words = displayWordSegments(text, lang);
  const matchingWords = words.filter((word) => word.isWordLike && tokenizeSearchText(word.segment, lang).some((term) => terms.has(term)));
  const firstMatch = matchingWords[0];
  const center = firstMatch ? firstMatch.index + firstMatch.segment.length / 2 : 0;
  const desiredStart = Math.max(0, Math.floor(center - maximumLength / 2));
  const desiredEnd = Math.min(text.length, desiredStart + maximumLength);
  const start = snippetBoundary(words, desiredStart, "start");
  const end = snippetBoundary(words, desiredEnd, "end");
  const safeStart = graphemeBoundary(text, start, lang, "start");
  const safeEnd = graphemeBoundary(text, Math.max(safeStart, end), lang, "end");
  const parts = [];
  if (safeStart > 0) parts.push({ text: "\u2026", match: false });
  let cursor = safeStart;
  for (const word of words) {
    const wordEnd = word.index + word.segment.length;
    if (wordEnd <= safeStart || word.index >= safeEnd) continue;
    if (word.index > cursor) parts.push({ text: text.slice(cursor, word.index), match: false });
    const segmentEnd = Math.min(wordEnd, safeEnd);
    const segmentText = text.slice(Math.max(word.index, safeStart), segmentEnd);
    const match = word.isWordLike && tokenizeSearchText(word.segment, lang).some((term) => terms.has(term));
    parts.push({ text: segmentText, match });
    cursor = segmentEnd;
  }
  if (cursor < safeEnd) parts.push({ text: text.slice(cursor, safeEnd), match: false });
  if (safeEnd < text.length) parts.push({ text: "\u2026", match: false });
  return parts.filter((part) => part.text);
}
function displayWordSegments(text, lang) {
  if (typeof Intl?.Segmenter === "function") {
    return Array.from(new Intl.Segmenter(lang || void 0, { granularity: "word" }).segment(text));
  }
  return [{ segment: text, index: 0, isWordLike: true }];
}
function snippetBoundary(words, offset, edge) {
  if (edge === "start") {
    return words.find((word2) => word2.index + word2.segment.length > offset)?.index ?? 0;
  }
  const word = words.find((part) => part.index >= offset);
  if (word) return word.index;
  const last2 = words.at(-1);
  return last2 ? last2.index + last2.segment.length : 0;
}
function graphemeBoundary(text, offset, lang, edge) {
  if (typeof Intl?.Segmenter !== "function") return offset;
  const graphemes = Array.from(new Intl.Segmenter(lang || void 0, { granularity: "grapheme" }).segment(text));
  if (edge === "start") {
    let boundary = 0;
    for (const part of graphemes) {
      if (part.index > offset) break;
      boundary = part.index;
    }
    return boundary;
  }
  return graphemes.find((part) => part.index >= offset)?.index ?? text.length;
}
var LANGUAGE_MARK_RULES, FALLBACK_SEPARATOR, CJK_RUN, FUZZY_SCRIPT;
var init_search_text = __esm({
  "convert/template/src/js/search-text.js"() {
    "use strict";
    LANGUAGE_MARK_RULES = {
      // Arabic vowel marks are optional in ordinary text; tatweel is decorative elongation.
      ar: /[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/gu,
      // Hebrew niqqud marks vowels and cantillation but is commonly omitted in otherwise identical text.
      he: /[\u0591-\u05bd\u05bf-\u05c7]/gu
    };
    FALLBACK_SEPARATOR = /[\p{White_Space}\p{P}]+/u;
    CJK_RUN = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]+/gu;
    FUZZY_SCRIPT = /^(?:\p{Script=Latin}|\p{Script=Cyrillic}|\p{Script=Greek})+$/u;
  }
});

// convert/template/src/js/keyboard-shortcut-settings.js
var keyboard_shortcut_settings_exports = {};
__export(keyboard_shortcut_settings_exports, {
  openKeyboardShortcutEditor: () => openKeyboardShortcutEditor
});
function openKeyboardShortcutEditor(openButton) {
  const settings = document.getElementById("webbook-settings");
  const panel = document.getElementById("webbook-keyboard-shortcuts") ?? buildEditor(openButton, settings);
  settings?.hidePopover?.();
  panel.showPopover();
  panel.querySelector(".webbook-popover-close")?.focus();
}
function buildEditor(openButton, settings) {
  const panel = document.createElement("section");
  panel.id = "webbook-keyboard-shortcuts";
  panel.className = "webbook";
  panel.setAttribute("popover", "");
  panel.setAttribute("aria-labelledby", "webbook-keyboard-shortcuts-heading");
  const heading = document.createElement("h2");
  heading.id = "webbook-keyboard-shortcuts-heading";
  heading.textContent = "Keyboard shortcuts";
  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "webbook-popover-close";
  closeButton.title = "Close";
  closeButton.setAttribute("aria-label", "Close keyboard shortcuts");
  closeButton.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.293 5.293a1 1 0 0 1 1.414 0L12 10.586l5.293-5.293a1 1 0 1 1 1.414 1.414L13.414 12l5.293 5.293a1 1 0 0 1-1.414 1.414L12 13.414l-5.293 5.293a1 1 0 0 1-1.414-1.414L10.586 12 5.293 6.707a1 1 0 0 1 0-1.414Z"/></svg>';
  closeButton.addEventListener("click", () => panel.hidePopover());
  panel.append(closeButton, heading);
  const instructions = document.createElement("p");
  instructions.className = "webbook-shortcut-instructions";
  instructions.textContent = "Tab, Enter and Space are reserved and cannot be assigned.";
  panel.append(instructions);
  const find = document.createElement("div");
  find.className = "webbook-shortcut-find";
  const findLabel = document.createElement("label");
  findLabel.htmlFor = "webbook-shortcut-find-input";
  findLabel.textContent = "Find a shortcut";
  const findInput2 = document.createElement("input");
  findInput2.type = "search";
  findInput2.id = "webbook-shortcut-find-input";
  findInput2.autocomplete = "off";
  findInput2.setAttribute("aria-describedby", "webbook-shortcut-find-status");
  const findStatus2 = document.createElement("p");
  findStatus2.id = "webbook-shortcut-find-status";
  findStatus2.setAttribute("role", "status");
  findStatus2.setAttribute("aria-atomic", "true");
  find.append(findLabel, findInput2, findStatus2);
  panel.append(find);
  let findTimer2, findStatusTimer2;
  const words = (text) => normalizeSearchText(String(text).replace(/[+:()]/g, " "), document.documentElement.lang || "").split(/\s+/).filter(Boolean);
  const MODIFIER_WORDS = { ctrl: "ctrl control", alt: "alt option", shift: "shift", meta: "meta cmd command" };
  const keyWords = (id) => getActionKeys(id).map((spec) => [
    ...Object.keys(MODIFIER_WORDS).filter((flag) => spec[flag]).map((flag) => MODIFIER_WORDS[flag]),
    // The key as spoken ("Backslash") and as shown (\)
    shortcutName(spec).ariaLabel.split(" plus ").pop(),
    shortcutName(spec).text.split("+").pop().replace(/^[⌃⌥⇧⌘]+/, "")
  ].join(" ")).join(" ");
  function applyFind2() {
    clearTimeout(findStatusTimer2);
    const wanted = words(findInput2.value);
    let matches2 = 0;
    for (const [id, row] of rows) {
      const haystack = words(`${row.action.label} ${row.action.group} ${keyWords(id)}`), keys = words(keyWords(id));
      const match = wanted.every((word) => [...word].length === 1 ? keys.includes(word) : haystack.some((have) => have.startsWith(word)));
      row.item.hidden = !match;
      if (match) matches2++;
    }
    for (const section of panel.querySelectorAll('section[aria-labelledby^="webbook-shortcuts-"]'))
      section.hidden = !section.querySelector("li:not([hidden])");
    if (!wanted.length) {
      findStatus2.textContent = "";
      return;
    }
    findStatusTimer2 = setTimeout(() => {
      findStatus2.textContent = matches2 === 0 ? "No shortcuts match" : `${matches2} ${matches2 === 1 ? "shortcut matches" : "shortcuts match"}`;
    }, 600);
  }
  findInput2.addEventListener("input", () => {
    clearTimeout(findTimer2);
    findTimer2 = setTimeout(applyFind2, 150);
  });
  findInput2.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !findInput2.value || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    event.stopPropagation();
    findInput2.value = "";
    applyFind2();
  });
  const status3 = document.createElement("p");
  status3.id = "webbook-shortcut-status";
  status3.className = "sr-only";
  status3.setAttribute("role", "status");
  status3.setAttribute("aria-atomic", "true");
  panel.append(status3);
  let announcementTimer2;
  const announce = (message) => {
    clearTimeout(announcementTimer2);
    status3.textContent = "";
    announcementTimer2 = setTimeout(() => {
      status3.textContent = message;
    }, 30);
  };
  const rows = /* @__PURE__ */ new Map();
  let capture = null;
  function appendKeyNames(container, keys) {
    container.replaceChildren();
    if (!keys.length) {
      container.append("None");
      return;
    }
    keys.forEach((key, index) => {
      if (index) container.append(", ");
      const kbd = document.createElement("kbd");
      const name = shortcutName(key);
      const visual = document.createElement("span");
      visual.setAttribute("aria-hidden", "true");
      visual.textContent = name.text;
      const spoken = document.createElement("span");
      spoken.className = "sr-only";
      spoken.textContent = name.ariaLabel;
      kbd.append(visual, spoken);
      container.append(kbd);
    });
  }
  function keysMatch(first, second) {
    return first.length === second.length && first.every((key, index) => {
      const other = second[index];
      return key.code === other.code && ["shift", "alt", "ctrl", "meta"].every((modifier) => Boolean(key[modifier]) === Boolean(other[modifier]));
    });
  }
  function keyNames(keys, spoken = false) {
    if (!keys.length) return "None";
    return keys.map((key) => {
      const name = shortcutName(key);
      return spoken ? name.ariaLabel : name.text;
    }).join(", ");
  }
  function resetRestoreConfirmation(row) {
    row.confirmingRestore = false;
    row.restore.textContent = `Restore default ${keyNames(row.action.defaultKeys)}`;
    row.restore.setAttribute("aria-label", `Restore default ${keyNames(row.action.defaultKeys, true)} for ${row.action.label}`);
    row.restoreWarning.hidden = true;
    row.restoreWarning.textContent = "";
  }
  function refresh3() {
    for (const [id, row] of rows) {
      const keys = getActionKeys(id);
      appendKeyNames(row.keys, keys);
      row.pendingAssignment = null;
      row.change.textContent = "Change";
      row.change.setAttribute("aria-label", `Change shortcut for ${row.action.label}`);
      row.changeWarning.hidden = true;
      row.changeWarning.textContent = "";
      row.restore.hidden = keysMatch(keys, row.action.defaultKeys);
      resetRestoreConfirmation(row);
      const warning = keys.map(shortcutWarning).find(Boolean) ?? "";
      row.warning.textContent = warning;
      row.warning.hidden = !warning;
    }
  }
  function endCapture({ focus = true } = {}) {
    if (!capture) return;
    const button2 = capture.button;
    capture = null;
    setShortcutCapture(false);
    button2.textContent = "Change";
    button2.setAttribute("aria-label", `Change shortcut for ${rows.get(button2.dataset.action).action.label}`);
    if (focus) button2.focus({ preventScroll: true });
  }
  function startCapture(action, button2) {
    endCapture({ focus: false });
    for (const row of rows.values()) {
      row.pendingAssignment = null;
      row.change.textContent = "Change";
      row.change.setAttribute("aria-label", `Change shortcut for ${row.action.label}`);
      row.changeWarning.hidden = true;
      row.changeWarning.textContent = "";
      resetRestoreConfirmation(row);
    }
    capture = { action, button: button2 };
    setShortcutCapture(true);
    button2.textContent = "Press a key\u2026";
    button2.setAttribute("aria-label", `Press a key for ${action.label}`);
    announce(`Press the new shortcut for ${action.label}, or Escape to cancel.`);
  }
  for (const group of ["Narration", "Navigation", "Panels", "Reading", "Settings"]) {
    const actions2 = getActions().filter((action) => action.group === group).sort((first, second) => ACTION_ORDER.indexOf(first.id) - ACTION_ORDER.indexOf(second.id));
    if (!actions2.length) continue;
    const section = document.createElement("section");
    const groupHeading = document.createElement("h3");
    groupHeading.id = `webbook-shortcuts-${group.toLowerCase()}`;
    groupHeading.textContent = group;
    section.setAttribute("aria-labelledby", groupHeading.id);
    const list2 = document.createElement("ul");
    section.append(groupHeading, list2);
    panel.append(section);
    for (const action of actions2) {
      const row = document.createElement("li");
      const label = document.createElement("span");
      label.className = "webbook-shortcut-label";
      label.id = `webbook-shortcut-${action.id}-label`;
      label.textContent = action.label;
      const keys = document.createElement("span");
      keys.className = "webbook-shortcut-keys";
      keys.id = `webbook-shortcut-${action.id}-keys`;
      const controls = document.createElement("div");
      controls.className = "webbook-shortcut-controls";
      const button2 = document.createElement("button");
      button2.type = "button";
      button2.textContent = "Change";
      button2.dataset.action = action.id;
      button2.setAttribute("aria-label", `Change shortcut for ${action.label}`);
      const changeWarning = document.createElement("p");
      changeWarning.className = "webbook-shortcut-conflict-warning";
      changeWarning.id = `webbook-shortcut-${action.id}-change-warning`;
      changeWarning.setAttribute("role", "status");
      changeWarning.setAttribute("aria-atomic", "true");
      changeWarning.hidden = true;
      button2.setAttribute("aria-describedby", `${keys.id} ${changeWarning.id}`);
      button2.addEventListener("click", () => {
        const rowState = rows.get(action.id);
        if (!rowState?.pendingAssignment) {
          startCapture(action, button2);
          return;
        }
        const spec = rowState.pendingAssignment;
        const moved = assignShortcut(action.id, spec);
        refresh3();
        const name = shortcutName(spec).ariaLabel;
        announce(`${name} moved from ${moved.map((other) => other.label).join(", ")} to ${action.label}.${shortcutWarning(spec) ? ` ${shortcutWarning(spec)}` : ""}`);
        button2.focus({ preventScroll: true });
      });
      button2.addEventListener("blur", () => {
        if (capture?.button !== button2) return;
        endCapture({ focus: false });
        announce("Shortcut change canceled.");
      });
      const remove2 = document.createElement("button");
      remove2.type = "button";
      remove2.textContent = "Remove";
      remove2.setAttribute("aria-label", `Remove shortcut for ${action.label}`);
      remove2.addEventListener("click", () => {
        endCapture({ focus: false });
        removeShortcut(action.id);
        refresh3();
        announce(`Shortcut removed for ${action.label}.`);
      });
      const restore = document.createElement("button");
      restore.type = "button";
      restore.className = "webbook-shortcut-restore";
      const restoreWarning = document.createElement("p");
      restoreWarning.className = "webbook-shortcut-conflict-warning";
      restoreWarning.id = `webbook-shortcut-${action.id}-restore-warning`;
      restoreWarning.setAttribute("role", "status");
      restoreWarning.setAttribute("aria-atomic", "true");
      restoreWarning.hidden = true;
      restore.setAttribute("aria-describedby", restoreWarning.id);
      restore.addEventListener("click", () => {
        for (const [otherId, otherRow] of rows) {
          if (otherId !== action.id && otherRow.confirmingRestore) resetRestoreConfirmation(otherRow);
          otherRow.pendingAssignment = null;
          otherRow.change.textContent = "Change";
          otherRow.change.setAttribute("aria-label", `Change shortcut for ${otherRow.action.label}`);
          otherRow.changeWarning.hidden = true;
          otherRow.changeWarning.textContent = "";
        }
        const conflicts = shortcutConflicts(action.id, action.defaultKeys);
        if (conflicts.length && !rows.get(action.id).confirmingRestore) {
          const names = conflicts.map((other) => other.label).join(", ");
          const defaults = keyNames(action.defaultKeys, true);
          const message = `${defaults} is currently used by ${names}. Restoring the default will remove it from ${names}.`;
          rows.get(action.id).confirmingRestore = true;
          restore.textContent = `Confirm restore default ${keyNames(action.defaultKeys)}`;
          restore.setAttribute("aria-label", `Confirm restore default ${defaults} for ${action.label}`);
          restoreWarning.hidden = false;
          restoreWarning.textContent = message;
          return;
        }
        const moved = restoreActionDefaults(action.id);
        refresh3();
        const movedMessage = moved.length ? ` ${keyNames(action.defaultKeys, true)} was removed from ${moved.map((other) => other.label).join(", ")}.` : "";
        announce(`Default restored for ${action.label}.${movedMessage}`);
        rows.get(action.id).change.focus({ preventScroll: true });
      });
      const warning = document.createElement("p");
      warning.className = "webbook-shortcut-warning";
      warning.hidden = true;
      controls.append(button2, remove2, restore);
      row.append(label, keys, controls, changeWarning, restoreWarning, warning);
      list2.append(row);
      rows.set(action.id, { action, item: row, keys, change: button2, changeWarning, restore, restoreWarning, warning, confirmingRestore: false, pendingAssignment: null });
    }
  }
  const reset = document.createElement("button");
  reset.type = "button";
  reset.textContent = "Reset to defaults";
  reset.addEventListener("click", () => {
    endCapture({ focus: false });
    resetShortcuts();
    refresh3();
    announce("Keyboard shortcuts reset to defaults.");
  });
  panel.append(reset);
  document.body.append(panel);
  refresh3();
  loadKeyboardLayout().then(refresh3);
  document.addEventListener("keydown", (event) => {
    if (!capture || event.isComposing || event.repeat || MODIFIER_CODES.test(event.code)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const { action } = capture;
    if (event.code === "Escape") {
      endCapture();
      announce("Shortcut change canceled.");
      return;
    }
    const spec = keySpecForEvent(event);
    const rejection = shortcutRejection(spec, action.id);
    endCapture();
    if (rejection) {
      announce(rejection);
      return;
    }
    const conflicts = shortcutConflicts(action.id, [spec]);
    if (conflicts.length) {
      const row = rows.get(action.id);
      const names = conflicts.map((other) => other.label).join(", ");
      const name2 = shortcutName(spec);
      row.pendingAssignment = spec;
      row.change.textContent = `Confirm change to ${name2.text}`;
      row.change.setAttribute("aria-label", `Confirm change shortcut for ${action.label} to ${name2.ariaLabel}`);
      row.changeWarning.hidden = false;
      row.changeWarning.textContent = `${name2.ariaLabel} is currently used by ${names}. Assigning it to ${action.label} will remove it from ${names}.`;
      return;
    }
    assignShortcut(action.id, spec);
    refresh3();
    const name = shortcutName(spec).ariaLabel;
    announce(`${name} assigned to ${action.label}.${shortcutWarning(spec) ? ` ${shortcutWarning(spec)}` : ""}`);
  }, { capture: true });
  panel.addEventListener("beforetoggle", (event) => {
    if (event.newState === "closed") endCapture({ focus: false });
  });
  panel.addEventListener("toggle", (event) => {
    if (event.newState === "open") return;
    settings?.addEventListener("toggle", (settingsEvent) => {
      if (settingsEvent.newState === "open") openButton.focus({ preventScroll: true });
    }, { once: true });
    settings?.showPopover?.();
  });
  return panel;
}
var MODIFIER_CODES, ACTION_ORDER;
var init_keyboard_shortcut_settings = __esm({
  "convert/template/src/js/keyboard-shortcut-settings.js"() {
    "use strict";
    init_reader_actions();
    init_search_text();
    init_keyboard_shortcuts();
    MODIFIER_CODES = /^(Shift|Control|Alt|Meta)(Left|Right)$|^(AltGraph|CapsLock|NumLock|ScrollLock|Fn|FnLock)$/;
    ACTION_ORDER = [
      "play-pause",
      "previous-phrase",
      "next-phrase",
      "go-to-narration",
      "play-from-here",
      "skip-past",
      "rate-down",
      "rate-up",
      "previous-page",
      "next-page",
      "open-toc",
      "toc-levels",
      "open-settings",
      "open-goto-page",
      "open-search",
      "open-about",
      "font-smaller",
      "font-larger",
      "toggle-caption-mode",
      "export-settings",
      "import-settings",
      "reset-settings",
      "copy-equation",
      "copy-selection",
      "copy-code",
      "image-zoom-in",
      "image-zoom-out",
      "image-zoom-fit"
    ];
  }
});

// convert/template/src/js/keyboard-shortcuts.js
function keySpecForEvent(event) {
  return { code: event.code, shift: event.shiftKey, alt: event.altKey, ctrl: event.ctrlKey, meta: event.metaKey };
}
function normalizeKeySpec(spec) {
  if (!spec || typeof spec !== "object" || typeof spec.code !== "string") return null;
  if (!Object.hasOwn(KEY_NAMES, spec.code) && !/^(Key[A-Z]|Digit[0-9]|Numpad[0-9]|F([1-9]|1[0-9]|2[0-4]))$/.test(spec.code)) return null;
  if (MODIFIERS.some((name) => spec[name] !== void 0 && typeof spec[name] !== "boolean")) return null;
  return { code: spec.code, ...Object.fromEntries(MODIFIERS.map((name) => [name, spec[name] === true])) };
}
function sameKey(first, second) {
  return first.code === second.code && MODIFIERS.every((name) => Boolean(first[name]) === Boolean(second[name]));
}
function shortcutRejection(spec, actionId) {
  if (["Tab", "Enter", "NumpadEnter", "Space"].includes(spec.code)) {
    return "Tab, Enter and Space are reserved for moving between and activating controls.";
  }
  if (spec.code === "Escape" && actionId !== "skip-past") return "Escape is reserved for Skip past.";
  if (!normalizeKeySpec(spec)) return "This key cannot be used as a shortcut. Choose another key.";
  return "";
}
function isBrowseModeKey(spec) {
  if (spec.shift && !spec.alt && !spec.ctrl && !spec.meta && ["Comma", "Period"].includes(spec.code)) return true;
  return !MODIFIERS.some((name) => spec[name]) && (/^Key[A-Z]$/.test(spec.code) || ["Comma", "Minus", "Semicolon", "Slash", "Quote"].includes(spec.code));
}
function isBrowserKey(spec) {
  return spec.alt && spec.shift && !spec.ctrl && !spec.meta && ["KeyA", "KeyB", "KeyI", "KeyN", "KeyT"].includes(spec.code);
}
function shortcutWarning(spec) {
  if (isBrowseModeKey(spec)) return "Warning: this key is a screen reader command in browse mode.";
  if (isBrowserKey(spec)) return "Warning: Chrome and Edge use this key for their own commands.";
  return "";
}
function readChanges() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY3));
    if (saved?.version !== 1 || !saved.bindings || typeof saved.bindings !== "object") return {};
    const result2 = {};
    for (const action of getActions()) {
      if (!Object.hasOwn(saved.bindings, action.id)) continue;
      const specs = saved.bindings[action.id];
      if (!Array.isArray(specs)) continue;
      const valid = specs.map(normalizeKeySpec).filter((spec) => spec && !shortcutRejection(spec, action.id));
      if (specs.length && !valid.length) continue;
      result2[action.id] = valid.filter((spec, index) => valid.findIndex((other) => sameKey(spec, other)) === index);
    }
    return result2;
  } catch {
    return {};
  }
}
function saveChanges() {
  try {
    if (Object.keys(changes).length) localStorage.setItem(STORAGE_KEY3, JSON.stringify({ version: 1, bindings: changes }));
    else localStorage.removeItem(STORAGE_KEY3);
  } catch {
  }
}
function getActionKeys(id) {
  const action = getActions().find((action2) => action2.id === id);
  return changes[id] ?? action?.defaultKeys ?? [];
}
function setActionKeys(action, keys) {
  if (keys.length === action.defaultKeys.length && keys.every((key, index) => sameKey(key, action.defaultKeys[index]))) {
    delete changes[action.id];
  } else {
    changes[action.id] = keys;
  }
}
function assignShortcut(id, spec) {
  const key = normalizeKeySpec(spec);
  const action = getActions().find((action2) => action2.id === id);
  if (!action || !key || shortcutRejection(key, id)) return [];
  const moved = [];
  for (const other of getActions()) {
    if (other.id === id) continue;
    const keys = getActionKeys(other.id);
    if (!keys.some((current) => sameKey(current, key))) continue;
    setActionKeys(other, keys.filter((current) => !sameKey(current, key)));
    moved.push(other);
  }
  setActionKeys(action, [key]);
  saveChanges();
  return moved;
}
function shortcutConflicts(id, keys) {
  return getActions().filter((action) => action.id !== id && getActionKeys(action.id).some((current) => keys.some((key) => sameKey(current, key))));
}
function restoreActionDefaults(id) {
  const action = getActions().find((action2) => action2.id === id);
  if (!action) return [];
  const moved = shortcutConflicts(id, action.defaultKeys);
  for (const other of moved) {
    const keys = getActionKeys(other.id);
    setActionKeys(other, keys.filter((current) => !action.defaultKeys.some((key) => sameKey(current, key))));
  }
  setActionKeys(action, action.defaultKeys);
  saveChanges();
  return moved;
}
function removeShortcut(id) {
  const action = getActions().find((action2) => action2.id === id);
  if (!action) return;
  setActionKeys(action, []);
  saveChanges();
}
function resetShortcuts() {
  changes = {};
  saveChanges();
}
function setShortcutCapture(active) {
  capturing = active;
}
function showShortcutHint(button2, actionId) {
  button2.querySelector(".webbook-shortcut-hint")?.remove();
  button2.removeAttribute("aria-keyshortcuts");
  const [spec] = keyboardShortcutsEnabled() ? getActionKeys(actionId) : [];
  if (!spec) return;
  const modifiers = [["ctrl", "Control"], ["alt", "Alt"], ["shift", "Shift"], ["meta", "Meta"]].filter(([flag]) => spec[flag]).map(([, name]) => name);
  button2.setAttribute("aria-keyshortcuts", [...modifiers, spec.code.replace(/^(Key|Digit)/, "")].join("+"));
  const hint = document.createElement("kbd");
  hint.className = "webbook-shortcut-hint";
  hint.setAttribute("aria-hidden", "true");
  hint.textContent = shortcutName(spec).text;
  button2.append(hint);
}
function shortcutName(spec) {
  const mac = /Mac|iPhone|iPad/.test(navigator.platform);
  const fallback = mac && MAC_KEY_NAMES[spec.code] || KEY_NAMES[spec.code] || [spec.code.replace(/^(Key|Digit)/, "").replace(/^Numpad/, "Numpad "), spec.code.replace(/^(Key|Digit)/, "").replace(/^Numpad/, "Numpad ")];
  const layoutKey = layoutMap?.get(spec.code);
  const key = layoutKey ? /^[a-z]$/i.test(layoutKey) ? layoutKey.toUpperCase() : layoutKey : fallback[0];
  const spoken = layoutKey ? SPOKEN_CHARACTERS[key] ?? key : fallback[1];
  const names = [["ctrl", "Ctrl", "Control", "\u2303"], ["alt", "Alt", mac ? "Option" : "Alt", "\u2325"], ["shift", "Shift", "Shift", "\u21E7"], ["meta", mac ? "Cmd" : "Meta", mac ? "Command" : "Meta", "\u2318"]];
  const modifiers = names.filter(([flag]) => spec[flag]);
  return {
    text: mac ? modifiers.map(([, , , symbol]) => symbol).join("") + key : [...modifiers.map(([, label]) => label), key].join("+"),
    ariaLabel: [...modifiers.map(([, , label]) => label), spoken].join(" plus ")
  };
}
async function loadKeyboardLayout() {
  try {
    layoutMap = await navigator.keyboard?.getLayoutMap();
  } catch {
  }
}
function initKeyboardShortcutEditorButton() {
  const toggle = document.getElementById("webbook-keyboard-shortcuts-toggle");
  if (!toggle || document.querySelector(".webbook-keyboard-shortcuts-row")) return;
  const openRow = document.createElement("div");
  openRow.className = "webbook-keyboard-shortcuts-row";
  const openButton = document.createElement("button");
  openButton.type = "button";
  openButton.textContent = "Change keyboard shortcuts";
  openRow.append(openButton);
  appendSetting("keyboard", openRow);
  openButton.addEventListener("click", async () => {
    const { openKeyboardShortcutEditor: openKeyboardShortcutEditor2 } = await Promise.resolve().then(() => (init_keyboard_shortcut_settings(), keyboard_shortcut_settings_exports));
    openKeyboardShortcutEditor2(openButton);
  });
}
function initKeyboardShortcuts2() {
  if (initialized) return;
  initialized = true;
  changes = readChanges();
  initReaderActionStatus();
  document.addEventListener("keydown", (event) => {
    if (capturing || event.defaultPrevented || event.isComposing || !keyboardShortcutsEnabled()) return;
    if (isTextEntryTarget(event.target)) return;
    const key = keySpecForEvent(event);
    const action = getActions().find((action2) => getActionKeys(action2.id).some((spec) => sameKey(spec, key)));
    if (document.querySelector("#webbook-image-viewer[open]")) {
      if (!action?.inImageViewer || !action.isAvailable()) return;
      event.preventDefault();
      runAction(action.id);
      return;
    }
    if (isAnyPopoverOpen() && !(action?.inPanels && (key.alt || key.ctrl || key.meta))) return;
    if (!action || event.repeat && !REPEAT_ACTIONS.has(action.id) || !action.isAvailable()) return;
    event.preventDefault();
    runAction(action.id);
  });
}
var STORAGE_KEY3, MODIFIERS, REPEAT_ACTIONS, KEY_NAMES, MAC_KEY_NAMES, SPOKEN_CHARACTERS, changes, capturing, initialized, layoutMap;
var init_keyboard_shortcuts = __esm({
  "convert/template/src/js/keyboard-shortcuts.js"() {
    "use strict";
    init_settings_sections();
    init_reader_actions();
    init_settings();
    init_dom_utils();
    STORAGE_KEY3 = "webbook-keyboard-shortcut-map";
    MODIFIERS = ["shift", "alt", "ctrl", "meta"];
    REPEAT_ACTIONS = /* @__PURE__ */ new Set(["rate-down", "rate-up", "font-smaller", "font-larger"]);
    KEY_NAMES = {
      BracketLeft: ["[", "Left bracket"],
      BracketRight: ["]", "Right bracket"],
      Backslash: ["\\", "Backslash"],
      IntlBackslash: ["\\", "Backslash"],
      Comma: [",", "Comma"],
      Period: [".", "Period"],
      Slash: ["/", "Slash"],
      Semicolon: [";", "Semicolon"],
      Quote: ["'", "Apostrophe"],
      Minus: ["-", "Minus"],
      Equal: ["=", "Equals"],
      Backquote: ["`", "Backquote"],
      Escape: ["Escape", "Escape"],
      Backspace: ["Backspace", "Backspace"],
      Delete: ["Delete", "Delete"],
      Insert: ["Insert", "Insert"],
      Home: ["Home", "Home"],
      End: ["End", "End"],
      PageUp: ["Page Up", "Page up"],
      PageDown: ["Page Down", "Page down"],
      ArrowUp: ["\u2191", "Up arrow"],
      ArrowDown: ["\u2193", "Down arrow"],
      ArrowLeft: ["\u2190", "Left arrow"],
      ArrowRight: ["\u2192", "Right arrow"],
      NumpadAdd: ["Numpad +", "Numpad plus"],
      NumpadSubtract: ["Numpad \u2212", "Numpad minus"],
      NumpadMultiply: ["Numpad *", "Numpad multiply"],
      NumpadDivide: ["Numpad /", "Numpad divide"],
      NumpadDecimal: ["Numpad .", "Numpad decimal"],
      NumpadEqual: ["Numpad =", "Numpad equals"],
      IntlRo: ["IntlRo", "International Ro key"],
      IntlYen: ["\xA5", "Yen"]
    };
    MAC_KEY_NAMES = {
      Backspace: ["\u232B", "Delete"],
      Delete: ["\u2326", "Forward delete"]
    };
    SPOKEN_CHARACTERS = Object.fromEntries(Object.values(KEY_NAMES).map(([key, name]) => [key, name]));
    changes = {};
    capturing = false;
    initialized = false;
    layoutMap = null;
  }
});

// convert/template/src/js/search-anchor.js
function searchablePassages(root2) {
  if (!root2) return [];
  return Array.from(root2.querySelectorAll(BLOCK_SELECTOR)).filter((element) => {
    if (element.matches(".epubtype_pagebreak")) return false;
    return !element.parentElement?.closest(BLOCK_SELECTOR) && passageText(element);
  });
}
function passageText(element) {
  const text = collapseWhitespace(element.textContent || "");
  if (text) return text;
  const images = element.matches("img[alt]") ? [element] : Array.from(element.querySelectorAll("img[alt]"));
  return collapseWhitespace(images.map((image) => image.getAttribute("alt") || "").join(" "));
}
function resolveTextQuote(root2, selector) {
  if (!selector || selector.type !== "TextQuoteSelector" || !selector.exact) return null;
  const passages = searchablePassages(root2);
  const exactMatches = passages.map((element, index) => ({ element, index })).filter(({ element }) => passageText(element) === selector.exact);
  if (exactMatches.length < 2) return exactMatches[0]?.element || null;
  const contextualMatch = exactMatches.find(({ index }) => {
    const previous = index > 0 ? passageText(passages[index - 1]) : "";
    const next = index + 1 < passages.length ? passageText(passages[index + 1]) : "";
    return (!selector.prefix || previous.endsWith(selector.prefix)) && (!selector.suffix || next.startsWith(selector.suffix));
  });
  return contextualMatch?.element || exactMatches[0].element;
}
function collapseWhitespace(value) {
  return value.replace(/\s+/g, " ").trim();
}
var BLOCK_SELECTOR;
var init_search_anchor = __esm({
  "convert/template/src/js/search-anchor.js"() {
    "use strict";
    BLOCK_SELECTOR = "p, li, h1, h2, h3, h4, h5, h6, td, th, blockquote, figcaption, dd, dt, caption";
  }
});

// convert/template/src/js/search-ranking.js
function searchMatchQuality(match, queryTerms) {
  const indexedTerms = Object.keys(match.match || {});
  return queryTerms.reduce((quality, queryTerm) => {
    if (indexedTerms.includes(queryTerm)) return quality;
    if (indexedTerms.some((indexedTerm) => indexedTerm.startsWith(queryTerm))) {
      return Math.max(quality, MATCH_QUALITY.prefix);
    }
    return MATCH_QUALITY.fuzzy;
  }, MATCH_QUALITY.exact);
}
function compareSearchResults(first, second) {
  return first.matchQuality - second.matchQuality || first.order - second.order;
}
var MATCH_QUALITY;
var init_search_ranking = __esm({
  "convert/template/src/js/search-ranking.js"() {
    "use strict";
    MATCH_QUALITY = {
      exact: 0,
      prefix: 1,
      fuzzy: 2
    };
  }
});

// convert/template/src/js/vendor/minisearch.js
var minisearch_exports = {};
__export(minisearch_exports, {
  default: () => MiniSearch
});
var ENTRIES, KEYS, VALUES2, LEAF, TreeIterator, last$1, fuzzySearch, recurse, SearchableMap, trackDown, lookup, createPath, remove, cleanup, merge, last, OR, AND, AND_NOT, MiniSearch, getOwnProperty, combinators, defaultBM25params, calcBM25Score, termToQuerySpec, defaultOptions, defaultSearchOptions, defaultAutoSuggestOptions, defaultVacuumOptions, defaultVacuumConditions, defaultAutoVacuumOptions, assignUniqueTerm, assignUniqueTerms, byScore, createMap, objectToNumericMap, objectToNumericMapAsync, wait, SPACE_OR_PUNCTUATION;
var init_minisearch = __esm({
  "convert/template/src/js/vendor/minisearch.js"() {
    "use strict";
    ENTRIES = "ENTRIES";
    KEYS = "KEYS";
    VALUES2 = "VALUES";
    LEAF = "";
    TreeIterator = class {
      constructor(set, type) {
        const node = set._tree;
        const keys = Array.from(node.keys());
        this.set = set;
        this._type = type;
        this._path = keys.length > 0 ? [{ node, keys }] : [];
      }
      next() {
        const value = this.dive();
        this.backtrack();
        return value;
      }
      dive() {
        if (this._path.length === 0) {
          return { done: true, value: void 0 };
        }
        const { node, keys } = last$1(this._path);
        if (last$1(keys) === LEAF) {
          return { done: false, value: this.result() };
        }
        const child = node.get(last$1(keys));
        this._path.push({ node: child, keys: Array.from(child.keys()) });
        return this.dive();
      }
      backtrack() {
        if (this._path.length === 0) {
          return;
        }
        const keys = last$1(this._path).keys;
        keys.pop();
        if (keys.length > 0) {
          return;
        }
        this._path.pop();
        this.backtrack();
      }
      key() {
        return this.set._prefix + this._path.map(({ keys }) => last$1(keys)).filter((key) => key !== LEAF).join("");
      }
      value() {
        return last$1(this._path).node.get(LEAF);
      }
      result() {
        switch (this._type) {
          case VALUES2:
            return this.value();
          case KEYS:
            return this.key();
          default:
            return [this.key(), this.value()];
        }
      }
      [Symbol.iterator]() {
        return this;
      }
    };
    last$1 = (array) => {
      return array[array.length - 1];
    };
    fuzzySearch = (node, query, maxDistance) => {
      const results = /* @__PURE__ */ new Map();
      if (query === void 0)
        return results;
      const n = query.length + 1;
      const m = n + maxDistance;
      const matrix = new Uint8Array(m * n).fill(maxDistance + 1);
      for (let j = 0; j < n; ++j)
        matrix[j] = j;
      for (let i = 1; i < m; ++i)
        matrix[i * n] = i;
      recurse(node, query, maxDistance, results, matrix, 1, n, "");
      return results;
    };
    recurse = (node, query, maxDistance, results, matrix, m, n, prefix) => {
      const offset = m * n;
      key: for (const key of node.keys()) {
        if (key === LEAF) {
          const distance = matrix[offset - 1];
          if (distance <= maxDistance) {
            results.set(prefix, [node.get(key), distance]);
          }
        } else {
          let i = m;
          for (let pos = 0; pos < key.length; ++pos, ++i) {
            const char = key[pos];
            const thisRowOffset = n * i;
            const prevRowOffset = thisRowOffset - n;
            let minDistance = matrix[thisRowOffset];
            const jmin = Math.max(0, i - maxDistance - 1);
            const jmax = Math.min(n - 1, i + maxDistance);
            for (let j = jmin; j < jmax; ++j) {
              const different = char !== query[j];
              const rpl = matrix[prevRowOffset + j] + +different;
              const del = matrix[prevRowOffset + j + 1] + 1;
              const ins = matrix[thisRowOffset + j] + 1;
              const dist = matrix[thisRowOffset + j + 1] = Math.min(rpl, del, ins);
              if (dist < minDistance)
                minDistance = dist;
            }
            if (minDistance > maxDistance) {
              continue key;
            }
          }
          recurse(node.get(key), query, maxDistance, results, matrix, i, n, prefix + key);
        }
      }
    };
    SearchableMap = class _SearchableMap {
      /**
       * The constructor is normally called without arguments, creating an empty
       * map. In order to create a {@link SearchableMap} from an iterable or from an
       * object, check {@link SearchableMap.from} and {@link
       * SearchableMap.fromObject}.
       *
       * The constructor arguments are for internal use, when creating derived
       * mutable views of a map at a prefix.
       */
      constructor(tree = /* @__PURE__ */ new Map(), prefix = "") {
        this._size = void 0;
        this._tree = tree;
        this._prefix = prefix;
      }
      /**
       * Creates and returns a mutable view of this {@link SearchableMap},
       * containing only entries that share the given prefix.
       *
       * ### Usage:
       *
       * ```javascript
       * let map = new SearchableMap()
       * map.set("unicorn", 1)
       * map.set("universe", 2)
       * map.set("university", 3)
       * map.set("unique", 4)
       * map.set("hello", 5)
       *
       * let uni = map.atPrefix("uni")
       * uni.get("unique") // => 4
       * uni.get("unicorn") // => 1
       * uni.get("hello") // => undefined
       *
       * let univer = map.atPrefix("univer")
       * univer.get("unique") // => undefined
       * univer.get("universe") // => 2
       * univer.get("university") // => 3
       * ```
       *
       * @param prefix  The prefix
       * @return A {@link SearchableMap} representing a mutable view of the original
       * Map at the given prefix
       */
      atPrefix(prefix) {
        if (!prefix.startsWith(this._prefix)) {
          throw new Error("Mismatched prefix");
        }
        const [node, path] = trackDown(this._tree, prefix.slice(this._prefix.length));
        if (node === void 0) {
          const [parentNode, key] = last(path);
          for (const k of parentNode.keys()) {
            if (k !== LEAF && k.startsWith(key)) {
              const node2 = /* @__PURE__ */ new Map();
              node2.set(k.slice(key.length), parentNode.get(k));
              return new _SearchableMap(node2, prefix);
            }
          }
        }
        return new _SearchableMap(node, prefix);
      }
      /**
       * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/clear
       */
      clear() {
        this._size = void 0;
        this._tree.clear();
      }
      /**
       * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/delete
       * @param key  Key to delete
       */
      delete(key) {
        this._size = void 0;
        return remove(this._tree, key);
      }
      /**
       * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/entries
       * @return An iterator iterating through `[key, value]` entries.
       */
      entries() {
        return new TreeIterator(this, ENTRIES);
      }
      /**
       * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/forEach
       * @param fn  Iteration function
       */
      forEach(fn) {
        for (const [key, value] of this) {
          fn(key, value, this);
        }
      }
      /**
       * Returns a Map of all the entries that have a key within the given edit
       * distance from the search key. The keys of the returned Map are the matching
       * keys, while the values are two-element arrays where the first element is
       * the value associated to the key, and the second is the edit distance of the
       * key to the search key.
       *
       * ### Usage:
       *
       * ```javascript
       * let map = new SearchableMap()
       * map.set('hello', 'world')
       * map.set('hell', 'yeah')
       * map.set('ciao', 'mondo')
       *
       * // Get all entries that match the key 'hallo' with a maximum edit distance of 2
       * map.fuzzyGet('hallo', 2)
       * // => Map(2) { 'hello' => ['world', 1], 'hell' => ['yeah', 2] }
       *
       * // In the example, the "hello" key has value "world" and edit distance of 1
       * // (change "e" to "a"), the key "hell" has value "yeah" and edit distance of 2
       * // (change "e" to "a", delete "o")
       * ```
       *
       * @param key  The search key
       * @param maxEditDistance  The maximum edit distance (Levenshtein)
       * @return A Map of the matching keys to their value and edit distance
       */
      fuzzyGet(key, maxEditDistance) {
        return fuzzySearch(this._tree, key, maxEditDistance);
      }
      /**
       * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/get
       * @param key  Key to get
       * @return Value associated to the key, or `undefined` if the key is not
       * found.
       */
      get(key) {
        const node = lookup(this._tree, key);
        return node !== void 0 ? node.get(LEAF) : void 0;
      }
      /**
       * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/has
       * @param key  Key
       * @return True if the key is in the map, false otherwise
       */
      has(key) {
        const node = lookup(this._tree, key);
        return node !== void 0 && node.has(LEAF);
      }
      /**
       * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/keys
       * @return An `Iterable` iterating through keys
       */
      keys() {
        return new TreeIterator(this, KEYS);
      }
      /**
       * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/set
       * @param key  Key to set
       * @param value  Value to associate to the key
       * @return The {@link SearchableMap} itself, to allow chaining
       */
      set(key, value) {
        if (typeof key !== "string") {
          throw new Error("key must be a string");
        }
        this._size = void 0;
        const node = createPath(this._tree, key);
        node.set(LEAF, value);
        return this;
      }
      /**
       * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/size
       */
      get size() {
        if (this._size) {
          return this._size;
        }
        this._size = 0;
        const iter = this.entries();
        while (!iter.next().done)
          this._size += 1;
        return this._size;
      }
      /**
       * Updates the value at the given key using the provided function. The function
       * is called with the current value at the key, and its return value is used as
       * the new value to be set.
       *
       * ### Example:
       *
       * ```javascript
       * // Increment the current value by one
       * searchableMap.update('somekey', (currentValue) => currentValue == null ? 0 : currentValue + 1)
       * ```
       *
       * If the value at the given key is or will be an object, it might not require
       * re-assignment. In that case it is better to use `fetch()`, because it is
       * faster.
       *
       * @param key  The key to update
       * @param fn  The function used to compute the new value from the current one
       * @return The {@link SearchableMap} itself, to allow chaining
       */
      update(key, fn) {
        if (typeof key !== "string") {
          throw new Error("key must be a string");
        }
        this._size = void 0;
        const node = createPath(this._tree, key);
        node.set(LEAF, fn(node.get(LEAF)));
        return this;
      }
      /**
       * Fetches the value of the given key. If the value does not exist, calls the
       * given function to create a new value, which is inserted at the given key
       * and subsequently returned.
       *
       * ### Example:
       *
       * ```javascript
       * const map = searchableMap.fetch('somekey', () => new Map())
       * map.set('foo', 'bar')
       * ```
       *
       * @param key  The key to update
       * @param initial  A function that creates a new value if the key does not exist
       * @return The existing or new value at the given key
       */
      fetch(key, initial) {
        if (typeof key !== "string") {
          throw new Error("key must be a string");
        }
        this._size = void 0;
        const node = createPath(this._tree, key);
        let value = node.get(LEAF);
        if (value === void 0) {
          node.set(LEAF, value = initial());
        }
        return value;
      }
      /**
       * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/values
       * @return An `Iterable` iterating through values.
       */
      values() {
        return new TreeIterator(this, VALUES2);
      }
      /**
       * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/@@iterator
       */
      [Symbol.iterator]() {
        return this.entries();
      }
      /**
       * Creates a {@link SearchableMap} from an `Iterable` of entries
       *
       * @param entries  Entries to be inserted in the {@link SearchableMap}
       * @return A new {@link SearchableMap} with the given entries
       */
      static from(entries) {
        const tree = new _SearchableMap();
        for (const [key, value] of entries) {
          tree.set(key, value);
        }
        return tree;
      }
      /**
       * Creates a {@link SearchableMap} from the iterable properties of a JavaScript object
       *
       * @param object  Object of entries for the {@link SearchableMap}
       * @return A new {@link SearchableMap} with the given entries
       */
      static fromObject(object) {
        return _SearchableMap.from(Object.entries(object));
      }
    };
    trackDown = (tree, key, path = []) => {
      if (key.length === 0 || tree == null) {
        return [tree, path];
      }
      for (const k of tree.keys()) {
        if (k !== LEAF && key.startsWith(k)) {
          path.push([tree, k]);
          return trackDown(tree.get(k), key.slice(k.length), path);
        }
      }
      path.push([tree, key]);
      return trackDown(void 0, "", path);
    };
    lookup = (tree, key) => {
      if (key.length === 0 || tree == null) {
        return tree;
      }
      for (const k of tree.keys()) {
        if (k !== LEAF && key.startsWith(k)) {
          return lookup(tree.get(k), key.slice(k.length));
        }
      }
    };
    createPath = (node, key) => {
      const keyLength = key.length;
      outer: for (let pos = 0; node && pos < keyLength; ) {
        for (const k of node.keys()) {
          if (k !== LEAF && key[pos] === k[0]) {
            const len = Math.min(keyLength - pos, k.length);
            let offset = 1;
            while (offset < len && key[pos + offset] === k[offset])
              ++offset;
            const child2 = node.get(k);
            if (offset === k.length) {
              node = child2;
            } else {
              const intermediate = /* @__PURE__ */ new Map();
              intermediate.set(k.slice(offset), child2);
              node.set(key.slice(pos, pos + offset), intermediate);
              node.delete(k);
              node = intermediate;
            }
            pos += offset;
            continue outer;
          }
        }
        const child = /* @__PURE__ */ new Map();
        node.set(key.slice(pos), child);
        return child;
      }
      return node;
    };
    remove = (tree, key) => {
      const [node, path] = trackDown(tree, key);
      if (node === void 0) {
        return;
      }
      node.delete(LEAF);
      if (node.size === 0) {
        cleanup(path);
      } else if (node.size === 1) {
        const [key2, value] = node.entries().next().value;
        merge(path, key2, value);
      }
    };
    cleanup = (path) => {
      if (path.length === 0) {
        return;
      }
      const [node, key] = last(path);
      node.delete(key);
      if (node.size === 0) {
        cleanup(path.slice(0, -1));
      } else if (node.size === 1) {
        const [key2, value] = node.entries().next().value;
        if (key2 !== LEAF) {
          merge(path.slice(0, -1), key2, value);
        }
      }
    };
    merge = (path, key, value) => {
      if (path.length === 0) {
        return;
      }
      const [node, nodeKey] = last(path);
      node.set(nodeKey + key, value);
      node.delete(nodeKey);
    };
    last = (array) => {
      return array[array.length - 1];
    };
    OR = "or";
    AND = "and";
    AND_NOT = "and_not";
    MiniSearch = class _MiniSearch {
      /**
       * @param options  Configuration options
       *
       * ### Examples:
       *
       * ```javascript
       * // Create a search engine that indexes the 'title' and 'text' fields of your
       * // documents:
       * const miniSearch = new MiniSearch({ fields: ['title', 'text'] })
       * ```
       *
       * ### ID Field:
       *
       * ```javascript
       * // Your documents are assumed to include a unique 'id' field, but if you want
       * // to use a different field for document identification, you can set the
       * // 'idField' option:
       * const miniSearch = new MiniSearch({ idField: 'key', fields: ['title', 'text'] })
       * ```
       *
       * ### Options and defaults:
       *
       * ```javascript
       * // The full set of options (here with their default value) is:
       * const miniSearch = new MiniSearch({
       *   // idField: field that uniquely identifies a document
       *   idField: 'id',
       *
       *   // extractField: function used to get the value of a field in a document.
       *   // By default, it assumes the document is a flat object with field names as
       *   // property keys and field values as string property values, but custom logic
       *   // can be implemented by setting this option to a custom extractor function.
       *   extractField: (document, fieldName) => document[fieldName],
       *
       *   // tokenize: function used to split fields into individual terms. By
       *   // default, it is also used to tokenize search queries, unless a specific
       *   // `tokenize` search option is supplied. When tokenizing an indexed field,
       *   // the field name is passed as the second argument.
       *   tokenize: (string, _fieldName) => string.split(SPACE_OR_PUNCTUATION),
       *
       *   // processTerm: function used to process each tokenized term before
       *   // indexing. It can be used for stemming and normalization. Return a falsy
       *   // value in order to discard a term. By default, it is also used to process
       *   // search queries, unless a specific `processTerm` option is supplied as a
       *   // search option. When processing a term from a indexed field, the field
       *   // name is passed as the second argument.
       *   processTerm: (term, _fieldName) => term.toLowerCase(),
       *
       *   // searchOptions: default search options, see the `search` method for
       *   // details
       *   searchOptions: undefined,
       *
       *   // fields: document fields to be indexed. Mandatory, but not set by default
       *   fields: undefined
       *
       *   // storeFields: document fields to be stored and returned as part of the
       *   // search results.
       *   storeFields: []
       * })
       * ```
       */
      constructor(options) {
        if ((options === null || options === void 0 ? void 0 : options.fields) == null) {
          throw new Error('MiniSearch: option "fields" must be provided');
        }
        const autoVacuum = options.autoVacuum == null || options.autoVacuum === true ? defaultAutoVacuumOptions : options.autoVacuum;
        this._options = {
          ...defaultOptions,
          ...options,
          autoVacuum,
          searchOptions: { ...defaultSearchOptions, ...options.searchOptions || {} },
          autoSuggestOptions: { ...defaultAutoSuggestOptions, ...options.autoSuggestOptions || {} }
        };
        this._index = new SearchableMap();
        this._documentCount = 0;
        this._documentIds = /* @__PURE__ */ new Map();
        this._idToShortId = /* @__PURE__ */ new Map();
        this._fieldIds = {};
        this._fieldLength = /* @__PURE__ */ new Map();
        this._avgFieldLength = [];
        this._nextId = 0;
        this._storedFields = /* @__PURE__ */ new Map();
        this._dirtCount = 0;
        this._currentVacuum = null;
        this._enqueuedVacuum = null;
        this._enqueuedVacuumConditions = defaultVacuumConditions;
        this.addFields(this._options.fields);
      }
      /**
       * Adds a document to the index
       *
       * @param document  The document to be indexed
       */
      add(document2) {
        const { extractField, stringifyField, tokenize, processTerm, fields, idField } = this._options;
        const id = extractField(document2, idField);
        if (id == null) {
          throw new Error(`MiniSearch: document does not have ID field "${idField}"`);
        }
        if (this._idToShortId.has(id)) {
          throw new Error(`MiniSearch: duplicate ID ${id}`);
        }
        const shortDocumentId = this.addDocumentId(id);
        this.saveStoredFields(shortDocumentId, document2);
        for (const field of fields) {
          const fieldValue = extractField(document2, field);
          if (fieldValue == null)
            continue;
          const tokens = tokenize(stringifyField(fieldValue, field), field);
          const fieldId = this._fieldIds[field];
          const uniqueTerms = new Set(tokens).size;
          this.addFieldLength(shortDocumentId, fieldId, this._documentCount - 1, uniqueTerms);
          for (const term of tokens) {
            const processedTerm = processTerm(term, field);
            if (Array.isArray(processedTerm)) {
              for (const t of processedTerm) {
                this.addTerm(fieldId, shortDocumentId, t);
              }
            } else if (processedTerm) {
              this.addTerm(fieldId, shortDocumentId, processedTerm);
            }
          }
        }
      }
      /**
       * Adds all the given documents to the index
       *
       * @param documents  An array of documents to be indexed
       */
      addAll(documents) {
        for (const document2 of documents)
          this.add(document2);
      }
      /**
       * Adds all the given documents to the index asynchronously.
       *
       * Returns a promise that resolves (to `undefined`) when the indexing is done.
       * This method is useful when index many documents, to avoid blocking the main
       * thread. The indexing is performed asynchronously and in chunks.
       *
       * @param documents  An array of documents to be indexed
       * @param options  Configuration options
       * @return A promise resolving to `undefined` when the indexing is done
       */
      addAllAsync(documents, options = {}) {
        const { chunkSize = 10 } = options;
        const acc = { chunk: [], promise: Promise.resolve() };
        const { chunk, promise } = documents.reduce(({ chunk: chunk2, promise: promise2 }, document2, i) => {
          chunk2.push(document2);
          if ((i + 1) % chunkSize === 0) {
            return {
              chunk: [],
              promise: promise2.then(() => new Promise((resolve) => setTimeout(resolve, 0))).then(() => this.addAll(chunk2))
            };
          } else {
            return { chunk: chunk2, promise: promise2 };
          }
        }, acc);
        return promise.then(() => this.addAll(chunk));
      }
      /**
       * Removes the given document from the index.
       *
       * The document to remove must NOT have changed between indexing and removal,
       * otherwise the index will be corrupted.
       *
       * This method requires passing the full document to be removed (not just the
       * ID), and immediately removes the document from the inverted index, allowing
       * memory to be released. A convenient alternative is {@link
       * MiniSearch#discard}, which needs only the document ID, and has the same
       * visible effect, but delays cleaning up the index until the next vacuuming.
       *
       * @param document  The document to be removed
       */
      remove(document2) {
        const { tokenize, processTerm, extractField, stringifyField, fields, idField } = this._options;
        const id = extractField(document2, idField);
        if (id == null) {
          throw new Error(`MiniSearch: document does not have ID field "${idField}"`);
        }
        const shortId = this._idToShortId.get(id);
        if (shortId == null) {
          throw new Error(`MiniSearch: cannot remove document with ID ${id}: it is not in the index`);
        }
        for (const field of fields) {
          const fieldValue = extractField(document2, field);
          if (fieldValue == null)
            continue;
          const tokens = tokenize(stringifyField(fieldValue, field), field);
          const fieldId = this._fieldIds[field];
          const uniqueTerms = new Set(tokens).size;
          this.removeFieldLength(shortId, fieldId, this._documentCount, uniqueTerms);
          for (const term of tokens) {
            const processedTerm = processTerm(term, field);
            if (Array.isArray(processedTerm)) {
              for (const t of processedTerm) {
                this.removeTerm(fieldId, shortId, t);
              }
            } else if (processedTerm) {
              this.removeTerm(fieldId, shortId, processedTerm);
            }
          }
        }
        this._storedFields.delete(shortId);
        this._documentIds.delete(shortId);
        this._idToShortId.delete(id);
        this._fieldLength.delete(shortId);
        this._documentCount -= 1;
      }
      /**
       * Removes all the given documents from the index. If called with no arguments,
       * it removes _all_ documents from the index.
       *
       * @param documents  The documents to be removed. If this argument is omitted,
       * all documents are removed. Note that, for removing all documents, it is
       * more efficient to call this method with no arguments than to pass all
       * documents.
       */
      removeAll(documents) {
        if (documents) {
          for (const document2 of documents)
            this.remove(document2);
        } else if (arguments.length > 0) {
          throw new Error("Expected documents to be present. Omit the argument to remove all documents.");
        } else {
          this._index = new SearchableMap();
          this._documentCount = 0;
          this._documentIds = /* @__PURE__ */ new Map();
          this._idToShortId = /* @__PURE__ */ new Map();
          this._fieldLength = /* @__PURE__ */ new Map();
          this._avgFieldLength = [];
          this._storedFields = /* @__PURE__ */ new Map();
          this._nextId = 0;
        }
      }
      /**
       * Discards the document with the given ID, so it won't appear in search results
       *
       * It has the same visible effect of {@link MiniSearch.remove} (both cause the
       * document to stop appearing in searches), but a different effect on the
       * internal data structures:
       *
       *   - {@link MiniSearch#remove} requires passing the full document to be
       *   removed as argument, and removes it from the inverted index immediately.
       *
       *   - {@link MiniSearch#discard} instead only needs the document ID, and
       *   works by marking the current version of the document as discarded, so it
       *   is immediately ignored by searches. This is faster and more convenient
       *   than {@link MiniSearch#remove}, but the index is not immediately
       *   modified. To take care of that, vacuuming is performed after a certain
       *   number of documents are discarded, cleaning up the index and allowing
       *   memory to be released.
       *
       * After discarding a document, it is possible to re-add a new version, and
       * only the new version will appear in searches. In other words, discarding
       * and re-adding a document works exactly like removing and re-adding it. The
       * {@link MiniSearch.replace} method can also be used to replace a document
       * with a new version.
       *
       * #### Details about vacuuming
       *
       * Repetite calls to this method would leave obsolete document references in
       * the index, invisible to searches. Two mechanisms take care of cleaning up:
       * clean up during search, and vacuuming.
       *
       *   - Upon search, whenever a discarded ID is found (and ignored for the
       *   results), references to the discarded document are removed from the
       *   inverted index entries for the search terms. This ensures that subsequent
       *   searches for the same terms do not need to skip these obsolete references
       *   again.
       *
       *   - In addition, vacuuming is performed automatically by default (see the
       *   `autoVacuum` field in {@link Options}) after a certain number of
       *   documents are discarded. Vacuuming traverses all terms in the index,
       *   cleaning up all references to discarded documents. Vacuuming can also be
       *   triggered manually by calling {@link MiniSearch#vacuum}.
       *
       * @param id  The ID of the document to be discarded
       */
      discard(id) {
        const shortId = this._idToShortId.get(id);
        if (shortId == null) {
          throw new Error(`MiniSearch: cannot discard document with ID ${id}: it is not in the index`);
        }
        this._idToShortId.delete(id);
        this._documentIds.delete(shortId);
        this._storedFields.delete(shortId);
        (this._fieldLength.get(shortId) || []).forEach((fieldLength, fieldId) => {
          this.removeFieldLength(shortId, fieldId, this._documentCount, fieldLength);
        });
        this._fieldLength.delete(shortId);
        this._documentCount -= 1;
        this._dirtCount += 1;
        this.maybeAutoVacuum();
      }
      maybeAutoVacuum() {
        if (this._options.autoVacuum === false) {
          return;
        }
        const { minDirtFactor, minDirtCount, batchSize, batchWait } = this._options.autoVacuum;
        this.conditionalVacuum({ batchSize, batchWait }, { minDirtCount, minDirtFactor });
      }
      /**
       * Discards the documents with the given IDs, so they won't appear in search
       * results
       *
       * It is equivalent to calling {@link MiniSearch#discard} for all the given
       * IDs, but with the optimization of triggering at most one automatic
       * vacuuming at the end.
       *
       * Note: to remove all documents from the index, it is faster and more
       * convenient to call {@link MiniSearch.removeAll} with no argument, instead
       * of passing all IDs to this method.
       */
      discardAll(ids) {
        const autoVacuum = this._options.autoVacuum;
        try {
          this._options.autoVacuum = false;
          for (const id of ids) {
            this.discard(id);
          }
        } finally {
          this._options.autoVacuum = autoVacuum;
        }
        this.maybeAutoVacuum();
      }
      /**
       * It replaces an existing document with the given updated version
       *
       * It works by discarding the current version and adding the updated one, so
       * it is functionally equivalent to calling {@link MiniSearch#discard}
       * followed by {@link MiniSearch#add}. The ID of the updated document should
       * be the same as the original one.
       *
       * Since it uses {@link MiniSearch#discard} internally, this method relies on
       * vacuuming to clean up obsolete document references from the index, allowing
       * memory to be released (see {@link MiniSearch#discard}).
       *
       * @param updatedDocument  The updated document to replace the old version
       * with
       */
      replace(updatedDocument) {
        const { idField, extractField } = this._options;
        const id = extractField(updatedDocument, idField);
        this.discard(id);
        this.add(updatedDocument);
      }
      /**
       * Triggers a manual vacuuming, cleaning up references to discarded documents
       * from the inverted index
       *
       * Vacuuming is only useful for applications that use the {@link
       * MiniSearch#discard} or {@link MiniSearch#replace} methods.
       *
       * By default, vacuuming is performed automatically when needed (controlled by
       * the `autoVacuum` field in {@link Options}), so there is usually no need to
       * call this method, unless one wants to make sure to perform vacuuming at a
       * specific moment.
       *
       * Vacuuming traverses all terms in the inverted index in batches, and cleans
       * up references to discarded documents from the posting list, allowing memory
       * to be released.
       *
       * The method takes an optional object as argument with the following keys:
       *
       *   - `batchSize`: the size of each batch (1000 by default)
       *
       *   - `batchWait`: the number of milliseconds to wait between batches (10 by
       *   default)
       *
       * On large indexes, vacuuming could have a non-negligible cost: batching
       * avoids blocking the thread for long, diluting this cost so that it is not
       * negatively affecting the application. Nonetheless, this method should only
       * be called when necessary, and relying on automatic vacuuming is usually
       * better.
       *
       * It returns a promise that resolves (to undefined) when the clean up is
       * completed. If vacuuming is already ongoing at the time this method is
       * called, a new one is enqueued immediately after the ongoing one, and a
       * corresponding promise is returned. However, no more than one vacuuming is
       * enqueued on top of the ongoing one, even if this method is called more
       * times (enqueuing multiple ones would be useless).
       *
       * @param options  Configuration options for the batch size and delay. See
       * {@link VacuumOptions}.
       */
      vacuum(options = {}) {
        return this.conditionalVacuum(options);
      }
      conditionalVacuum(options, conditions) {
        if (this._currentVacuum) {
          this._enqueuedVacuumConditions = this._enqueuedVacuumConditions && conditions;
          if (this._enqueuedVacuum != null) {
            return this._enqueuedVacuum;
          }
          this._enqueuedVacuum = this._currentVacuum.then(() => {
            const conditions2 = this._enqueuedVacuumConditions;
            this._enqueuedVacuumConditions = defaultVacuumConditions;
            return this.performVacuuming(options, conditions2);
          });
          return this._enqueuedVacuum;
        }
        if (this.vacuumConditionsMet(conditions) === false) {
          return Promise.resolve();
        }
        this._currentVacuum = this.performVacuuming(options);
        return this._currentVacuum;
      }
      async performVacuuming(options, conditions) {
        const initialDirtCount = this._dirtCount;
        if (this.vacuumConditionsMet(conditions)) {
          const batchSize = options.batchSize || defaultVacuumOptions.batchSize;
          const batchWait = options.batchWait || defaultVacuumOptions.batchWait;
          let i = 1;
          for (const [term, fieldsData] of this._index) {
            for (const [fieldId, fieldIndex] of fieldsData) {
              for (const [shortId] of fieldIndex) {
                if (this._documentIds.has(shortId)) {
                  continue;
                }
                if (fieldIndex.size <= 1) {
                  fieldsData.delete(fieldId);
                } else {
                  fieldIndex.delete(shortId);
                }
              }
            }
            if (this._index.get(term).size === 0) {
              this._index.delete(term);
            }
            if (i % batchSize === 0) {
              await new Promise((resolve) => setTimeout(resolve, batchWait));
            }
            i += 1;
          }
          this._dirtCount -= initialDirtCount;
        }
        await null;
        this._currentVacuum = this._enqueuedVacuum;
        this._enqueuedVacuum = null;
      }
      vacuumConditionsMet(conditions) {
        if (conditions == null) {
          return true;
        }
        let { minDirtCount, minDirtFactor } = conditions;
        minDirtCount = minDirtCount || defaultAutoVacuumOptions.minDirtCount;
        minDirtFactor = minDirtFactor || defaultAutoVacuumOptions.minDirtFactor;
        return this.dirtCount >= minDirtCount && this.dirtFactor >= minDirtFactor;
      }
      /**
       * Is `true` if a vacuuming operation is ongoing, `false` otherwise
       */
      get isVacuuming() {
        return this._currentVacuum != null;
      }
      /**
       * The number of documents discarded since the most recent vacuuming
       */
      get dirtCount() {
        return this._dirtCount;
      }
      /**
       * A number between 0 and 1 giving an indication about the proportion of
       * documents that are discarded, and can therefore be cleaned up by vacuuming.
       * A value close to 0 means that the index is relatively clean, while a higher
       * value means that the index is relatively dirty, and vacuuming could release
       * memory.
       */
      get dirtFactor() {
        return this._dirtCount / (1 + this._documentCount + this._dirtCount);
      }
      /**
       * Returns `true` if a document with the given ID is present in the index and
       * available for search, `false` otherwise
       *
       * @param id  The document ID
       */
      has(id) {
        return this._idToShortId.has(id);
      }
      /**
       * Returns the stored fields (as configured in the `storeFields` constructor
       * option) for the given document ID. Returns `undefined` if the document is
       * not present in the index.
       *
       * @param id  The document ID
       */
      getStoredFields(id) {
        const shortId = this._idToShortId.get(id);
        if (shortId == null) {
          return void 0;
        }
        return this._storedFields.get(shortId);
      }
      /**
       * Search for documents matching the given search query.
       *
       * The result is a list of scored document IDs matching the query, sorted by
       * descending score, and each including data about which terms were matched and
       * in which fields.
       *
       * ### Basic usage:
       *
       * ```javascript
       * // Search for "zen art motorcycle" with default options: terms have to match
       * // exactly, and individual terms are joined with OR
       * miniSearch.search('zen art motorcycle')
       * // => [ { id: 2, score: 2.77258, match: { ... } }, { id: 4, score: 1.38629, match: { ... } } ]
       * ```
       *
       * ### Restrict search to specific fields:
       *
       * ```javascript
       * // Search only in the 'title' field
       * miniSearch.search('zen', { fields: ['title'] })
       * ```
       *
       * ### Field boosting:
       *
       * ```javascript
       * // Boost a field
       * miniSearch.search('zen', { boost: { title: 2 } })
       * ```
       *
       * ### Prefix search:
       *
       * ```javascript
       * // Search for "moto" with prefix search (it will match documents
       * // containing terms that start with "moto" or "neuro")
       * miniSearch.search('moto neuro', { prefix: true })
       * ```
       *
       * ### Fuzzy search:
       *
       * ```javascript
       * // Search for "ismael" with fuzzy search (it will match documents containing
       * // terms similar to "ismael", with a maximum edit distance of 0.2 term.length
       * // (rounded to nearest integer)
       * miniSearch.search('ismael', { fuzzy: 0.2 })
       * ```
       *
       * ### Combining strategies:
       *
       * ```javascript
       * // Mix of exact match, prefix search, and fuzzy search
       * miniSearch.search('ismael mob', {
       *  prefix: true,
       *  fuzzy: 0.2
       * })
       * ```
       *
       * ### Advanced prefix and fuzzy search:
       *
       * ```javascript
       * // Perform fuzzy and prefix search depending on the search term. Here
       * // performing prefix and fuzzy search only on terms longer than 3 characters
       * miniSearch.search('ismael mob', {
       *  prefix: term => term.length > 3
       *  fuzzy: term => term.length > 3 ? 0.2 : null
       * })
       * ```
       *
       * ### Combine with AND:
       *
       * ```javascript
       * // Combine search terms with AND (to match only documents that contain both
       * // "motorcycle" and "art")
       * miniSearch.search('motorcycle art', { combineWith: 'AND' })
       * ```
       *
       * ### Combine with AND_NOT:
       *
       * There is also an AND_NOT combinator, that finds documents that match the
       * first term, but do not match any of the other terms. This combinator is
       * rarely useful with simple queries, and is meant to be used with advanced
       * query combinations (see later for more details).
       *
       * ### Filtering results:
       *
       * ```javascript
       * // Filter only results in the 'fiction' category (assuming that 'category'
       * // is a stored field)
       * miniSearch.search('motorcycle art', {
       *   filter: (result) => result.category === 'fiction'
       * })
       * ```
       *
       * ### Wildcard query
       *
       * Searching for an empty string (assuming the default tokenizer) returns no
       * results. Sometimes though, one needs to match all documents, like in a
       * "wildcard" search. This is possible by passing the special value
       * {@link MiniSearch.wildcard} as the query:
       *
       * ```javascript
       * // Return search results for all documents
       * miniSearch.search(MiniSearch.wildcard)
       * ```
       *
       * Note that search options such as `filter` and `boostDocument` are still
       * applied, influencing which results are returned, and their order:
       *
       * ```javascript
       * // Return search results for all documents in the 'fiction' category
       * miniSearch.search(MiniSearch.wildcard, {
       *   filter: (result) => result.category === 'fiction'
       * })
       * ```
       *
       * ### Advanced combination of queries:
       *
       * It is possible to combine different subqueries with OR, AND, and AND_NOT,
       * and even with different search options, by passing a query expression
       * tree object as the first argument, instead of a string.
       *
       * ```javascript
       * // Search for documents that contain "zen" and ("motorcycle" or "archery")
       * miniSearch.search({
       *   combineWith: 'AND',
       *   queries: [
       *     'zen',
       *     {
       *       combineWith: 'OR',
       *       queries: ['motorcycle', 'archery']
       *     }
       *   ]
       * })
       *
       * // Search for documents that contain ("apple" or "pear") but not "juice" and
       * // not "tree"
       * miniSearch.search({
       *   combineWith: 'AND_NOT',
       *   queries: [
       *     {
       *       combineWith: 'OR',
       *       queries: ['apple', 'pear']
       *     },
       *     'juice',
       *     'tree'
       *   ]
       * })
       * ```
       *
       * Each node in the expression tree can be either a string, or an object that
       * supports all {@link SearchOptions} fields, plus a `queries` array field for
       * subqueries.
       *
       * Note that, while this can become complicated to do by hand for complex or
       * deeply nested queries, it provides a formalized expression tree API for
       * external libraries that implement a parser for custom query languages.
       *
       * @param query  Search query
       * @param searchOptions  Search options. Each option, if not given, defaults to the corresponding value of `searchOptions` given to the constructor, or to the library default.
       */
      search(query, searchOptions = {}) {
        const { searchOptions: globalSearchOptions } = this._options;
        const searchOptionsWithDefaults = { ...globalSearchOptions, ...searchOptions };
        const rawResults = this.executeQuery(query, searchOptions);
        const results = [];
        for (const [docId, { score, terms, match }] of rawResults) {
          const quality = terms.length || 1;
          const result2 = {
            id: this._documentIds.get(docId),
            score: score * quality,
            terms: Object.keys(match),
            queryTerms: terms,
            match
          };
          Object.assign(result2, this._storedFields.get(docId));
          if (searchOptionsWithDefaults.filter == null || searchOptionsWithDefaults.filter(result2)) {
            results.push(result2);
          }
        }
        if (query === _MiniSearch.wildcard && searchOptionsWithDefaults.boostDocument == null) {
          return results;
        }
        results.sort(byScore);
        return results;
      }
      /**
       * Provide suggestions for the given search query
       *
       * The result is a list of suggested modified search queries, derived from the
       * given search query, each with a relevance score, sorted by descending score.
       *
       * By default, it uses the same options used for search, except that by
       * default it performs prefix search on the last term of the query, and
       * combine terms with `'AND'` (requiring all query terms to match). Custom
       * options can be passed as a second argument. Defaults can be changed upon
       * calling the {@link MiniSearch} constructor, by passing a
       * `autoSuggestOptions` option.
       *
       * ### Basic usage:
       *
       * ```javascript
       * // Get suggestions for 'neuro':
       * miniSearch.autoSuggest('neuro')
       * // => [ { suggestion: 'neuromancer', terms: [ 'neuromancer' ], score: 0.46240 } ]
       * ```
       *
       * ### Multiple words:
       *
       * ```javascript
       * // Get suggestions for 'zen ar':
       * miniSearch.autoSuggest('zen ar')
       * // => [
       * //  { suggestion: 'zen archery art', terms: [ 'zen', 'archery', 'art' ], score: 1.73332 },
       * //  { suggestion: 'zen art', terms: [ 'zen', 'art' ], score: 1.21313 }
       * // ]
       * ```
       *
       * ### Fuzzy suggestions:
       *
       * ```javascript
       * // Correct spelling mistakes using fuzzy search:
       * miniSearch.autoSuggest('neromancer', { fuzzy: 0.2 })
       * // => [ { suggestion: 'neuromancer', terms: [ 'neuromancer' ], score: 1.03998 } ]
       * ```
       *
       * ### Filtering:
       *
       * ```javascript
       * // Get suggestions for 'zen ar', but only within the 'fiction' category
       * // (assuming that 'category' is a stored field):
       * miniSearch.autoSuggest('zen ar', {
       *   filter: (result) => result.category === 'fiction'
       * })
       * // => [
       * //  { suggestion: 'zen archery art', terms: [ 'zen', 'archery', 'art' ], score: 1.73332 },
       * //  { suggestion: 'zen art', terms: [ 'zen', 'art' ], score: 1.21313 }
       * // ]
       * ```
       *
       * @param queryString  Query string to be expanded into suggestions
       * @param options  Search options. The supported options and default values
       * are the same as for the {@link MiniSearch#search} method, except that by
       * default prefix search is performed on the last term in the query, and terms
       * are combined with `'AND'`.
       * @return  A sorted array of suggestions sorted by relevance score.
       */
      autoSuggest(queryString, options = {}) {
        options = { ...this._options.autoSuggestOptions, ...options };
        const suggestions = /* @__PURE__ */ new Map();
        for (const { score, terms } of this.search(queryString, options)) {
          const phrase = terms.join(" ");
          const suggestion = suggestions.get(phrase);
          if (suggestion != null) {
            suggestion.score += score;
            suggestion.count += 1;
          } else {
            suggestions.set(phrase, { score, terms, count: 1 });
          }
        }
        const results = [];
        for (const [suggestion, { score, terms, count }] of suggestions) {
          results.push({ suggestion, terms, score: score / count });
        }
        results.sort(byScore);
        return results;
      }
      /**
       * Total number of documents available to search
       */
      get documentCount() {
        return this._documentCount;
      }
      /**
       * Number of terms in the index
       */
      get termCount() {
        return this._index.size;
      }
      /**
       * Deserializes a JSON index (serialized with `JSON.stringify(miniSearch)`)
       * and instantiates a MiniSearch instance. It should be given the same options
       * originally used when serializing the index.
       *
       * ### Usage:
       *
       * ```javascript
       * // If the index was serialized with:
       * let miniSearch = new MiniSearch({ fields: ['title', 'text'] })
       * miniSearch.addAll(documents)
       *
       * const json = JSON.stringify(miniSearch)
       * // It can later be deserialized like this:
       * miniSearch = MiniSearch.loadJSON(json, { fields: ['title', 'text'] })
       * ```
       *
       * @param json  JSON-serialized index
       * @param options  configuration options, same as the constructor
       * @return An instance of MiniSearch deserialized from the given JSON.
       */
      static loadJSON(json, options) {
        if (options == null) {
          throw new Error("MiniSearch: loadJSON should be given the same options used when serializing the index");
        }
        return this.loadJS(JSON.parse(json), options);
      }
      /**
       * Async equivalent of {@link MiniSearch.loadJSON}
       *
       * This function is an alternative to {@link MiniSearch.loadJSON} that returns
       * a promise, and loads the index in batches, leaving pauses between them to avoid
       * blocking the main thread. It tends to be slower than the synchronous
       * version, but does not block the main thread, so it can be a better choice
       * when deserializing very large indexes.
       *
       * @param json  JSON-serialized index
       * @param options  configuration options, same as the constructor
       * @return A Promise that will resolve to an instance of MiniSearch deserialized from the given JSON.
       */
      static async loadJSONAsync(json, options) {
        if (options == null) {
          throw new Error("MiniSearch: loadJSON should be given the same options used when serializing the index");
        }
        return this.loadJSAsync(JSON.parse(json), options);
      }
      /**
       * Returns the default value of an option. It will throw an error if no option
       * with the given name exists.
       *
       * @param optionName  Name of the option
       * @return The default value of the given option
       *
       * ### Usage:
       *
       * ```javascript
       * // Get default tokenizer
       * MiniSearch.getDefault('tokenize')
       *
       * // Get default term processor
       * MiniSearch.getDefault('processTerm')
       *
       * // Unknown options will throw an error
       * MiniSearch.getDefault('notExisting')
       * // => throws 'MiniSearch: unknown option "notExisting"'
       * ```
       */
      static getDefault(optionName) {
        if (defaultOptions.hasOwnProperty(optionName)) {
          return getOwnProperty(defaultOptions, optionName);
        } else {
          throw new Error(`MiniSearch: unknown option "${optionName}"`);
        }
      }
      /**
       * @ignore
       */
      static loadJS(js, options) {
        const { index, documentIds, fieldLength, storedFields, serializationVersion } = js;
        const miniSearch = this.instantiateMiniSearch(js, options);
        miniSearch._documentIds = objectToNumericMap(documentIds);
        miniSearch._fieldLength = objectToNumericMap(fieldLength);
        miniSearch._storedFields = objectToNumericMap(storedFields);
        for (const [shortId, id] of miniSearch._documentIds) {
          miniSearch._idToShortId.set(id, shortId);
        }
        for (const [term, data] of index) {
          const dataMap = /* @__PURE__ */ new Map();
          for (const fieldId of Object.keys(data)) {
            let indexEntry = data[fieldId];
            if (serializationVersion === 1) {
              indexEntry = indexEntry.ds;
            }
            dataMap.set(parseInt(fieldId, 10), objectToNumericMap(indexEntry));
          }
          miniSearch._index.set(term, dataMap);
        }
        return miniSearch;
      }
      /**
       * @ignore
       */
      static async loadJSAsync(js, options) {
        const { index, documentIds, fieldLength, storedFields, serializationVersion } = js;
        const miniSearch = this.instantiateMiniSearch(js, options);
        miniSearch._documentIds = await objectToNumericMapAsync(documentIds);
        miniSearch._fieldLength = await objectToNumericMapAsync(fieldLength);
        miniSearch._storedFields = await objectToNumericMapAsync(storedFields);
        for (const [shortId, id] of miniSearch._documentIds) {
          miniSearch._idToShortId.set(id, shortId);
        }
        let count = 0;
        for (const [term, data] of index) {
          const dataMap = /* @__PURE__ */ new Map();
          for (const fieldId of Object.keys(data)) {
            let indexEntry = data[fieldId];
            if (serializationVersion === 1) {
              indexEntry = indexEntry.ds;
            }
            dataMap.set(parseInt(fieldId, 10), await objectToNumericMapAsync(indexEntry));
          }
          if (++count % 1e3 === 0)
            await wait(0);
          miniSearch._index.set(term, dataMap);
        }
        return miniSearch;
      }
      /**
       * @ignore
       */
      static instantiateMiniSearch(js, options) {
        const { documentCount, nextId, fieldIds, averageFieldLength, dirtCount, serializationVersion } = js;
        if (serializationVersion !== 1 && serializationVersion !== 2) {
          throw new Error("MiniSearch: cannot deserialize an index created with an incompatible version");
        }
        const miniSearch = new _MiniSearch(options);
        miniSearch._documentCount = documentCount;
        miniSearch._nextId = nextId;
        miniSearch._idToShortId = /* @__PURE__ */ new Map();
        miniSearch._fieldIds = fieldIds;
        miniSearch._avgFieldLength = averageFieldLength;
        miniSearch._dirtCount = dirtCount || 0;
        miniSearch._index = new SearchableMap();
        return miniSearch;
      }
      /**
       * @ignore
       */
      executeQuery(query, searchOptions = {}) {
        if (query === _MiniSearch.wildcard) {
          return this.executeWildcardQuery(searchOptions);
        }
        if (typeof query !== "string") {
          const options2 = { ...searchOptions, ...query, queries: void 0 };
          const results2 = query.queries.map((subquery) => this.executeQuery(subquery, options2));
          return this.combineResults(results2, options2.combineWith);
        }
        const { tokenize, processTerm, searchOptions: globalSearchOptions } = this._options;
        const options = { tokenize, processTerm, ...globalSearchOptions, ...searchOptions };
        const { tokenize: searchTokenize, processTerm: searchProcessTerm } = options;
        const terms = searchTokenize(query).flatMap((term) => searchProcessTerm(term)).filter((term) => !!term);
        const queries = terms.map(termToQuerySpec(options));
        const results = queries.map((query2) => this.executeQuerySpec(query2, options));
        return this.combineResults(results, options.combineWith);
      }
      /**
       * @ignore
       */
      executeQuerySpec(query, searchOptions) {
        const options = { ...this._options.searchOptions, ...searchOptions };
        const boosts = (options.fields || this._options.fields).reduce((boosts2, field) => ({ ...boosts2, [field]: getOwnProperty(options.boost, field) || 1 }), {});
        const { boostDocument, weights, maxFuzzy, bm25: bm25params } = options;
        const { fuzzy: fuzzyWeight, prefix: prefixWeight } = { ...defaultSearchOptions.weights, ...weights };
        const data = this._index.get(query.term);
        const results = this.termResults(query.term, query.term, 1, query.termBoost, data, boosts, boostDocument, bm25params);
        let prefixMatches;
        let fuzzyMatches;
        if (query.prefix) {
          prefixMatches = this._index.atPrefix(query.term);
        }
        if (query.fuzzy) {
          const fuzzy = query.fuzzy === true ? 0.2 : query.fuzzy;
          const maxDistance = fuzzy < 1 ? Math.min(maxFuzzy, Math.round(query.term.length * fuzzy)) : fuzzy;
          if (maxDistance)
            fuzzyMatches = this._index.fuzzyGet(query.term, maxDistance);
        }
        if (prefixMatches) {
          for (const [term, data2] of prefixMatches) {
            const distance = term.length - query.term.length;
            if (!distance) {
              continue;
            }
            fuzzyMatches === null || fuzzyMatches === void 0 ? void 0 : fuzzyMatches.delete(term);
            const weight = prefixWeight * term.length / (term.length + 0.3 * distance);
            this.termResults(query.term, term, weight, query.termBoost, data2, boosts, boostDocument, bm25params, results);
          }
        }
        if (fuzzyMatches) {
          for (const term of fuzzyMatches.keys()) {
            const [data2, distance] = fuzzyMatches.get(term);
            if (!distance) {
              continue;
            }
            const weight = fuzzyWeight * term.length / (term.length + distance);
            this.termResults(query.term, term, weight, query.termBoost, data2, boosts, boostDocument, bm25params, results);
          }
        }
        return results;
      }
      /**
       * @ignore
       */
      executeWildcardQuery(searchOptions) {
        const results = /* @__PURE__ */ new Map();
        const options = { ...this._options.searchOptions, ...searchOptions };
        for (const [shortId, id] of this._documentIds) {
          const score = options.boostDocument ? options.boostDocument(id, "", this._storedFields.get(shortId)) : 1;
          results.set(shortId, {
            score,
            terms: [],
            match: {}
          });
        }
        return results;
      }
      /**
       * @ignore
       */
      combineResults(results, combineWith = OR) {
        if (results.length === 0) {
          return /* @__PURE__ */ new Map();
        }
        const operator = combineWith.toLowerCase();
        const combinator = combinators[operator];
        if (!combinator) {
          throw new Error(`Invalid combination operator: ${combineWith}`);
        }
        return results.reduce(combinator) || /* @__PURE__ */ new Map();
      }
      /**
       * Allows serialization of the index to JSON, to possibly store it and later
       * deserialize it with {@link MiniSearch.loadJSON}.
       *
       * Normally one does not directly call this method, but rather call the
       * standard JavaScript `JSON.stringify()` passing the {@link MiniSearch}
       * instance, and JavaScript will internally call this method. Upon
       * deserialization, one must pass to {@link MiniSearch.loadJSON} the same
       * options used to create the original instance that was serialized.
       *
       * ### Usage:
       *
       * ```javascript
       * // Serialize the index:
       * let miniSearch = new MiniSearch({ fields: ['title', 'text'] })
       * miniSearch.addAll(documents)
       * const json = JSON.stringify(miniSearch)
       *
       * // Later, to deserialize it:
       * miniSearch = MiniSearch.loadJSON(json, { fields: ['title', 'text'] })
       * ```
       *
       * @return A plain-object serializable representation of the search index.
       */
      toJSON() {
        const index = [];
        for (const [term, fieldIndex] of this._index) {
          const data = {};
          for (const [fieldId, freqs] of fieldIndex) {
            data[fieldId] = Object.fromEntries(freqs);
          }
          index.push([term, data]);
        }
        return {
          documentCount: this._documentCount,
          nextId: this._nextId,
          documentIds: Object.fromEntries(this._documentIds),
          fieldIds: this._fieldIds,
          fieldLength: Object.fromEntries(this._fieldLength),
          averageFieldLength: this._avgFieldLength,
          storedFields: Object.fromEntries(this._storedFields),
          dirtCount: this._dirtCount,
          index,
          serializationVersion: 2
        };
      }
      /**
       * @ignore
       */
      termResults(sourceTerm, derivedTerm, termWeight, termBoost, fieldTermData, fieldBoosts, boostDocumentFn, bm25params, results = /* @__PURE__ */ new Map()) {
        if (fieldTermData == null)
          return results;
        for (const field of Object.keys(fieldBoosts)) {
          const fieldBoost = fieldBoosts[field];
          const fieldId = this._fieldIds[field];
          const fieldTermFreqs = fieldTermData.get(fieldId);
          if (fieldTermFreqs == null)
            continue;
          let matchingFields = fieldTermFreqs.size;
          const avgFieldLength = this._avgFieldLength[fieldId];
          for (const docId of fieldTermFreqs.keys()) {
            if (!this._documentIds.has(docId)) {
              this.removeTerm(fieldId, docId, derivedTerm);
              matchingFields -= 1;
              continue;
            }
            const docBoost = boostDocumentFn ? boostDocumentFn(this._documentIds.get(docId), derivedTerm, this._storedFields.get(docId)) : 1;
            if (!docBoost)
              continue;
            const termFreq = fieldTermFreqs.get(docId);
            const fieldLength = this._fieldLength.get(docId)[fieldId];
            const rawScore = calcBM25Score(termFreq, matchingFields, this._documentCount, fieldLength, avgFieldLength, bm25params);
            const weightedScore = termWeight * termBoost * fieldBoost * docBoost * rawScore;
            const result2 = results.get(docId);
            if (result2) {
              result2.score += weightedScore;
              assignUniqueTerm(result2.terms, sourceTerm);
              const match = getOwnProperty(result2.match, derivedTerm);
              if (match) {
                match.push(field);
              } else {
                result2.match[derivedTerm] = [field];
              }
            } else {
              results.set(docId, {
                score: weightedScore,
                terms: [sourceTerm],
                match: { [derivedTerm]: [field] }
              });
            }
          }
        }
        return results;
      }
      /**
       * @ignore
       */
      addTerm(fieldId, documentId, term) {
        const indexData = this._index.fetch(term, createMap);
        let fieldIndex = indexData.get(fieldId);
        if (fieldIndex == null) {
          fieldIndex = /* @__PURE__ */ new Map();
          fieldIndex.set(documentId, 1);
          indexData.set(fieldId, fieldIndex);
        } else {
          const docs = fieldIndex.get(documentId);
          fieldIndex.set(documentId, (docs || 0) + 1);
        }
      }
      /**
       * @ignore
       */
      removeTerm(fieldId, documentId, term) {
        if (!this._index.has(term)) {
          this.warnDocumentChanged(documentId, fieldId, term);
          return;
        }
        const indexData = this._index.fetch(term, createMap);
        const fieldIndex = indexData.get(fieldId);
        if (fieldIndex == null || fieldIndex.get(documentId) == null) {
          this.warnDocumentChanged(documentId, fieldId, term);
        } else if (fieldIndex.get(documentId) <= 1) {
          if (fieldIndex.size <= 1) {
            indexData.delete(fieldId);
          } else {
            fieldIndex.delete(documentId);
          }
        } else {
          fieldIndex.set(documentId, fieldIndex.get(documentId) - 1);
        }
        if (this._index.get(term).size === 0) {
          this._index.delete(term);
        }
      }
      /**
       * @ignore
       */
      warnDocumentChanged(shortDocumentId, fieldId, term) {
        for (const fieldName of Object.keys(this._fieldIds)) {
          if (this._fieldIds[fieldName] === fieldId) {
            this._options.logger("warn", `MiniSearch: document with ID ${this._documentIds.get(shortDocumentId)} has changed before removal: term "${term}" was not present in field "${fieldName}". Removing a document after it has changed can corrupt the index!`, "version_conflict");
            return;
          }
        }
      }
      /**
       * @ignore
       */
      addDocumentId(documentId) {
        const shortDocumentId = this._nextId;
        this._idToShortId.set(documentId, shortDocumentId);
        this._documentIds.set(shortDocumentId, documentId);
        this._documentCount += 1;
        this._nextId += 1;
        return shortDocumentId;
      }
      /**
       * @ignore
       */
      addFields(fields) {
        for (let i = 0; i < fields.length; i++) {
          this._fieldIds[fields[i]] = i;
        }
      }
      /**
       * @ignore
       */
      addFieldLength(documentId, fieldId, count, length) {
        let fieldLengths = this._fieldLength.get(documentId);
        if (fieldLengths == null)
          this._fieldLength.set(documentId, fieldLengths = []);
        fieldLengths[fieldId] = length;
        const averageFieldLength = this._avgFieldLength[fieldId] || 0;
        const totalFieldLength = averageFieldLength * count + length;
        this._avgFieldLength[fieldId] = totalFieldLength / (count + 1);
      }
      /**
       * @ignore
       */
      removeFieldLength(documentId, fieldId, count, length) {
        if (count === 1) {
          this._avgFieldLength[fieldId] = 0;
          return;
        }
        const totalFieldLength = this._avgFieldLength[fieldId] * count - length;
        this._avgFieldLength[fieldId] = totalFieldLength / (count - 1);
      }
      /**
       * @ignore
       */
      saveStoredFields(documentId, doc) {
        const { storeFields, extractField } = this._options;
        if (storeFields == null || storeFields.length === 0) {
          return;
        }
        let documentFields = this._storedFields.get(documentId);
        if (documentFields == null)
          this._storedFields.set(documentId, documentFields = {});
        for (const fieldName of storeFields) {
          const fieldValue = extractField(doc, fieldName);
          if (fieldValue !== void 0)
            documentFields[fieldName] = fieldValue;
        }
      }
    };
    MiniSearch.wildcard = /* @__PURE__ */ Symbol("*");
    getOwnProperty = (object, property) => Object.prototype.hasOwnProperty.call(object, property) ? object[property] : void 0;
    combinators = {
      [OR]: (a, b) => {
        for (const docId of b.keys()) {
          const existing = a.get(docId);
          if (existing == null) {
            a.set(docId, b.get(docId));
          } else {
            const { score, terms, match } = b.get(docId);
            existing.score = existing.score + score;
            existing.match = Object.assign(existing.match, match);
            assignUniqueTerms(existing.terms, terms);
          }
        }
        return a;
      },
      [AND]: (a, b) => {
        const combined = /* @__PURE__ */ new Map();
        for (const docId of b.keys()) {
          const existing = a.get(docId);
          if (existing == null)
            continue;
          const { score, terms, match } = b.get(docId);
          assignUniqueTerms(existing.terms, terms);
          combined.set(docId, {
            score: existing.score + score,
            terms: existing.terms,
            match: Object.assign(existing.match, match)
          });
        }
        return combined;
      },
      [AND_NOT]: (a, b) => {
        for (const docId of b.keys())
          a.delete(docId);
        return a;
      }
    };
    defaultBM25params = { k: 1.2, b: 0.7, d: 0.5 };
    calcBM25Score = (termFreq, matchingCount, totalCount, fieldLength, avgFieldLength, bm25params) => {
      const { k, b, d } = bm25params;
      const invDocFreq = Math.log(1 + (totalCount - matchingCount + 0.5) / (matchingCount + 0.5));
      return invDocFreq * (d + termFreq * (k + 1) / (termFreq + k * (1 - b + b * fieldLength / avgFieldLength)));
    };
    termToQuerySpec = (options) => (term, i, terms) => {
      const fuzzy = typeof options.fuzzy === "function" ? options.fuzzy(term, i, terms) : options.fuzzy || false;
      const prefix = typeof options.prefix === "function" ? options.prefix(term, i, terms) : options.prefix === true;
      const termBoost = typeof options.boostTerm === "function" ? options.boostTerm(term, i, terms) : 1;
      return { term, fuzzy, prefix, termBoost };
    };
    defaultOptions = {
      idField: "id",
      extractField: (document2, fieldName) => document2[fieldName],
      stringifyField: (fieldValue, fieldName) => fieldValue.toString(),
      tokenize: (text) => text.split(SPACE_OR_PUNCTUATION),
      processTerm: (term) => term.toLowerCase(),
      fields: void 0,
      searchOptions: void 0,
      storeFields: [],
      logger: (level2, message) => {
        if (typeof (console === null || console === void 0 ? void 0 : console[level2]) === "function")
          console[level2](message);
      },
      autoVacuum: true
    };
    defaultSearchOptions = {
      combineWith: OR,
      prefix: false,
      fuzzy: false,
      maxFuzzy: 6,
      boost: {},
      weights: { fuzzy: 0.45, prefix: 0.375 },
      bm25: defaultBM25params
    };
    defaultAutoSuggestOptions = {
      combineWith: AND,
      prefix: (term, i, terms) => i === terms.length - 1
    };
    defaultVacuumOptions = { batchSize: 1e3, batchWait: 10 };
    defaultVacuumConditions = { minDirtFactor: 0.1, minDirtCount: 20 };
    defaultAutoVacuumOptions = { ...defaultVacuumOptions, ...defaultVacuumConditions };
    assignUniqueTerm = (target, term) => {
      if (!target.includes(term))
        target.push(term);
    };
    assignUniqueTerms = (target, source2) => {
      for (const term of source2) {
        if (!target.includes(term))
          target.push(term);
      }
    };
    byScore = ({ score: a }, { score: b }) => b - a;
    createMap = () => /* @__PURE__ */ new Map();
    objectToNumericMap = (object) => {
      const map = /* @__PURE__ */ new Map();
      for (const key of Object.keys(object)) {
        map.set(parseInt(key, 10), object[key]);
      }
      return map;
    };
    objectToNumericMapAsync = async (object) => {
      const map = /* @__PURE__ */ new Map();
      let count = 0;
      for (const key of Object.keys(object)) {
        map.set(parseInt(key, 10), object[key]);
        if (++count % 1e3 === 0) {
          await wait(0);
        }
      }
      return map;
    };
    wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    SPACE_OR_PUNCTUATION = /[\n\r\p{Z}\p{P}]+/u;
  }
});

// convert/template/src/js/search.js
var search_exports = {};
__export(search_exports, {
  clearSearchHighlight: () => clearSearchHighlight,
  describeSearchResult: () => describeSearchResult,
  initSearch: () => initSearch,
  searchBook: () => searchBook
});
function initSearch() {
  const panel = document.getElementById("webbook-search");
  const form = document.getElementById("webbook-search-form");
  const input = document.getElementById("webbook-search-input");
  const results = document.getElementById("webbook-search-results");
  if (!panel || !form || !input || !results) return;
  results.removeAttribute("aria-live");
  const status3 = document.createElement("p");
  status3.id = "webbook-search-status";
  status3.setAttribute("role", "status");
  status3.setAttribute("aria-atomic", "true");
  results.before(status3);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearTimeout(debounceTimer);
    runSearch(input.value, { panel, status: status3, results });
  });
  input.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    const query = input.value.trim();
    if (Array.from(query).length < 2) return;
    debounceTimer = setTimeout(() => runSearch(query, { panel, status: status3, results }), DEBOUNCE_MS);
  });
  input.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown") return;
    const firstResult = results.querySelector("a[href]");
    if (!firstResult) return;
    event.preventDefault();
    firstResult.focus();
  });
  panel.addEventListener("toggle", (event) => {
    if (event.newState !== "open") return;
    input.focus();
    input.select();
  });
  results.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest("a[data-search-result]") : null;
    if (!link) return;
    const passage = searchData?.passages[Number(link.dataset.passageIndex)];
    if (!passage) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    pendingHighlight = {
      page: new URL(link.href, window.location.href).pathname,
      id: passage.id,
      selector: passage.selector,
      terms: JSON.parse(link.dataset.matchedTerms || "[]"),
      lang: passage.lang || searchData?.lang || ""
    };
    try {
      sessionStorage.setItem(PENDING_HIGHLIGHT_KEY, JSON.stringify(pendingHighlight));
    } catch {
    }
    panel.hidePopover?.();
    if (!new URL(link.href, window.location.href).hash) {
      if (applyPendingSearchHighlight()) event.preventDefault();
      return;
    }
    setTimeout(applyPendingSearchHighlight, 0);
  });
  document.addEventListener("webbook:pagechange", () => {
    clearSearchHighlight();
    applyPendingSearchHighlight();
  });
  readPendingSearchHighlight();
  applyPendingSearchHighlight();
  if (panel.matches(":popover-open")) {
    input.focus();
    input.select();
    if (Array.from(input.value.trim()).length >= 2) runSearch(input.value, { panel, status: status3, results });
  }
}
async function loadIndex(status3) {
  if (searchIndex) return searchIndex;
  if (indexPromise) return indexPromise;
  setStatus(status3, "Loading search\u2026");
  let MiniSearch2;
  indexPromise = Promise.all([
    fetch("search-data.json", { credentials: "same-origin" }).then((response) => {
      if (!response.ok) throw new Error(String(response.status));
      return response.json();
    }),
    Promise.resolve().then(() => (init_minisearch(), minisearch_exports)).then((module) => {
      MiniSearch2 = module.default;
    })
  ]).then(([data]) => {
    if (data?.version !== 1 || !Array.isArray(data.pages) || !Array.isArray(data.passages)) {
      throw new Error("Unsupported search data");
    }
    searchData = data;
    const index = new MiniSearch2({
      fields: ["terms"],
      storeFields: ["passageIndex", "page", "id", "heading", "text", "lang", "order"],
      idField: "searchId",
      tokenize: (text) => text.split(/\s+/).filter(Boolean),
      processTerm: (term) => term
    });
    index.addAll(data.passages.map((passage, order) => {
      const lang = passage.lang || data.lang;
      return {
        searchId: order,
        passageIndex: order,
        page: passage.page,
        id: passage.id,
        heading: passage.heading,
        text: passage.text,
        lang,
        order,
        terms: tokenizeSearchText(passage.text, lang).join(" ")
      };
    }));
    searchIndex = index;
    return index;
  }).catch(() => null);
  return indexPromise;
}
async function runSearch(rawQuery, ui3) {
  const query = rawQuery.trim();
  clearSearchHighlight();
  if (!query) {
    ui3.results.replaceChildren();
    setStatus(ui3.status, "");
    return;
  }
  const matches2 = await searchBook(query, ui3.status);
  if (!matches2) {
    ui3.results.replaceChildren();
    setStatus(ui3.status, "Search isn't available for this book.");
    return;
  }
  renderResults(matches2, ui3.results);
  const quotedQuery = `'${query}'`;
  setStatus(ui3.status, matches2.length ? `${matches2.length} results for ${quotedQuery}` : `No results for ${quotedQuery}`);
}
async function searchBook(rawQuery, status3 = null) {
  const query = rawQuery.trim();
  if (!query) return [];
  const index = await loadIndex(status3);
  if (!index) return null;
  const languages = /* @__PURE__ */ new Set([searchData.lang, ...searchData.passages.map((passage) => passage.lang).filter(Boolean)]);
  const combined = /* @__PURE__ */ new Map();
  for (const lang of languages) {
    const queryTerms = tokenizeSearchText(query, lang);
    if (!queryTerms.length) continue;
    const matches2 = index.search(queryTerms.join(" "), {
      tokenize: (text) => text.split(/\s+/).filter(Boolean),
      processTerm: (term) => term,
      combineWith: "AND",
      prefix: (_term, position, terms) => position === terms.length - 1,
      fuzzy: (term) => isFuzzySearchTerm(term) ? 1 : false
    });
    for (const match of matches2) {
      match.matchQuality = searchMatchQuality(match, queryTerms);
      const existing = combined.get(match.id);
      if (!existing || match.matchQuality < existing.matchQuality || match.matchQuality === existing.matchQuality && match.score > existing.score) {
        combined.set(match.id, match);
      } else if (existing) existing.terms = Array.from(/* @__PURE__ */ new Set([...existing.terms, ...match.terms]));
    }
  }
  return Array.from(combined.values()).sort(compareSearchResults).slice(0, RESULT_LIMIT);
}
function describeSearchResult(match) {
  const page2 = searchData?.pages?.[match.page];
  const passage = searchData?.passages?.[match.passageIndex];
  if (!page2 || !passage) return null;
  return {
    heading: match.heading || page2.title,
    snippet: createSearchSnippet(match.text, match.terms, match.lang).map((part) => part.text).join(""),
    target: passage.id || passage.selector?.type === "FragmentSelector" ? `${page2.href}#${encodeURIComponent(passage.id || passage.selector.value)}` : page2.href
  };
}
function renderResults(matches2, results) {
  results.replaceChildren(...matches2.map((match) => {
    const page2 = searchData.pages[match.page];
    const passage = searchData.passages[match.passageIndex];
    const item = document.createElement("li");
    const link = document.createElement("a");
    const anchorId = passage.id || (passage.selector?.type === "FragmentSelector" ? passage.selector.value : "");
    link.href = anchorId ? `${page2.href}#${encodeURIComponent(anchorId)}` : page2.href;
    link.dataset.searchResult = "";
    link.dataset.passageIndex = match.passageIndex;
    link.dataset.matchedTerms = JSON.stringify(match.terms);
    const context2 = document.createElement("span");
    context2.className = "webbook-search-context";
    context2.textContent = [page2.title, match.heading].filter((value, index, values) => value && values.indexOf(value) === index).join(" \u2014 ");
    const snippet = document.createElement("span");
    snippet.className = "webbook-search-snippet";
    snippet.dir = "auto";
    if (match.lang && match.lang.toLowerCase() !== document.documentElement.lang.toLowerCase()) snippet.lang = match.lang;
    for (const part of createSearchSnippet(match.text, match.terms, match.lang)) {
      const node = part.match ? document.createElement("mark") : document.createTextNode(part.text);
      if (part.match) node.textContent = part.text;
      snippet.append(node);
    }
    link.append(context2, snippet);
    item.append(link);
    return item;
  }));
}
function setStatus(status3, message) {
  if (status3) status3.textContent = message;
}
function readPendingSearchHighlight() {
  try {
    pendingHighlight = JSON.parse(sessionStorage.getItem(PENDING_HIGHLIGHT_KEY));
  } catch {
    pendingHighlight = null;
  }
}
function applyPendingSearchHighlight() {
  if (!pendingHighlight || pagePath3(pendingHighlight.page) !== pagePath3(window.location.pathname)) return false;
  const target = pendingHighlight.id ? document.getElementById(pendingHighlight.id) : pendingHighlight.selector?.type === "TextQuoteSelector" ? resolveTextQuote(document.querySelector("main"), pendingHighlight.selector) : selectElm(pendingHighlight.selector);
  if (!target) return false;
  clearSearchHighlight();
  const ranges = rangesForTerms(target, pendingHighlight.terms, pendingHighlight.lang);
  if (ranges.length && typeof CSS !== "undefined" && CSS.highlights && typeof Highlight !== "undefined") {
    searchHighlight = new Highlight(...ranges);
    CSS.highlights.set(SEARCH_HIGHLIGHT_NAME, searchHighlight);
  }
  if (pendingHighlight.selector) placeReaderAtTextQuote(target);
  pendingHighlight = null;
  try {
    sessionStorage.removeItem(PENDING_HIGHLIGHT_KEY);
  } catch {
  }
  return true;
}
function pagePath3(pathname) {
  return pathname.replace(/\/index\.html$/, "/");
}
function placeReaderAtTextQuote(target) {
  target.scrollIntoView();
  const main = document.querySelector("main");
  if (main?.getAttribute("aria-hidden") === "true") return;
  if (!target.matches("a[href], button, input, select, textarea, [tabindex]")) {
    target.setAttribute("tabindex", "-1");
  }
  target.focus({ preventScroll: true });
}
function rangesForTerms(target, terms, lang) {
  const matches2 = new Set(terms);
  const ranges = [];
  const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
  let textNode;
  while (textNode = walker.nextNode()) {
    const text = textNode.nodeValue || "";
    if (!text.trim()) continue;
    const segments = typeof Intl?.Segmenter === "function" ? Array.from(new Intl.Segmenter(lang || void 0, { granularity: "word" }).segment(text)) : [{ segment: text, index: 0, isWordLike: true }];
    for (const part of segments) {
      if (!part.isWordLike) continue;
      const normalized = tokenizeSearchText(part.segment, lang);
      if (!normalized.some((term) => matches2.has(term))) continue;
      const range = document.createRange();
      range.setStart(textNode, part.index);
      range.setEnd(textNode, part.index + part.segment.length);
      ranges.push(range);
    }
  }
  return ranges;
}
function clearSearchHighlight() {
  searchHighlight?.clear?.();
  if (typeof CSS !== "undefined") CSS.highlights?.delete?.(SEARCH_HIGHLIGHT_NAME);
  searchHighlight = null;
}
var SEARCH_HIGHLIGHT_NAME, PENDING_HIGHLIGHT_KEY, RESULT_LIMIT, DEBOUNCE_MS, searchData, searchIndex, indexPromise, debounceTimer, pendingHighlight, searchHighlight;
var init_search = __esm({
  "convert/template/src/js/search.js"() {
    "use strict";
    init_search_text();
    init_search_anchor();
    init_search_ranking();
    init_cue_selector();
    SEARCH_HIGHLIGHT_NAME = "search";
    PENDING_HIGHLIGHT_KEY = "webbook-search-highlight";
    RESULT_LIMIT = 50;
    DEBOUNCE_MS = 400;
    searchData = null;
    searchIndex = null;
    indexPromise = null;
    debounceTimer = null;
    pendingHighlight = null;
    searchHighlight = null;
  }
});

// convert/template/src/js/vendor/mathml-to-latex.js
var mathml_to_latex_exports = {};
__export(mathml_to_latex_exports, {
  MathMLToLaTeX: () => MathMLToLaTeX
});
function formatPoints(valuePt) {
  return `${Math.round(valuePt * 1e4) / 1e4}pt`;
}
var DOMParser2, conversionMemo, setConversionMemo, mathMLElementToLaTeXConverter, PrecomputedConverter, normalizeWhiteSpaces, Math$1, Wrapper, BracketWrapper, ParenthesisWrapper, allMathOperatorsByChar, allMathOperatorsByGlyph, allMathSymbolsByChar, allMathSymbolsByGlyph, doubleBarFenceGlyphs, latexAccents, mathNumberByGlyph, HashUTF8ToLtXConverter, vowelsWithAccents, accentToLTXCmd, specialFontChars, GenericWrapper, DELIMITER_TRANSLATIONS, JoinWithManySeparators, ownLookup, Character, MI, Operator, MO, MN, MSqrt, Vector, Separators, Matrix, MFenced, InvalidNumberOfChildrenError, LineThickness, DEFAULT_RULE_THICKNESS_PT, PT_PER_PX, TEX_LENGTH_UNITS, MFrac, MRoot, MAction, MEnclose, MError, MPhantom, MSup, MSub, MSubsup, MMultiscripts, TextCommand, MText, MUnderover, EquationAlignment, MTable, MTr, GenericSpacingWrapper, UnderOverSetter, TagTypes, GenericUnderOver, LinearSystemPattern, MRow, MSpace, Void, VoidMathMLElement, MathMLElementToLatexConverterAdapter, fromMathMLElementToLatexConverter, FenceNormalizer, FencePairing, OPENERS, CLOSERS, BARS, SCRIPT_ELEMENTS, TableAnnotator, convertTreeToLatex, makeTreeNormalizers, XmlToMathMLAdapter, ErrorHandler, ElementsToMathMLAdapter, makeToMathElementsConverter, MathMLToLaTeX;
var init_mathml_to_latex = __esm({
  "convert/template/src/js/vendor/mathml-to-latex.js"() {
    "use strict";
    DOMParser2 = globalThis.DOMParser ?? globalThis.window?.DOMParser;
    conversionMemo = null;
    setConversionMemo = (memo) => {
      const previous = conversionMemo;
      conversionMemo = memo;
      return previous;
    };
    mathMLElementToLaTeXConverter = (mathMLElement) => {
      const precomputed = conversionMemo === null || conversionMemo === void 0 ? void 0 : conversionMemo.get(mathMLElement);
      if (precomputed !== void 0)
        return new PrecomputedConverter(precomputed);
      return new MathMLElementToLatexConverterAdapter(mathMLElement).toLatexConverter();
    };
    PrecomputedConverter = class {
      constructor(_latex) {
        this._latex = _latex;
      }
      convert() {
        return this._latex;
      }
    };
    normalizeWhiteSpaces = (str) => {
      return str.replace(/\s+/g, " ");
    };
    Math$1 = class Math2 {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        const unnormalizedLatex = this._mathmlElement.children.map((child) => mathMLElementToLaTeXConverter(child)).map((converter2) => converter2.convert()).join(" ");
        return normalizeWhiteSpaces(unnormalizedLatex);
      }
    };
    Wrapper = class {
      constructor(open, close) {
        this._open = open;
        this._close = close;
      }
      /** @returns `str` surrounded by the configured open/close delimiters. */
      wrap(str) {
        return this._open + str + this._close;
      }
    };
    BracketWrapper = class {
      constructor() {
        this._open = "{";
        this._close = "}";
      }
      /** @returns `str` wrapped in curly braces. */
      wrap(str) {
        return new Wrapper(this._open, this._close).wrap(str);
      }
    };
    ParenthesisWrapper = class {
      constructor() {
        this._open = "\\left(";
        this._close = "\\right)";
      }
      /** @returns `str` wrapped in `\left(`/`\right)`. */
      wrap(str) {
        return new Wrapper(this._open, this._close).wrap(str);
      }
      /** @returns `str` wrapped in parentheses only when it is longer than one char. */
      wrapIfMoreThanOneChar(str) {
        if (str.length <= 1)
          return str;
        return this.wrap(str);
      }
    };
    allMathOperatorsByChar = {
      _: "\\underline",
      "&#x23E1;": "\\underbrace",
      "&#x23E0;": "\\overbrace",
      "&#x23DF;": "\\underbrace",
      "&#x23DE;": "\\overbrace",
      "&#x23DD;": "\\underbrace",
      "&#x23DC;": "\\overbrace",
      "&#x23B5;": "\\underbrace",
      "&#x23B4;": "\\overbrace",
      "&#x20DC;": "\\square",
      "&#x20DB;": "\\square",
      "&#x2064;": "",
      "&#x2057;": "''''",
      "&#x203E;": "\\bar",
      "&#x2037;": "```",
      "&#x2036;": "``",
      "&#x2035;": "`",
      "&#x2034;": "'''",
      "&#x2033;": "''",
      "&#x201F;": "``",
      "&#x201E;": ",,",
      "&#x201B;": "`",
      "&#x201A;": ",",
      "&#x302;": "\\hat",
      "&#x2F7;": "\\sim",
      "&#x2DD;": "\\sim",
      "&#x2DC;": "\\sim",
      "&#x2DA;": "\\circ",
      "&#x2D9;": "\\cdot",
      "&#x2D8;": "",
      "&#x2CD;": "\\_",
      "&#x2CB;": "\u02CB",
      "&#x2CA;": "\u02CA",
      "&#x2C9;": "\u02C9",
      "&#x2C7;": "",
      "&#x2C6;": "\\hat",
      "&#xBA;": "o",
      "&#xB9;": "1",
      "&#xB8;": "\xB8",
      "&#xB4;": "\xB4",
      "&#xB3;": "3",
      "&#xB2;": "2",
      "&#xB0;": "\\circ",
      "&#xAF;": "\\bar",
      "&#xAA;": "a",
      "&#xA8;": "\\cdot\\cdot",
      "~": "\\sim",
      "`": "`",
      "^": "\\hat",
      "--": "--",
      "++": "++",
      "&amp;": "\\&",
      "&#x2061;": "",
      "&#x221C;": "\\sqrt[4]{}",
      "&#x221B;": "\\sqrt[3]{}",
      "&#x221A;": "\\sqrt{}",
      "&#x2146;": "d",
      "&#x2145;": "\\mathbb{D}",
      "?": "?",
      "@": "@",
      "//": "//",
      "!!": "!!",
      "!": "!",
      "&#x266F;": "\\#",
      "&#x266E;": "",
      "&#x266D;": "",
      "&#x2032;": "'",
      "&lt;>": "<>",
      "**": "\\star\\star",
      "&#x2207;": "\\nabla",
      "&#x2202;": "\\partial",
      "&#x2299;": "\\bigodot",
      "&#xAC;": "\\neg",
      "&#x2222;": "\\measuredangle",
      "&#x2221;": "\\measuredangle",
      "&#x2220;": "\\angle",
      "&#xF7;": "\\div",
      "/": "/",
      "&#x2216;": "\\backslash",
      "\\": "\\backslash",
      "%": "\\%",
      "&#x2297;": "\\bigotimes",
      "&#xB7;": "\\cdot",
      "&#x2A3F;": "\\coprod",
      "&#x2A2F;": "\\times",
      "&#x22C5;": "\\cdot",
      "&#x22A1;": "\\boxdot",
      "&#x22A0;": "\\boxtimes",
      "&#x2062;": "",
      "&#x2043;": "-",
      "&#x2022;": "\\cdot",
      "&#xD7;": "\\times",
      ".": ".",
      "*": "\\star",
      "&#x222A;": "\\cup",
      "&#x2229;": "\\cap",
      "&#x2210;": "\\coprod",
      "&#x220F;": "\\prod",
      "&#x2240;": "",
      "&#x2AFF;": "",
      "&#x2AFC;": "\\mid\\mid\\mid",
      "&#x2A09;": "\\times",
      "&#x2A08;": "",
      "&#x2A07;": "",
      "&#x2A06;": "\\sqcup",
      "&#x2A05;": "\\sqcap",
      "&#x2A02;": "\\otimes",
      "&#x2A00;": "\\odot",
      "&#x22C2;": "\\cap",
      "&#x22C1;": "\\vee",
      "&#x22C0;": "\\wedge",
      "&#x2A04;": "\\uplus",
      "&#x2A03;": "\\cup",
      "&#x22C3;": "\\cup",
      "&#x2A1C;": "\\underline{\\int}",
      "&#x2A1B;": "\\overline{\\int}",
      "&#x2A1A;": "\\int",
      "&#x2A19;": "\\int",
      "&#x2A18;": "\\int",
      "&#x2A17;": "\\int",
      "&#x2A16;": "\\oint",
      "&#x2A15;": "\\oint",
      "&#x2A14;": "\\int",
      "&#x2A13;": "\\int",
      "&#x2A12;": "\\int",
      "&#x2A11;": "\\int",
      "&#x2A10;": "\\int",
      "&#x2A0F;": "\\bcancel{\\int}",
      "&#x2A0E;": "",
      "&#x2A0D;": "\\hcancel{\\int}",
      "&#x2A0C;": "\\iiiint",
      "&#x2233;": "\\oint",
      "&#x2232;": "\\oint",
      "&#x2231;": "\\int",
      "&#x2230;": "\\oiint",
      "&#x222F;": "\\oiint",
      "&#x222E;": "\\oint",
      "&#x222B;": "\\int",
      "&#x2A01;": "\\oplus",
      "&#x2298;": "\\oslash",
      "&#x2296;": "\\ominus",
      "&#x2295;": "\\oplus",
      "&#x222D;": "\\iiint",
      "&#x222C;": "\\iint",
      "&#x2A0B;": "",
      "&#x2A0A;": "",
      "&#x2211;": "\\sum",
      "&#x229F;": "\\boxminus",
      "&#x229E;": "\\boxplus",
      "&#x2214;": "\\dot{+}",
      "&#x2213;": "+-",
      "&#x2212;": "-",
      "&#xB1;": "\\pm",
      "-": "-",
      "+": "+",
      "&#x2B46;": "\\Rrightarrow",
      "&#x2B45;": "\\Lleftarrow",
      "&#x29F4;": ":\\rightarrow",
      "&#x29EF;": "",
      "&#x29DF;": "\\bullet-\\bullet",
      "&#x299F;": "\\angle",
      "&#x299E;": "\\measuredangle",
      "&#x299D;": "\\measuredangle",
      "&#x299C;": "\\perp",
      "&#x299B;": "\\measuredangle",
      "&#x299A;": "",
      "&#x2999;": "\\vdots",
      "&#x297F;": "",
      "&#x297E;": "",
      "&#x297D;": "\\prec",
      "&#x297C;": "\\succ",
      "&#x297B;": "\\underset{\\rightarrow}{\\supset}",
      "&#x297A;": "",
      "&#x2979;": "\\underset{\\rightarrow}{\\subset}",
      "&#x2978;": "\\underset{\\rightarrow}{>}",
      "&#x2977;": "",
      "&#x2976;": "\\underset{\\leftarrow}{<}",
      "&#x2975;": "\\underset{\\approx}{\\rightarrow}",
      "&#x2974;": "\\underset{\\sim}{\\rightarrow}",
      "&#x2973;": "\\underset{\\sim}{\\leftarrow}",
      "&#x2972;": "\\overset{\\sim}{\\rightarrow}",
      "&#x2971;": "\\overset{=}{\\rightarrow}",
      "&#x2970;": "",
      "&#x296F;": "",
      "&#x296E;": "",
      "&#x296D;": "\\overline{\\rightharpoondown}",
      "&#x296C;": "\\underline{\\rightharpoonup}",
      "&#x296B;": "\\overline{\\leftharpoondown}",
      "&#x296A;": "\\underline{\\leftharpoonup}",
      "&#x2969;": "\\rightleftharpoons",
      "&#x2968;": "\\rightleftharpoons",
      "&#x2967;": "\\rightleftharpoons",
      "&#x2966;": "\\rightleftharpoons",
      "&#x2965;": "\\Downarrow",
      "&#x2964;": "\\Rightarrow",
      "&#x2963;": "\\Uparrow",
      "&#x2962;": "\\Leftarrow",
      "&#x2961;": "\\downarrow",
      "&#x2960;": "\\uparrow",
      "&#x295F;": "\\rightarrow",
      "&#x295E;": "\\leftarrow",
      "&#x295D;": "\\downarrow",
      "&#x295C;": "\\uparrow",
      "&#x295B;": "\\rightarrow",
      "&#x295A;": "\\leftarrow",
      "&#x2959;": "\\downarrow",
      "&#x2958;": "\\uparrow",
      "&#x2957;": "\\rightarrow",
      "&#x2956;": "\\leftarrow",
      "&#x2955;": "\\downarrow",
      "&#x2954;": "\\uparrow",
      "&#x2953;": "\\rightarrow",
      "&#x2952;": "\\leftarrow",
      "&#x2951;": "\\updownarrow",
      "&#x2950;": "\\leftrightarrow",
      "&#x294F;": "\\updownarrow",
      "&#x294E;": "\\leftrightarrow",
      "&#x294D;": "\\updownarrow",
      "&#x294C;": "\\updownarrow",
      "&#x294B;": "\\leftrightarrow",
      "&#x294A;": "\\leftrightarrow",
      "&#x2949;": "",
      "&#x2948;": "\\leftrightarrow",
      "&#x2947;": "\\nrightarrow",
      "&#x2946;": "",
      "&#x2945;": "",
      "&#x2944;": "\\rightleftarrows",
      "&#x2943;": "\\leftrightarrows",
      "&#x2942;": "\\rightleftarrows",
      "&#x2941;": "\\circlearrowright",
      "&#x2940;": "\\circlearrowleft",
      "&#x293F;": "\\rightarrow",
      "&#x293E;": "\\leftarrow",
      "&#x293D;": "",
      "&#x293C;": "",
      "&#x293B;": "",
      "&#x293A;": "",
      "&#x2939;": "",
      "&#x2938;": "",
      "&#x2937;": "\\Rsh",
      "&#x2936;": "\\Lsh",
      "&#x2935;": "\\downarrow",
      "&#x2934;": "\\uparrow",
      "&#x2933;": "\\leadsto",
      "&#x2932;": "",
      "&#x2931;": "",
      "&#x2930;": "",
      "&#x292F;": "",
      "&#x292E;": "",
      "&#x292D;": "",
      "&#x292C;": "\\times",
      "&#x292B;": "\\times",
      "&#x292A;": "",
      "&#x2929;": "",
      "&#x2928;": "",
      "&#x2927;": "",
      "&#x2926;": "",
      "&#x2925;": "",
      "&#x2924;": "",
      "&#x2923;": "",
      "&#x2922;": "",
      "&#x2921;": "",
      "&#x2920;": "\\mapsto\\cdot",
      "&#x291F;": "\\cdot\\leftarrow",
      "&#x291E;": "\\rightarrow\\cdot",
      "&#x291D;": "\\leftarrow",
      "&#x291C;": "\\rightarrow",
      "&#x291B;": "\\leftarrow",
      "&#x291A;": "\\rightarrow",
      "&#x2919;": "\\leftarrow",
      "&#x2918;": "\\rightarrow",
      "&#x2917;": "\\rightarrow",
      "&#x2916;": "\\rightarrow",
      "&#x2915;": "\\rightarrow",
      "&#x2914;": "\\rightarrow",
      "&#x2913;": "\\downarrow",
      "&#x2912;": "\\uparrow",
      "&#x2911;": "\\rightarrow",
      "&#x2910;": "\\rightarrow",
      "&#x290F;": "\\rightarrow",
      "&#x290E;": "\\leftarrow",
      "&#x290D;": "\\rightarrow",
      "&#x290C;": "\\leftarrow",
      "&#x290B;": "\\Downarrow",
      "&#x290A;": "\\Uparrow",
      "&#x2909;": "\\uparrow",
      "&#x2908;": "\\downarrow",
      "&#x2907;": "\\Rightarrow",
      "&#x2906;": "\\Leftarrow",
      "&#x2905;": "\\mapsto",
      "&#x2904;": "\\nLeftrightarrow",
      "&#x2903;": "\\nRightarrow",
      "&#x2902;": "\\nLeftarrow",
      "&#x2901;": "\\rightsquigarrow",
      "&#x2900;": "\\rightsquigarrow",
      "&#x27FF;": "\\rightsquigarrow",
      "&#x27FE;": "\\Rightarrow",
      "&#x27FD;": "\\Leftarrow",
      "&#x27FC;": "\\mapsto",
      "&#x27FB;": "\\leftarrow",
      "&#x27FA;": "\\Longleftrightarrow",
      "&#x27F9;": "\\Longrightarrow",
      "&#x27F8;": "\\Longleftarrow",
      "&#x27F7;": "\\leftrightarrow",
      "&#x27F6;": "\\rightarrow",
      "&#x27F5;": "\\leftarrow",
      "&#x27F1;": "\\Downarrow",
      "&#x27F0;": "\\Uparrow",
      "&#x22B8;": "\\rightarrow",
      "&#x21FF;": "\\leftrightarrow",
      "&#x21FE;": "\\rightarrow",
      "&#x21FD;": "\\leftarrow",
      "&#x21FC;": "\\nleftrightarrow",
      "&#x21FB;": "\\nrightarrow",
      "&#x21FA;": "\\nleftarrow",
      "&#x21F9;": "\\nleftrightarrow",
      "&#x21F8;": "\\nrightarrow",
      "&#x21F7;": "\\nleftarrow",
      "&#x21F6;": "\\Rrightarrow",
      "&#x21F5;": "",
      "&#x21F4;": "\\rightarrow",
      "&#x21F3;": "\\Updownarrow",
      "&#x21F2;": "\\searrow",
      "&#x21F1;": "\\nwarrow",
      "&#x21F0;": "\\Leftarrow",
      "&#x21EF;": "\\Uparrow",
      "&#x21EE;": "\\Uparrow",
      "&#x21ED;": "\\Uparrow",
      "&#x21EC;": "\\Uparrow",
      "&#x21EB;": "\\Uparrow",
      "&#x21EA;": "\\Uparrow",
      "&#x21E9;": "\\Downarrow",
      "&#x21E8;": "\\Rightarrow",
      "&#x21E7;": "\\Uparrow",
      "&#x21E6;": "\\Leftarrow",
      "&#x21E5;": "\\rightarrow",
      "&#x21E4;": "\\leftarrow",
      "&#x21E3;": "\\downarrow",
      "&#x21E2;": "\\rightarrow",
      "&#x21E1;": "\\uparrow",
      "&#x21E0;": "\\leftarrow",
      "&#x21DF;": "\\downarrow",
      "&#x21DE;": "\\uparrow",
      "&#x21DD;": "\\rightsquigarrow",
      "&#x21DC;": "\\leftarrow",
      "&#x21DB;": "\\Rrightarrow",
      "&#x21DA;": "\\Lleftarrow",
      "&#x21D9;": "\\swarrow",
      "&#x21D8;": "\\searrow",
      "&#x21D7;": "\\nearrow",
      "&#x21D6;": "\\nwarrow",
      "&#x21D5;": "\\Updownarrow",
      "&#x21D4;": "\\Leftrightarrow",
      "&#x21D3;": "\\Downarrow",
      "&#x21D2;": "\\Rightarrow",
      "&#x21D1;": "\\Uparrow",
      "&#x21D0;": "\\Leftarrow",
      "&#x21CF;": "\\nRightarrow",
      "&#x21CE;": "\\nLeftrightarrow",
      "&#x21CD;": "\\nLeftarrow",
      "&#x21CC;": "\\rightleftharpoons",
      "&#x21CB;": "\\leftrightharpoons",
      "&#x21CA;": "\\downdownarrows",
      "&#x21C9;": "\\rightrightarrows",
      "&#x21C8;": "\\upuparrows",
      "&#x21C7;": "\\leftleftarrows",
      "&#x21C6;": "\\leftrightarrows",
      "&#x21C5;": "",
      "&#x21C4;": "\\rightleftarrows",
      "&#x21C3;": "\\downharpoonleft",
      "&#x21C2;": "\\downharpoonright",
      "&#x21C1;": "\\rightharpoondown",
      "&#x21C0;": "\\rightharpoonup",
      "&#x21BF;": "\\upharpoonleft",
      "&#x21BE;": "\\upharpoonright",
      "&#x21BD;": "\\leftharpoondown",
      "&#x21BC;": "\\leftharpoonup",
      "&#x21BB;": "\\circlearrowright",
      "&#x21BA;": "\\circlearrowleft",
      "&#x21B9;": "\\leftrightarrows",
      "&#x21B8;": "\\overline{\\nwarrow}",
      "&#x21B7;": "\\curvearrowright",
      "&#x21B6;": "\\curvearrowleft",
      "&#x21B5;": "\\swarrow",
      "&#x21B4;": "\\searrow",
      "&#x21B3;": "\\Rsh",
      "&#x21B2;": "\\Lsh",
      "&#x21B1;": "\\Rsh",
      "&#x21B0;": "\\Lsh",
      "&#x21AF;": "\\swarrow",
      "&#x21AE;": "",
      "&#x21AD;": "\\leftrightsquigarrow",
      "&#x21AC;": "\\looparrowright",
      "&#x21AB;": "\\looparrowleft",
      "&#x21AA;": "\\hookrightarrow",
      "&#x21A9;": "\\hookleftarrow",
      "&#x21A8;": "\\underline{\\updownarrow}",
      "&#x21A7;": "\\downarrow",
      "&#x21A6;": "\\rightarrowtail",
      "&#x21A5;": "\\uparrow",
      "&#x21A4;": "\\leftarrowtail",
      "&#x21A3;": "\\rightarrowtail",
      "&#x21A2;": "\\leftarrowtail",
      "&#x21A1;": "\\downarrow",
      "&#x21A0;": "\\twoheadrightarrow",
      "&#x219F;": "\\uparrow",
      "&#x219E;": "\\twoheadleftarrow",
      "&#x219D;": "\\nearrow",
      "&#x219C;": "\\nwarrow",
      "&#x219B;": "",
      "&#x219A;": "",
      "&#x2199;": "\\swarrow",
      "&#x2198;": "\\searrow",
      "&#x2197;": "\\nearrow",
      "&#x2196;": "\\nwarrow",
      "&#x2195;": "\\updownarrow",
      "&#x2194;": "\\leftrightarrow",
      "&#x2193;": "\\downarrow",
      "&#x2192;": "\\rightarrow",
      "&#x2191;": "\\uparrow",
      "&#x2190;": "\\leftarrow",
      "|||": "\\left|||\\right.",
      "||": "\\left\\|\\right.",
      "|": "\\left|\\right.",
      "&#x2AFE;": "",
      "&#x2AFD;": "//",
      "&#x2AFB;": "///",
      "&#x2AFA;": "",
      "&#x2AF9;": "",
      "&#x2AF8;": "",
      "&#x2AF7;": "",
      "&#x2AF6;": "\\vdots",
      "&#x2AF5;": "",
      "&#x2AF4;": "",
      "&#x2AF3;": "",
      "&#x2AF2;": "\\nparallel",
      "&#x2AF1;": "",
      "&#x2AF0;": "",
      "&#x2AEF;": "",
      "&#x2AEE;": "\\bcancel{\\mid}",
      "&#x2AED;": "",
      "&#x2AEC;": "",
      "&#x2AEB;": "",
      "&#x2AEA;": "",
      "&#x2AE9;": "",
      "&#x2AE8;": "\\underline{\\perp}",
      "&#x2AE7;": "\\overline{\\top}",
      "&#x2AE6;": "",
      "&#x2AE5;": "",
      "&#x2AE4;": "",
      "&#x2AE3;": "",
      "&#x2AE2;": "",
      "&#x2AE1;": "",
      "&#x2AE0;": "\\perp",
      "&#x2ADF;": "\\top",
      "&#x2ADE;": "\\dashv",
      "&#x2ADD;&#x338;": "",
      "&#x2ADD;": "",
      "&#x2ADB;": "\\pitchfork",
      "&#x2ADA;": "",
      "&#x2AD9;": "",
      "&#x2AD8;": "",
      "&#x2AD7;": "",
      "&#x2AD6;": "",
      "&#x2AD5;": "",
      "&#x2AD4;": "",
      "&#x2AD3;": "",
      "&#x2AD2;": "",
      "&#x2AD1;": "",
      "&#x2AD0;": "",
      "&#x2ACF;": "",
      "&#x2ACE;": "",
      "&#x2ACD;": "",
      "&#x2ACC;": "\\underset{\\neq}{\\supset}",
      "&#x2ACB;": "\\underset{\\neq}{\\subset}",
      "&#x2ACA;": "\\underset{\\approx}{\\supset}",
      "&#x2AC9;": "\\underset{\\approx}{\\subset}",
      "&#x2AC8;": "\\underset{\\sim}{\\supset}",
      "&#x2AC7;": "\\underset{\\sim}{\\subset}",
      "&#x2AC6;": "\\supseteqq",
      "&#x2AC5;": "\\subseteqq",
      "&#x2AC4;": "\\dot{\\supseteq}",
      "&#x2AC3;": "\\dot{\\subseteq}",
      "&#x2AC2;": "\\underset{\\times}{\\supset}",
      "&#x2AC1;": "\\underset{\\times}{\\subset}",
      "&#x2AC0;": "\\underset{+}{\\supset}",
      "&#x2ABF;": "\\underset{+}{\\subset}",
      "&#x2ABE;": "",
      "&#x2ABD;": "",
      "&#x2ABC;": "\\gg ",
      "&#x2ABB;": "\\ll",
      "&#x2ABA;": "\\underset{\\cancel{\\approx}}{\\succ}",
      "&#x2AB9;": "\\underset{\\cancel{\\approx}}{\\prec}",
      "&#x2AB8;": "\\underset{\\approx}{\\succ}",
      "&#x2AB7;": "\\underset{\\approx}{\\prec}",
      "&#x2AB6;": "\\underset{\\cancel{=}}{\\succ}",
      "&#x2AB5;": "\\underset{\\cancel{=}}{\\prec}",
      "&#x2AB4;": "\\underset{=}{\\succ}",
      "&#x2AB3;": "\\underset{=}{\\prec}",
      "&#x2AB2;": "",
      "&#x2AB1;": "",
      "&#x2AAE;": "",
      "&#x2AAD;": "\\underline{\\hcancel{>}}",
      "&#x2AAC;": "\\underline{\\hcancel{>}}",
      "&#x2AAB;": "\\hcancel{>}",
      "&#x2AAA;": "\\hcancel{<}",
      "&#x2AA9;": "",
      "&#x2AA8;": "",
      "&#x2AA7;": "\\vartriangleright",
      "&#x2AA6;": "\\vartriangleleft",
      "&#x2AA5;": "><",
      "&#x2AA4;": "><",
      "&#x2AA3;": "\\underline{\\ll}",
      "&#x2AA2;&#x338;": "\\cancel{\\gg}",
      "&#x2AA2;": "\\gg",
      "&#x2AA1;&#x338;": "\\cancel{\\ll}",
      "&#x2AA1;": "\\ll",
      "&#x2AA0;": "\\overset{\\sim}{\\geqq}",
      "&#x2A9F;": "\\overset{\\sim}{\\leqq}",
      "&#x2A9E;": "\\overset{\\sim}{>}",
      "&#x2A9D;": "\\overset{\\sim}{<}",
      "&#x2A9C;": "",
      "&#x2A9B;": "",
      "&#x2A9A;": "\\overset{=}{>}",
      "&#x2A99;": "\\overset{=}{<}",
      "&#x2A98;": "",
      "&#x2A97;": "",
      "&#x2A96;": "",
      "&#x2A95;": "",
      "&#x2A94;": "",
      "&#x2A93;": "",
      "&#x2A92;": "\\underset{=}{\\gtrless}",
      "&#x2A91;": "\\underset{=}{\\lessgtr}",
      "&#x2A90;": "\\underset{<}{\\gtrsim}",
      "&#x2A8F;": "\\underset{>}{\\lesssim}",
      "&#x2A8E;": "\\underset{\\simeq}{>}",
      "&#x2A8D;": "\\underset{\\simeq}{<}",
      "&#x2A8C;": "\\gtreqqless",
      "&#x2A8B;": "\\lesseqqgtr",
      "&#x2A8A;": "\\underset{\\cancel{\\approx}}{>}",
      "&#x2A89;": "\\underset{\\approx}{<}",
      "&#x2A86;": "\\underset{\\approx}{>}",
      "&#x2A85;": "\\underset{\\approx}{<}",
      "&#x2A84;": "",
      "&#x2A83;": "",
      "&#x2A82;": "",
      "&#x2A81;": "",
      "&#x2A80;": "",
      "&#x2A7F;": "",
      "&#x2A7E;&#x338;": "\\bcancel{\\geq}",
      "&#x2A7E;": "\\geq",
      "&#x2A7D;&#x338;": "\\bcancel{\\leq}",
      "&#x2A7D;": "\\leq",
      "&#x2A7C;": "",
      "&#x2A7B;": "",
      "&#x2A7A;": "",
      "&#x2A79;": "",
      "&#x2A78;": "\\overset{\\dots}{\\equiv}",
      "&#x2A77;": "",
      "&#x2A76;": "===",
      "&#x2A75;": "==",
      "&#x2A74;": "::=",
      "&#x2A73;": "",
      "&#x2A72;": "\\underset{=}{+}",
      "&#x2A71;": "\\overset{=}{+}",
      "&#x2A70;": "\\overset{\\approx}{=}",
      "&#x2A6F;": "\\overset{\\wedge}{=}",
      "&#x2A6E;": "\\overset{*}{=}",
      "&#x2A6D;": "\\dot{\\approx}",
      "&#x2A6C;": "",
      "&#x2A6B;": "",
      "&#x2A6A;": "\\dot{\\sim}",
      "&#x2A69;": "",
      "&#x2A68;": "",
      "&#x2A67;": "\\dot{\\equiv}",
      "&#x2A66;": "\\underset{\\cdot}{=}",
      "&#x2A65;": "",
      "&#x2A64;": "",
      "&#x2A63;": "\\underset{=}{\\vee}",
      "&#x2A62;": "\\overset{=}{\\vee}",
      "&#x2A61;": "ul(vv)",
      "&#x2A60;": "\\underset{=}{\\wedge}",
      "&#x2A5F;": "\\underline{\\wedge}",
      "&#x2A5E;": "\\overset{=}{\\wedge}",
      "&#x2A5D;": "\\hcancel{\\vee}",
      "&#x2A5C;": "\\hcancel{\\wedge}",
      "&#x2A5B;": "",
      "&#x2A5A;": "",
      "&#x2A59;": "",
      "&#x2A58;": "\\vee",
      "&#x2A57;": "\\wedge",
      "&#x2A56;": "",
      "&#x2A55;": "",
      "&#x2A54;": "",
      "&#x2A53;": "",
      "&#x2A52;": "\\dot{\\vee}",
      "&#x2A51;": "\\dot{\\wedge}",
      "&#x2A50;": "",
      "&#x2A4F;": "",
      "&#x2A4E;": "",
      "&#x2A4D;": "\\overline{\\cap}",
      "&#x2A4C;": "\\overline{\\cup}",
      "&#x2A4B;": "",
      "&#x2A4A;": "",
      "&#x2A49;": "",
      "&#x2A48;": "",
      "&#x2A47;": "",
      "&#x2A46;": "",
      "&#x2A45;": "",
      "&#x2A44;": "",
      "&#x2A43;": "\\overline{\\cap}",
      "&#x2A42;": "\\overline{\\cup}",
      "&#x2A41;": "",
      "&#x2A40;": "",
      "&#x2A3E;": "",
      "&#x2A3D;": "\\llcorner",
      "&#x2A3C;": "\\lrcorner",
      "&#x2A3B;": "",
      "&#x2A3A;": "",
      "&#x2A39;": "",
      "&#x2A38;": "",
      "&#x2A37;": "",
      "&#x2A36;": "\\hat{\\otimes}",
      "&#x2A35;": "",
      "&#x2A34;": "",
      "&#x2A33;": "",
      "&#x2A32;": "\\underline{\\times}",
      "&#x2A31;": "\\underline{\\times}",
      "&#x2A30;": "\\dot{\\times}",
      "&#x2A2E;": "",
      "&#x2A2D;": "",
      "&#x2A2C;": "",
      "&#x2A2B;": "",
      "&#x2A2A;": "",
      "&#x2A29;": "",
      "&#x2A28;": "",
      "&#x2A27;": "",
      "&#x2A26;": "\\underset{\\sim}{+}",
      "&#x2A25;": "\\underset{\\circ}{+}",
      "&#x2A24;": "\\overset{\\sim}{+}",
      "&#x2A23;": "\\hat{+}",
      "&#x2A22;": "\\dot{+}",
      "&#x2A21;": "\\upharpoonright",
      "&#x2A20;": ">>",
      "&#x2A1F;": "",
      "&#x2A1E;": "\\triangleleft",
      "&#x2A1D;": "\\bowtie",
      "&#x29FF;": "",
      "&#x29FE;": "+",
      "&#x29FB;": "\\hcancel{|||}",
      "&#x29FA;": "\\hcancel{||}",
      "&#x29F9;": "\\backslash",
      "&#x29F8;": "/",
      "&#x29F7;": "hcancel{\backslash}",
      "&#x29F6;": "",
      "&#x29F5;": "\\backslash",
      "&#x29F2;": "\\Phi",
      "&#x29F1;": "",
      "&#x29F0;": "",
      "&#x29EE;": "",
      "&#x29ED;": "",
      "&#x29EC;": "",
      "&#x29EB;": "\\lozenge",
      "&#x29EA;": "",
      "&#x29E9;": "",
      "&#x29E8;": "",
      "&#x29E7;": "\\ddagger",
      "&#x29E2;": "\\sqcup\\sqcup",
      "&#x29E1;": "",
      "&#x29E0;": "\\square",
      "&#x29DE;": "",
      "&#x29DD;": "",
      "&#x29DC;": "",
      "&#x29DB;": "\\{\\{",
      "&#x29D9;": "\\{",
      "&#x29D8;": "\\}",
      "&#x29D7;": "",
      "&#x29D6;": "",
      "&#x29D5;": "\\bowtie",
      "&#x29D4;": "\\bowtie",
      "&#x29D3;": "\\bowtie",
      "&#x29D2;": "\\bowtie",
      "&#x29D1;": "\\bowtie",
      "&#x29D0;&#x338;": "| \\not\\triangleright",
      "&#x29D0;": "| \\triangleright",
      "&#x29CF;&#x338;": "\\not\\triangleleft |",
      "&#x29CF;": "\\triangleleft |",
      "&#x29CE;": "",
      "&#x29CD;": "\\triangle",
      "&#x29CC;": "",
      "&#x29CB;": "\\underline{\\triangle}",
      "&#x29CA;": "\\dot{\\triangle}",
      "&#x29C9;": "",
      "&#x29C8;": "\\boxed{\\circ}",
      "&#x29C7;": "\\boxed{\\circ}",
      "&#x29C6;": "\\boxed{\\rightarrow}",
      "&#x29C5;": "\\bcancel{\\square}",
      "&#x29C4;": "\\cancel{\\square}",
      "&#x29C3;": "\\odot",
      "&#x29C2;": "\\odot",
      "&#x29BF;": "\\odot",
      "&#x29BE;": "\\odot",
      "&#x29BD;": "\\varnothing",
      "&#x29BC;": "\\oplus",
      "&#x29BB;": "\\otimes",
      "&#x29BA;": "",
      "&#x29B9;": "\\varnothing",
      "&#x29B8;": "\\varnothing",
      "&#x29B7;": "\\ominus",
      "&#x29B6;": "\\ominus",
      "&#x29B5;": "\\ominus",
      "&#x29B4;": "\\vec{\\varnothing}",
      "&#x29B3;": "\\vec{\\varnothing}",
      "&#x29B2;": "\\dot{\\varnothing}",
      "&#x29B1;": "\\overline{\\varnothing}",
      "&#x29B0;": "\\varnothing",
      "&#x29AF;": "",
      "&#x29AE;": "",
      "&#x29AD;": "",
      "&#x29AC;": "",
      "&#x29AB;": "",
      "&#x29AA;": "",
      "&#x29A9;": "",
      "&#x29A8;": "",
      "&#x29A7;": "",
      "&#x29A6;": "",
      "&#x29A5;": "",
      "&#x29A4;": "",
      "&#x29A3;": "",
      "&#x29A2;": "",
      "&#x29A1;": "\\not\\lor",
      "&#x29A0;": "\\bcancel{>}",
      "&#x2982;": ":",
      "&#x2981;": "\\circ",
      "&#x2758;": "|",
      "&#x25B2;": "\\bigtriangleup",
      "&#x22FF;": "\\Epsilon",
      "&#x22FE;": "\\overline{\\ni}",
      "&#x22FD;": "\\overline{\\ni}",
      "&#x22FC;": "\\in",
      "&#x22FB;": "\\in",
      "&#x22FA;": "\\in",
      "&#x22F9;": "\\underline{\\in}",
      "&#x22F8;": "\\underline{\\in}",
      "&#x22F7;": "\\overline{\\in}",
      "&#x22F6;": "\\overline{\\in}",
      "&#x22F5;": "\\dot{\\in}",
      "&#x22F4;": "\\in",
      "&#x22F3;": "\\in",
      "&#x22F2;": "\\in",
      "&#x22F0;": "\\ddots",
      "&#x22E9;": "\\underset{\\sim}{\\succ}",
      "&#x22E8;": "\\underset{\\sim}{\\prec}",
      "&#x22E7;": "\\underset{\\not\\sim}{>}",
      "&#x22E6;": "\\underset{\\not\\sim}{<}",
      "&#x22E5;": "\\not\\sqsupseteq",
      "&#x22E4;": "\\not\\sqsubseteq",
      "&#x22E3;": "\\not\\sqsupseteq",
      "&#x22E2;": "\\not\\sqsubseteq",
      "&#x22E1;": "\\nsucc",
      "&#x22E0;": "\\nprec",
      "&#x22DF;": "\\succ",
      "&#x22DE;": "\\prec",
      "&#x22DD;": "\\overline{>}",
      "&#x22DC;": "\\overline{<}",
      "&#x22DB;": "\\underset{>}{\\leq}",
      "&#x22DA;": "\\underset{<}{\\geq}",
      "&#x22D5;": "\\#",
      "&#x22D3;": "\\cup",
      "&#x22D2;": "\\cap",
      "&#x22D1;": "\\supset",
      "&#x22D0;": "\\subset",
      "&#x22CF;": "\\wedge",
      "&#x22CE;": "\\vee",
      "&#x22CD;": "\\simeq",
      "&#x22C8;": "\\bowtie",
      "&#x22C7;": "\\ast",
      "&#x22C6;": "\\star",
      "&#x22C4;": "\\diamond",
      "&#x22BF;": "\\triangle",
      "&#x22BE;": "\\measuredangle",
      "&#x22BD;": "\\overline{\\lor}",
      "&#x22BC;": "\\overline{\\land}",
      "&#x22BB;": "\\underline{\\lor}",
      "&#x22BA;": "\\top",
      "&#x22B9;": "",
      "&#x22B7;": "\\circ\\multimap",
      "&#x22B6;": "\\circ\\multimap",
      "&#x22B3;": "\\triangleright",
      "&#x22B2;": "\\triangleleft",
      "&#x22B1;": "\\succ",
      "&#x22B0;": "\\prec",
      "&#x22AB;": "|\\models",
      "&#x22AA;": "|\\models",
      "&#x22A7;": "\\models",
      "&#x22A6;": "\\vdash",
      "&#x229D;": "\\ominus",
      "&#x229C;": "\\ominus",
      "&#x229B;": "\\odot",
      "&#x229A;": "\\odot",
      "&#x2294;": "\\sqcup",
      "&#x2293;": "\\sqcap",
      "&#x2292;": "\\sqsupseteq",
      "&#x2291;": "\\sqsubseteq",
      "&#x2290;&#x338;": "\\not\\sqsupset",
      "&#x2290;": "\\sqsupset",
      "&#x228F;&#x338;": "\\not\\sqsubset",
      "&#x228F;": "\\sqsubset",
      "&#x228E;": "\\cup",
      "&#x228D;": "\\cup",
      "&#x228C;": "\\cup",
      "&#x227F;&#x338;": "\\not\\succsim",
      "&#x227F;": "\\succsim",
      "&#x227E;": "\\precsim",
      "&#x2279;": "\\not\\overset{>}{<}",
      "&#x2278;": "\\not\\overset{>}{<}",
      "&#x2277;": "\\overset{>}{<}",
      "&#x2276;": "\\overset{<}{>}",
      "&#x2275;": "\\not\\geg",
      "&#x2274;": "\\not\\leq",
      "&#x2273;": "\\geg",
      "&#x2272;": "\\leq",
      "&#x226C;": "",
      "&#x2267;": "\\geg",
      "&#x2266;&#x338;": "\\not\\leq",
      "&#x2266;": "\\leq",
      "&#x2263;": "\\overset{=}{=} ",
      "&#x225E;": "\\overset{m}{=} ",
      "&#x225D;": "\\overset{def}{=}",
      "&#x2258;": "=",
      "&#x2256;": "=",
      "&#x2255;": "=:",
      "&#x2253;": "\\doteq",
      "&#x2252;": "\\doteq",
      "&#x2251;": "\\doteq",
      "&#x2250;": "\\doteq",
      "&#x224F;&#x338;": "",
      "&#x224F;": "",
      "&#x224E;&#x338;": "",
      "&#x224E;": "",
      "&#x224C;": "\\approx",
      "&#x224B;": "\\approx",
      "&#x224A;": "\\approx",
      "&#x2242;&#x338;": "\\neq",
      "&#x2242;": "=",
      "&#x223F;": "\\sim",
      "&#x223E;": "\\infty",
      "&#x223D;&#x331;": "\\sim",
      "&#x223D;": "\\sim",
      "&#x223B;": "\\sim",
      "&#x223A;": ":-:",
      "&#x2239;": "-:",
      "&#x2238;": "\\bot",
      "&#x2237;": "::",
      "&#x2236;": ":",
      "&#x2223;": "|",
      "&#x221F;": "\\llcorner",
      "&#x2219;": "\\cdot",
      "&#x2218;": "\\circ",
      "&#x2217;": "*",
      "&#x2215;": "/",
      "&#x220E;": "\\square",
      "&#x220D;": "\\ni",
      "&#x220A;": "\\in",
      "&#x2206;": "\\Delta",
      "&#x2044;": "/",
      "&#x2AB0;&#x338;": "\\nsucceq",
      "&#x2AB0;": "\\succeq",
      "&#x2AAF;&#x338;": "\\npreceq",
      "&#x2AAF;": "\\preceq",
      "&#x2A88;": "\\ngeqslant",
      "&#x2A87;": "\\nleqslant",
      "&#x29F3;": "\\Phi",
      "&#x29E6;": "\\models",
      "&#x29E5;": "\\not\\equiv",
      "&#x29E4;": "\\approx\\neq",
      "&#x29E3;": "\\neq",
      "&#x29C1;": "\\circle",
      "&#x29C0;": "\\circle",
      "&#x25E6;": "\\circle",
      "&#x25D7;": "\\circle",
      "&#x25D6;": "\\circle",
      "&#x25CF;": "\\circle",
      "&#x25CE;": "\\circledcirc",
      "&#x25CD;": "\\circledcirc",
      "&#x25CC;": "\\circledcirc",
      "&#x25C9;": "\\circledcirc",
      "&#x25C8;": "\\diamond",
      "&#x25C7;": "\\diamond",
      "&#x25C6;": "\\diamond",
      "&#x25C5;": "\\triangleleft",
      "&#x25C4;": "\\triangleleft",
      "&#x25C3;": "\\triangleleft",
      "&#x25C2;": "\\triangleleft",
      "&#x25C1;": "\\triangleleft",
      "&#x25C0;": "\\triangleleft",
      "&#x25BF;": "\\triangledown",
      "&#x25BE;": "\\triangledown",
      "&#x25BD;": "\\triangledown",
      "&#x25BC;": "\\triangledown",
      "&#x25B9;": "\\triangleright",
      "&#x25B8;": "\\triangleright",
      "&#x25B7;": "\\triangleright",
      "&#x25B6;": "\\triangleright",
      "&#x25B5;": "\\triangle",
      "&#x25B4;": "\\triangle",
      "&#x25B3;": "\\triangle",
      "&#x25B1;": "\\square",
      "&#x25B0;": "\\square",
      "&#x25AF;": "\\square",
      "&#x25AE;": "\\square",
      "&#x25AD;": "\\square",
      "&#x25AB;": "\\square",
      "&#x25AA;": "\\square",
      "&#x25A1;": "\\square",
      "&#x25A0;": "\\square",
      "&#x22ED;": "\\not\\triangleright",
      "&#x22EC;": "\\not\\triangleleft",
      "&#x22EB;": "\\not\\triangleright",
      "&#x22EA;": "\\not\\triangleleft",
      "&#x22D9;": "\\ggg",
      "&#x22D8;": "\\lll",
      "&#x22D7;": "*>",
      "&#x22D6;": "<*",
      "&#x22D4;": "\\pitchfork",
      "&#x22CC;": "",
      "&#x22CB;": "",
      "&#x22CA;": "\\rtimes",
      "&#x22C9;": "\\ltimes",
      "&#x22B5;": "\\triangleright",
      "&#x22B4;": "",
      "&#x22A5;": "\\bot",
      "&#x2281;": "\\nsucc",
      "&#x2280;": "\\preceq",
      "&#x227D;": "\\succeq",
      "&#x227C;": "\\preceq",
      "&#x227B;": "\\succ",
      "&#x227A;": "\\prec",
      "&#x2271;": "\\geq/",
      "&#x2270;": "\\leq/",
      "&#x226D;": "\\neq",
      "&#x226B;&#x338;": "\\not\\gg",
      "&#x226B;": "\\gg",
      "&#x226A;&#x338;": "\\not\\ll",
      "&#x226A;": "\\ll",
      "&#x2269;": "\\ngeqslant",
      "&#x2268;": "\\nleqslant",
      "&#x2261;": "\\equiv",
      "&#x225F;": "\\doteq",
      "&#x225C;": "\\triangleq",
      "&#x225B;": "\\doteq",
      "&#x225A;": "\\triangleq",
      "&#x2259;": "\\triangleq",
      "&#x2257;": "\\doteq",
      "&#x2254;": ":=",
      "&#x224D;": "\\asymp",
      "&#x2247;": "\\ncong",
      "&#x2246;": "\\ncong",
      "&#x2245;": "\\cong",
      "&#x2244;": "\\not\\simeq",
      "&#x2243;": "\\simeq",
      "&#x2241;": "\\not\\sim",
      "&#x2226;": "\\not\\parallel",
      "&#x2225;": "\\parallel",
      "&#x2224;": "\\not|",
      "&#x221D;": "\\propto",
      "==": "==",
      "=": "=",
      ":=": ":=",
      "/=": "=",
      "-=": "-=",
      "+=": "+=",
      "*=": "*=",
      "!=": "!=",
      "&#x2260;": "\\neq",
      "&#x2262;": "\\equiv /",
      "&#x2249;": "\\approx /",
      "&#x223C;": "sim",
      "&#x2248;": "\\approx",
      "&#x226E;": "</",
      "&lt;": "<",
      "&#x226F;": ">/",
      ">=": ">=",
      ">": ">",
      "&#x2265;": "\\geq",
      "&#x2264;": "\\leq",
      "&lt;=": "<=",
      "&#x228B;": "\\supsetneq",
      "&#x228A;": "\\subsetneq",
      "&#x2289;": "\\nsupseteq",
      "&#x2288;": "\\nsubseteq",
      "&#x2287;": "\\supseteq",
      "&#x2286;": "\\subseteq",
      "&#x2285;": "\\not\\supset",
      "&#x2284;": "\\not\\subset",
      "&#x2283;&#x20D2;": "\\supset |",
      "&#x2283;": "\\supset",
      "&#x2282;&#x20D2;": "\\subset |",
      "&#x2282;": "\\subset",
      "&#x220C;": "\\not\\in",
      "&#x2209;": "\\notin",
      "&#x2208;": "\\in",
      "&#x2201;": "C",
      "&#x2204;": "\\nexists",
      "&#x2203;": "\\exists",
      "&#x2200;": "\\forall",
      "&#x2227;": "\\land",
      "&amp;&amp;": "\\&\\&",
      "&#x2228;": "\\lor",
      "&#x22AF;": "\\cancel{\\vDash}",
      "&#x22AE;": "\\cancel{\\Vdash}",
      "&#x22AD;": "\\nvDash",
      "&#x22AC;": "\\nvDash",
      "&#x22A9;": "\\Vdash",
      "&#x22A8;": "\\vDash",
      "&#x22A4;": "\\top",
      "&#x22A3;": "\\dashv",
      "&#x22A2;": "\\vdash",
      "&#x220B;": "\\ni",
      "&#x22F1;": "\\ddots",
      "&#x22EF;": "\\hdots",
      "&#x22EE;": "\\vdots",
      "&#x2026;": "\\hdots",
      "&#x3F6;": "\\ni",
      ":": ":",
      "...": "\\cdots",
      "..": "..",
      "->": "->",
      "&#x2235;": "\\because",
      "&#x2234;": "\\therefore ",
      "&#x2063;": "",
      ",": ",",
      ";": ";",
      "&#x29FD;": "\\}",
      "&#x29FC;": "\\{",
      "&#x2998;": "\\]",
      "&#x2997;": "\\[",
      "&#x2996;": "\\ll",
      "&#x2995;": "\\gg",
      "&#x2994;": "\\gg",
      "&#x2993;": "\\ll",
      "&#x2992;": "\\gg",
      "&#x2991;": "\\ll",
      "&#x2990;": "\\]",
      "&#x298F;": "\\]",
      "&#x298E;": "\\]",
      "&#x298D;": "\\[",
      "&#x298C;": "\\[",
      "&#x298B;": "\\]",
      "&#x298A;": "\\triangleright",
      "&#x2989;": "\\triangleleft",
      "&#x2988;": "|\\)",
      "&#x2987;": "\\(|",
      "&#x2986;": "|\\)",
      "&#x2985;": "\\(\\(",
      "&#x2984;": "|\\}",
      "&#x2983;": "\\{|",
      "&#x2980;": "\\||",
      "&#x27EF;": "\\left. \\right]",
      "&#x27EE;": "\\left[ \\right.",
      "&#x27ED;": "\\left. \\right]]",
      "&#x27EC;": "\\left[[ \\right.",
      "&#x27EB;": "\\gg",
      "&#x27EA;": "\\ll",
      "&#x27E9;": "\\rangle",
      "&#x27E8;": "\\langle",
      "&#x27E7;": "\\left. \\right]]",
      "&#x27E6;": "\\left[[ \\right.",
      "&#x2773;": "\\left.\\right)",
      "&#x2772;": "\\left(\\right.",
      "&#x232A;": "\\rangle",
      "&#x2329;": "\\langle",
      "&#x230B;": "\\rfloor",
      "&#x230A;": "\\lfloor",
      "&#x2309;": "\\rceil",
      "&#x2308;": "\\lceil",
      "&#x2016;": "\\parallel",
      "}": "\\left.\\right\\}",
      "{": "\\left\\{\\right.",
      "]": "\\left]\\right.",
      "[": "\\left[\\right.",
      ")": "\\left.\\right)",
      "(": "\\left(\\right.",
      "&#x201D;": '"',
      "&#x201C;": "``",
      "&#x2019;": "'",
      "&#x2018;": "`",
      "%CE%B1": "\\alpha",
      "%CE%B2": "\\beta",
      "%CE%B3": "\\gamma",
      "%CE%93": "\\Gamma",
      "%CE%B4": "\\delta",
      "%CE%94": "\\Delta",
      "%CF%B5": "\\epsilon",
      "%CE%B6": "\\zeta",
      "%CE%B7": "\\eta",
      "%CE%B8": "\\theta",
      "%CE%98": "\\Theta",
      "%CE%B9": "\\iota",
      "%CE%BA": "\\kappa",
      "%CE%BB": "\\lambda",
      "%CE%BC": "\\mu",
      "%CE%BD": "\\nu",
      "%CE%BF": "\\omicron",
      "%CF%80": "\\pi",
      "%CE%A0": "\\Pi",
      "%CF%81": "\\pho",
      "%CF%83": "\\sigma",
      "%CE%A3": "\\Sigma",
      "%CF%84": "\\tau",
      "%CF%85": "\\upsilon",
      "%CE%A5": "\\Upsilon",
      "%CF%95": "\\phi",
      "%CE%A6": "\\Phi",
      "%CF%87": "\\chi",
      "%CF%88": "\\psi",
      "%CE%A8": "\\Psi",
      "%CF%89": "\\omega",
      "%CE%A9": "\\Omega"
    };
    allMathOperatorsByGlyph = {
      _: "\\underline",
      "\u23E1": "\\underbrace",
      "\u23E0": "\\overbrace",
      "\u23DF": "\\underbrace",
      "\u23DE": "\\overbrace",
      "\u23DD": "\\underbrace",
      "\u23DC": "\\overbrace",
      "\u23B5": "\\underbrace",
      "\u23B4": "\\overbrace",
      "\u20DC": "\\square",
      "\u20DB": "\\square",
      "\u2064": "",
      "\u2057": "''''",
      "\u203E": "\\overline",
      "\u2037": "```",
      "\u2036": "``",
      "\u2035": "`",
      "\u2034": "'''",
      "\u2033": "''",
      "\u201F": "``",
      "\u201E": ",,",
      "\u201B": "`",
      "\u201A": ",",
      "^": "\\hat",
      "\u02F7": "\\sim",
      "\u02DD": "\\sim",
      "\u02DC": "\\sim",
      "\u02DA": "\\circ",
      "\u02D9": "\\cdot",
      "\u02D8": " ",
      "\u02CD": "\\_",
      "\u02CB": "\u02CB",
      "\u02CA": "\u02CA",
      "\u02C9": "\u02C9",
      "\u02C7": "",
      "\u02C6": "\\hat",
      \u00BA: "o",
      "\xB9": "1",
      "\xB8": ",",
      "\xB4": "\xB4",
      "\xB3": "3",
      "\xB2": "2",
      "\xB0": "\\circ",
      "\xAF": "\\bar",
      \u00AA: "a",
      "\u219B": "\\nrightarrow",
      "\xA8": "\\cdot\\cdot",
      "~": "\\sim",
      "`": "`",
      "--": "--",
      "++": "++",
      "&": "\\&",
      "\u221C": "\\sqrt[4]{}",
      "\u221B": "\\sqrt[3]{}",
      "\u221A": "\\sqrt{}",
      "\u2146": "d",
      "\u2145": "\\mathbb{D}",
      "?": "?",
      "@": "@",
      "//": "//",
      "!!": "!!",
      "!": "!",
      "\u266F": "\\#",
      "\u266E": "",
      "\u266D": "",
      "\u2032": "'",
      "<>": "<>",
      "**": "\\star\\star",
      "\u2207": "\\nabla",
      "\u2202": "\\partial",
      "\u2299": "\\bigodot",
      "\xAC": "\\neg",
      "\u2222": "\\measuredangle",
      "\u2221": "\\measuredangle",
      "\u2220": "\\angle",
      "\xF7": "\\div",
      "/": "/",
      "\u2216": "\\backslash",
      "\\": "\\backslash",
      "%": "\\%",
      "\u2297": "\\bigotimes",
      "\xB7": "\\cdot",
      "\u2A3F": "\\coprod",
      "\u2A2F": "\\times",
      "\u22C5": "\\cdot",
      "\u22A1": "\\boxdot",
      "\u22A0": "\\boxtimes",
      "\u2062": "",
      "\u2061": "",
      "\u2043": "-",
      "\u2022": "\\cdot",
      ".": ".",
      "*": "\\star",
      "\u222A": "\\cup",
      "\u2229": "\\cap",
      "\u2210": "\\coprod",
      "\u220F": "\\prod",
      "\u2240": "",
      "\u2AFF": "",
      "\u2AFC": "\\mid\\mid\\mid",
      "\u2A09": "\\times",
      "\u2A08": "",
      "\u2A07": "",
      "\u2A06": "\\sqcup",
      "\u2A05": "\\sqcap",
      "\u2A02": "\\otimes",
      "\u2A00": "\\odot",
      "\u22C2": "\\cap",
      "\u22C1": "\\vee",
      "\u22C0": "\\wedge",
      "\u2A04": "\\uplus",
      "\u2A03": "\\cup",
      "\u22C3": "\\cup",
      "\u2A1C": "\\underline{\\int}",
      "\u2A1B": "\\overline{\\int}",
      "\u2A1A": "\\int",
      "\u2A19": "\\int",
      "\u2A18": "\\int",
      "\u2A17": "\\int",
      "\u2A16": "\\oint",
      "\u2A15": "\\oint",
      "\u2A14": "\\int",
      "\u2A13": "\\int",
      "\u2A12": "\\int",
      "\u2A11": "\\int",
      "\u2A10": "\\int",
      "\u2A0F": "\\bcancel{\\int}",
      "\u2A0E": "",
      "\u2A0D": "\\hcancel{\\int}",
      "\u2A0C": "\\iiiint",
      "\u2233": "\\oint",
      "\u2232": "\\oint",
      "\u2231": "\\int",
      "\u2230": "\\oiint",
      "\u222F": "\\oiint",
      "\u222E": "\\oint",
      "\u222B": "\\int",
      "\u2A01": "\\oplus",
      "\u2298": "\\oslash",
      "\u2296": "\\ominus",
      "\u2295": "\\oplus",
      "\u222D": "\\iiint",
      "\u222C": "\\iint",
      "\u2A0B": "",
      "\u2A0A": "",
      "\u2211": "\\sum",
      "\u229F": "\\boxminus",
      "\u229E": "\\boxplus",
      "\u2214": "\\dot{+}",
      "\u2213": "+-",
      "\u2212": "-",
      "\xB1": "\\pm",
      "-": "-",
      "+": "+",
      "\u2B46": "\\Rrightarrow",
      "\u2B45": "\\Lleftarrow",
      "\u29F4": ":\\rightarrow",
      "\u29EF": "",
      "\u29DF": "\\bullet-\\bullet",
      "\u299F": "\\angle",
      "\u299E": "\\measuredangle",
      "\u299D": "\\measuredangle",
      "\u299C": "\\perp",
      "\u299B": "\\measuredangle",
      "\u299A": "",
      "\u2999": "\\vdots",
      "\u297F": "",
      "\u297E": "",
      "\u297D": "\\prec",
      "\u297C": "\\succ",
      "\u297B": "\\underset{\\rightarrow}{\\supset}",
      "\u297A": "",
      "\u2979": "\\underset{\\rightarrow}{\\subset}",
      "\u2978": "\\underset{\\rightarrow}{>}",
      "\u2977": "",
      "\u2976": "\\underset{\\leftarrow}{<}",
      "\u2975": "\\underset{\\approx}{\\rightarrow}",
      "\u2974": "\\underset{\\sim}{\\rightarrow}",
      "\u2973": "\\underset{\\sim}{\\leftarrow}",
      "\u2972": "\\overset{\\sim}{\\rightarrow}",
      "\u2971": "\\overset{=}{\\rightarrow}",
      "\u2970": "",
      "\u296F": "",
      "\u296E": "",
      "\u296D": "\\overline{\\rightharpoondown}",
      "\u296C": "\\underline{\\rightharpoonup}",
      "\u296B": "\\overline{\\leftharpoondown}",
      "\u296A": "\\underline{\\leftharpoonup}",
      "\u2969": "\\rightleftharpoons",
      "\u2968": "\\rightleftharpoons",
      "\u2967": "\\rightleftharpoons",
      "\u2966": "\\rightleftharpoons",
      "\u2965": "\\Downarrow",
      "\u2964": "\\Rightarrow",
      "\u2963": "\\Uparrow",
      "\u2962": "\\Leftarrow",
      "\u2961": "\\downarrow",
      "\u2960": "\\uparrow",
      "\u295F": "\\rightarrow",
      "\u295E": "\\leftarrow",
      "\u295D": "\\downarrow",
      "\u295C": "\\uparrow",
      "\u295B": "\\rightarrow",
      "\u295A": "\\leftarrow",
      "\u2959": "\\downarrow",
      "\u2958": "\\uparrow",
      "\u2957": "\\rightarrow",
      "\u2956": "\\leftarrow",
      "\u2955": "\\downarrow",
      "\u2954": "\\uparrow",
      "\u2953": "\\rightarrow",
      "\u2952": "\\leftarrow",
      "\u2951": "\\updownarrow",
      "\u2950": "\\leftrightarrow",
      "\u294F": "\\updownarrow",
      "\u294E": "\\leftrightarrow",
      "\u294D": "\\updownarrow",
      "\u294C": "\\updownarrow",
      "\u294B": "\\leftrightarrow",
      "\u294A": "\\leftrightarrow",
      "\u2949": "",
      "\u2948": "\\leftrightarrow",
      "\u2947": "\\nrightarrow",
      "\u2946": "",
      "\u2945": "",
      "\u2944": "\\rightleftarrows",
      "\u2943": "\\leftrightarrows",
      "\u2942": "\\rightleftarrows",
      "\u2941": "\\circlearrowright",
      "\u2940": "\\circlearrowleft",
      "\u293F": "\\rightarrow",
      "\u293E": "\\leftarrow",
      "\u293D": "\\leftarrow",
      "\u293C": "\\rightarrow",
      "\u293B": "\\rightarrow",
      "\u293A": "\\leftarrow",
      "\u2939": "\\downarrow",
      "\u2938": "\\downarrow",
      "\u2937": "\\Rsh",
      "\u2936": "\\Lsh",
      "\u2935": "\\downarrow",
      "\u2934": "\\uparrow",
      "\u2933": "\\rightarrow",
      "\u2932": "\\leftarrow",
      "\u2931": " ",
      "\u2930": " ",
      "\u292F": " ",
      "\u292E": " ",
      "\u292D": " ",
      "\u292C": "\\times",
      "\u292B": "\\times",
      "\u292A": " ",
      "\u2929": " ",
      "\u2928": " ",
      "\u2927": " ",
      "\u2926": " ",
      "\u2925": " ",
      "\u2924": " ",
      "\u2923": " ",
      "\u2922": " ",
      "\u2921": " ",
      "\u2920": "\\mapsto\\cdot",
      "\u291F": "\\cdot\\leftarrow",
      "\u291E": "\\rightarrow\\cdot",
      "\u291D": "\\leftarrow",
      "\u291C": "\\rightarrow",
      "\u291B": "\\leftarrow",
      "\u291A": "\\rightarrow",
      "\u2919": "\\leftarrow",
      "\u2918": "\\rightarrow",
      "\u2917": "\\rightarrow",
      "\u2916": "\\rightarrow",
      "\u2915": "\\rightarrow",
      "\u2914": "\\rightarrow",
      "\u2913": "\\downarrow",
      "\u2912": "\\uparrow",
      "\u2911": "\\rightarrow",
      "\u2910": "\\rightarrow",
      "\u290F": "\\rightarrow",
      "\u290E": "\\leftarrow",
      "\u290D": "\\rightarrow",
      "\u290C": "\\leftarrow",
      "\u290B": "\\Downarrow",
      "\u290A": "\\Uparrow",
      "\u2909": "\\uparrow",
      "\u2908": "\\downarrow",
      "\u2907": "\\Rightarrow",
      "\u2906": "\\Leftarrow",
      "\u2905": "\\mapsto",
      "\u2904": "\\nLeftrightarrow",
      "\u2903": "\\nRightarrow",
      "\u2902": "\\nLeftarrow",
      "\u2901": "\\rightsquigarrow",
      "\u2900": "\\rightsquigarrow",
      "\u27FF": "\\rightsquigarrow",
      "\u27FE": "\\Rightarrow",
      "\u27FD": "\\Leftarrow",
      "\u27FC": "\\mapsto",
      "\u27FB": "\\leftarrow",
      "\u27FA": "\\Longleftrightarrow",
      "\u27F9": "\\Longrightarrow",
      "\u27F8": "\\Longleftarrow",
      "\u27F7": "\\leftrightarrow",
      "\u27F6": "\\rightarrow",
      "\u27F5": "\\leftarrow",
      "\u27F1": "\\Downarrow",
      "\u27F0": "\\Uparrow",
      "\u22B8": "\\rightarrow",
      "\u21FF": "\\leftrightarrow",
      "\u21FE": "\\rightarrow",
      "\u21FD": "\\leftarrow",
      "\u21FC": "\\nleftrightarrow",
      "\u21FB": "\\nrightarrow",
      "\u21FA": "\\nleftarrow",
      "\u21F9": "\\nleftrightarrow",
      "\u21F8": "\\nrightarrow",
      "\u21F7": "\\nleftarrow",
      "\u21F6": "\\Rrightarrow",
      "\u21F5": "",
      "\u21F4": "\\rightarrow",
      "\u21F3": "\\Updownarrow",
      "\u21F2": "\\searrow",
      "\u21F1": "\\nwarrow",
      "\u21F0": "\\Leftarrow",
      "\u21EF": "\\Uparrow",
      "\u21EE": "\\Uparrow",
      "\u21ED": "\\Uparrow",
      "\u21EC": "\\Uparrow",
      "\u21EB": "\\Uparrow",
      "\u21EA": "\\Uparrow",
      "\u21E9": "\\Downarrow",
      "\u21E8": "\\Rightarrow",
      "\u21E7": "\\Uparrow",
      "\u21E6": "\\Leftarrow",
      "\u21E5": "\\rightarrow",
      "\u21E4": "\\leftarrow",
      "\u21E3": "\\downarrow",
      "\u21E2": "\\rightarrow",
      "\u21E1": "\\uparrow",
      "\u21E0": "\\leftarrow",
      "\u21DF": "\\downarrow",
      "\u21DE": "\\uparrow",
      "\u21DD": "\\rightsquigarrow",
      "\u21DC": "\\leftarrow",
      "\u21DB": "\\Rrightarrow",
      "\u21DA": "\\Lleftarrow",
      "\u21D9": "\\swarrow",
      "\u21D8": "\\searrow",
      "\u21D7": "\\nearrow",
      "\u21D6": "\\nwarrow",
      "\u21D5": "\\Updownarrow",
      "\u21D4": "\\Leftrightarrow",
      "\u21D3": "\\Downarrow",
      "\u21D2": "\\Rightarrow",
      "\u21D1": "\\Uparrow",
      "\u21D0": "\\Leftarrow",
      "\u21CF": "\\nRightarrow",
      "\u21CE": "\\nLeftrightarrow",
      "\u21CD": "\\nLeftarrow",
      "\u21CC": "\\rightleftharpoons",
      "\u21CB": "\\leftrightharpoons",
      "\u21CA": "\\downdownarrows",
      "\u21C9": "\\rightrightarrows",
      "\u21C8": "\\upuparrows",
      "\u21C7": "\\leftleftarrows",
      "\u21C6": "\\leftrightarrows",
      "\u21C5": "",
      "\u21C4": "\\rightleftarrows",
      "\u21C3": "\\downharpoonleft",
      "\u21C2": "\\downharpoonright",
      "\u21C1": "\\rightharpoondown",
      "\u21C0": "\\rightharpoonup",
      "\u21BF": "\\upharpoonleft",
      "\u21BE": "\\upharpoonright",
      "\u21BD": "\\leftharpoondown",
      "\u21BC": "\\leftharpoonup",
      "\u21BB": "\\circlearrowright",
      "\u21BA": "\\circlearrowleft",
      "\u21B9": "\\leftrightarrows",
      "\u21B8": "\\overline{\\nwarrow}",
      "\u21B7": "\\curvearrowright",
      "\u21B6": "\\curvearrowleft",
      "\u21B5": "\\swarrow",
      "\u21B4": "\\searrow",
      "\u21B3": "\\Rsh",
      "\u21B2": "\\Lsh",
      "\u21B1": "\\Rsh",
      "\u21B0": "\\Lsh",
      "\u21AF": "\\swarrow",
      "\u21AE": "",
      "\u21AD": "\\leftrightsquigarrow",
      "\u21AC": "\\looparrowright",
      "\u21AB": "\\looparrowleft",
      "\u21AA": "\\hookrightarrow",
      "\u21A9": "\\hookleftarrow",
      "\u21A8": "\\underline{\\updownarrow}",
      "\u21A7": "\\downarrow",
      "\u21A6": "\\mapsto",
      "\u21A5": "\\uparrow",
      "\u21A4": "\\leftarrowtail",
      "\u21A3": "\\rightarrowtail",
      "\u21A2": "\\leftarrowtail",
      "\u21A1": "\\downarrow",
      "\u21A0": "\\twoheadrightarrow",
      "\u219F": "\\uparrow",
      "\u219E": "\\twoheadleftarrow",
      "\u219D": "\\nearrow",
      "\u219C": "\\nwarrow",
      "\u219A": "",
      "\u2199": "\\swarrow",
      "\u2198": "\\searrow",
      "\u2197": "\\nearrow",
      "\u2196": "\\nwarrow",
      "\u2195": "\\updownarrow",
      "\u2194": "\\leftrightarrow",
      "\u2193": "\\downarrow",
      "\u2192": "\\rightarrow",
      "\u2191": "\\uparrow",
      "\u2190": "\\leftarrow",
      "|||": "\\left|||\\right.",
      "||": "\\left\\|\\right.",
      "|": "\\mid",
      "\u2AFE": "",
      "\u2AFD": "//",
      "\u2AFB": "///",
      "\u2AFA": "",
      "\u2AF9": "",
      "\u2AF8": "",
      "\u2AF7": "",
      "\u2AF6": "\\vdots",
      "\u2AF5": "",
      "\u2AF4": "",
      "\u2AF3": "",
      "\u2AF2": "\\nparallel",
      "\u2AF1": "",
      "\u2AF0": "",
      "\u2AEF": "",
      "\u2AEE": "\\bcancel{\\mid}",
      "\u2AED": "",
      "\u2AEC": "",
      "\u2AEB": "",
      "\u2AEA": "",
      "\u2AE9": "",
      "\u2AE8": "\\underline{\\perp}",
      "\u2AE7": "\\overline{\\top}",
      "\u2AE6": "",
      "\u2AE5": "",
      "\u2AE4": "",
      "\u2AE3": "",
      "\u2AE2": "",
      "\u2AE1": "",
      "\u2AE0": "\\perp",
      "\u2ADF": "\\top",
      "\u2ADE": "\\dashv",
      "\u2ADD\u0338": "",
      "\u2ADD": "",
      "\u2ADB": "\\pitchfork",
      "\u2ADA": "",
      "\u2AD9": "",
      "\u2AD8": "",
      "\u2AD7": "",
      "\u2AD6": "",
      "\u2AD5": "",
      "\u2AD4": "",
      "\u2AD3": "",
      "\u2AD2": "",
      "\u2AD1": "",
      "\u2AD0": "",
      "\u2ACF": "",
      "\u2ACE": "",
      "\u2ACD": "",
      "\u2ACC": "\\underset{\\neq}{\\supset}",
      "\u2ACB": "\\underset{\\neq}{\\subset}",
      "\u2ACA": "\\underset{\\approx}{\\supset}",
      "\u2AC9": "\\underset{\\approx}{\\subset}",
      "\u2AC8": "\\underset{\\sim}{\\supset}",
      "\u2AC7": "\\underset{\\sim}{\\subset}",
      "\u2AC6": "\\supseteqq",
      "\u2AC5": "\\subseteqq",
      "\u2AC4": "\\dot{\\supseteq}",
      "\u2AC3": "\\dot{\\subseteq}",
      "\u2AC2": "\\underset{\\times}{\\supset}",
      "\u2AC1": "\\underset{\\times}{\\subset}",
      "\u2AC0": "\\underset{+}{\\supset}",
      "\u2ABF": "\\underset{+}{\\subset}",
      "\u2ABE": "",
      "\u2ABD": "",
      "\u2ABC": "\\gg ",
      "\u2ABB": "\\ll",
      "\u2ABA": "\\underset{\\cancel{\\approx}}{\\succ}",
      "\u2AB9": "\\underset{\\cancel{\\approx}}{\\prec}",
      "\u2AB8": "\\underset{\\approx}{\\succ}",
      "\u2AB7": "\\underset{\\approx}{\\prec}",
      "\u2AB6": "\\underset{\\cancel{=}}{\\succ}",
      "\u2AB5": "\\underset{\\cancel{=}}{\\prec}",
      "\u2AB4": "\\underset{=}{\\succ}",
      "\u2AB3": "\\underset{=}{\\prec}",
      "\u2AB2": "",
      "\u2AB1": "",
      "\u2AAE": "",
      "\u2AAD": "\\underline{\\hcancel{>}}",
      "\u2AAC": "\\underline{\\hcancel{>}}",
      "\u2AAB": "\\hcancel{>}",
      "\u2AAA": "\\hcancel{<}",
      "\u2AA9": "",
      "\u2AA8": "",
      "\u2AA7": "\\vartriangleright",
      "\u2AA6": "\\vartriangleleft",
      "\u2AA5": "><",
      "\u2AA4": "><",
      "\u2AA3": "\\underline{\\ll}",
      "\u2AA2\u0338": "\\cancel{\\gg}",
      "\u2AA2": "\\gg",
      "\u2AA1\u0338": "\\cancel{\\ll}",
      "\u2AA1": "\\ll",
      "\u2AA0": "\\overset{\\sim}{\\geqq}",
      "\u2A9F": "\\overset{\\sim}{\\leqq}",
      "\u2A9E": "\\overset{\\sim}{>}",
      "\u2A9D": "\\overset{\\sim}{<}",
      "\u2A9C": "",
      "\u2A9B": "",
      "\u2A9A": "\\overset{=}{>}",
      "\u2A99": "\\overset{=}{<}",
      "\u2A98": "",
      "\u2A97": "",
      "\u2A96": "",
      "\u2A95": "",
      "\u2A94": "",
      "\u2A93": "",
      "\u2A92": "\\underset{=}{\\gtrless}",
      "\u2A91": "\\underset{=}{\\lessgtr}",
      "\u2A90": "\\underset{<}{\\gtrsim}",
      "\u2A8F": "\\underset{>}{\\lesssim}",
      "\u2A8E": "\\underset{\\simeq}{>}",
      "\u2A8D": "\\underset{\\simeq}{<}",
      "\u2A8C": "\\gtreqqless",
      "\u2A8B": "\\lesseqqgtr",
      "\u2A8A": "\\underset{\\cancel{\\approx}}{>}",
      "\u2A89": "\\underset{\\approx}{<}",
      "\u2A86": "\\underset{\\approx}{>}",
      "\u2A85": "\\underset{\\approx}{<}",
      "\u2A84": "",
      "\u2A83": "",
      "\u2A82": "",
      "\u2A81": "",
      "\u2A80": "",
      "\u2A7F": "",
      "\u2A7E\u0338": "\\bcancel{\\geq}",
      "\u2A7E": "\\geq",
      "\u2A7D\u0338": "\\bcancel{\\leq}",
      "\u2A7D": "\\leq",
      "\u2A7C": "",
      "\u2A7B": "",
      "\u2A7A": "",
      "\u2A79": "",
      "\u2A78": "\\overset{\\dots}{\\equiv}",
      "\u2A77": "",
      "\u2A76": "===",
      "\u2A75": "==",
      "\u2A74": "::=",
      "\u2A73": "",
      "\u2A72": "\\underset{=}{+}",
      "\u2A71": "\\overset{=}{+}",
      "\u2A70": "\\overset{\\approx}{=}",
      "\u2A6F": "\\overset{\\wedge}{=}",
      "\u2A6E": "\\overset{*}{=}",
      "\u2A6D": "\\dot{\\approx}",
      "\u2A6C": "",
      "\u2A6B": "",
      "\u2A6A": "\\dot{\\sim}",
      "\u2A69": "",
      "\u2A68": "",
      "\u2A67": "\\dot{\\equiv}",
      "\u2A66": "\\underset{\\cdot}{=}",
      "\u2A65": "",
      "\u2A64": "",
      "\u2A63": "\\underset{=}{\\vee}",
      "\u2A62": "\\overset{=}{\\vee}",
      "\u2A61": "ul(vv)",
      "\u2A60": "\\underset{=}{\\wedge}",
      "\u2A5F": "\\underline{\\wedge}",
      "\u2A5E": "\\overset{=}{\\wedge}",
      "\u2A5D": "\\hcancel{\\vee}",
      "\u2A5C": "\\hcancel{\\wedge}",
      "\u2A5B": "",
      "\u2A5A": "",
      "\u2A59": "",
      "\u2A58": "\\vee",
      "\u2A57": "\\wedge",
      "\u2A56": "",
      "\u2A55": "",
      "\u2A54": "",
      "\u2A53": "",
      "\u2A52": "\\dot{\\vee}",
      "\u2A51": "\\dot{\\wedge}",
      "\u2A50": "",
      "\u2A4F": "",
      "\u2A4E": "",
      "\u2A4D": "\\overline{\\cap}",
      "\u2A4C": "\\overline{\\cup}",
      "\u2A4B": "",
      "\u2A4A": "",
      "\u2A49": "",
      "\u2A48": "",
      "\u2A47": "",
      "\u2A46": "",
      "\u2A45": "",
      "\u2A44": "",
      "\u2A43": "\\overline{\\cap}",
      "\u2A42": "\\overline{\\cup}",
      "\u2A41": "",
      "\u2A40": "",
      "\u2A3E": "",
      "\u2A3D": "\\llcorner",
      "\u2A3C": "\\lrcorner",
      "\u2A3B": "",
      "\u2A3A": "",
      "\u2A39": "",
      "\u2A38": "",
      "\u2A37": "",
      "\u2A36": "\\hat{\\otimes}",
      "\u2A35": "",
      "\u2A34": "",
      "\u2A33": "",
      "\u2A32": "\\underline{\\times}",
      "\u2A31": "\\underline{\\times}",
      "\u2A30": "\\dot{\\times}",
      "\u2A2E": "\\bigodot",
      "\u2A2D": "\\bigodot",
      "\u2A2C": "",
      "\u2A2B": "",
      "\u2A2A": "",
      "\u2A29": "",
      "\u2A28": "",
      "\u2A27": "",
      "\u25FB": "\\Box",
      "\u2A26": "\\underset{\\sim}{+}",
      "\u2A25": "\\underset{\\circ}{+}",
      "\u2A24": "\\overset{\\sim}{+}",
      "\u2A23": "\\hat{+}",
      "\u2A22": "\\dot{+}",
      "\u2A21": "\\upharpoonright",
      "\u2A20": ">>",
      "\u2A1F": "",
      "\u2A1E": "\\triangleleft",
      "\u2A1D": "\\bowtie",
      "\u29FF": "",
      "\u29FE": "+",
      "\u29FB": "\\hcancel{|||}",
      "\u29FA": "\\hcancel{||}",
      "\u29F9": "\\backslash",
      "\u29F8": "/",
      "\u29F7": "hcancel{\backslash}",
      "\u29F6": "",
      "\u29F5": "\\backslash",
      "\u29F2": "\\Phi",
      "\u29F1": "",
      "\u29F0": "",
      "\u29EE": "",
      "\u29ED": "",
      "\u29EC": "",
      "\u29EB": "\\lozenge",
      "\u29EA": "",
      "\u29E9": "",
      "\u29E8": "",
      "\u29E7": "\\ddagger",
      "\u29E2": "\\sqcup\\sqcup",
      "\u29E1": "",
      "\u29E0": "\\square",
      "\u29DE": "",
      "\u29DD": "",
      "\u29DC": "",
      "\u29DB": "\\{\\{",
      "\u29D9": "\\{",
      "\u29D8": "\\}",
      "\u29D7": "",
      "\u29D6": "",
      "\u29D5": "\\bowtie",
      "\u29D4": "\\bowtie",
      "\u29D3": "\\bowtie",
      "\u29D2": "\\bowtie",
      "\u29D1": "\\bowtie",
      "\u29D0\u0338": "| \\not\\triangleright",
      "\u29D0": "| \\triangleright",
      "\u29CF\u0338": "\\not\\triangleleft |",
      "\u29CF": "\\triangleleft |",
      "\u29CE": "",
      "\u29CD": "\\triangle",
      "\u29CC": "",
      "\u29CB": "\\underline{\\triangle}",
      "\u29CA": "\\dot{\\triangle}",
      "\u29C9": "",
      "\u29C8": "\\boxed{\\circ}",
      "\u29C7": "\\boxed{\\circ}",
      "\u29C6": "\\boxed{\\rightarrow}",
      "\u29C5": "\\bcancel{\\square}",
      "\u29C4": "\\cancel{\\square}",
      "\u29C3": "\\odot",
      "\u29C2": "\\odot",
      "\u29BF": "\\odot",
      "\u29BE": "\\odot",
      "\u29BD": "\\varnothing",
      "\u29BC": "\\oplus",
      "\u29BB": "\\otimes",
      "\u29BA": "",
      "\u29B9": "\\varnothing",
      "\u29B8": "\\varnothing",
      "\u29B7": "\\ominus",
      "\u29B6": "\\ominus",
      "\u29B5": "\\ominus",
      "\u29B4": "\\vec{\\varnothing}",
      "\u29B3": "\\vec{\\varnothing}",
      "\u29B2": "\\dot{\\varnothing}",
      "\u29B1": "\\overline{\\varnothing}",
      "\u29B0": "\\varnothing",
      "\u29AF": "\\measuredangle",
      "\u29AE": "\\measuredangle",
      "\u29AD": "\\measuredangle",
      "\u29AC": "\\measuredangle",
      "\u29AB": "\\measuredangle",
      "\u29AA": "\\measuredangle",
      "\u29A9": "\\measuredangle",
      "\u29A8": "\\measuredangle",
      "\u29A7": "",
      "\u29A6": "",
      "\u29A5": "",
      "\u29A4": "",
      "\u29A3": "\\ulcorner",
      "\u29A2": "\\measuredangle",
      "\u29A1": "\\not\\lor",
      "\u29A0": "\\bcancel{>}",
      "\u2982": ":",
      "\u2981": "\\cdot",
      "\u2758": "\\mid",
      "\u25B2": "\\bigtriangleup",
      "\u22FF": "\\Epsilon",
      "\u22FE": "\\overline{\\ni}",
      "\u22FD": "\\overline{\\ni}",
      "\u22FC": "\\in",
      "\u22FB": "\\in",
      "\u22FA": "\\in",
      "\u22F9": "\\underline{\\in}",
      "\u22F8": "\\underline{\\in}",
      "\u22F7": "\\overline{\\in}",
      "\u22F6": "\\overline{\\in}",
      "\u22F5": "\\dot{\\in}",
      "\u22F4": "\\in",
      "\u22F3": "\\in",
      "\u22F2": "\\in",
      "\u22F0": "\\ddots",
      "\u0589": ":",
      "\u22E9": "\\underset{\\sim}{\\succ}",
      "\u22E8": "\\underset{\\sim}{\\prec}",
      "\u22E7": "\\underset{\\not\\sim}{>}",
      "\u22E6": "\\underset{\\not\\sim}{<}",
      "\u22E5": "\\not\\sqsupseteq",
      "\u22E4": "\\not\\sqsubseteq",
      "\u22E3": "\\not\\sqsupseteq",
      "\u22E2": "\\not\\sqsubseteq",
      "\u22E1": "\\nsucc",
      "\u22E0": "\\nprec",
      "\u22DF": "\\succ",
      "\u22DE": "\\prec",
      "\u22DD": "\\overline{>}",
      "\u22DC": "\\overline{<}",
      "\u22DB": "\\underset{>}{\\leq}",
      "\u22DA": "\\underset{<}{\\geq}",
      "\u22D5": "\\#",
      "\u22D3": "\\cup",
      "\u22D2": "\\cap",
      "\u22D1": "\\supset",
      "\u22D0": "\\subset",
      "\u22CF": "\\wedge",
      "\u22CE": "\\vee",
      "\u22CD": "\\simeq",
      "\u22C8": "\\Join",
      "\u22C7": "\\ast",
      "\u22C6": "\\star",
      "\u22C4": "\\diamond",
      "\u22BF": "\\triangle",
      "\u22BE": "\\measuredangle",
      "\u22BD": "\\overline{\\lor}",
      "\u22BC": "\\overline{\\land}",
      "\u22BB": "\\underline{\\lor}",
      "\u22BA": "\\top",
      \u571F: "\\pm",
      \u5341: "+",
      "\u22B9": "",
      "\u22B7": "\\circ\\multimap",
      "\u22B6": "\\circ\\multimap",
      "\u22B3": "\\triangleright",
      "\u22B2": "\\triangleleft",
      "\u22B1": "\\succ",
      "\u22B0": "\\prec",
      "\u22AB": "|\\models",
      "\u22AA": "|\\models",
      "\u22A7": "\\models",
      "\u22A6": "\\vdash",
      "\u229D": "\\ominus",
      "\u229C": "\\ominus",
      "\u229B": "\\odot",
      "\u229A": "\\odot",
      "\u2294": "\\sqcup",
      "\u2293": "\\sqcap",
      "\u2292": "\\sqsupseteq",
      "\u2291": "\\sqsubseteq",
      "\u2290\u0338": "\\not\\sqsupset",
      "\u2290": "\\sqsupset",
      "\u228F\u0338": "\\not\\sqsubset",
      "\u228F": "\\sqsubset",
      "\u228E": "\\cup",
      "\u228D": "\\cup",
      "\u228C": "\\cup",
      "\u227F\u0338": "\\not\\succsim",
      "\u227F": "\\succsim",
      "\u227E": "\\precsim",
      "\u2279": "\\not\\overset{>}{<}",
      "\u2278": "\\not\\overset{>}{<}",
      "\u2277": "\\overset{>}{<}",
      "\u2276": "\\overset{<}{>}",
      "\u2275": "\\not\\geg",
      "\u2274": "\\not\\leq",
      "\u2273": "\\geg",
      "\u2272": "\\leq",
      "\u226C": "",
      "\u2267": "\\geqq",
      "\u2266\u0338": "\\not\\leq",
      "\u2266": "\\leq",
      "\u2263": "\\overset{=}{=} ",
      "\u225E": "\\overset{m}{=} ",
      "\u225D": "\\overset{def}{=}",
      "\u2258": "=",
      "\u2256": "=",
      "\u2255": "=:",
      "\u2253": "\\doteq",
      "\u2252": "\\doteq",
      "\u2251": "\\doteq",
      "\u2250": "\\doteq",
      "\u224F\u0338": "",
      "\u224F": "",
      "\u224E\u0338": "",
      "\u224E": "",
      "\u224C": "\\approx",
      "\u224B": "\\approx",
      "\u224A": "\\approx",
      "\u2242\u0338": "\\neq",
      "\u2242": "=",
      "\u223F": "\\sim",
      "\u223E": "\\infty",
      "\u223D\u0331": "\\sim",
      "\u223D": "\\sim",
      "\u223B": "\\sim",
      "\u223A": ":-:",
      "\u2239": "-:",
      "\u2238": "\\bot",
      "\u2237": "::",
      "\u2236": ":",
      "\u2223": "\\mid",
      "\u221F": "\\llcorner",
      "\u2218": "\\circ",
      "\u2217": "*",
      "\u2215": "/",
      "\u220E": "\\square",
      "\u220D": "\\ni",
      "\u220A": "\\in",
      "\u2206": "\\Delta",
      "\u2044": "/",
      "\u2AB0\u0338": "\\nsucceq",
      "\u2AB0": "\\succeq",
      "\u2AAF\u0338": "\\npreceq",
      "\u2AAF": "\\preceq",
      "\u2A88": "\\ngeqslant",
      "\u2A87": "\\nleqslant",
      "\u29F3": "\\Phi",
      "\u29E6": "\\models",
      "\u29E5": "\\not\\equiv",
      "\u29E4": "\\approx\\neq",
      "\u29E3": "\\neq",
      "\u29C1": "\\circle",
      "\u29C0": "\\circle",
      "\u25E6": "\\circle",
      "\u25D7": "\\circle",
      "\u25D6": "\\circle",
      "\u25CF": "\\circle",
      "\u25CE": "\\circledcirc",
      "\u25CD": "\\circledcirc",
      "\u25CC": "\\circledcirc",
      "\u25C9": "\\circledcirc",
      "\u25C8": "\\diamond",
      "\u25C7": "\\diamond",
      "\u25C6": "\\diamond",
      "\u25C5": "\\triangleleft",
      "\u25C4": "\\triangleleft",
      "\u25C3": "\\triangleleft",
      "\u25C2": "\\triangleleft",
      "\u25C1": "\\triangleleft",
      "\u25C0": "\\triangleleft",
      "\u25BF": "\\triangledown",
      "\u25BE": "\\triangledown",
      "\u25BD": "\\triangledown",
      "\u25BC": "\\triangledown",
      "\u25B9": "\\triangleright",
      "\u25B8": "\\triangleright",
      "\u25B7": "\\triangleright",
      "\u25B6": "\\triangleright",
      "\u25B5": "\\triangle",
      "\u25B4": "\\triangle",
      "\u25B3": "\\triangle",
      "\u25B1": "\\square",
      "\u25B0": "\\blacksquare",
      "\u25AF": "\\square",
      "\u25AE": "\\blacksquare",
      "\u25AD": "\\square",
      "\u25AB": "\\square",
      "\u25AA": "\\square",
      "\u25A1": "\\square",
      "\u25A0": "\\blacksquare",
      "\u22ED": "\\not\\triangleright",
      "\u22EC": "\\not\\triangleleft",
      "\u22EB": "\\not\\triangleright",
      "\u22EA": "\\not\\triangleleft",
      "\u22D9": "\\ggg",
      "\u22D8": "\\lll",
      "\u22D7": "*>",
      "\u22D6": "<*",
      "\u22D4": "\\pitchfork",
      "\u22CC": "",
      "\u22CB": "\\bowtie",
      "\u22CA": "\\ltimes",
      "\u22C9": "\\rtimes",
      "\u22B5": "\\triangleright",
      "\\triangleleft": "",
      "\u22A5": "\\bot",
      "\u2281": "\\nsucc",
      "\u2280": "\\preceq",
      "\u227D": "\\succeq",
      "\u227C": "\\preceq",
      "\u227B": "\\succ",
      "\u227A": "\\prec",
      "\u2271": "\\geq/",
      "\u2270": "\\leq/",
      "\u226D": "\\neq",
      "\u226B\u0338": "\\not\\gg",
      "\u226B": "\\gg",
      "\u226A\u0338": "\\not\\ll",
      "\u226A": "\\ll",
      "\u2269": "\\ngeqslant",
      "\u2268": "\\nleqslant",
      "\u2261": "\\equiv",
      "\u225F": "\\doteq",
      "\u225C": "\\triangleq",
      "\u225B": "\\doteq",
      "\u225A": "\\triangleq",
      "\u2259": "\\triangleq",
      "\u2257": "\\doteq",
      "\u2254": ":=",
      "\u224D": "\\asymp",
      "\u2247": "\\ncong",
      "\u2246": "\\ncong",
      "\u2245": "\\cong",
      "\u2244": "\\not\\simeq",
      "\u2243": "\\simeq",
      "\u2241": "\\not\\sim",
      "\u2226": "\\not\\parallel",
      "\u2225": "\\parallel",
      "\u2224": "\\not|",
      "\u221D": "\\propto",
      "==": "==",
      "=": "=",
      ":=": ":=",
      "/=": "=",
      "-=": "-=",
      "+=": "+=",
      "*=": "*=",
      "!=": "!=",
      "\u2260": "\\neq",
      "\u2262": "\\equiv /",
      "\u2249": "\\approx /",
      "\u223C": "\\sim",
      "\u2248": "\\approx",
      "\u226E": "</",
      "<": "<",
      "\u226F": ">/",
      ">=": ">=",
      ">": ">",
      "\u2265": "\\geq",
      "\u2264": "\\leq",
      "<=": "<=",
      "\u228B": "\\supsetneq",
      "\u228A": "\\subsetneq",
      "\u2289": "\\nsupseteq",
      "\u2288": "\\nsubseteq",
      "\u2287": "\\supseteq",
      "\u2286": "\\subseteq",
      "\u2285": "\\not\\supset",
      "\u2284": "\\not\\subset",
      "\u2283\u20D2": "\\supset |",
      "\u2283": "\\supset",
      "\u2282\u20D2": "\\subset |",
      "\u2282": "\\subset",
      "\u220C": "\\not\\in",
      "\u2209": "\\notin",
      "\u2208": "\\in",
      "\u2201": "C",
      "\u2204": "\\nexists",
      "\u2203": "\\exists",
      "\u2200": "\\forall",
      "\u2227": "\\land",
      "&&": "\\&\\&",
      "\u2228": "\\lor",
      "\u22AF": "\\cancel{\\vDash}",
      "\u22AE": "\\cancel{\\Vdash}",
      "\u22AD": "\\nvDash",
      "\u22AC": "\\nvDash",
      "\u22A9": "\\Vdash",
      "\u22A8": "\\vDash",
      "\u22A4": "\\top",
      "\u22A3": "\\dashv",
      "\u22A2": "\\vdash",
      "\u220B": "\\ni",
      "\u22F1": "\\ddots",
      "\u22EF": "\\hdots",
      "\u22EE": "\\vdots",
      "\u03F6": "\\ni",
      ":": ":",
      "...": "\\cdots",
      "..": "..",
      "->": "->",
      "\u2235": "\\because",
      "\u2234": "\\therefore ",
      "\u2063": "",
      ",": ",",
      ";": ";",
      "\u29FD": "\\}",
      "\u29FC": "\\{",
      "\u2998": "\\]",
      "\u2997": "\\[",
      "\u2996": "\\ll",
      "\u2995": "\\gg",
      "\u2994": "\\gg",
      "\u2993": "\\ll",
      "\u2992": "\\gg",
      "\u2991": "\\ll",
      "\u2990": "\\]",
      "\u298F": "\\]",
      "\u298E": "\\]",
      "\u298D": "\\[",
      "\u298C": "\\[",
      "\u298B": "\\]",
      "\u298A": "\\triangleright",
      "\u2989": "\\triangleleft",
      "\u2988": "|\\)",
      "\u2987": "\\(|",
      "\u2986": "|\\)",
      "\u2985": "\\(\\(",
      "\u2984": "|\\}",
      "\u2983": "\\{|",
      "\u2980": "\\||",
      "\u27EF": "\\left. \\right]",
      "\u27EE": "\\left[ \\right.",
      "\u27ED": "\\left. \\right]]",
      "\u27EC": "\\left[[ \\right.",
      "\u27EB": "\\gg",
      "\u27EA": "\\ll",
      "\u27E7": "\\)|",
      "\u27E6": "\\(|",
      "\u2773": "\\left.\\right)",
      "\u2772": "\\left(\\right.",
      "\u232A": "\\rangle",
      "\u2329": "\\langle",
      "\u230B": "\\rfloor",
      "\u230A": "\\lfloor",
      "\u2309": "\\rceil",
      "\u2308": "\\lceil",
      "\u2016": "\\parallel",
      "}": "\\left.\\right\\}",
      "{": "\\left\\{\\right.",
      "]": "\\left]\\right.",
      "[": "\\left[\\right.",
      ")": "\\left.\\right)",
      "(": "\\left(\\right.",
      "\u201D": '\\"',
      "\u201C": "\\text{``}",
      "\u2019": "'",
      "\u2018": "`",
      \u03B1: "\\alpha",
      \u03B2: "\\beta",
      \u03B3: "\\gamma",
      \u0393: "\\Gamma",
      \u03B4: "\\delta",
      \u0394: "\\Delta",
      "\u03F5": "\\epsilon",
      \u03B6: "\\zeta",
      \u03B7: "\\eta",
      \u03B8: "\\theta",
      \u0398: "\\Theta",
      \u03B9: "\\iota",
      \u03BA: "\\kappa",
      \u03BB: "\\lambda",
      \u03BD: "\\nu",
      \u03BF: "\\omicron",
      \u03C0: "\\pi",
      \u03A0: "\\Pi",
      \u03C1: "\\rho",
      \u03C3: "\\sigma",
      \u03A3: "\\Sigma",
      \u03C4: "\\tau",
      \u03C5: "\\upsilon",
      \u03A5: "\\Upsilon",
      \u03D5: "\\phi",
      \u03A6: "\\Phi",
      \u03C7: "\\chi",
      \u03C8: "\\psi",
      \u03A8: "\\Psi",
      \u03C9: "\\omega",
      \u03A9: "\\Omega",
      \u2126: "\\Omega",
      "\u2205": "\\emptyset",
      "\u27F2": "\\circlearrowleft",
      "\u27F3": "\\circlearrowright",
      "\xD7": "\\times",
      "\xBD": "\\dfrac{1}{2}",
      \u03BC: "\\mu",
      \u04E8: "\\theta",
      "\u2713": "\\checkmark",
      "\u27E9": "\\rangle",
      "\u27E8": "\\langle",
      "\xBC": "\\dfrac{1}{4}",
      "\u2026": "\\ldots",
      \u210F: "\\hbar",
      \u211C: "\\mathfrak{R}",
      \u0472: "\\theta",
      \u00D8: "\\emptyset",
      \u03F1: "\\varrho",
      \u0444: "\\phi",
      \u2107: "\\varepsilon",
      T: "T",
      "\u2219": "\\cdot",
      \u03A1: "P",
      "\u221E": "\\infty",
      \u1401: "\\nabla",
      \u019E: "\\eta",
      "\u207A": "^{+}",
      "\u207B": "^{-}",
      "\u207C": "^{=}",
      "\u207D": "^{(}",
      "\u207E": "^{)}",
      "\u3017": "\\)|",
      "\u3016": "\\langle",
      "\u037E": ";",
      "\u0D66": "\\circ",
      "\u2534": "\\perp",
      "\u2715": "\\times",
      "\u23BB": "-",
      "\xBB": "\\gg",
      "\u2B06": "\\uparrow",
      "\u2B07": "\\downarrow",
      "\u2B05": "\\leftarrow",
      "\u27A1": "\\rightarrow",
      "\u23BC": "-",
      "\u239C": "\\mid",
      "\u23A5": "\\mid",
      \u0127: "\\hbar",
      "\u2B95": "\\rightarrow",
      "\u30FB": "\\cdot",
      "\xA6": "\\mid",
      "\xA3": "\\pounds",
      "\xA5": "\\yen",
      "\u2717": "\\times",
      "\u2714": "\\checkmark",
      \u207F: "^{n}",
      "\xAB": "\\ll",
      \u0E40: "\\prime",
      "\u2020": "\\dagger",
      "\u2502": "\\mid",
      $: "\\$",
      "#": "\\#",
      "\u2103": "\\text{\\textdegree C}",
      "\u2109": "\\text{\\textdegree F}",
      "\u2588": "\\blacksquare",
      "\u2127": "\\mho",
      "\u2147": "\\text{e}",
      \u027C: "r",
      "\u2021": "\\ddagger",
      \u1F31: "i",
      \u03D2: "\\Upsilon",
      "\u{1D6FF}": "\\delta",
      "\u02F3": "\\cdot",
      \u0473: "\\theta",
      "\u{1D719}": "\\phi",
      \u041F: "\\prod",
      \u043E: "o",
      \u0452: "\\hbar",
      "\u0245": "\\Lambda",
      "\u0964": "\\mid",
      "\u20AC": "\\euro",
      \u1FE1: "\\bar{u}",
      \u03C6: "\\varphi",
      "\u023C": "c",
      "\u{1D7AE}": "\\epsilon",
      \u03A7: "\\mathsf{X}",
      "\u2099": "_{n}"
    };
    allMathSymbolsByChar = {
      "&#xA0;": "\\textrm{ }",
      "&#x2203;": "\\exists",
      "&#x2200;": "\\forall",
      "&#x21D4;": "\\iff",
      "&#x21D2;": "=>",
      "&#xAC;": "\\neg",
      "&#x2124;": "\\mathbb{Z}",
      "&#x211D;": "\\mathbb{R}",
      "&#x211A;": "\\mathbb{Q}",
      "&#x2115;": "\\mathbb{N}",
      "&#x2102;": "CC",
      "&#x25A1;": "\\square",
      "&#x22C4;": "\\diamond",
      "&#x25B3;": "\\triangle",
      "&#x2322;": "\\frown",
      "&#x2220;": "\\angle",
      "&#x22F1;": "\\ddots",
      "&#x22EE;": "\\vdots",
      "&#x2235;": "\\because",
      "&#x2234;": "\\therefore",
      "&#x2135;": "\\aleph",
      "&#x2205;": "\\oslash",
      "&#xB1;": "\\pm",
      "&#x2207;": "\\nabla",
      "&#x2202;": "\\partial",
      "&#x222E;": "\\oint",
      "&#x222B;": "\\int",
      "&#x22C3;": "\\cup",
      "&#x222A;": "\\cup",
      "&#x22C2;": "\\cap",
      "&#x2229;": "\\cap",
      "&#x22C1;": "\\vee",
      "&#x2228;": "\\vee",
      "&#x22C0;": "\\wedge",
      "&#x2227;": "\\wedge",
      "&#x220F;": "\\prod",
      "&#x2211;": "\\sum",
      "&#x2299;": "\\bigodot",
      "&#x2297;": "\\bigoplus",
      "&#x2295;": "o+",
      "&#x2218;": "@",
      "&#x22C8;": "\\bowtie",
      "&#x22CA;": "\\rtimes",
      "&#x22C9;": "\\ltimes",
      "&#xF7;": "\\div",
      "&#xD7;": "\\times",
      "\\": "\\backslash",
      "&#x22C6;": "\\star",
      "&#x2217;": "\\star",
      "&#x22C5;": "\\cdot",
      "&#x3A9;": "\\Omega",
      "&#x3C9;": "\\omega",
      "&#x3A8;": "\\Psi",
      "&#x3C8;": "\\psi",
      "&#x3C7;": "\\chi",
      "&#x3C6;": "\\varphi",
      "&#x3A6;": "\\Phi",
      "&#x3D5;": "\\phi",
      "&#x3C5;": "\\upsilon",
      "&#x3C4;": "\\tau",
      "&#x3A3;": "\\Sigma",
      "&#x3C3;": "\\sigma",
      "&#x3C1;": "\\rho",
      "&#x3A0;": "\\Pi",
      "&#x3C0;": "\\pi",
      "&#x39E;": "\\Xi",
      "&#x3BE;": "\\xi",
      "&#x3BD;": "\\nu",
      "&#x3BC;": "\\mu",
      "&#x39B;": "\\Lambda",
      "&#x3BB;": "\\lambda",
      "&#x3BA;": "\\kappa",
      "&#x3B9;": "\\iota",
      "&#x3D1;": "\\vartheta",
      "&#x398;": "\\Theta",
      "&#x3B8;": "\\theta",
      "&#x3B7;": "\\eta",
      "&#x3B6;": "\\zeta",
      "&#x25B;": "\\varepsilon",
      "&#x3B5;": "\\epsilon",
      "&#x394;": "\\Delta",
      "&#x3B4;": "\\delta",
      "&#x393;": "\\Gamma",
      "&#x3B3;": "\\gamma",
      "&#x3B2;": "\\beta",
      "&#x3B1;": "\\alpha",
      "&#x221E;": "\\infty",
      "\u202C": "\\text{\\textdir TRT}",
      "\u200E": "\\text{\\textdir LTR}"
    };
    allMathSymbolsByGlyph = {
      " ": "\\textrm{ }",
      // Invisible operators (U+2061-U+2064): no visual rendering in LaTeX.
      "\u2061": "",
      "\u2062": "",
      "\u2063": "",
      "\u2064": "",
      "\u2203": "\\exists",
      "\u2200": "\\forall",
      "\u21D4": "\\iff",
      "\u21D2": "\\Rightarrow",
      "\xAC": "\\neg",
      "\u25A1": "\\square",
      "\u22C4": "\\diamond",
      "\u25B3": "\\triangle",
      "\u2322": "\\frown",
      "\u2220": "\\angle",
      "\u22F1": "\\ddots",
      "\u22EE": "\\vdots",
      "\u2235": "\\because",
      "\u2234": "\\therefore",
      \u2135: "\\aleph",
      "\u2205": "\\emptyset",
      "\xB1": "\\pm",
      "\u2207": "\\nabla",
      "\u2202": "\\partial",
      "\u222E": "\\oint",
      "\u222B": "\\int",
      "\u22C3": "\\cup",
      "\u222A": "\\cup",
      "\u22C2": "\\cap",
      "\u2229": "\\cap",
      "\u22C1": "\\vee",
      "\u2228": "\\vee",
      "\u22C0": "\\wedge",
      "\u2227": "\\wedge",
      "\u220F": "\\prod",
      "\u2211": "\\sum",
      "\u2299": "\\bigodot",
      "\u2297": "\\bigoplus",
      "\u2295": "o+",
      "\u2218": "@",
      "\u22C8": "\\bowtie",
      "\u22CA": "\\rtimes",
      "\u22C9": "\\ltimes",
      "\xF7": "\\div",
      "\xD7": "\\times",
      "\\": "\\backslash",
      "\u22C6": "\\star",
      "\u2217": "\\star",
      "\u22C5": "\\cdot",
      \u03A9: "\\Omega",
      \u03C9: "\\omega",
      \u03A8: "\\Psi",
      \u03C8: "\\psi",
      \u03C7: "\\chi",
      \u03C6: "\\varphi",
      \u03A6: "\\Phi",
      \u03D5: "\\phi",
      \u03C5: "\\upsilon",
      \u03C4: "\\tau",
      \u03A3: "\\Sigma",
      \u03C3: "\\sigma",
      \u03C1: "\\rho",
      \u03A0: "\\Pi",
      \u03C0: "\\pi",
      \u039E: "\\Xi",
      \u03BE: "\\xi",
      \u03BD: "\\nu",
      \u03BC: "\\mu",
      \u039B: "\\Lambda",
      \u03BB: "\\lambda",
      \u03BA: "\\kappa",
      \u03B9: "\\iota",
      \u03D1: "\\vartheta",
      \u0398: "\\Theta",
      \u03B8: "\\theta",
      \u03B7: "\\eta",
      \u03B6: "\\zeta",
      \u025B: "\\varepsilon",
      \u03B5: "\\epsilon",
      \u0394: "\\Delta",
      \u03B4: "\\delta",
      \u0393: "\\Gamma",
      \u03B3: "\\gamma",
      \u03B2: "\\beta",
      \u03B1: "\\alpha",
      "\u221E": "\\infty",
      "\u03F5": "\\epsilon",
      \u00B5: "\\mu",
      "\xB2": "^{2}",
      \u0131: "\\imath",
      "\u220E": "\\blacksquare",
      \u0E21: "\\mathbf{m}",
      \u2126: "\\Omega",
      "\u27F2": "\\circlearrowleft",
      "\u27F3": "\\circlearrowright",
      \u0924: " ",
      "\xA5": "\\yen",
      "\u207D": "^{(}",
      "\u207E": "^{)}",
      \u00DF: "\\ss",
      \u040B: "\\hbar",
      "\u29B5": "\\ominus",
      "\u22BF": "\\bigtriangleup",
      "\u219B'": "\\nrightarrow",
      "\u2020": "\\dagger",
      \u0E40: "\\prime",
      \u767D: " ",
      "\u2FF1": " ",
      \u2138: "\\wp",
      \uD4F0: " ",
      \u207F: "^{n}",
      "\u2714": "\\checkmark",
      "\u2717": "\\times",
      "\xBD": "\\dfrac{1}{2}",
      \u04E8: "\\theta",
      "\u2713": "\\checkmark",
      "\u27E9": "\\rangle",
      "\u27E8": "\\langle",
      "\u2329": "\\langle",
      "\xBC": "\\dfrac{1}{4}",
      "\u2026": "\\ldots",
      \u210F: "\\hbar",
      \u211C: "\\mathfrak{R}",
      \u0472: "\\theta",
      \u00D8: "\\emptyset",
      \u03F1: "\\varrho",
      \u0444: "\\phi",
      T: "T",
      "\u2219": "\\cdot",
      \u03A1: "P",
      \u1401: "\\nabla",
      \u019E: "\\eta",
      \u0263: "\\gamma",
      \u045B: "\\hbar",
      \u0190: "\\varepsilon",
      "\u2145": "\\_{D}",
      "\u{1D706}": "\\lambda",
      "\u3017": "\\rangle",
      "\u3016": "\\langle",
      "\u037E": ";",
      "\u{1D465}": "x",
      "\u{1D466}": "y",
      "\u{1D467}": "z",
      "\u{1D456}": "i",
      "\u{1D457}": "j",
      "\u{1D458}": "k",
      "\u{1D45A}": "m",
      "\u{1D452}": "e",
      "\u{1D45F}": "r",
      \u0273: "\\eta",
      "\u{1D6FD}": "\\beta",
      "\u2375": "\\omega",
      "\u2118": "\\wp",
      "\u{1D70B}": "\\pi",
      \u0404: "\\epsilon",
      \u0454: "\\epsilon",
      "\u{1D700}": "\\epsilon",
      \u043F: "\\pi",
      \u039D: "\\nu",
      \u0275: "\\theta",
      "\u{1D713}": "\\psi",
      "\u03F4": "\\theta",
      \u0278: "\\phi",
      "\u04F6": "\\Gamma",
      \u026D: "\\ell",
      \u028B: "\\upsilon",
      "\u{1D6DF}": "\\varphi",
      "\u236C": "\\theta",
      \u0424: "\\Phi",
      "\u{1D711}": "\\varphi",
      "\u2148": "i",
      \u03BF: "o",
      \u01A1: "o",
      \u0192: "f",
      "\u2374": "\\rho",
      "\u{1F1FD}": "x",
      "\u{1D45D}": "p",
      "\u{1D45E}": "q",
      "\u{1D460}": "s",
      "\u{1D461}": "t",
      "\u{1D462}": "u",
      "\u{1D463}": "v",
      "\u{1D464}": "w",
      "\u{1D44E}": "a",
      "\u{1D44F}": "b",
      "\u{1D450}": "c",
      "\u{1D451}": "d",
      "\u{1D453}": "f",
      "\u{1D454}": "g",
      "\u{1D459}": "l",
      "\u{1D45B}": "n",
      "\u{1D45C}": "o",
      "\u{1D500}": "w",
      "\u{1D69F}": "v",
      \u1E41: "m",
      "\u0D66": "\\circ",
      "\u2534": "\\perp",
      "\u2715": "\\times",
      "\u2223": "\\mid",
      \u0553: "\\Phi",
      "\u239C": "\\mid",
      \u0127: "\\hbar",
      \u1348: " ",
      "\u29A8": "\\llbracket",
      \u1EBF: "\\hat{e}",
      "\xA2": "\\cent",
      "\u2939": "\\downarrow",
      "\u2938": "\\downarrow",
      "\u2937": "\\Rsh",
      "\u2936": "\\Lsh",
      "\u2935": "\\downarrow",
      "\u2934": "\\uparrow",
      "\u2933": "\\rightarrow",
      "|": "\\mid",
      "\u23A5": "\\mid",
      "\u2665": "\\heartsuit",
      \u041E: "0",
      \u03A5: "Y",
      \u0445: "x",
      "\u{1D4CF}": "z",
      "\u{1D4CE}": "y",
      "\u{1D4CD}": "x",
      \u0440: "p",
      \u0430: "a",
      "\xA3": "\\pounds",
      m: "m",
      "\u{1D6B5}": "\\Xi",
      "\u24EA": "\\textcircled{0}",
      "\u2460": "\\textcircled{1}",
      "\u2461": "\\textcircled{2}",
      "\u2462": "\\textcircled{3}",
      "\u2463": "\\textcircled{4}",
      "\u2464": "\\textcircled{5}",
      "\u2465": "\\textcircled{6}",
      "\u2466": "\\textcircled{7}",
      "\u2467": "\\textcircled{8}",
      "\u2468": "\\textcircled{9}",
      "\u2469": "\\textcircled{10}",
      "\u246A": "\\textcircled{11}",
      "\u246B": "\\textcircled{12}",
      "\u246C": "\\textcircled{13}",
      "\u246D": "\\textcircled{14}",
      "\u246E": "\\textcircled{15}",
      "\u246F": "\\textcircled{16}",
      "\u2470": "\\textcircled{17}",
      "\u2471": "\\textcircled{18}",
      "\u2472": "\\textcircled{19}",
      "\u2473": "\\textcircled{20}",
      "\u3251": "\\textcircled{21}",
      "\u3252": "\\textcircled{22}",
      "\u3253": "\\textcircled{23}",
      "\u3254": "\\textcircled{24}",
      "\u3255": "\\textcircled{25}",
      "\u3256": "\\textcircled{26}",
      "\u3257": "\\textcircled{27}",
      "\u3258": "\\textcircled{28}",
      "\u3259": "\\textcircled{29}",
      "\u325A": "\\textcircled{30}",
      "\u325B": "\\textcircled{31}",
      "\u325C": "\\textcircled{32}",
      "\u325D": "\\textcircled{33}",
      "\u325E": "\\textcircled{34}",
      "\u325F": "\\textcircled{35}",
      "\u32B1": "\\textcircled{36}",
      "\u32B2": "\\textcircled{37}",
      "\u32B3": "\\textcircled{38}",
      "\u32B4": "\\textcircled{39}",
      "\u32B5": "\\textcircled{40}",
      "\u32B6": "\\textcircled{41}",
      "\u32B7": "\\textcircled{42}",
      "\u32B8": "\\textcircled{43}",
      "\u32B9": "\\textcircled{44}",
      "\u32BA": "\\textcircled{45}",
      "\u32BB": "\\textcircled{46}",
      "\u32BC": "\\textcircled{47}",
      "\u32BD": "\\textcircled{48}",
      "\u32BE": "\\textcircled{49}",
      "\u32BF": "\\textcircled{50}",
      "&": "\\&",
      "\u2016": "\\parallel",
      "%": "\\%",
      "\u201C": "\\text{``}",
      $: "\\$",
      "#": "\\#",
      "\u2103": "\\text{\\textdegree C}",
      "\u2109": "\\text{\\textdegree F}",
      "\u2588": "\\blacksquare",
      "\u2127": "\\mho",
      "\u230B": "\\rfloor",
      "\u230A": "\\lfloor",
      "\u2309": "\\rceil",
      "\u2308": "\\lceil",
      \u2107: "\\varepsilon",
      "\u2147": "\\text{e}",
      \u027C: "r",
      "\u219B": "\\nrightarrow",
      "\u02C6": "\\hat{}",
      "\u203E": "\\overline",
      "\u2192": "\\rightarrow",
      "\u2021": "\\ddagger",
      "\u30FB": "\\cdot",
      "\u25B1": "\\square",
      "\u2206": "\\Delta",
      \u1F31: "i",
      "\u2221": "\\angle",
      \u03D2: "\\Upsilon",
      "\u2193": "\\downarrow",
      "\u2191": "\\uparrow",
      "\xBB": "\\gg",
      "\u22A4": "\\top",
      "\u29F8": "/",
      "\u{1D6FF}": "\\delta",
      "\u02F3": "\\cdot",
      "\u0589": ":",
      "\u29AA": "\\measuredangle",
      "\u29A9": "\\measuredangle",
      "\u29AB": "\\measuredangle",
      "\u2981": "\\cdot",
      \u0473: "\\theta",
      "\u29A2": "\\measuredangle",
      "\xB8": ",",
      "\u23BB": "\\overline",
      "\u27E6": "\\llbracket",
      "\u{1D719}": "\\phi",
      \u041F: "\\prod",
      \u043E: "o",
      "\u2248": "\\approx",
      "\u2264": "\\leq",
      \u0452: "\\hbar",
      "\u0245": "\\Lambda",
      \u571F: "\\pm",
      "\u23BC": "-",
      \u5341: "+",
      "\u2260": "\\neq",
      "\u2190": "\\leftarrow",
      "\u0964": "\\mid",
      "\u20AC": "\\euro",
      "\u02D8": " ",
      \u1FE1: "\\bar{u}",
      "\u2225": "\\parallel",
      "\u2194": "\\leftrightarrow",
      "\u221A": "\\sqrt{}",
      "\u023C": "c",
      "\u{1D7AE}": "\\epsilon",
      "\xB7": "\\cdot",
      "\u29AC": "\\measuredangle",
      "\u29AE": "\\measuredangle",
      "\u29AD": "\\measuredangle",
      "\xAB": "\\ll",
      \u03A7: "\\mathsf{X}",
      "\u2502": "\\mid",
      "\u232A": "\\rangle",
      "\u2099": "_{n}",
      "\u25AB": "\\square",
      "\u25CF": "\\circle",
      "\u201D": '\\"'
    };
    doubleBarFenceGlyphs = /* @__PURE__ */ new Set(["||", "\u2016", "\u2225"]);
    latexAccents = ["\\hat", "\\bar", "\\underbrace", "\\overbrace"];
    mathNumberByGlyph = {
      "\u2080": "_{0}",
      "\u2081": "_{1}",
      "\u2082": "_{2}",
      "\u2083": "_{3}",
      "\u2084": "_{4}",
      "\u2085": "_{5}",
      "\u2086": "_{6}",
      "\u2087": "_{7}",
      "\u2088": "_{8}",
      "\u2089": "_{9}",
      "\u2070": "^{0}",
      "\xB9": "^{1}",
      "\xB2": "^{2}",
      "\xB3": "^{3}",
      "\u2074": "^{4}",
      "\u2075": "^{5}",
      "\u2076": "^{6}",
      "\u2077": "^{7}",
      "\u2078": "^{8}",
      "\u2079": "^{9}",
      \u207F: "^{n}",
      "\u2099": "_{n}",
      "\u24EA": "\\textcircled{0}",
      "\u2460": "\\textcircled{1}",
      "\u2461": "\\textcircled{2}",
      "\u2462": "\\textcircled{3}",
      "\u2463": "\\textcircled{4}",
      "\u2464": "\\textcircled{5}",
      "\u2465": "\\textcircled{6}",
      "\u2466": "\\textcircled{7}",
      "\u2467": "\\textcircled{8}",
      "\u2468": "\\textcircled{9}",
      "\u2469": "\\textcircled{10}",
      "\u246A": "\\textcircled{11}",
      "\u246B": "\\textcircled{12}",
      "\u246C": "\\textcircled{13}",
      "\u246D": "\\textcircled{14}",
      "\u246E": "\\textcircled{15}",
      "\u246F": "\\textcircled{16}",
      "\u2470": "\\textcircled{17}",
      "\u2471": "\\textcircled{18}",
      "\u2472": "\\textcircled{19}",
      "\u2473": "\\textcircled{20}",
      "\u3251": "\\textcircled{21}",
      "\u3252": "\\textcircled{22}",
      "\u3253": "\\textcircled{23}",
      "\u3254": "\\textcircled{24}",
      "\u3255": "\\textcircled{25}",
      "\u3256": "\\textcircled{26}",
      "\u3257": "\\textcircled{27}",
      "\u3258": "\\textcircled{28}",
      "\u3259": "\\textcircled{29}",
      "\u325A": "\\textcircled{30}",
      "\u325B": "\\textcircled{31}",
      "\u325C": "\\textcircled{32}",
      "\u325D": "\\textcircled{33}",
      "\u325E": "\\textcircled{34}",
      "\u325F": "\\textcircled{35}",
      "\u32B1": "\\textcircled{36}",
      "\u32B2": "\\textcircled{37}",
      "\u32B3": "\\textcircled{38}",
      "\u32B4": "\\textcircled{39}",
      "\u32B5": "\\textcircled{40}",
      "\u32B6": "\\textcircled{41}",
      "\u32B7": "\\textcircled{42}",
      "\u32B8": "\\textcircled{43}",
      "\u32B9": "\\textcircled{44}",
      "\u32BA": "\\textcircled{45}",
      "\u32BB": "\\textcircled{46}",
      "\u32BC": "\\textcircled{47}",
      "\u32BD": "\\textcircled{48}",
      "\u32BE": "\\textcircled{49}",
      "\u32BF": "\\textcircled{50}",
      "\xBD": "\\dfrac{1}{2}",
      "\u2153": "\\dfrac{1}{3}",
      "\u2154": "\\dfrac{2}{3}",
      "\xBC": "\\dfrac{1}{4}",
      "\xBE": "\\dfrac{3}{4}",
      "\u2155": "\\dfrac{1}{5}",
      "\u2156": "\\dfrac{2}{5}",
      "\u2157": "\\dfrac{3}{5}",
      "\u2158": "\\dfrac{4}{5}",
      "\u2159": "\\dfrac{1}{6}",
      "\u215A": "\\dfrac{5}{6}",
      "\u2150": "\\dfrac{1}{7}",
      "\u215B": "\\dfrac{1}{8}",
      "\u215C": "\\dfrac{3}{8}",
      "\u215D": "\\dfrac{5}{8}",
      "\u215E": "\\dfrac{7}{8}",
      "\u2151": "\\dfrac{1}{9}",
      "\u2152": "\\dfrac{1}{10}"
    };
    HashUTF8ToLtXConverter = class {
      convert(char) {
        const isAlphanumeric = char.match(/[a-z0-9]/i);
        if (isAlphanumeric) {
          return char;
        }
        const accentChar = vowelsWithAccents[char];
        if (accentChar) {
          const lxtCmd = this.convertAccentCharToLtX(accentChar);
          if (lxtCmd) {
            return lxtCmd;
          }
          return char;
        }
        const specialChar = this.convertSpecialCharToLtX(char);
        if (specialChar) {
          return specialChar;
        }
        return char;
      }
      convertAccentCharToLtX(char) {
        const { char: vowel, accent } = char;
        const cmd = accentToLTXCmd[accent];
        if (!cmd) {
          return null;
        }
        return `\\${cmd}{${vowel}}`;
      }
      convertSpecialCharToLtX(char) {
        const specialFontChar = specialFontChars[char];
        if (!specialFontChar) {
          return null;
        }
        const { letter, fontCmd } = specialFontChar;
        return `\\${fontCmd}{${letter}}`;
      }
    };
    vowelsWithAccents = {
      \u00E1: { char: "a", accent: "\xB4" },
      \u00E0: { char: "a", accent: "`" },
      \u00E2: { char: "a", accent: "^" },
      \u00E3: { char: "a", accent: "~" },
      \u00E4: { char: "a", accent: "\xA8" },
      \u00E5: { char: "a", accent: "\u02DA" },
      \u0105: { char: "a", accent: "\u02D9" },
      \u0103: { char: "a", accent: "\u02D8" },
      \u01CE: { char: "a", accent: "\u02C7" },
      \u01DF: { char: "a", accent: "\u02C6" },
      \u01FB: { char: "a", accent: "\u02D9" },
      \u01E1: { char: "a", accent: "-" },
      \u0101: { char: "a", accent: "-" },
      \u00E9: { char: "e", accent: "\xB4" },
      \u00E8: { char: "e", accent: "`" },
      \u00EA: { char: "e", accent: "^" },
      \u00EB: { char: "e", accent: "\xA8" },
      \u0119: { char: "e", accent: "\u02D9" },
      \u011B: { char: "e", accent: "\u02C7" },
      \u0207: { char: "i", accent: "^" },
      \u0451: { char: "e", accent: "\xA8" },
      \u0113: { char: "e", accent: "-" },
      \u00ED: { char: "i", accent: "\xB4" },
      \u00EC: { char: "i", accent: "`" },
      \u00EE: { char: "i", accent: "^" },
      \u00EF: { char: "i", accent: "\xA8" },
      \u012F: { char: "i", accent: "\u02D9" },
      \u01D0: { char: "i", accent: "\u02C7" },
      \u0209: { char: "i", accent: "`" },
      \u020B: { char: "i", accent: "\xA8" },
      \u012B: { char: "i", accent: "-" },
      \u00F3: { char: "o", accent: "\xB4" },
      \u00F2: { char: "o", accent: "`" },
      \u00F4: { char: "o", accent: "^" },
      \u00F5: { char: "o", accent: "~" },
      \u00F6: { char: "o", accent: "\xA8" },
      \u0151: { char: "o", accent: "\u02DD" },
      \u01D2: { char: "o", accent: "\u02C7" },
      \u020D: { char: "o", accent: "`" },
      \u020F: { char: "o", accent: "\xA8" },
      \u022B: { char: "o", accent: "\u02D8" },
      \u022D: { char: "o", accent: "\u02DD" },
      \u022F: { char: "o", accent: "\u02D9" },
      \u014D: { char: "o", accent: "-" },
      \u00FA: { char: "u", accent: "\xB4" },
      \u00F9: { char: "u", accent: "`" },
      \u00FB: { char: "u", accent: "^" },
      \u00FC: { char: "u", accent: "\xA8" },
      \u0171: { char: "u", accent: "\u02DD" },
      \u01D4: { char: "u", accent: "\u02C7" },
      \u01D6: { char: "u", accent: "\xA8" },
      \u01D8: { char: "u", accent: "\xA8" },
      \u01DA: { char: "u", accent: "\xA8" },
      \u01DC: { char: "u", accent: "\xA8" },
      \u0215: { char: "u", accent: "`" },
      \u0217: { char: "u", accent: "\xA8" },
      \u016B: { char: "u", accent: "-" },
      \u00FD: { char: "y", accent: "\xB4" },
      \u1EF3: { char: "y", accent: "`" },
      \u0177: { char: "y", accent: "^" },
      \u00FF: { char: "y", accent: "\xA8" },
      \u0233: { char: "y", accent: "-" },
      \u00C1: { char: "A", accent: "\xB4" },
      \u00C0: { char: "A", accent: "`" },
      \u00C2: { char: "A", accent: "^" },
      \u00C3: { char: "A", accent: "~" },
      \u00C4: { char: "A", accent: "\xA8" },
      \u00C5: { char: "A", accent: "\u02DA" },
      \u212B: { char: "A", accent: "\u02DA" },
      \u0226: { char: "A", accent: "\u02D9" },
      \u0102: { char: "A", accent: "\u02D8" },
      \u01CD: { char: "A", accent: "\u02C7" },
      \u01DE: { char: "A", accent: "\u02DD" },
      \u01FA: { char: "A", accent: "\u02DA" },
      \u01E0: { char: "A", accent: "-" },
      \u0100: { char: "A", accent: "-" },
      \u00C9: { char: "E", accent: "\xB4" },
      \u00C8: { char: "E", accent: "`" },
      \u0116: { char: "E", accent: "\u02D9" },
      \u00CA: { char: "E", accent: "^" },
      \u00CB: { char: "E", accent: "\xA8" },
      \u011A: { char: "E", accent: "\u02C7" },
      \u0204: { char: "E", accent: "`" },
      \u0206: { char: "E", accent: "\xA8" },
      \u0112: { char: "E", accent: "-" },
      \u00CD: { char: "I", accent: "\xB4" },
      \u00CC: { char: "I", accent: "`" },
      \u00CE: { char: "I", accent: "^" },
      \u00CF: { char: "I", accent: "\xA8" },
      \u012C: { char: "I", accent: "\u02D8" },
      \u01CF: { char: "I", accent: "\u02C7" },
      \u0208: { char: "I", accent: "`" },
      \u020A: { char: "I", accent: "\xA8" },
      \u012A: { char: "I", accent: "-" },
      \u00D3: { char: "O", accent: "\xB4" },
      \u00D2: { char: "O", accent: "`" },
      \u00D4: { char: "O", accent: "^" },
      \u00D5: { char: "O", accent: "~" },
      \u00D6: { char: "O", accent: "\xA8" },
      \u0150: { char: "O", accent: "\u02DD" },
      \u01D1: { char: "O", accent: "\u02C7" },
      \u020C: { char: "O", accent: "`" },
      \u020E: { char: "O", accent: "\xA8" },
      \u022A: { char: "O", accent: "\u02D8" },
      \u022C: { char: "O", accent: "\u02DD" },
      \u022E: { char: "O", accent: "\u02D9" },
      \u014C: { char: "O", accent: "-" },
      \u00DA: { char: "U", accent: "\xB4" },
      \u00D9: { char: "U", accent: "`" },
      \u00DB: { char: "U", accent: "^" },
      \u00DC: { char: "U", accent: "\xA8" },
      \u0170: { char: "U", accent: "\u02DD" },
      \u01D3: { char: "U", accent: "\u02C7" },
      \u01D5: { char: "U", accent: "\xA8" },
      \u0214: { char: "U", accent: "`" },
      \u0216: { char: "U", accent: "\xA8" },
      \u016A: { char: "U", accent: "-" },
      \u00DD: { char: "Y", accent: "\xB4" },
      \u1EF2: { char: "Y", accent: "`" },
      \u0176: { char: "Y", accent: "^" },
      \u0178: { char: "Y", accent: "\xA8" },
      \u0232: { char: "Y", accent: "-" },
      \u00F1: { char: "n", accent: "~" },
      \u00D1: { char: "N", accent: "~" },
      \u00E7: { char: "c", accent: "\u02D9" },
      \u00C7: { char: "C", accent: "\u02D9" },
      \u1E7D: { char: "v", accent: "~" },
      \u1E7C: { char: "V", accent: "~" },
      \u0135: { char: "j", accent: "^" },
      \u0134: { char: "J", accent: "^" },
      \u017A: { char: "z", accent: "\xB4" },
      \u0179: { char: "Z", accent: "\xB4" },
      \u017B: { char: "Z", accent: "^" },
      \u017C: { char: "z", accent: "^" },
      \u017D: { char: "Z", accent: "\u02C7" },
      \u017E: { char: "z", accent: "\u02C7" },
      \u1E91: { char: "z", accent: "\u02C6" }
    };
    accentToLTXCmd = {
      "\xB4": "acute",
      "`": "grave",
      "^": "hat",
      "~": "tilde",
      "\xA8": "ddot",
      "\u02DA": "mathring",
      "\u02D8": "breve",
      "\u02C7": "check",
      "\u02DD": "H",
      "\u02D9": "dot",
      "-": "bar",
      "\u02C6": "hat",
      "\u02DC": "tilde"
    };
    specialFontChars = {
      // letter A mathbf
      "\u{1D400}": { letter: "A", fontCmd: "mathbf" },
      "\u{1D401}": { letter: "B", fontCmd: "mathbf" },
      "\u{1D402}": { letter: "C", fontCmd: "mathbf" },
      "\u{1D403}": { letter: "D", fontCmd: "mathbf" },
      "\u{1D404}": { letter: "E", fontCmd: "mathbf" },
      \u0395: { letter: "E", fontCmd: "mathbf" },
      "\u{1D405}": { letter: "F", fontCmd: "mathbf" },
      "\u{1D406}": { letter: "G", fontCmd: "mathbf" },
      "\u{1D407}": { letter: "H", fontCmd: "mathbf" },
      "\u{1D408}": { letter: "I", fontCmd: "mathbf" },
      "\u{1D409}": { letter: "J", fontCmd: "mathbf" },
      "\u{1D40A}": { letter: "K", fontCmd: "mathbf" },
      "\u{1D40B}": { letter: "L", fontCmd: "mathbf" },
      "\u{1D40C}": { letter: "M", fontCmd: "mathbf" },
      "\u{1D40D}": { letter: "N", fontCmd: "mathbf" },
      "\u{1D40E}": { letter: "O", fontCmd: "mathbf" },
      "\u{1D40F}": { letter: "P", fontCmd: "mathbf" },
      "\u{1D410}": { letter: "Q", fontCmd: "mathbf" },
      "\u{1D411}": { letter: "R", fontCmd: "mathbf" },
      "\u{1D412}": { letter: "S", fontCmd: "mathbf" },
      "\u{1D413}": { letter: "T", fontCmd: "mathbf" },
      "\u{1D414}": { letter: "U", fontCmd: "mathbf" },
      "\u{1D415}": { letter: "V", fontCmd: "mathbf" },
      "\u{1D416}": { letter: "W", fontCmd: "mathbf" },
      "\u{1D417}": { letter: "X", fontCmd: "mathbf" },
      "\u{1D786}": { letter: "X", fontCmd: "mathbf" },
      "\u{1D418}": { letter: "Y", fontCmd: "mathbf" },
      "\u{1D419}": { letter: "Z", fontCmd: "mathbf" },
      "\u{1D7CE}": { letter: "0", fontCmd: "mathbf" },
      "\u{1D7CF}": { letter: "1", fontCmd: "mathbf" },
      "\u{1D7D0}": { letter: "2", fontCmd: "mathbf" },
      "\u{1D7D1}": { letter: "3", fontCmd: "mathbf" },
      "\u{1D7D2}": { letter: "4", fontCmd: "mathbf" },
      "\u{1D7D3}": { letter: "5", fontCmd: "mathbf" },
      "\u{1D7D4}": { letter: "6", fontCmd: "mathbf" },
      "\u{1D7D5}": { letter: "7", fontCmd: "mathbf" },
      "\u{1D7D6}": { letter: "8", fontCmd: "mathbf" },
      "\u{1D7D7}": { letter: "9", fontCmd: "mathbf" },
      // letter A mathit
      "\u{1D434}": { letter: "A", fontCmd: "mathit" },
      "\u{1D435}": { letter: "B", fontCmd: "mathit" },
      "\u{1D436}": { letter: "C", fontCmd: "mathit" },
      "\u{1D437}": { letter: "D", fontCmd: "mathit" },
      "\u{1D438}": { letter: "E", fontCmd: "mathit" },
      "\u{1D439}": { letter: "F", fontCmd: "mathit" },
      "\u{1D43A}": { letter: "G", fontCmd: "mathit" },
      "\u{1D43B}": { letter: "H", fontCmd: "mathit" },
      "\u{1D43C}": { letter: "I", fontCmd: "mathit" },
      \u0399: { letter: "I", fontCmd: "mathit" },
      "\u{1D43D}": { letter: "J", fontCmd: "mathit" },
      "\u{1D43E}": { letter: "K", fontCmd: "mathit" },
      "\u{1D43F}": { letter: "L", fontCmd: "mathit" },
      "\u{1D440}": { letter: "M", fontCmd: "mathit" },
      "\u{1D441}": { letter: "N", fontCmd: "mathit" },
      "\u{1D442}": { letter: "O", fontCmd: "mathit" },
      "\u{1D443}": { letter: "P", fontCmd: "mathit" },
      "\u{1D444}": { letter: "Q", fontCmd: "mathit" },
      "\u{1D445}": { letter: "R", fontCmd: "mathit" },
      "\u{1D446}": { letter: "S", fontCmd: "mathit" },
      "\u{1D447}": { letter: "T", fontCmd: "mathit" },
      "\u{1D448}": { letter: "U", fontCmd: "mathit" },
      "\u{1D449}": { letter: "V", fontCmd: "mathit" },
      "\u{1D44A}": { letter: "W", fontCmd: "mathit" },
      "\u{1D44B}": { letter: "X", fontCmd: "mathit" },
      "\u{1D44C}": { letter: "Y", fontCmd: "mathit" },
      "\u{1D44D}": { letter: "Z", fontCmd: "mathit" },
      // letter A mathbb
      "\u{1D538}": { letter: "A", fontCmd: "mathbb" },
      "\u{1D539}": { letter: "B", fontCmd: "mathbb" },
      \u2102: { letter: "C", fontCmd: "mathbb" },
      "\u{1D53B}": { letter: "D", fontCmd: "mathbb" },
      "\u{1D53C}": { letter: "E", fontCmd: "mathbb" },
      "\u{1D53D}": { letter: "F", fontCmd: "mathbb" },
      "\u{1D53E}": { letter: "G", fontCmd: "mathbb" },
      \u210D: { letter: "H", fontCmd: "mathbb" },
      "\u{1D540}": { letter: "I", fontCmd: "mathbb" },
      "\u{1D541}": { letter: "J", fontCmd: "mathbb" },
      "\u{1D542}": { letter: "K", fontCmd: "mathbb" },
      "\u{1D543}": { letter: "L", fontCmd: "mathbb" },
      "\u{1D544}": { letter: "M", fontCmd: "mathbb" },
      \u2115: { letter: "N", fontCmd: "mathbb" },
      "\u{1D546}": { letter: "O", fontCmd: "mathbb" },
      \u2119: { letter: "P", fontCmd: "mathbb" },
      \u211A: { letter: "Q", fontCmd: "mathbb" },
      \u211D: { letter: "R", fontCmd: "mathbb" },
      "\u{1D54A}": { letter: "S", fontCmd: "mathbb" },
      "\u{1D54B}": { letter: "T", fontCmd: "mathbb" },
      "\u{1D54C}": { letter: "U", fontCmd: "mathbb" },
      "\u{1D54D}": { letter: "V", fontCmd: "mathbb" },
      "\u{1D54E}": { letter: "W", fontCmd: "mathbb" },
      "\u{1D54F}": { letter: "X", fontCmd: "mathbb" },
      "\u{1D550}": { letter: "Y", fontCmd: "mathbb" },
      \u2124: { letter: "Z", fontCmd: "mathbb" },
      "\u{1D7D8}": { letter: "0", fontCmd: "mathbb" },
      "\u{1D7D9}": { letter: "1", fontCmd: "mathbb" },
      "\u{1D7DA}": { letter: "2", fontCmd: "mathbb" },
      "\u{1D7DB}": { letter: "3", fontCmd: "mathbb" },
      "\u{1D7DC}": { letter: "4", fontCmd: "mathbb" },
      "\u{1D7DD}": { letter: "5", fontCmd: "mathbb" },
      "\u{1D7DE}": { letter: "6", fontCmd: "mathbb" },
      "\u{1D7DF}": { letter: "7", fontCmd: "mathbb" },
      "\u{1D7E0}": { letter: "8", fontCmd: "mathbb" },
      "\u{1D7E1}": { letter: "9", fontCmd: "mathbb" },
      // letter A mathcal
      "\u{1D49C}": { letter: "A", fontCmd: "mathcal" },
      "\u{1D4D0}": { letter: "A", fontCmd: "mathcal" },
      \u212C: { letter: "B", fontCmd: "mathcal" },
      "\u{1D49E}": { letter: "C", fontCmd: "mathcal" },
      "\u{1D49F}": { letter: "D", fontCmd: "mathcal" },
      "\u{1D4D3}": { letter: "D", fontCmd: "mathcal" },
      \u2130: { letter: "E", fontCmd: "mathcal" },
      \u2131: { letter: "F", fontCmd: "mathcal" },
      "\u{1D4D5}": { letter: "F", fontCmd: "mathcal" },
      "\u{1D4A2}": { letter: "G", fontCmd: "mathcal" },
      \u210B: { letter: "H", fontCmd: "mathcal" },
      \u2110: { letter: "I", fontCmd: "mathcal" },
      "\u{1D4A5}": { letter: "J", fontCmd: "mathcal" },
      "\u{1D4A6}": { letter: "K", fontCmd: "mathcal" },
      \u2112: { letter: "L", fontCmd: "mathcal" },
      "\u{1D4DB}": { letter: "L", fontCmd: "mathcal" },
      \u2133: { letter: "M", fontCmd: "mathcal" },
      "\u{1D4A9}": { letter: "N", fontCmd: "mathcal" },
      "\u{1D4AA}": { letter: "O", fontCmd: "mathcal" },
      "\u{1D4DE}": { letter: "O", fontCmd: "mathcal" },
      "\u{1D4AB}": { letter: "P", fontCmd: "mathcal" },
      "\u{1D4AC}": { letter: "Q", fontCmd: "mathcal" },
      \u211B: { letter: "R", fontCmd: "mathcal" },
      "\u{1D57D}": { letter: "R", fontCmd: "mathcal" },
      "\u211F": { letter: "R", fontCmd: "mathcal" },
      "\u{1D4AE}": { letter: "S", fontCmd: "mathcal" },
      "\u{1D4AF}": { letter: "T", fontCmd: "mathcal" },
      "\u{1D4B0}": { letter: "U", fontCmd: "mathcal" },
      "\u{1D4B1}": { letter: "V", fontCmd: "mathcal" },
      "\u{1D4B2}": { letter: "W", fontCmd: "mathcal" },
      "\u{1D4B3}": { letter: "X", fontCmd: "mathcal" },
      "\u{1D4B4}": { letter: "Y", fontCmd: "mathcal" },
      "\u{1D4B5}": { letter: "Z", fontCmd: "mathcal" },
      // letter A mathfrak
      "\u{1D504}": { letter: "A", fontCmd: "mathfrak" },
      "\u{1D505}": { letter: "B", fontCmd: "mathfrak" },
      \u212D: { letter: "C", fontCmd: "mathfrak" },
      "\u{1D507}": { letter: "D", fontCmd: "mathfrak" },
      "\u{1D508}": { letter: "E", fontCmd: "mathfrak" },
      "\u{1D509}": { letter: "F", fontCmd: "mathfrak" },
      "\u{1D50A}": { letter: "G", fontCmd: "mathfrak" },
      \u210C: { letter: "H", fontCmd: "mathfrak" },
      \u2111: { letter: "I", fontCmd: "mathfrak" },
      "\u{1D50D}": { letter: "J", fontCmd: "mathfrak" },
      "\u{1D50E}": { letter: "K", fontCmd: "mathfrak" },
      "\u{1D50F}": { letter: "L", fontCmd: "mathfrak" },
      "\u{1D510}": { letter: "M", fontCmd: "mathfrak" },
      "\u{1D511}": { letter: "N", fontCmd: "mathfrak" },
      "\u{1D512}": { letter: "O", fontCmd: "mathfrak" },
      "\u{1D513}": { letter: "P", fontCmd: "mathfrak" },
      "\u{1D514}": { letter: "Q", fontCmd: "mathfrak" },
      \u211C: { letter: "R", fontCmd: "mathfrak" },
      "\u{1D516}": { letter: "S", fontCmd: "mathfrak" },
      "\u{1D517}": { letter: "T", fontCmd: "mathfrak" },
      "\u{1D518}": { letter: "U", fontCmd: "mathfrak" },
      "\u{1D519}": { letter: "V", fontCmd: "mathfrak" },
      "\u{1D51A}": { letter: "W", fontCmd: "mathfrak" },
      "\u{1D51B}": { letter: "X", fontCmd: "mathfrak" },
      "\u{1D51C}": { letter: "Y", fontCmd: "mathfrak" },
      \u2128: { letter: "Z", fontCmd: "mathfrak" },
      // letter A mathsf
      "\u{1D5A0}": { letter: "A", fontCmd: "mathsf" },
      \u0391: { letter: "A", fontCmd: "mathsf" },
      "\u{1D5A1}": { letter: "B", fontCmd: "mathsf" },
      \u0392: { letter: "B", fontCmd: "mathsf" },
      "\u{1D5A2}": { letter: "C", fontCmd: "mathsf" },
      "\u{1D5A3}": { letter: "D", fontCmd: "mathsf" },
      "\u{1D5A4}": { letter: "E", fontCmd: "mathsf" },
      "\u{1D5A5}": { letter: "F", fontCmd: "mathsf" },
      "\u{1D5A6}": { letter: "G", fontCmd: "mathsf" },
      "\u{1D5A7}": { letter: "H", fontCmd: "mathsf" },
      "\u{1D5A8}": { letter: "I", fontCmd: "mathsf" },
      "\u{1D5A9}": { letter: "J", fontCmd: "mathsf" },
      "\u0237": { letter: "J", fontCmd: "mathsf" },
      "\u{1D5AA}": { letter: "K", fontCmd: "mathsf" },
      \u039A: { letter: "K", fontCmd: "mathsf" },
      "\u{1D5AB}": { letter: "L", fontCmd: "mathsf" },
      "\u{1D5AC}": { letter: "M", fontCmd: "mathsf" },
      "\u{1D5AD}": { letter: "N", fontCmd: "mathsf" },
      "\u{1D5AE}": { letter: "O", fontCmd: "mathsf" },
      "\u{1D5AF}": { letter: "P", fontCmd: "mathsf" },
      "\u{1D5B0}": { letter: "Q", fontCmd: "mathsf" },
      "\u{1D5B1}": { letter: "R", fontCmd: "mathsf" },
      "\u{1D5B2}": { letter: "S", fontCmd: "mathsf" },
      "\u{1D5B3}": { letter: "T", fontCmd: "mathsf" },
      "\u{1D5B4}": { letter: "U", fontCmd: "mathsf" },
      "\u{1D5B5}": { letter: "V", fontCmd: "mathsf" },
      "\u{1D5B6}": { letter: "W", fontCmd: "mathsf" },
      "\u{1D5B7}": { letter: "X", fontCmd: "mathsf" },
      \u03A7: { letter: "X", fontCmd: "mathsf" },
      "\u{1D5B8}": { letter: "Y", fontCmd: "mathsf" },
      "\u{1D5B9}": { letter: "Z", fontCmd: "mathsf" },
      // letter A mathtt
      "\u{1D6A8}": { letter: "A", fontCmd: "mathtt" },
      "\u{1D6A9}": { letter: "B", fontCmd: "mathtt" },
      "\u{1D6AA}": { letter: "\\Gamma", fontCmd: "mathtt" },
      "\u{1D6AB}": { letter: "\\Delta", fontCmd: "mathtt" },
      "\u{1D6AC}": { letter: "E", fontCmd: "mathtt" },
      "\u{1D6AD}": { letter: "F", fontCmd: "mathtt" },
      "\u{1D6AE}": { letter: "G", fontCmd: "mathtt" },
      "\u{1D6AF}": { letter: "\\Theta", fontCmd: "mathtt" },
      "\u{1D6B0}": { letter: "I", fontCmd: "mathtt" },
      "\u{1D6B1}": { letter: "J", fontCmd: "mathtt" },
      "\u{1D6B2}": { letter: "\\Lambda", fontCmd: "mathtt" },
      "\u{1D6B3}": { letter: "L", fontCmd: "mathtt" },
      "\u{1D6B4}": { letter: "M", fontCmd: "mathtt" },
      "\u{1D6B5}": { letter: "\\Pi", fontCmd: "mathtt" },
      "\u{1D6B6}": { letter: "O", fontCmd: "mathtt" },
      "\u{1D6B7}": { letter: "\\Pi", fontCmd: "mathtt" },
      "\u{1D6B8}": { letter: "Q", fontCmd: "mathtt" },
      "\u{1D6B9}": { letter: "R", fontCmd: "mathtt" },
      "\u{1D6BA}": { letter: "S", fontCmd: "mathtt" },
      "\u{1D6BB}": { letter: "T", fontCmd: "mathtt" },
      "\u{1D6BC}": { letter: "U", fontCmd: "mathtt" },
      "\u{1D6BD}": { letter: "\\Phi", fontCmd: "mathtt" },
      "\u{1D6BE}": { letter: "W", fontCmd: "mathtt" },
      "\u{1D6BF}": { letter: "\\Psi", fontCmd: "mathtt" },
      "\u{1D6C0}": { letter: "\\Omega", fontCmd: "mathtt" }
    };
    GenericWrapper = class {
      constructor(open, close) {
        this._open = "\\left" + this._toLatexDelimiter(open);
        this._close = "\\right" + this._toLatexDelimiter(close);
      }
      /** @returns `str` wrapped in `\left`/`\right` delimiters. */
      wrap(str) {
        return new Wrapper(this._open, this._close).wrap(str);
      }
      /** Maps a MathML fence character to its valid `\left`/`\right` delimiter form. */
      _toLatexDelimiter(delimiter) {
        var _a;
        return (_a = DELIMITER_TRANSLATIONS.get(delimiter)) !== null && _a !== void 0 ? _a : delimiter;
      }
    };
    DELIMITER_TRANSLATIONS = new Map([
      ["{", "\\{"],
      ["}", "\\}"],
      ...[...doubleBarFenceGlyphs].map((glyph) => [glyph, "\\|"])
    ]);
    JoinWithManySeparators = class _JoinWithManySeparators {
      constructor(separators) {
        this._separators = separators;
      }
      /**
       * @param arr - the strings to join.
       * @param separators - the separators to place between items, in order.
       * @param defaultSeparator - separator used when `separators` is empty.
       * @returns the joined string.
       */
      static join(arr, separators, defaultSeparator = "") {
        const effectiveSeparators = separators.length > 0 ? separators : defaultSeparator !== void 0 ? [defaultSeparator] : [];
        return new _JoinWithManySeparators(effectiveSeparators)._join(arr);
      }
      _join(arr) {
        return arr.reduce((joinedStr, currentStr, currentIndex, strArr) => {
          const separator = currentIndex === strArr.length - 1 ? "" : this._get(currentIndex);
          return joinedStr + currentStr + separator;
        }, "");
      }
      _get(index) {
        if (!this._separators[index])
          return this._separators[this._separators.length - 1];
        return this._separators[index];
      }
    };
    ownLookup = (table, key) => Object.prototype.hasOwnProperty.call(table, key) ? table[key] : void 0;
    Character = class _Character {
      constructor(value) {
        this._value = value;
      }
      static apply(value) {
        return new _Character(value)._apply();
      }
      _apply() {
        var _a, _b, _c;
        return (_c = (_b = (_a = this._findByCharacter()) !== null && _a !== void 0 ? _a : this._findByGlyph()) !== null && _b !== void 0 ? _b : this._findByNumber()) !== null && _c !== void 0 ? _c : new HashUTF8ToLtXConverter().convert(this._value);
      }
      _findByCharacter() {
        return ownLookup(allMathSymbolsByChar, this._value);
      }
      _findByGlyph() {
        return ownLookup(allMathSymbolsByGlyph, this._value);
      }
      _findByNumber() {
        return ownLookup(mathNumberByGlyph, this._value);
      }
    };
    MI = class {
      constructor(mathElement) {
        this.utf8Converter = new HashUTF8ToLtXConverter();
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        const normalizedValue = normalizeWhiteSpaces(this._mathmlElement.value);
        if (normalizedValue === " ")
          return Character.apply(normalizedValue);
        const trimmedValue = normalizedValue.trim();
        const convertedChar = Character.apply(trimmedValue);
        const parsedChar = this.utf8Converter.convert(convertedChar);
        if (parsedChar !== convertedChar)
          return parsedChar;
        return this.wrapInMathVariant(convertedChar, this.getMathVariant(this._mathmlElement.attributes));
      }
      /** Extracts the `mathvariant` attribute value, or undefined when absent. */
      getMathVariant(attributes) {
        if (!attributes || !attributes.mathvariant)
          return void 0;
        return attributes.mathvariant;
      }
      /** Wraps the value in the LaTeX font command matching the given `mathvariant`. */
      wrapInMathVariant(value, mathVariant) {
        switch (mathVariant) {
          case "bold":
            return `\\mathbf{${value}}`;
          case "italic":
            return `\\mathit{${value}}`;
          case "bold-italic":
            return `\\mathbf{\\mathit{${value}}}`;
          case "double-struck":
            return `\\mathbb{${value}}`;
          case "bold-fraktur":
            return `\\mathbf{\\mathfrak{${value}}}`;
          case "script":
            return `\\mathcal{${value}}`;
          case "bold-script":
            return `\\mathbf{\\mathcal{${value}}}`;
          case "fraktur":
            return `\\mathfrak{${value}}`;
          case "sans-serif":
            return `\\mathsf{${value}}`;
          case "bold-sans-serif":
            return `\\mathbf{\\mathsf{${value}}}`;
          case "sans-serif-italic":
            return `\\mathsf{\\mathit{${value}}}`;
          case "sans-serif-bold-italic":
            return `\\mathbf{\\mathsf{\\mathit{${value}}}}`;
          case "monospace":
            return `\\mathtt{${value}}`;
          default:
            return value;
        }
      }
    };
    Operator = class _Operator {
      constructor(value) {
        this._value = value;
      }
      static operate(value) {
        return new _Operator(value)._operate();
      }
      _operate() {
        var _a, _b, _c;
        return (_c = (_b = (_a = this._findByCharacter()) !== null && _a !== void 0 ? _a : this._findByGlyph()) !== null && _b !== void 0 ? _b : this._findByNumber()) !== null && _c !== void 0 ? _c : new HashUTF8ToLtXConverter().convert(this._value);
      }
      _findByCharacter() {
        return ownLookup(allMathOperatorsByChar, this._value);
      }
      _findByGlyph() {
        return ownLookup(allMathOperatorsByGlyph, this._value);
      }
      _findByNumber() {
        return ownLookup(mathNumberByGlyph, this._value);
      }
    };
    MO = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        const normalizedValue = normalizeWhiteSpaces(this._mathmlElement.value);
        const trimmedValue = normalizedValue.trim();
        return Operator.operate(trimmedValue);
      }
    };
    MN = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        const normalizedValue = normalizeWhiteSpaces(this._mathmlElement.value).trim();
        const convertedValue = ownLookup(mathNumberByGlyph, normalizedValue);
        return convertedValue || normalizedValue;
      }
    };
    MSqrt = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        const latexJoinedChildren = this._mathmlElement.children.map((child) => mathMLElementToLaTeXConverter(child)).map((converter2) => converter2.convert()).join(" ");
        return `\\sqrt{${latexJoinedChildren}}`;
      }
    };
    Vector = class {
      constructor(open, close, separators, defaultSeparator) {
        this.separators = separators;
        this.defaultSeparator = defaultSeparator;
        this.open = open || "(";
        this.close = close || ")";
      }
      apply(latexContents) {
        const contentWithoutWrapper = JoinWithManySeparators.join(latexContents, this.separators, this.defaultSeparator);
        return new GenericWrapper(this.open, this.close).wrap(contentWithoutWrapper);
      }
    };
    Separators = class {
      constructor(open, close) {
        this.open = open;
        this.close = close;
      }
      wrap(str) {
        return new GenericWrapper(this.open, this.close).wrap(str);
      }
      areParentheses() {
        return this._compare("(", ")");
      }
      areSquareBrackets() {
        return this._compare("[", "]");
      }
      areBrackets() {
        return this._compare("{", "}");
      }
      areDivides() {
        return this._compare("|", "|");
      }
      areParallels() {
        return this.open === this.close && doubleBarFenceGlyphs.has(this.open);
      }
      areNotEqual() {
        return this.open !== this.close;
      }
      _compare(openToCompare, closeToCompare) {
        return this.open === openToCompare && this.close === closeToCompare;
      }
    };
    Matrix = class {
      constructor(open, close) {
        this._genericCommand = "matrix";
        this.separators = new Separators(open, close);
      }
      apply(latexContents) {
        const command = this._command;
        const matrix = `\\begin{${command}}
${latexContents.join("")}
\\end{${command}}`;
        return command === this._genericCommand ? this.separators.wrap(matrix) : matrix;
      }
      get _command() {
        if (this.separators.areParentheses())
          return "pmatrix";
        if (this.separators.areSquareBrackets())
          return "bmatrix";
        if (this.separators.areBrackets())
          return "Bmatrix";
        if (this.separators.areDivides())
          return "vmatrix";
        if (this.separators.areParallels())
          return "Vmatrix";
        if (this.separators.areNotEqual())
          return this._genericCommand;
        return "bmatrix";
      }
    };
    MFenced = class {
      constructor(mathmlElement) {
        this._mathmlElement = mathmlElement;
        this.open = this._mathmlElement.attributes.open || "";
        this.close = this._mathmlElement.attributes.close || "";
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        const latexChildren = this._mathmlElement.children.map((child) => mathMLElementToLaTeXConverter(child)).map((converter2) => converter2.convert());
        if (this._isThereRelativeOfName(this._mathmlElement.children, "mtable"))
          return new Matrix(this.open, this.close).apply(latexChildren);
        const separatorsAttr = this._mathmlElement.attributes.separators;
        const hasSeparatorsAttribute = separatorsAttr !== void 0;
        const separatorsArray = separatorsAttr ? Array.from(separatorsAttr) : [];
        const defaultSeparator = !hasSeparatorsAttribute ? "," : "";
        return new Vector(this.open, this.close, separatorsArray, defaultSeparator).apply(latexChildren);
      }
      /** Depth-first searches the subtree for any descendant element with the given name. */
      _isThereRelativeOfName(mathmlElements, elementName) {
        var _a;
        const stack = [...mathmlElements];
        while (stack.length > 0) {
          const element = stack.pop();
          if (element.name === elementName)
            return true;
          stack.push(...(_a = element.children) !== null && _a !== void 0 ? _a : []);
        }
        return false;
      }
    };
    InvalidNumberOfChildrenError = class extends Error {
      /**
       * @param tagName - the offending element's tag name.
       * @param expectedNumberOfChild - the number of children the converter expects.
       * @param currentNumberOfChild - the number of children actually present.
       * @param comparison - how to read the expectation (e.g. `exactly`, `at least`).
       */
      constructor(tagName, expectedNumberOfChild, currentNumberOfChild, comparison = "exactly") {
        super(`${tagName} tag must have ${comparison} ${expectedNumberOfChild} children. It's actually ${currentNumberOfChild}`);
        this.name = "InvalidNumberOfChildrenError";
      }
    };
    LineThickness = class {
      constructor(raw) {
        this._raw = raw;
      }
      /**
       * @returns the LaTeX dimension to use as the fraction bar thickness, or `null`
       * to keep the default-thickness `\frac` bar.
       */
      toLaTeX() {
        if (!this._raw)
          return null;
        const value = this._raw.trim().toLowerCase();
        if (value === "medium")
          return null;
        if (value === "thin")
          return formatPoints(DEFAULT_RULE_THICKNESS_PT * 0.5);
        if (value === "thick")
          return formatPoints(DEFAULT_RULE_THICKNESS_PT * 2);
        const match = value.match(/^(-?\d*\.?\d+)\s*([a-z%]*)$/);
        if (!match)
          return null;
        const amount = parseFloat(match[1]);
        const unit = match[2];
        if (amount === 0)
          return "0pt";
        if (unit === "")
          return amount === 1 ? null : formatPoints(amount * DEFAULT_RULE_THICKNESS_PT);
        if (unit === "px")
          return formatPoints(amount * PT_PER_PX);
        if (unit === "%")
          return formatPoints(amount / 100 * DEFAULT_RULE_THICKNESS_PT);
        if (TEX_LENGTH_UNITS.includes(unit))
          return `${amount}${unit}`;
        return null;
      }
    };
    DEFAULT_RULE_THICKNESS_PT = 0.4;
    PT_PER_PX = 0.75;
    TEX_LENGTH_UNITS = ["pt", "pc", "in", "cm", "mm", "em", "ex", "bp", "dd", "cc"];
    MFrac = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       * @throws {InvalidNumberOfChildrenError} if the element does not have exactly 2 children.
       */
      convert() {
        const { children, name } = this._mathmlElement;
        const childrenLength = children.length;
        if (childrenLength !== 2)
          throw new InvalidNumberOfChildrenError(name, 2, childrenLength);
        const num = mathMLElementToLaTeXConverter(children[0]).convert();
        const den = mathMLElementToLaTeXConverter(children[1]).convert();
        if (this._isBevelled())
          return `${this._wrapIfMoreThanOneChar(num)}/${this._wrapIfMoreThanOneChar(den)}`;
        const thickness = new LineThickness(this._mathmlElement.attributes.linethickness).toLaTeX();
        if (thickness !== null)
          return `\\genfrac{}{}{${thickness}}{}{${num}}{${den}}`;
        return `\\frac{${num}}{${den}}`;
      }
      /** Wraps the bevelled-fraction side in parentheses when it is longer than one character. */
      _wrapIfMoreThanOneChar(str) {
        return new ParenthesisWrapper().wrapIfMoreThanOneChar(str);
      }
      /** Whether the `bevelled` attribute requests the inline `a/b` form. */
      _isBevelled() {
        return !!this._mathmlElement.attributes.bevelled;
      }
    };
    MRoot = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       * @throws {InvalidNumberOfChildrenError} if the element does not have exactly 2 children.
       */
      convert() {
        const { name, children } = this._mathmlElement;
        const childrenLength = children.length;
        if (childrenLength !== 2)
          throw new InvalidNumberOfChildrenError(name, 2, childrenLength);
        const content = mathMLElementToLaTeXConverter(children[0]).convert();
        const rootIndex = mathMLElementToLaTeXConverter(children[1]).convert();
        return `\\sqrt[${rootIndex}]{${content}}`;
      }
    };
    MAction = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        const { children } = this._mathmlElement;
        if (this._isToggle())
          return children.map((child) => mathMLElementToLaTeXConverter(child)).map((converter2) => converter2.convert()).join(" \\Longrightarrow ");
        return mathMLElementToLaTeXConverter(children[0]).convert();
      }
      /** True when the action is a toggle, i.e. `actiontype` is 'toggle' or unset. */
      _isToggle() {
        const { actiontype } = this._mathmlElement.attributes;
        return actiontype === "toggle" || !actiontype;
      }
    };
    MEnclose = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        const latexJoinedChildren = this._mathmlElement.children.map((child) => mathMLElementToLaTeXConverter(child)).map((converter2) => converter2.convert()).join(" ");
        if (this._notation === "actuarial")
          return `\\overline{\\left.${latexJoinedChildren}\\right|}`;
        if (this._notation === "radical")
          return `\\sqrt{${latexJoinedChildren}}`;
        if (["box", "roundedbox", "circle"].includes(this._notation))
          return `\\boxed{${latexJoinedChildren}}`;
        if (this._notation === "left")
          return `\\left|${latexJoinedChildren}`;
        if (this._notation === "right")
          return `${latexJoinedChildren}\\right|`;
        if (this._notation === "top")
          return `\\overline{${latexJoinedChildren}}`;
        if (this._notation === "bottom")
          return `\\underline{${latexJoinedChildren}}`;
        if (this._notation === "updiagonalstrike")
          return `\\cancel{${latexJoinedChildren}}`;
        if (this._notation === "downdiagonalstrike")
          return `\\bcancel{${latexJoinedChildren}}`;
        if (this._notation === "updiagonalarrow")
          return `\\cancelto{}{${latexJoinedChildren}}`;
        if (["verticalstrike", "horizontalstrike"].includes(this._notation))
          return `\\hcancel{${latexJoinedChildren}}`;
        if (this._notation === "madruwb")
          return `\\underline{${latexJoinedChildren}\\right|}`;
        if (this._notation === "phasorangle")
          return `{\\angle \\underline{${latexJoinedChildren}}}`;
        return `\\overline{\\left.\\right)${latexJoinedChildren}}`;
      }
      /** Returns the `notation` attribute, defaulting to 'longdiv'. */
      get _notation() {
        return this._mathmlElement.attributes.notation || "longdiv";
      }
    };
    MError = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        const latexJoinedChildren = this._mathmlElement.children.map((child) => mathMLElementToLaTeXConverter(child)).map((converter2) => converter2.convert()).join(" ");
        return `\\color{red}{${latexJoinedChildren}}`;
      }
    };
    MPhantom = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        return "";
      }
    };
    MSup = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       * @throws {InvalidNumberOfChildrenError} if the element does not have exactly 2 children.
       */
      convert() {
        const { name, children } = this._mathmlElement;
        const childrenLength = children.length;
        if (childrenLength !== 2)
          throw new InvalidNumberOfChildrenError(name, 2, childrenLength);
        const baseChild = children[0];
        const exponentChild = children[1];
        return `${this._handleBaseChild(baseChild)}^${this._handleExponentChild(exponentChild)}`;
      }
      /** Converts the base, parenthesizing it when it groups more than one child. */
      _handleBaseChild(base) {
        const baseChildren = base.children;
        const baseStr = mathMLElementToLaTeXConverter(base).convert();
        if (baseChildren.length <= 1) {
          return baseStr;
        }
        return new ParenthesisWrapper().wrapIfMoreThanOneChar(baseStr);
      }
      /** Converts the exponent and wraps it in braces. */
      _handleExponentChild(exponent) {
        const exponentStr = mathMLElementToLaTeXConverter(exponent).convert();
        return new BracketWrapper().wrap(exponentStr);
      }
    };
    MSub = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       * @throws {InvalidNumberOfChildrenError} if the element does not have exactly 2 children.
       */
      convert() {
        const { name, children } = this._mathmlElement;
        const childrenLength = children.length;
        if (childrenLength !== 2)
          throw new InvalidNumberOfChildrenError(name, 2, childrenLength);
        const baseChild = children[0];
        const subscriptChild = children[1];
        return `${this._handleBaseChild(baseChild)}_${this._handleSubscriptChild(subscriptChild)}`;
      }
      /** Converts the base, parenthesizing it when it groups more than one child. */
      _handleBaseChild(base) {
        const baseChildren = base.children;
        const baseStr = mathMLElementToLaTeXConverter(base).convert();
        if (baseChildren.length <= 1) {
          return baseStr;
        }
        return new ParenthesisWrapper().wrapIfMoreThanOneChar(baseStr);
      }
      /** Converts the subscript and wraps it in braces. */
      _handleSubscriptChild(subscript) {
        const subscriptStr = mathMLElementToLaTeXConverter(subscript).convert();
        return new BracketWrapper().wrap(subscriptStr);
      }
    };
    MSubsup = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       * @throws {InvalidNumberOfChildrenError} if the element does not have exactly 3 children.
       */
      convert() {
        const { name, children } = this._mathmlElement;
        const childrenLength = children.length;
        if (childrenLength !== 3)
          throw new InvalidNumberOfChildrenError(name, 3, childrenLength);
        const baseChild = children[0];
        const subscriptChild = children[1];
        const superscriptChild = children[2];
        return `${this._handleBaseChild(baseChild)}_${this._handleSubscriptChild(subscriptChild)}^${this._handleSuperscriptChild(superscriptChild)}`;
      }
      /** Converts the base, parenthesizing it when it groups more than one child. */
      _handleBaseChild(base) {
        const baseChildren = base.children;
        const baseStr = mathMLElementToLaTeXConverter(base).convert();
        if (baseChildren.length <= 1) {
          return baseStr;
        }
        return new ParenthesisWrapper().wrapIfMoreThanOneChar(baseStr);
      }
      /** Converts the subscript and wraps it in braces. */
      _handleSubscriptChild(subscript) {
        const subscriptStr = mathMLElementToLaTeXConverter(subscript).convert();
        return new BracketWrapper().wrap(subscriptStr);
      }
      /** Converts the superscript and wraps it in braces. */
      _handleSuperscriptChild(superscript) {
        const superscriptStr = mathMLElementToLaTeXConverter(superscript).convert();
        return new BracketWrapper().wrap(superscriptStr);
      }
    };
    MMultiscripts = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       * @throws {InvalidNumberOfChildrenError} when the base child is missing.
       */
      convert() {
        const { name, children } = this._mathmlElement;
        if (children.length === 0)
          throw new InvalidNumberOfChildrenError(name, 1, 0, "at least");
        const base = this._baseLatex(children[0]);
        const { prescripts, postscripts } = this._splitScripts(children.slice(1));
        return this._pairsLatex(prescripts, true) + base + this._pairsLatex(postscripts, false);
      }
      /**
       * Converts the base, grouping a multi-token result with braces so the
       * scripts attach to all of it (and never collide with the base's own
       * scripts, e.g. a `msub` base). An empty base becomes an empty atom so the
       * surrounding scripts still have something valid to attach to.
       */
      _baseLatex(base) {
        const latex = mathMLElementToLaTeXConverter(base).convert();
        if (latex === "")
          return "{}";
        return latex.length === 1 ? latex : `{${latex}}`;
      }
      /** Splits the script children at the `<mprescripts/>` marker, wherever it is. */
      _splitScripts(scripts) {
        const markerIndex = scripts.findIndex((child) => child.name === "mprescripts");
        const postscripts = markerIndex === -1 ? scripts : scripts.slice(0, markerIndex);
        const prescripts = markerIndex === -1 ? [] : scripts.slice(markerIndex + 1);
        return { prescripts: this._toPairs(prescripts), postscripts: this._toPairs(postscripts) };
      }
      _toPairs(elements) {
        const pairs = [];
        for (let i = 0; i < elements.length; i += 2) {
          pairs.push({ sub: this._scriptLatex(elements[i]), sup: this._scriptLatex(elements[i + 1]) });
        }
        return pairs;
      }
      /** `<none/>` placeholders and missing trailing scripts become empty scripts. */
      _scriptLatex(element) {
        if (element === void 0 || element.name === "none")
          return "";
        return mathMLElementToLaTeXConverter(element).convert();
      }
      /**
       * Renders the pairs. Prescript pairs always hang off their own empty `{}`
       * atom; the first postscript pair attaches straight to the base and every
       * following pair gets a `{}` atom, which is what prevents double-subscript
       * errors. Fully empty pairs have no LaTeX representation and are skipped.
       */
      _pairsLatex(pairs, isPrescript) {
        let latex = "";
        let attachesToBase = !isPrescript;
        for (const pair of pairs) {
          const scripts = (pair.sub ? `_{${pair.sub}}` : "") + (pair.sup ? `^{${pair.sup}}` : "");
          if (scripts === "")
            continue;
          latex += (attachesToBase ? "" : "{}") + scripts;
          attachesToBase = false;
        }
        return latex;
      }
    };
    TextCommand = class {
      constructor(mathvariant) {
        this._mathvariant = mathvariant || "normal";
      }
      apply(value) {
        return this._commands.reduce((acc, command, index) => {
          if (index === 0)
            return `${command}{${value}}`;
          return `${command}{${acc}}`;
        }, "");
      }
      get _commands() {
        switch (this._mathvariant) {
          case "bold":
            return ["\\textbf"];
          case "italic":
            return ["\\textit"];
          case "bold-italic":
            return ["\\textit", "\\textbf"];
          case "double-struck":
            return ["\\mathbb"];
          case "monospace":
            return ["\\mathtt"];
          case "bold-fraktur":
          case "fraktur":
            return ["\\mathfrak"];
          default:
            return ["\\text"];
        }
      }
    };
    MText = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        const { attributes, value } = this._mathmlElement;
        return [...value].map((char) => {
          if (/^[a-zA-Z0-9]$/.test(char) || char === " ")
            return {
              value: char,
              isAlphanumeric: true
            };
          return {
            value: char,
            isAlphanumeric: false
          };
        }).reduce((acc, char) => {
          if (char.isAlphanumeric) {
            const lastChar = acc[acc.length - 1];
            if (lastChar && lastChar.isAlphanumeric) {
              lastChar.value += char.value;
              return acc;
            }
          }
          return [...acc, char];
        }, []).map((char) => {
          if (!char.isAlphanumeric) {
            return new MI({
              name: "mi",
              attributes: {},
              children: [],
              value: char.value
            }).convert();
          }
          return new TextCommand(attributes.mathvariant).apply(char.value);
        }).join("");
      }
    };
    MUnderover = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       * @throws {InvalidNumberOfChildrenError} if the element does not have exactly 3 children.
       */
      convert() {
        const { name, children } = this._mathmlElement;
        const childrenLength = children.length;
        if (childrenLength !== 3)
          throw new InvalidNumberOfChildrenError(name, 3, childrenLength);
        const base = mathMLElementToLaTeXConverter(children[0]).convert();
        const underContent = mathMLElementToLaTeXConverter(children[1]).convert();
        const overContent = mathMLElementToLaTeXConverter(children[2]).convert();
        return `${base}_{${underContent}}^{${overContent}}`;
      }
    };
    EquationAlignment = class _EquationAlignment {
      constructor(table) {
        this._table = table;
      }
      /** @returns true when the table declares mixed right/left column alignment. */
      static matches(table) {
        return new _EquationAlignment(table)._matches();
      }
      _matches() {
        const tokens = new Set(this._columnAlignTokens());
        return tokens.has("right") && tokens.has("left");
      }
      _columnAlignTokens() {
        const rows = this._rows();
        const cells = rows.reduce((acc, row) => acc.concat(this._cells(row)), []);
        return [this._table, ...rows, ...cells].map((element) => element.attributes.columnalign).filter((value) => !!value).reduce((acc, value) => acc.concat(value.trim().split(/\s+/)), []);
      }
      _rows() {
        return this._table.children.filter((child) => child.name === "mtr");
      }
      _cells(row) {
        return row.children.filter((child) => child.name === "mtd");
      }
    };
    MTable = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        const tableContent = this._mathmlElement.children.map((child) => mathMLElementToLaTeXConverter(child)).map((converter2) => converter2.convert()).join(" \\\\\n");
        if (this._hasFlag("innerTable"))
          return this._wrap(tableContent, "matrix");
        if (this._hasFlag("bareTable")) {
          return this._wrap(tableContent, EquationAlignment.matches(this._mathmlElement) ? "aligned" : "matrix");
        }
        return tableContent;
      }
      /** Wraps the rows in the given LaTeX environment. */
      _wrap(latex, environment) {
        return `\\begin{${environment}}${latex}\\end{${environment}}`;
      }
      /** Checks whether the given boolean flag attribute is present and truthy. */
      _hasFlag(flag) {
        return !!this._mathmlElement.attributes[flag];
      }
    };
    MTr = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        const row = this._mathmlElement.children.map((child) => mathMLElementToLaTeXConverter(child)).map((converter2) => converter2.convert()).join(" & ");
        return this._mathmlElement.attributes["bareRow"] ? `\\begin{matrix}${row}\\end{matrix}` : row;
      }
    };
    GenericSpacingWrapper = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        return this._mathmlElement.children.map((child) => mathMLElementToLaTeXConverter(child)).map((converter2) => converter2.convert()).join(" ");
      }
    };
    UnderOverSetter = class {
      constructor(type) {
        this._type = type;
      }
      apply(content, accent) {
        return latexAccents.includes(accent) ? `${accent}{${content}}` : `${this._defaultCommand}{${accent}}{${content}}`;
      }
      get _defaultCommand() {
        if (this._type === TagTypes.Under)
          return "\\underset";
        return "\\overset";
      }
    };
    (function(TagTypes2) {
      TagTypes2[TagTypes2["Under"] = 0] = "Under";
      TagTypes2[TagTypes2["Over"] = 1] = "Over";
    })(TagTypes || (TagTypes = {}));
    GenericUnderOver = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       * @throws {InvalidNumberOfChildrenError} when the element does not have exactly 2 children.
       */
      convert() {
        const { name, children } = this._mathmlElement;
        const childrenLength = children.length;
        if (childrenLength !== 2)
          throw new InvalidNumberOfChildrenError(name, 2, childrenLength);
        const content = mathMLElementToLaTeXConverter(children[0]).convert();
        const accent = mathMLElementToLaTeXConverter(children[1]).convert();
        return this._applyCommand(content, accent);
      }
      /** Chooses the under/over command based on the element name and applies it to the content and accent. */
      _applyCommand(content, accent) {
        const type = this._mathmlElement.name.match(/under/) ? TagTypes.Under : TagTypes.Over;
        return new UnderOverSetter(type).apply(content, accent);
      }
    };
    LinearSystemPattern = class _LinearSystemPattern {
      constructor(element) {
        this._element = element;
      }
      /** @returns true when the element matches the pattern. */
      static matches(element) {
        return new _LinearSystemPattern(element)._matches();
      }
      _matches() {
        var _a;
        if (this._element.name !== "mrow")
          return false;
        const children = (_a = this._element.children) !== null && _a !== void 0 ? _a : [];
        if (children.length !== 2 && children.length !== 3)
          return false;
        return this._isOpeningBrace(children[0]) && this._isTable(children[1]) && this._isEmptyClosing(children[2]);
      }
      _isOpeningBrace(child) {
        return child.name === "mo" && child.value.trim() === "{";
      }
      _isTable(child) {
        return child.name === "mtable";
      }
      _isEmptyClosing(child) {
        return child === void 0 || child.name === "mo" && child.value.trim() === "";
      }
    };
    MRow = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        if (LinearSystemPattern.matches(this._mathmlElement)) {
          return this._convertAsLinearSystem();
        }
        return this._mathmlElement.children.map((child) => mathMLElementToLaTeXConverter(child)).map((converter2) => converter2.convert()).join(" ");
      }
      /** Renders the inner `<mtable>` rows as a LaTeX `cases` environment. */
      _convertAsLinearSystem() {
        const mtableChild = this._mathmlElement.children[1];
        const tableContent = mtableChild.children.map((child) => mathMLElementToLaTeXConverter(child)).map((converter2) => converter2.convert()).join(" \\\\ ");
        return `\\begin{cases} ${tableContent} \\end{cases}`;
      }
    };
    MSpace = class {
      constructor(mathElement) {
        this._mathmlElement = mathElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        const { linebreak } = this._mathmlElement.attributes;
        if (linebreak === "newline") {
          return " \\\\ ";
        }
        return " ";
      }
    };
    Void = class {
      constructor(_mathmlElement) {
        this._mathmlElement = _mathmlElement;
      }
      /**
       * @returns the LaTeX representation of this element.
       */
      convert() {
        return "";
      }
    };
    VoidMathMLElement = class {
      constructor() {
        this.name = "void";
        this.value = "";
        this.children = [];
        this.attributes = {};
      }
    };
    MathMLElementToLatexConverterAdapter = class {
      constructor(mathMLElement) {
        this._mathMLElement = mathMLElement !== null && mathMLElement !== void 0 ? mathMLElement : new VoidMathMLElement();
      }
      /** @returns a converter instance bound to the wrapped element. */
      toLatexConverter() {
        const { name } = this._mathMLElement;
        const Converter = fromMathMLElementToLatexConverter[name] || GenericSpacingWrapper;
        return new Converter(this._mathMLElement);
      }
    };
    fromMathMLElementToLatexConverter = {
      math: Math$1,
      mi: MI,
      mo: MO,
      mn: MN,
      msqrt: MSqrt,
      mfenced: MFenced,
      mfrac: MFrac,
      mroot: MRoot,
      maction: MAction,
      menclose: MEnclose,
      merror: MError,
      mphantom: MPhantom,
      msup: MSup,
      msub: MSub,
      msubsup: MSubsup,
      mmultiscripts: MMultiscripts,
      mtext: MText,
      munderover: MUnderover,
      mtable: MTable,
      mtr: MTr,
      mover: GenericUnderOver,
      munder: GenericUnderOver,
      mrow: MRow,
      mspace: MSpace,
      mpadded: GenericSpacingWrapper,
      void: Void
    };
    FenceNormalizer = class {
      constructor(root2) {
        this._root = root2;
      }
      /** Rewrites the subtree in place, pairing sibling fence operators into `<mfenced>`. */
      normalize() {
        const stack = [this._root];
        while (stack.length > 0) {
          const node = stack.pop();
          const children = node.children;
          if (!children || children.length === 0)
            continue;
          const paired = new FencePairing(children).pair();
          if (paired !== children)
            children.splice(0, children.length, ...paired);
          for (const child of children)
            stack.push(child);
        }
      }
    };
    FencePairing = class {
      constructor(children) {
        this._children = children;
      }
      /**
       * @returns a rewritten list with each matched pair nested into an `<mfenced>`,
       * or the original list (same reference) when nothing pairs.
       *
       * Single left-to-right pass: an opener starts a frame that collects its
       * content, a closer turns the innermost open frame into an `<mfenced>`, and any
       * frame still open at the end (an unmatched opener) is spilled back so it stays
       * a plain self-balanced delimiter. No recursion and no per-pop copying, so it
       * stays `O(n)` even for deeply nested or unbalanced input.
       */
      pair() {
        const root2 = [];
        const openFrames = [];
        let current = root2;
        let paired = false;
        for (const child of this._children) {
          const top = openFrames[openFrames.length - 1];
          if (this._opensFrame(child, top)) {
            const frame3 = { opener: child, content: [] };
            openFrames.push(frame3);
            current = frame3.content;
            continue;
          }
          if (this._closesFrame(child, top)) {
            const frame3 = openFrames.pop();
            current = openFrames.length > 0 ? openFrames[openFrames.length - 1].content : root2;
            current.push(this._makeFence(frame3.opener, child, frame3.content));
            paired = true;
            continue;
          }
          const scriptCloser = this._scriptBaseCloser(child, top);
          if (scriptCloser !== void 0) {
            const frame3 = openFrames.pop();
            current = openFrames.length > 0 ? openFrames[openFrames.length - 1].content : root2;
            const fence = this._makeFence(frame3.opener, scriptCloser, frame3.content);
            current.push(Object.assign(Object.assign({}, child), { children: [fence, ...child.children.slice(1)] }));
            paired = true;
            continue;
          }
          current.push(child);
        }
        if (!paired)
          return this._children;
        for (const frame3 of openFrames)
          this._spill(frame3, root2);
        return root2;
      }
      /** Spills an unmatched opener and its collected content back into the result, keeping source order. */
      _spill(frame3, target) {
        target.push(frame3.opener);
        for (const node of frame3.content)
          target.push(node);
      }
      /** Builds an `<mfenced>` around the paired content, passing a lone child directly to preserve matrix mode. */
      _makeFence(opener, closer, content) {
        return {
          name: "mfenced",
          value: "",
          children: [content.length === 1 ? content[0] : this._wrapInRow(content)],
          attributes: { open: opener.value.trim(), close: closer.value.trim() }
        };
      }
      /** Wraps several nodes in a single `<mrow>` so `<mfenced>` does not insert separators between them. */
      _wrapInRow(children) {
        return { name: "mrow", value: "", children, attributes: {} };
      }
      /**
       * Detects the closing bar of a scripted norm, the shape editors emit for
       * `‖P‖_F^2`: a script element whose base holds only the bar that matches the
       * open bar frame (`<mo>∥</mo><mi>P</mi><msubsup><mrow><mo>∥</mo></mrow>F 2`,
       * issue #43). Without this, the nested closer is invisible to the sibling
       * pass and the opener would pair with the *next* norm's opener, fencing the
       * wrong span. The frame content becomes the fence and the script attaches to
       * it: `msubsup(mfenced(P), F, 2)`.
       *
       * @returns the matching bar, or undefined when the child is not this shape.
       */
      _scriptBaseCloser(child, top) {
        if (top === void 0 || !this._isBar(top.opener))
          return void 0;
        if (!SCRIPT_ELEMENTS.has(child.name) || child.children.length === 0)
          return void 0;
        const base = child.children[0];
        const bar = base.name === "mrow" && base.children.length === 1 ? base.children[0] : base;
        if (bar.name !== "mo" || bar.value.trim() !== top.opener.value.trim())
          return void 0;
        return bar;
      }
      /** A directional opener, or a vertical bar that does not close the current frame. */
      _opensFrame(child, top) {
        if (this._isOpener(child))
          return true;
        return this._isBar(child) && !this._closesBar(child, top);
      }
      /** A directional closer matching a directional frame, or a bar closing a same-glyph bar frame. */
      _closesFrame(child, top) {
        if (top === void 0)
          return false;
        if (this._isCloser(child) && this._isOpener(top.opener))
          return true;
        return this._closesBar(child, top);
      }
      /** Whether `child` is a bar that closes `top`, i.e. `top` is a bar frame opened by the same glyph. */
      _closesBar(child, top) {
        if (top === void 0 || !this._isBar(child) || !this._isBar(top.opener))
          return false;
        return top.opener.value.trim() === child.value.trim();
      }
      _isOpener(element) {
        return element.name === "mo" && OPENERS.has(element.value.trim());
      }
      _isCloser(element) {
        return element.name === "mo" && CLOSERS.has(element.value.trim());
      }
      _isBar(element) {
        return element.name === "mo" && BARS.has(element.value.trim());
      }
    };
    OPENERS = /* @__PURE__ */ new Set(["(", "[", "{"]);
    CLOSERS = /* @__PURE__ */ new Set([")", "]", "}"]);
    BARS = /* @__PURE__ */ new Set(["|", ...doubleBarFenceGlyphs]);
    SCRIPT_ELEMENTS = /* @__PURE__ */ new Set(["msub", "msup", "msubsup"]);
    TableAnnotator = class {
      constructor(root2) {
        this._root = root2;
      }
      /** Walks the tree and stamps the wrapper flags in place. */
      normalize() {
        const stack = [{ node: this._root, insideMtable: false, wrapped: false }];
        while (stack.length > 0) {
          const frame3 = stack.pop();
          this._annotate(frame3);
          this._pushChildren(frame3, stack);
        }
      }
      _annotate({ node, insideMtable, wrapped }) {
        if (node.name === "mtable") {
          if (insideMtable)
            node.attributes["innerTable"] = "innerTable";
          else if (!wrapped)
            node.attributes["bareTable"] = "bareTable";
        }
        if (node.name === "mtr" && !insideMtable)
          node.attributes["bareRow"] = "bareRow";
      }
      _pushChildren({ node, insideMtable, wrapped }, stack) {
        var _a;
        const childInsideMtable = insideMtable || node.name === "mtable";
        const childWrapped = wrapped || node.name === "mfenced";
        const linearSystemTable = LinearSystemPattern.matches(node) ? node.children[1] : void 0;
        const children = (_a = node.children) !== null && _a !== void 0 ? _a : [];
        for (let i = 0; i < children.length; i++) {
          stack.push({
            node: children[i],
            insideMtable: childInsideMtable,
            wrapped: childWrapped || children[i] === linearSystemTable
          });
        }
      }
    };
    convertTreeToLatex = (root2) => {
      var _a, _b;
      for (const normalizer of makeTreeNormalizers(root2))
        normalizer.normalize();
      const memo = /* @__PURE__ */ new Map();
      const stack = [{ node: root2, visited: false }];
      const previousMemo = setConversionMemo(memo);
      try {
        while (stack.length > 0) {
          const frame3 = stack[stack.length - 1];
          if (!frame3.visited) {
            frame3.visited = true;
            const children = (_a = frame3.node.children) !== null && _a !== void 0 ? _a : [];
            for (let i = children.length - 1; i >= 0; i--)
              stack.push({ node: children[i], visited: false });
            continue;
          }
          stack.pop();
          memo.set(frame3.node, new MathMLElementToLatexConverterAdapter(frame3.node).toLatexConverter().convert());
        }
      } finally {
        setConversionMemo(previousMemo);
      }
      return (_b = memo.get(root2)) !== null && _b !== void 0 ? _b : "";
    };
    makeTreeNormalizers = (root2) => [
      new FenceNormalizer(root2),
      new TableAnnotator(root2)
    ];
    XmlToMathMLAdapter = class {
      constructor(elementsConvertor, errorHandler) {
        this._xml = "";
        this._elementsConvertor = elementsConvertor;
        this._errorHandler = errorHandler;
        this._xmlDOM = new DOMParser2({
          onError: (_level, message) => this._fixError(message)
        });
      }
      /**
       * Parses the given markup and returns its `<math>` elements as trees.
       *
       * @param xml - the MathML/XML markup to parse.
       * @returns one {@link MathMLElement} tree per `<math>` element found.
       */
      convert(xml) {
        this._xml = this._removeLineBreaks(xml);
        this._xml = this._removeMsWordPrefixes(this._xml);
        return this._elementsConvertor.convert(this._mathMLElements);
      }
      _fixError(errorMessage) {
        this._xml = this._errorHandler.fixError(this._xml, errorMessage);
      }
      _removeLineBreaks(xml) {
        const LINE_BREAK = /\n|\r\n|\r/g;
        return xml.replace(LINE_BREAK, "");
      }
      _removeMsWordPrefixes(xml) {
        const MS_WORD_PREFIX = /mml:/g;
        return xml.replace(MS_WORD_PREFIX, "");
      }
      get _mathMLElements() {
        let document2 = this._parse();
        if (this._errorHandler.isThereAnyErrors()) {
          this._errorHandler.cleanErrors();
          document2 = this._parse();
        }
        const elements = document2 === null || document2 === void 0 ? void 0 : document2.getElementsByTagName("math");
        return elements ? Array.from(elements) : [];
      }
      _parse() {
        try {
          return this._xmlDOM.parseFromString(this._xml, "text/xml");
        } catch (_a) {
          return void 0;
        }
      }
    };
    ErrorHandler = class {
      constructor() {
        this._errors = [];
      }
      /**
       * If the parser error is a recoverable missing-attribute-value error, records
       * it and returns the XML with the offending attribute stripped; otherwise
       * returns the XML unchanged.
       *
       * @param xml - the current (possibly malformed) XML.
       * @param errorMessage - the message reported by the parser.
       * @returns the (possibly corrected) XML.
       */
      fixError(xml, errorMessage) {
        if (!this._isMissingAttributeValueError(errorMessage))
          return xml;
        this._errors.push(errorMessage);
        return this._fixMissingAttribute(errorMessage, xml);
      }
      isThereAnyErrors() {
        return this._errors.length > 0;
      }
      cleanErrors() {
        this._errors = [];
      }
      _fixMissingAttribute(errorMessage, xml) {
        const missingAttribute = this._attributeNameFromError(errorMessage);
        if (missingAttribute)
          return xml.replace(this._matchMissingValueForAttribute(missingAttribute), "");
        while (this._mathGenericMissingValue().exec(xml)) {
          xml = xml.replace(this._mathGenericMissingValue(), "$1$3");
        }
        return xml;
      }
      // Only the "missed value" warning carries the offending attribute name. The
      // "AttValue: ' or \" expected" fatalError does not, so it falls back to the
      // generic strip above.
      _attributeNameFromError(errorMessage) {
        var _a;
        return (_a = errorMessage.match(/attribute "([^"]+)" missed value/)) === null || _a === void 0 ? void 0 : _a[1];
      }
      _matchMissingValueForAttribute(attribute) {
        return new RegExp(`(${attribute}=(?!("|')))|(${attribute}(?!("|')))`, "gm");
      }
      _mathGenericMissingValue() {
        return /(\<.* )(\w+=(?!\"|\'))(.*\>)/gm;
      }
      _isMissingAttributeValueError(errorMessage) {
        return !!errorMessage.includes("attribute") && !!errorMessage.includes("missed") || errorMessage.includes("attribute value missed") || // Since xmldom 0.9 a value-less attribute written as `attr=` is reported
        // as this fatalError instead of a recoverable warning.
        errorMessage.includes(`AttValue: ' or " expected`);
      }
    };
    ElementsToMathMLAdapter = class {
      /**
       * Builds {@link MathMLElement} trees from the given DOM elements.
       *
       * @param els - the root DOM elements to convert (e.g. the `<math>` elements).
       * @returns the corresponding internal element trees, in document order.
       */
      convert(els) {
        const result2 = [];
        const stack = [];
        for (let i = els.length - 1; i >= 0; i--)
          stack.push({ el: els[i], target: result2 });
        while (stack.length > 0) {
          const { el, target } = stack.pop();
          if (el.tagName === void 0)
            continue;
          const node = this._convertElement(el);
          target.push(node);
          if (!this._hasElementChild(el))
            continue;
          const children = Array.from(el.childNodes);
          for (let i = children.length - 1; i >= 0; i--)
            stack.push({ el: children[i], target: node.children });
        }
        return result2;
      }
      _convertElement(el) {
        return {
          name: el.tagName,
          attributes: this._convertElementAttributes(el.attributes),
          value: this._hasElementChild(el) ? "" : el.textContent || "",
          children: []
        };
      }
      _convertElementAttributes(attributes) {
        return Array.from(attributes).reduce((acc, attr) => Object.assign({ [attr.nodeName]: attr.nodeValue === attr.nodeName ? "" : attr.nodeValue }, acc), {});
      }
      _hasElementChild(el) {
        const childNodes = el.childNodes;
        return !!childNodes && childNodes.length !== 0 && this._isThereAnyNoTextNode(childNodes);
      }
      _isThereAnyNoTextNode(children) {
        return Array.from(children).some((child) => child.nodeName !== "#text");
      }
    };
    makeToMathElementsConverter = () => {
      const elementsToMathMLAdapter = new ElementsToMathMLAdapter();
      const errorHandler = new ErrorHandler();
      return new XmlToMathMLAdapter(elementsToMathMLAdapter, errorHandler);
    };
    MathMLToLaTeX = class {
      /**
       * Converts a MathML string to its LaTeX representation.
       *
       * @param mathml - the MathML markup to convert.
       * @returns the equivalent LaTeX string (trimmed).
       */
      static convert(mathml) {
        const mathmlElements = makeToMathElementsConverter().convert(mathml);
        return mathmlElements.map((mathMLElement) => convertTreeToLatex(mathMLElement)).join("").trim();
      }
    };
  }
});

// convert/template/src/js/media-session.js
var media_session_exports = {};
__export(media_session_exports, {
  initMediaSessionControls: () => initMediaSessionControls
});
function initMediaSessionControls() {
  try {
    initMediaSession();
  } catch (error2) {
    console.warn("Media Session controls unavailable.", error2);
  }
}
function initMediaSession() {
  if (!("mediaSession" in navigator)) return;
  setMediaActionHandler("play", () => {
    if (speechAvailable()) playSpeech();
    else playReaderAudio();
  });
  setMediaActionHandler("pause", () => {
    if (speechAvailable()) {
      pauseSpeech();
      return;
    }
    cancelSoundPause();
    endNotePause();
    getReaderAudio2()?.pause();
  });
  let speechMode, trackedAudio;
  const syncPlaybackState = () => {
    const speech = speechAvailable();
    if (speech !== speechMode) {
      speechMode = speech;
      setMediaActionHandler("nexttrack", speech ? null : () => navigateSpine(1));
      setMediaActionHandler("previoustrack", speech ? null : () => navigateSpine(-1));
    }
    if (!speech && pausedForSound()) return;
    try {
      const audio2 = getReaderAudio2();
      navigator.mediaSession.playbackState = speech ? speechPlaying() ? "playing" : "paused" : audio2 ? audio2.paused || audio2.ended ? "paused" : "playing" : "none";
    } catch {
    }
  };
  const trackPageAudio = () => {
    const audio2 = getReaderAudio2();
    if (trackedAudio !== audio2) {
      for (const event of ["play", "pause", "ended"]) {
        trackedAudio?.removeEventListener(event, syncPlaybackState);
        audio2?.addEventListener(event, syncPlaybackState);
      }
      trackedAudio = audio2;
    }
    syncPlaybackState();
  };
  document.addEventListener("webbook:speechstatechange", syncPlaybackState);
  document.addEventListener("webbook:pagechange", trackPageAudio);
  trackPageAudio();
}
function setMediaActionHandler(action, handler) {
  try {
    navigator.mediaSession.setActionHandler(action, handler);
  } catch {
  }
}
function getReaderAudio2() {
  return pageAudio();
}
function hasUsableAudio2(audio2 = getReaderAudio2()) {
  return Boolean(audio2 && (audio2.getAttribute("src") || audio2.currentSrc || audio2.querySelector("source[src]")));
}
function playReaderAudio() {
  const audio2 = getReaderAudio2();
  if (!hasUsableAudio2(audio2)) return false;
  const playPromise = audio2.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {
    });
  }
  return true;
}
function navigateSpine(delta) {
  const rel = delta > 0 ? "next" : "prev";
  const link = document.querySelector(`#webbook-spine-nav a[rel=${rel}][href]`);
  if (!link) return false;
  const audio2 = getReaderAudio2();
  if (delta > 0 && audio2 && !audio2.paused && !audio2.ended) {
    requestAutoplayForForwardSpineLink(link);
  } else {
    clearAutoplayRequest();
  }
  link.click();
  return true;
}
var init_media_session = __esm({
  "convert/template/src/js/media-session.js"() {
    "use strict";
    init_autoplay();
    init_dom_utils();
    init_structure_sounds();
    init_notes_in_place();
    init_speech_player();
  }
});

// convert/template/src/js/bootstrap-policy.js
var uiKey = (root2) => "webbook-ui:" + root2;
var validVersion = (value) => typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(value);
function validateManifest(data, { contract, channel, local }) {
  if (!data || data.contract !== contract) throw new Error("Wrong UI contract");
  if (data.useLocal === true) return local;
  if (data.protocol !== void 0 && data.protocol !== 1) throw new Error("Incompatible offline protocol");
  if (!validVersion(data.version) || data.minBootstrap !== 1) throw new Error("Incompatible release");
  const base = new URL(data.version + "/", channel);
  const file = (value, fallback) => {
    if (typeof (value || fallback) !== "string") throw new Error("Missing release file");
    const url = new URL(value || fallback, channel);
    if (url.origin !== base.origin || !url.href.startsWith(base.href) || /[\\\u0000]|(?:^|\/)\.\.(?:\/|$)/.test(decodeURIComponent(url.pathname)) || url.search || url.hash) throw new Error("Invalid release path");
    return url.href;
  };
  return { contract, channel: new URL(channel).href, version: data.version, script: file(data.script), stylesheet: file(data.stylesheet), inventory: file(data.inventory, `${data.version}/ui-files.json`), worker: data.worker ? file(data.worker) : null, protocol: 1, integrity: data.integrity };
}
function releaseSelection(version, options) {
  return validateManifest({ contract: options.contract, minBootstrap: 1, version, script: `${version}/main.js`, stylesheet: `${version}/style.css`, worker: `${version}/offline-worker.js` }, options);
}
var sri = (hex) => "sha256-" + btoa(String.fromCharCode(...hex.match(/../g).map((byte) => parseInt(byte, 16))));
function verifyInventory(selection, inventory) {
  if (inventory?.version !== 1 || inventory.contract !== selection.contract || !Array.isArray(inventory.files)) throw new Error("Missing compatible release inventory");
  const base = new URL(selection.version + "/", selection.channel), files = /* @__PURE__ */ new Map();
  for (const file of inventory.files) {
    const url = new URL(file.href || file.url, base);
    if (url.origin !== base.origin || !url.href.startsWith(base.href) || url.search || url.hash || /[\\\u0000]|(?:^|\/)\.\.(?:\/|$)/.test(decodeURIComponent(url.pathname)) || !/^[a-f0-9]{64}$/.test(file.sha256 || "") || files.has(url.href)) throw new Error("Invalid release integrity inventory");
    files.set(url.href, file.sha256);
  }
  const integrity = {};
  for (const name of ["script", "stylesheet"]) {
    const hash = files.get(selection[name]);
    if (!hash) throw new Error("Release integrity is missing for " + name);
    integrity[name] = sri(hash);
    if (selection.integrity?.[name] && selection.integrity[name] !== integrity[name]) throw new Error("Conflicting release integrity");
  }
  if (selection.worker && !files.has(selection.worker)) throw new Error("Worker integrity is missing");
  return { ...selection, integrity };
}

// convert/template/src/js/settings-transfer.js
init_settings_sections();

// convert/template/src/js/settings-file.js
init_keyboard_shortcuts();
var oneOf = (...values) => (value) => values.includes(value);
var boolean = oneOf("true", "false");
var color = (value) => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
var percent = (value) => typeof value === "string" && /^(?:[5-9][0-9]|1[0-9]{2}|200)$/.test(value) && Number(value) % 5 === 0;
function shortcutMap(value) {
  if (typeof value !== "string") return false;
  try {
    const map = JSON.parse(value);
    if (!isObject(map) || map.version !== 1 || !isObject(map.bindings)) return false;
    return Object.entries(map.bindings).every(([id, keys]) => /^[a-z][a-z0-9-]*$/.test(id) && Array.isArray(keys) && keys.every((key) => normalizeKeySpec(key) && !shortcutRejection(key, id)));
  } catch {
    return false;
  }
}
var SETTINGS_DEFINITIONS = Object.freeze({
  "webbook-colors": oneOf("", "auto", "light", "dark", "white", "black", "cream", "sepia", "gray", "blue", "custom"),
  "webbook-colors-text": color,
  "webbook-colors-background": color,
  "webbook-colors-text-auto": boolean,
  "webbook-highlight-auto": boolean,
  "webbook-highlight-color": color,
  "webbook-highlight-style": oneOf("background", "underline", "both"),
  "webbook-image-background": oneOf("white"),
  "webbook-font-family": oneOf("system-ui", "sans-serif", "serif", "luciole"),
  "webbook-font-size": percent,
  "webbook-line-height": oneOf("", "1.8", "2"),
  "webbook-letter-spacing": oneOf("", "wider", "widest"),
  "webbook-word-spacing": oneOf("", "wider", "widest"),
  "webbook-line-length": oneOf("narrow", "medium", "wide"),
  "webbook-writing-mode": oneOf("horizontal"),
  "webbook-copy-math-format": oneOf("latex", "mathml"),
  "webbook-dialog-backdrop-blur": boolean,
  "webbook-toolbar-auto-hide": boolean,
  "webbook-rate": percent,
  "webbook-caption-mode": boolean,
  "webbook-skip-pagebreak": boolean,
  "webbook-skip-footnote": boolean,
  "webbook-skip-sidebar": boolean,
  "webbook-spoken-objects": oneOf("describe", "name", "skip"),
  "webbook-sound-headings": boolean,
  "webbook-sound-notes": boolean,
  "webbook-sound-lists-tables": boolean,
  "webbook-note-references": oneOf("button", "pause", "follow"),
  "webbook-note-auto-return": boolean,
  "webbook-note-wait-sound": boolean,
  "webbook-contents-speech": boolean,
  "webbook-contents-autoplay": boolean,
  "webbook-resume-enabled": boolean,
  "webbook-keyboard-shortcuts": boolean,
  "webbook-keyboard-shortcut-map": shortcutMap,
  "webbook-agent-tools": boolean,
  "webbook-time-display": oneOf("elapsed", "chapter", "book"),
  "webbook-toc-depth": oneOf("1", "2", "3", "all"),
  // Compatibility with the first-paint script and the former Appearance control.
  "webbook-appearance": oneOf("auto", "light", "dark"),
  "webbook-appearance-migrated": oneOf("true")
});
function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function validateSettingsFile(file) {
  if (!isObject(file) || file.format !== "webbook-settings") throw new Error("This is not a reader settings file.");
  if (typeof file.version === "number" && file.version > 1) throw new Error("This settings file needs a newer reader (version " + file.version + ").");
  if (file.version !== 1) throw new Error("This settings file version is not supported.");
  if (!isObject(file.settings)) throw new Error("The settings file must contain a settings object.");
  const settings = {};
  for (const [key, value] of Object.entries(file.settings)) {
    if (!Object.hasOwn(SETTINGS_DEFINITIONS, key)) continue;
    if (value !== null && !SETTINGS_DEFINITIONS[key](value)) throw new Error(`Invalid value for ${key}.`);
    settings[key] = value;
  }
  return settings;
}
function exportSettings(storage = localStorage, now = /* @__PURE__ */ new Date()) {
  const settings = Object.fromEntries(Object.entries(SETTINGS_DEFINITIONS).map(([key, valid]) => {
    const value = storage.getItem(key);
    return [key, value !== null && valid(value) ? value : null];
  }));
  const file = { format: "webbook-settings", version: 1, exported: now.toISOString(), settings };
  validateSettingsFile(file);
  return file;
}
function writeSettings(settings, storage) {
  const previous = Object.fromEntries(Object.keys(settings).map((key) => [key, storage.getItem(key)]));
  const write = (key, value) => value === null ? storage.removeItem(key) : storage.setItem(key, value);
  try {
    for (const [key, value] of Object.entries(settings)) write(key, value);
  } catch {
    for (const [key, value] of Object.entries(previous)) {
      try {
        write(key, value);
      } catch {
      }
    }
    throw new Error("Browser storage is unavailable. Settings could not be saved.");
  }
}
var DERIVED_KEYS = ["webbook-page-colors"];
function removeDerived(storage) {
  for (const key of DERIVED_KEYS) {
    try {
      storage.removeItem(key);
    } catch {
    }
  }
}
function importSettings(file, storage = localStorage) {
  const settings = validateSettingsFile(file);
  writeSettings(settings, storage);
  removeDerived(storage);
}
function resetSettings(storage = localStorage) {
  const appearance = [];
  for (let i = 0; i < storage.length; i++) if (storage.key(i)?.startsWith("webbook-appearance:")) appearance.push(storage.key(i));
  writeSettings(Object.fromEntries([...Object.keys(SETTINGS_DEFINITIONS), ...appearance].map((key) => [key, null])), storage);
  removeDerived(storage);
}

// convert/template/src/js/settings-transfer.js
init_reader_actions();
init_dom_utils();
init_continue_playing();
init_narration_position();
init_reading_axis();
var RETURN_KEY = "webbook-settings-return";
var READING_BLOCKS = "h1, h2, h3, h4, h5, h6, p, li, blockquote, td, th, figcaption, dt, dd";
function readingBlocks() {
  return Array.from(document.querySelector("main")?.querySelectorAll(READING_BLOCKS) ?? []);
}
function initSettingsTransfer() {
  if (!settingsSection("all") || document.getElementById("webbook-settings-transfer")) return;
  const group = document.createElement("div");
  group.id = "webbook-settings-transfer";
  const status3 = document.createElement("p");
  status3.id = "webbook-settings-result";
  const report = (message) => {
    status3.textContent = message;
    announceReaderAction(message, { show: !status3.getClientRects().length });
  };
  const button2 = (id, label, run) => {
    const element = document.createElement("button");
    element.id = id;
    element.type = "button";
    element.textContent = label;
    element.addEventListener("click", run);
    return element;
  };
  const exportButton = button2("webbook-settings-export", "Export settings", () => {
    try {
      const blob = new Blob([JSON.stringify(exportSettings(), null, 2) + "\n"], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "webbook-settings.json";
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1e3);
      report("Settings exported");
    } catch (error2) {
      report(`Settings not exported. ${error2.message}`);
    }
  });
  const picker = document.createElement("input");
  picker.type = "file";
  picker.accept = "application/json,.json";
  picker.hidden = true;
  picker.id = "webbook-settings-file";
  const importButton = button2("webbook-settings-import", "Import settings", () => {
    picker.value = "";
    picker.click();
  });
  picker.addEventListener("change", async () => {
    const file = picker.files?.[0];
    if (!file) return;
    try {
      if (file.size > 1024 * 1024) throw new Error("Choose a settings file smaller than 1 MB.");
      let data;
      try {
        data = JSON.parse(await file.text());
      } catch {
        throw new Error("The file is not valid JSON.");
      }
      validateSettingsFile(data);
      const reload2 = prepareReload("Settings imported", importButton.id);
      importSettings(data);
      reload2();
    } catch (error2) {
      clearReturnState();
      report(`Settings not imported. ${error2.message}`);
    }
  });
  const confirmation = document.createElement("div");
  confirmation.id = "webbook-settings-reset-confirmation";
  confirmation.className = "webbook-confirmation";
  confirmation.hidden = true;
  confirmation.setAttribute("role", "group");
  confirmation.setAttribute("aria-labelledby", "webbook-settings-reset-question");
  const question = document.createElement("p");
  question.id = "webbook-settings-reset-question";
  question.textContent = "Reset all settings? Your reading positions will be kept.";
  const resetButton = button2("webbook-settings-reset", "Reset all settings", () => {
    document.getElementById("webbook-settings").showPopover?.();
    confirmation.hidden = false;
    resetButton.setAttribute("aria-expanded", "true");
    cancel.focus();
    announceReaderAction(question.textContent, { show: false });
  });
  resetButton.setAttribute("aria-controls", confirmation.id);
  resetButton.setAttribute("aria-expanded", "false");
  const confirm = button2("webbook-settings-reset-confirm", "Yes, reset all settings", () => {
    try {
      const reload2 = prepareReload("All settings reset", resetButton.id);
      resetSettings();
      reload2();
    } catch (error2) {
      clearReturnState();
      report(`Settings not reset. ${error2.message}`);
    }
  });
  const cancel = button2("webbook-settings-reset-cancel", "Cancel", () => {
    confirmation.hidden = true;
    resetButton.setAttribute("aria-expanded", "false");
    resetButton.focus();
  });
  confirmation.append(question, cancel, confirm);
  group.append(exportButton, importButton, picker, resetButton, confirmation, status3);
  appendSetting("all", group);
  for (const [id, label, control] of [
    ["export-settings", "Export settings", exportButton],
    ["import-settings", "Import settings", importButton],
    ["reset-settings", "Reset all settings", resetButton]
  ]) {
    registerAction({ id, label, group: "Settings", run: () => control.click() });
  }
  restoreAfterReload(report);
}
function prepareReload(message, focusId, panelId = "webbook-settings") {
  const audio2 = pageAudio();
  const panel = document.getElementById(panelId);
  const blocks = readingBlocks();
  const blockIndex = blocks.findIndex((element) => element.getClientRects().length && readingEnd(element.getBoundingClientRect()) > readingLine());
  const block = blocks[blockIndex]?.getBoundingClientRect();
  const state = {
    url: location.href,
    scrollY: readingScroll(),
    audioTime: audio2?.currentTime ?? 0,
    blockIndex,
    blockOffset: block ? readingStart(block) - readingLine() : 0,
    playing: Boolean(audio2 && !audio2.paused),
    panelId,
    panelScroll: panel.scrollTop,
    message,
    focusId
  };
  sessionStorage.setItem(RETURN_KEY, JSON.stringify(state));
  return () => location.reload();
}
function clearReturnState() {
  try {
    sessionStorage.removeItem(RETURN_KEY);
  } catch {
  }
}
function restoreAfterReload(report) {
  let state;
  try {
    state = JSON.parse(sessionStorage.getItem(RETURN_KEY));
    sessionStorage.removeItem(RETURN_KEY);
  } catch {
    return;
  }
  if (!state || state.url !== location.href) return;
  const restore = () => {
    const audio2 = pageAudio();
    const seek = () => {
      if (audio2) audio2.currentTime = state.audioTime;
      if (audio2 && state.playing) playOrOfferToContinue(audio2);
    };
    if (audio2 && audio2.readyState < 1) audio2.addEventListener("loadedmetadata", seek, { once: true });
    else seek();
    const block = readingBlocks()[state.blockIndex];
    const top = block?.getClientRects().length ? readingScroll() + readingStart(block.getBoundingClientRect()) - readingLine() - state.blockOffset : state.scrollY;
    scrollToReading(top);
    const panel = document.getElementById(state.panelId || "webbook-settings");
    const refocus = () => {
      document.getElementById(state.focusId)?.focus({ preventScroll: true });
      panel.scrollTop = state.panelScroll;
    };
    panel.addEventListener("toggle", () => setTimeout(refocus), { once: true });
    panel.showPopover?.();
    refocus();
    report(state.message);
  };
  const afterPlayer = () => {
    const audio2 = pageAudio();
    const track = audio2?.querySelector("track");
    const hasSource = audio2 && (audio2.getAttribute("src") || audio2.querySelector("source[src]"));
    const settled = () => window.requestAnimationFrame(() => window.requestAnimationFrame(restore));
    if (hasSource && track && track.readyState < 2) {
      const ready = () => {
        document.removeEventListener("webbook:playerready", ready);
        track.removeEventListener("error", ready);
        settled();
      };
      document.addEventListener("webbook:playerready", ready, { once: true });
      track.addEventListener("error", ready, { once: true });
    } else settled();
  };
  if (document.readyState === "complete") afterPlayer();
  else window.addEventListener("load", afterPlayer, { once: true });
}

// convert/template/src/js/reader-updates.js
init_reader_actions();
function runningReader() {
  const status3 = window.webbookUIStatus;
  if (status3?.version) return `This page uses reader release ${status3.version}, from the update service.`;
  if (status3?.reason) return `This page uses the book's own reader, because ${status3.reason}.`;
  return "";
}
function initReaderUpdates() {
  const panel = document.querySelector("#webbook-info .webbook-info-body");
  if (!panel || document.getElementById("webbook-reader-updates")) return;
  const key = uiKey(new URL("./", location.href).href);
  let override = null;
  try {
    override = sessionStorage.getItem(key + ":override");
  } catch {
  }
  const section = document.createElement("section");
  section.id = "webbook-reader-updates";
  const heading = document.createElement("h3");
  heading.textContent = "Reader updates";
  const status3 = document.createElement("p");
  status3.id = "webbook-reader-updates-state";
  const channel = document.querySelector('meta[name="webbook-ui-channel"]')?.content;
  const [state, detail] = !channel ? ["Off", "This book keeps the reader it was converted with; it doesn't get updates."] : override === "local" ? ["Off for this tab", "Turned off by ?webbook-ui=local in the address, so this tab uses the reader the book was converted with. A new tab gets updates again."] : override?.startsWith("release:") ? ["On, pinned for this tab", `This tab is pinned to reader release ${override.slice(8)}.`] : override === "remote" ? ["On", `This tab checks for a new reader on every page load. ${runningReader()}`.trim()] : ["On", runningReader()];
  status3.textContent = state;
  const more = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = "Which reader this page uses";
  const explanation = document.createElement("p");
  explanation.id = "webbook-reader-updates-detail";
  explanation.textContent = detail;
  more.append(summary, explanation);
  more.hidden = !detail;
  const restore = document.createElement("button");
  restore.type = "button";
  restore.id = "webbook-reader-updates-auto";
  restore.textContent = "Return to automatic updates";
  restore.hidden = !override || !channel;
  restore.addEventListener("click", () => {
    try {
      const reload2 = prepareReload("Automatic reader updates restored", heading.id, "webbook-info");
      const url = new URL(location.href);
      url.searchParams.set("webbook-ui", "auto");
      history.replaceState(history.state, "", url);
      reload2();
    } catch {
      clearReturnState();
      announceReaderAction("Reader updates could not be changed. Try adding ?webbook-ui=auto to this book\u2019s address.");
    }
  });
  heading.id = "webbook-reader-updates-heading";
  heading.tabIndex = -1;
  section.setAttribute("aria-labelledby", heading.id);
  section.append(heading, status3, more, restore);
  const offline = panel.querySelector("#webbook-offline");
  if (offline) offline.after(section);
  else panel.append(section);
  registerAction({ id: "automatic-reader-updates", label: "Return to automatic reader updates", group: "Reader updates", isAvailable: () => !restore.hidden, run: () => restore.click() });
}

// convert/template/src/js/main.js
init_reader_shell();

// convert/template/src/js/offline-resources.js
var OFFLINE_PROTOCOL = 1;
var LIMITS = { files: 2e4, bytes: 10 * 1024 ** 3, discoveryBytes: 128 * 1024 ** 2 };
function bookRoot(href = location.href) {
  return new URL("./", href).href;
}
function resourceURL(href, base, root2, { link = false } = {}) {
  if (!href || href.startsWith("#") || /^(?:data|blob|mailto|tel|javascript):/i.test(href)) return null;
  const url = new URL(href, base), scope = new URL(root2);
  if (!/^https?:$/.test(url.protocol) || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname) || /(?:^|\/)\.\.(?:\/|$)|[\\\u0000]/.test(decodeURIComponent(url.pathname))) {
    if (link) return null;
    throw new Error("An essential resource is outside this book: " + url.href);
  }
  url.hash = "";
  if (url.pathname.endsWith("/")) url.pathname += "index.html";
  if (/\.html?$/i.test(url.pathname)) url.search = "";
  return url.href;
}
var unescapeCSS = (value) => value.replace(
  /\\(?:([\da-f]{1,6})\s?|\r\n|[\n\r\f]|(.))/gi,
  (_, hex, char) => hex ? String.fromCodePoint(Math.min(parseInt(hex, 16) || 65533, 1114111)) : char || ""
);
function cssReferences(text, onImport = () => {
}) {
  const urls = [];
  let i = 0, importing = false;
  const space = () => {
    while (i < text.length) {
      if (/\s/.test(text[i])) i++;
      else if (text.slice(i, i + 2) === "/*") {
        const end = text.indexOf("*/", i + 2);
        i = end < 0 ? text.length : end + 2;
      } else break;
    }
  };
  const quoted = () => {
    const quote = text[i++];
    let value = "";
    while (i < text.length) {
      const c = text[i++];
      if (c === quote) break;
      value += c;
      if (c === "\\" && i < text.length) value += text[i++];
    }
    return unescapeCSS(value);
  };
  while (i < text.length) {
    space();
    if (text[i] === '"' || text[i] === "'") {
      quoted();
      continue;
    }
    if (text.slice(i, i + 7).toLowerCase() === "@import" && !/[\w-]/.test(text[i + 7] || "")) {
      i += 7;
      importing = true;
      space();
      if (text[i] === '"' || text[i] === "'") {
        const value = quoted();
        urls.push(value);
        onImport(value);
        importing = false;
        continue;
      }
    }
    const imageSet = text.slice(i).match(/^(?:-webkit-)?image-set\s*\(/i);
    if (imageSet && !/[\w-]/.test(text[i - 1] || "")) {
      i += imageSet[0].length;
      const start = i;
      let depth2 = 1, candidate = true;
      while (i < text.length && depth2) {
        space();
        if (text[i] === '"' || text[i] === "'") {
          const value = quoted();
          if (depth2 === 1 && candidate) {
            urls.push(value);
            candidate = false;
          }
          continue;
        }
        const c = text[i++];
        if (c === "(") depth2++;
        else if (c === ")") depth2--;
        else if (c === "," && depth2 === 1) candidate = true;
      }
      urls.push(...cssReferences(text.slice(start, i - 1)));
      continue;
    }
    if (text.slice(i, i + 3).toLowerCase() === "url" && !/[\w-]/.test(text[i - 1] || "")) {
      const start = i;
      i += 3;
      space();
      if (text[i] !== "(") {
        i = start + 1;
        continue;
      }
      i++;
      space();
      let value = "";
      if (text[i] === '"' || text[i] === "'") value = quoted();
      else {
        while (i < text.length && text[i] !== ")") {
          const c = text[i++];
          value += c;
          if (c === "\\" && i < text.length) value += text[i++];
        }
        value = unescapeCSS(value.trim());
      }
      urls.push(value);
      if (importing) {
        onImport(value);
        importing = false;
      }
      while (i < text.length && text[i] !== ")") i++;
      i++;
      continue;
    }
    i++;
  }
  return urls;
}
function srcsetReferences(text) {
  const urls = [];
  let i = 0;
  while (i < text.length) {
    while (/[\s,]/.test(text[i] || "") && i < text.length) i++;
    let url = "";
    while (i < text.length && !/\s/.test(text[i])) url += text[i++];
    if (!url) break;
    if (url.endsWith(",")) {
      urls.push(url.replace(/,+$/, ""));
      continue;
    }
    urls.push(url);
    let depth2 = 0;
    while (i < text.length) {
      const c = text[i++];
      if (c === "(") depth2++;
      if (c === ")") depth2--;
      if (c === "," && !depth2) break;
    }
  }
  return urls;
}
function kindFor(url) {
  const name = new URL(url).pathname.toLowerCase();
  if (/\.html?$/.test(name)) return "html";
  if (/\.css$/.test(name)) return "css";
  if (/\.json$/.test(name)) return "json";
  if (/\.(?:m?js)$/.test(name)) return "script";
  if (/\.vtt$/.test(name)) return "track";
  return "asset";
}
function validators(headers) {
  const length = headers.get("content-length");
  return { etag: headers.get("etag") || "", modified: headers.get("last-modified") || "", size: length !== null && /^\d+$/.test(length) ? Number(length) : null, type: headers.get("content-type") || "" };
}
async function sha256(bytes) {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), (b) => b.toString(16).padStart(2, "0")).join("");
}
function workerScriptURL(root2, remote) {
  const script = new URL("sw.js", root2);
  if (remote) {
    const channel = new URL(remote.channel), worker = new URL(remote.worker, channel);
    if (!(channel.protocol === "https:" || channel.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(channel.hostname)) || /(?:^|\/)\.\.(?:\/|$)|[\\\u0000]/.test(decodeURIComponent(worker.pathname)) || !channel.pathname.endsWith("/") || worker.origin !== channel.origin || !worker.pathname.startsWith(channel.pathname) || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,99}\/offline-worker\.js$/.test(worker.pathname.slice(channel.pathname.length)) || worker.search || worker.hash) throw new Error("Invalid offline worker release.");
    script.searchParams.set("webbook-channel", channel.href);
    script.searchParams.set("webbook-worker", worker.href);
  }
  return script.href;
}

// convert/template/src/js/offline-discovery.js
async function discoverBook(root2, { signal, onProgress = () => {
}, current = location.href } = {}) {
  const entries = /* @__PURE__ */ new Map();
  let discoveryBytes = 0;
  const add = (href, base = root2, options = {}) => {
    const url = resourceURL(href, base, root2, options);
    if (!url) return null;
    if (!entries.has(url)) {
      if (entries.size >= LIMITS.files) throw new Error("This book has too many files to save.");
      entries.set(url, { url, kind: options.kind || kindFor(url), optional: Boolean(options.optional), size: null, etag: "", modified: "" });
    } else if (!options.optional) entries.get(url).optional = false;
    return entries.get(url);
  };
  add("index.html");
  add(current);
  add("search-data.json", root2, { optional: true });
  add("audio-map.json", root2, { optional: true });
  const inventoryEntry = add("src/ui-files.json");
  add("sw.js", root2, { kind: "script" });
  const addCSS = (text, base) => {
    const imports = /* @__PURE__ */ new Set(), resources = cssReferences(text, (href) => imports.add(href));
    for (const href of resources) add(href, base, { kind: imports.has(href) ? "css" : void 0 });
  };
  const get = async (entry, method = "GET") => {
    const timer = AbortSignal.timeout(3e4), combined = AbortSignal.any([signal, timer].filter(Boolean));
    const response = await fetch(entry.url, { method, signal: combined, cache: "no-store", credentials: "same-origin", redirect: "error", headers: { "X-Webbook-Offline-Network": "1" } });
    if (response.status === 404 && entry.optional) {
      entries.delete(entry.url);
      return null;
    }
    if (response.status !== 200 || response.type === "opaque") throw new Error(`Couldn't read ${new URL(entry.url).pathname} (${response.status}).`);
    return response;
  };
  const read = async (entry) => {
    const response = await get(entry);
    if (!response) return null;
    Object.assign(entry, validators(response.headers));
    entry.body = await response.blob();
    entry.size = entry.body.size;
    discoveryBytes += entry.size;
    if (discoveryBytes > LIMITS.discoveryBytes) throw new Error("This book is too large to inspect safely.");
    entry.digest = await sha256(await entry.body.arrayBuffer());
    return entry.body.text();
  };
  const inventoryText = await read(inventoryEntry), inventory = JSON.parse(inventoryText);
  const contract = Number(document.documentElement.dataset.webbookContract);
  if (inventory.version !== 1 || inventory.contract !== contract || !Array.isArray(inventory.files) || !/^[a-f0-9]{64}$/.test(inventory.revision || "")) throw new Error("The reader file list is missing or incompatible. Update the complete reader package.");
  for (const file of inventory.files) {
    if (typeof file.href !== "string" || !file.href.startsWith("src/") || !/^[a-f0-9]{64}$/.test(file.sha256) || !Number.isSafeInteger(file.bytes) || file.bytes < 0) throw new Error("The reader file list is invalid.");
    const entry = add(file.href);
    Object.assign(entry, { sha256: file.sha256, size: file.bytes });
  }
  for (; ; ) {
    const entry = Array.from(entries.values()).find((item) => !item.scanned && ["html", "css", "json"].includes(item.kind) && item.url !== new URL("src/reader-shell.html", root2).href);
    if (!entry) break;
    entry.scanned = true;
    onProgress(entries.size);
    const text = entry.body ? await entry.body.text() : await read(entry);
    if (text === null) continue;
    if (entry.kind === "html") {
      const doc = new DOMParser().parseFromString(text, "text/html");
      const base = doc.querySelector("base[href]")?.getAttribute("href");
      const baseURL = base ? resourceURL(base, entry.url, root2) : entry.url;
      for (const node of doc.querySelectorAll("a[href]")) {
        const href = node.getAttribute("href"), candidate = resourceURL(href, baseURL, root2, { link: true });
        if (candidate && kindFor(candidate) === "html") add(candidate);
      }
      for (const node of doc.querySelectorAll('link[rel~="stylesheet"][href], link[rel~="icon"][href], link[rel~="preload"][href], script[src], img[src], source[src], audio[src], video[src], track[src], input[type=image][src], object[data], embed[src], iframe[src], image, use')) {
        const href = node.getAttribute("src") || node.getAttribute("href") || node.getAttribute("xlink:href") || node.getAttribute("data");
        add(href, baseURL, { kind: node.localName === "link" && node.relList.contains("stylesheet") ? "css" : node.localName === "script" ? "script" : void 0 });
      }
      for (const node of doc.querySelectorAll("[poster]")) add(node.getAttribute("poster"), baseURL);
      for (const node of doc.querySelectorAll("[srcset]")) for (const href of srcsetReferences(node.getAttribute("srcset"))) add(href, baseURL);
      for (const node of doc.querySelectorAll("style, [style]")) addCSS(node.localName === "style" ? node.textContent : node.getAttribute("style") || "", baseURL);
    } else if (entry.kind === "css") {
      addCSS(text, entry.url);
    } else if (entry !== inventoryEntry) {
      const data = JSON.parse(text);
      for (const page2 of Array.isArray(data?.pages) ? data.pages : []) {
        if (page2?.href) add(page2.href);
        if (page2?.audio) add(page2.audio);
      }
    }
  }
  const remaining = Array.from(entries.values()).filter((entry) => !entry.body);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(4, remaining.length) }, async () => {
    while (next < remaining.length) {
      const entry = remaining[next++];
      try {
        const response = await get(entry, "HEAD");
        if (response) Object.assign(entry, validators(response.headers));
      } catch (error2) {
        if (signal?.aborted) throw error2;
        entry.size = entry.size ?? null;
      }
      onProgress(entries.size);
    }
  }));
  const files = Array.from(entries.values()).sort((a, b) => a.url.localeCompare(b.url));
  const bytes = files.reduce((sum, file) => sum + (file.size || 0), 0);
  if (bytes > LIMITS.bytes) throw new Error("This book exceeds the offline storage limit.");
  return {
    files,
    bytes,
    sizeKnown: files.every((file) => file.size !== null && file.size !== void 0),
    ui: { contract, localRevision: inventory.revision, protocol: 1 }
  };
}
function compareInventory(saved, fresh) {
  const old = new Map(saved.files.map((file) => [file.url, file]));
  let changed = old.size !== fresh.files.length, reliable = true;
  for (const file of fresh.files) {
    const previous = old.get(file.url);
    if (!previous) {
      changed = true;
      continue;
    }
    const digest = file.digest || file.sha256, oldDigest = previous.digest || previous.sha256;
    if (digest && oldDigest) {
      if (digest !== oldDigest) changed = true;
    } else if (file.etag && previous.etag && !file.etag.startsWith("W/") && !previous.etag.startsWith("W/")) {
      if (file.etag !== previous.etag) changed = true;
    } else {
      reliable = false;
      if (file.modified && previous.modified && file.modified !== previous.modified || file.size !== null && file.size !== void 0 && previous.size !== null && previous.size !== void 0 && file.size !== previous.size) changed = true;
    }
  }
  return { changed, reliable };
}
function includeRemoteRelease(list2, root2, remote) {
  if (!remote || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(remote.version)) throw new Error("Invalid UI release.");
  const base = new URL(remote.version + "/", remote.channel);
  workerScriptURL(root2, { channel: remote.channel, worker: new URL("offline-worker.js", base).href });
  if (remote.inventory?.version !== 1 || remote.inventory.contract !== list2.ui.contract || !Array.isArray(remote.inventory.files)) throw new Error("Incompatible remote UI inventory.");
  const entries = remote.inventory.files.map((file) => {
    const url = new URL(file.href, base);
    if (!url.href.startsWith(base.href) || /(?:^|\/)\.\.(?:\/|$)|[\\\u0000]/.test(decodeURIComponent(url.pathname)) || url.search || url.hash || !/^[a-f0-9]{64}$/.test(file.sha256) || !Number.isSafeInteger(file.bytes) || file.bytes < 0) throw new Error("Invalid remote UI inventory.");
    return { url: url.href, kind: kindFor(url.href), size: file.bytes, sha256: file.sha256 };
  });
  for (const required of ["main.js", "style.css", "offline-worker.js"]) if (!entries.some((file) => file.url === new URL(required, base).href)) throw new Error("The remote UI release is incomplete.");
  const unique = new Map(list2.files.map((file) => [file.url, file]));
  for (const file of entries) unique.set(file.url, file);
  if (unique.size > LIMITS.files || list2.bytes + entries.reduce((sum, file) => sum + file.size, 0) > LIMITS.bytes) throw new Error("The offline release is too large.");
  return {
    ...list2,
    files: Array.from(unique.values()),
    bytes: list2.bytes + entries.reduce((sum, file) => sum + file.size, 0),
    ui: { ...list2.ui, remote: { channel: new URL(remote.channel).href, version: remote.version, files: entries } }
  };
}

// convert/template/src/js/offline.js
init_reader_actions();

// convert/template/src/js/offline-connectivity.js
async function bookServerReachable(url, fetcher = fetch) {
  const controller2 = new AbortController();
  const timer = setTimeout(() => controller2.abort(), 5e3);
  const options = { cache: "no-store", headers: { "X-Webbook-Offline-Network": "1" }, signal: controller2.signal };
  try {
    let response = await fetcher(url, { ...options, method: "HEAD" });
    if ([405, 501].includes(response.status)) {
      response = await fetcher(url, { ...options, method: "GET" });
      await response.body?.cancel();
    }
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

// convert/template/src/js/remote-ui.js
async function includeSelectedUI(root2, list2, { initial = false, signal } = {}) {
  if (initial && window.webbookUI?.local) return { ...list2, ui: { ...list2.ui, localOnly: true } };
  let selected = initial ? window.webbookUI : null;
  let explicitLocal = false;
  try {
    explicitLocal = localStorage.getItem("webbook-ui:" + root2 + ":override") === "local";
  } catch {
  }
  const index = list2.files.find((file) => file.url === new URL("index.html", root2).href);
  const html = index?.body && await index.body.text();
  const channelValue = html && new DOMParser().parseFromString(html, "text/html").querySelector('meta[name="webbook-ui-channel"]')?.content;
  if (explicitLocal || !channelValue) return { ...list2, ui: { ...list2.ui, localOnly: true } };
  const channel = new URL(channelValue);
  const read = async (url) => {
    const response = await fetch(url, {
      mode: "cors",
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.any([AbortSignal.timeout(5e3), signal].filter(Boolean))
    });
    if (!response.ok || response.type === "opaque")
      throw new Error("The UI channel could not be checked. Your saved copy is kept.");
    return response.json();
  };
  if (!selected || selected.channel !== channel.href) {
    const manifest = await read(new URL("current.json", channel));
    if (manifest.protocol !== void 0 && manifest.protocol !== 1)
      throw new Error("The UI channel uses an incompatible offline protocol.");
    if (manifest.contract !== list2.ui.contract)
      throw new Error("The UI channel requires a different book contract.");
    if (manifest.useLocal) return { ...list2, ui: { ...list2.ui, localOnly: true } };
    if (manifest.minBootstrap !== 1 || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(manifest.version || ""))
      throw new Error("The UI channel is incompatible.");
    selected = validateManifest(manifest, { contract: list2.ui.contract, channel: channel.href, local: { local: true } });
  }
  const base = new URL(selected.version + "/", channel);
  workerScriptURL(root2, { channel: channel.href, worker: new URL("offline-worker.js", base).href });
  const inventoryURL = new URL(selected.inventory || "ui-files.json", base);
  if (inventoryURL.origin !== base.origin || !inventoryURL.href.startsWith(base.href) || inventoryURL.search || inventoryURL.hash)
    throw new Error("Invalid remote inventory.");
  const inventory = await read(inventoryURL);
  verifyInventory(selected.script ? selected : releaseSelection(selected.version, { contract: list2.ui.contract, channel: channel.href }), inventory);
  const complete = includeRemoteRelease(list2, root2, { channel: channel.href, version: selected.version, inventory });
  return { ...complete, ui: { ...complete.ui, localOnly: true } };
}

// convert/template/src/js/offline.js
function offlineCommand(worker, command, data = {}, onProgress = () => {
}, signal) {
  return command === "save" ? foregroundDownload(worker, data, onProgress, signal) : workerCommand(worker, command, data, onProgress);
}
function workerCommand(worker, command, data = {}, onProgress = () => {
}) {
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    let timer;
    const timeout = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        channel.port1.close();
        reject(new Error("Offline storage did not respond. Keep this tab open and try again."));
      }, command === "save" ? 9e4 : 2e4);
    };
    timeout();
    channel.port1.onmessage = (event) => {
      timeout();
      if (event.data.progress) {
        onProgress(event.data.progress);
        return;
      }
      clearTimeout(timer);
      channel.port1.close();
      if (event.data.error) reject(new Error(event.data.error));
      else resolve(event.data.result);
    };
    worker.postMessage({ webbookOffline: 1, protocol: OFFLINE_PROTOCOL, command, ...data }, [channel.port2]);
  });
}
async function foregroundDownload(worker, data, onProgress, signal) {
  signal?.throwIfAborted();
  const lease = await workerCommand(worker, "begin-save", data);
  let runner, rejectReady, running = false, canceled = false;
  const abort = () => {
    canceled = true;
    if (running) workerCommand(runner, "cancel").catch(() => {
    });
    else rejectReady?.(new DOMException("Download canceled.", "AbortError"));
  };
  const cancel = (event) => {
    if (event.data?.cancelDownload === lease.cache) abort();
  };
  signal?.addEventListener("abort", abort, { once: true });
  navigator.serviceWorker.addEventListener("message", cancel);
  try {
    signal?.throwIfAborted();
    runner = new Worker(new URL("src/js/offline-download-worker.js", lease.scope));
    await new Promise((resolve, reject) => {
      rejectReady = (error2) => {
        clearTimeout(timer);
        reject(error2);
      };
      const timer = setTimeout(() => reject(new Error("The download worker did not start.")), 2e4);
      runner.addEventListener("error", () => {
        clearTimeout(timer);
        reject(new Error("The download worker could not start. Check this site\u2019s worker policy."));
      }, { once: true });
      runner.addEventListener("message", (event) => {
        if (event.data.ready) {
          clearTimeout(timer);
          resolve();
        } else if (event.data.error) {
          clearTimeout(timer);
          reject(new Error(event.data.error));
        } else if (event.data.webbookOffline === 1) workerCommand(worker, "notify", event.data.progress ? { progress: event.data.progress } : {}).catch(() => {
        });
      });
      runner.postMessage({ webbookDownload: 1, ...lease });
    });
    if (canceled) throw new DOMException("Download canceled.", "AbortError");
    running = true;
    return await workerCommand(runner, "save", data, onProgress);
  } finally {
    runner?.terminate();
    signal?.removeEventListener("abort", abort);
    navigator.serviceWorker.removeEventListener("message", cancel);
    await workerCommand(worker, "end-save", { cache: lease.cache }).catch(() => {
    });
    await workerCommand(worker, "notify").catch(() => {
    });
  }
}
async function registerOfflineWorker(root2 = bookRoot(), remote) {
  const registration = await navigator.serviceWorker.register(workerScriptURL(root2, remote), { scope: root2, updateViaCache: "none" });
  const worker = registration.active || registration.installing || registration.waiting;
  if (!worker) throw new Error("The offline worker is unavailable.");
  if (!registration.active) await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("The offline worker did not start.")), 2e4);
    const check = () => {
      if (worker.state === "activated") {
        clearTimeout(timer);
        resolve();
      } else if (worker.state === "redundant") {
        clearTimeout(timer);
        reject(new Error("The offline worker could not be installed."));
      }
    };
    worker.addEventListener("statechange", check);
    check();
  });
  return registration;
}
var bytesText = (value) => {
  const [size, unit] = value >= 1024 ** 3 ? [1024 ** 3, "GB"] : [1024 ** 2, "MB"];
  return `${new Intl.NumberFormat(void 0, { maximumFractionDigits: 1 }).format(value / size)} ${unit}`;
};
function initOfflineReading() {
  const panel = document.querySelector("#webbook-info .webbook-info-body");
  if (!panel || document.getElementById("webbook-offline")) return;
  try {
    const url = new URL(location.href);
    if (url.searchParams.has("webbook-offline-recover")) {
      url.searchParams.delete("webbook-offline-recover");
      history.replaceState(history.state, "", url);
    }
  } catch {
  }
  const root2 = bookRoot(), section = document.createElement("section");
  section.id = "webbook-offline";
  const library = document.createElement("a");
  library.href = new URL("src/offline-books.html", root2);
  library.textContent = "View books saved for offline reading on this website";
  const heading = document.createElement("h3");
  heading.id = "webbook-offline-heading";
  heading.tabIndex = -1;
  heading.textContent = "Offline reading";
  section.setAttribute("aria-labelledby", heading.id);
  const status3 = document.createElement("p");
  status3.id = "webbook-offline-status";
  status3.setAttribute("role", "status");
  status3.setAttribute("aria-atomic", "true");
  const storage = document.createElement("p");
  storage.id = "webbook-offline-storage";
  const progressLabel = document.createElement("label");
  progressLabel.htmlFor = "webbook-offline-progress";
  progressLabel.textContent = "Book download";
  progressLabel.hidden = true;
  const progress = document.createElement("progress");
  progress.id = progressLabel.htmlFor;
  progress.hidden = true;
  const count = document.createElement("p");
  count.id = "webbook-offline-count";
  const controls = document.createElement("div");
  controls.className = "webbook-offline-controls";
  const confirmation = document.createElement("div");
  confirmation.className = "webbook-confirmation";
  confirmation.hidden = true;
  confirmation.id = "webbook-offline-confirmation";
  confirmation.setAttribute("role", "group");
  confirmation.setAttribute("aria-labelledby", "webbook-offline-question");
  const question = document.createElement("p");
  question.id = "webbook-offline-question";
  question.textContent = "Remove this saved book? Further offline reading will need another download. Your settings and reading position will be kept.";
  const indicator = document.createElement("button");
  indicator.type = "button";
  indicator.id = "webbook-offline-indicator";
  indicator.textContent = "Offline";
  indicator.hidden = true;
  indicator.addEventListener("click", open);
  document.getElementById("webbook-top-toolbar")?.prepend(indicator);
  section.append(heading, library, status3, storage, progressLabel, progress, count, controls, confirmation);
  const readingProgress = panel.querySelector("#webbook-progress");
  if (readingProgress) readingProgress.after(section);
  else panel.prepend(section);
  let registration, snapshot2 = null, savedRecord = false, pending = false, busy = false, remoteBusy = false, controller2, prepared = null, persistent = null, operationVersion = 0;
  let serverReachable = null, probing = false;
  const otherCheck = navigator.serviceWorker?.controller ? otherWorker().catch(() => false) : Promise.resolve(false);
  let unavailable = "Offline reading is unavailable here. Use HTTPS or localhost with browser storage enabled.";
  let available = window.isSecureContext && Boolean(typeof window.Worker === "function" && navigator.serviceWorker && window.caches && window.indexedDB && window.crypto?.subtle);
  const button2 = (id, label, run) => {
    const node = document.createElement("button");
    node.type = "button";
    node.id = "webbook-offline-" + id;
    node.textContent = label;
    node.addEventListener("click", () => Promise.resolve().then(run).catch(fail));
    controls.append(node);
    return node;
  };
  const save = button2("save", "Save for offline reading", download);
  const cancel = button2("cancel", "Cancel download", async () => {
    controller2?.abort();
    if (registration?.active) await offlineCommand(registration.active, "cancel");
  });
  const check = button2("check", "Check for updates", checkUpdates);
  const update = button2("update", "Refresh saved copy", download);
  const use = button2("use", "Use update and reload", async () => {
    const reload2 = prepareReload("Saved book updated", "webbook-offline-heading", "webbook-info");
    try {
      await command("activate");
      document.querySelector("audio")?.pause();
      reload2();
    } catch (error2) {
      clearReturnState();
      await refresh3().catch(() => {
      });
      (pending ? use : snapshot2 ? update : save).focus();
      throw error2;
    }
  });
  const remove2 = button2("remove", "Remove saved book", () => {
    confirmation.hidden = false;
    no.focus();
  });
  const no = document.createElement("button");
  no.type = "button";
  no.textContent = "Cancel";
  no.addEventListener("click", () => {
    confirmation.hidden = true;
    remove2.focus();
  });
  const yes = document.createElement("button");
  yes.type = "button";
  yes.id = "webbook-offline-remove-confirm";
  yes.textContent = "Yes, remove saved book";
  yes.addEventListener("click", async () => {
    operationVersion++;
    busy = true;
    render();
    try {
      await command("remove");
      confirmation.hidden = true;
      prepared = null;
      await refresh3();
      report("Saved book removed. Settings and reading positions kept.");
    } catch (error2) {
      fail(error2);
    } finally {
      busy = false;
      render();
      (savedRecord ? remove2 : save).focus();
    }
  });
  confirmation.append(question, no, yes);
  function open() {
    document.getElementById("webbook-info")?.showPopover?.();
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start" });
  }
  function report(message) {
    if (status3.textContent !== message) status3.textContent = message;
  }
  function fail(error2) {
    if (error2.name === "AbortError") report("Download canceled.");
    else report(error2.message || "Offline reading is unavailable.");
  }
  function recordedSize() {
    const value = Number(document.getElementById("webbook-info")?.dataset.webbookDownloadSize);
    return Number.isFinite(value) && value > 0 ? value : 0;
  }
  function render() {
    const operating = busy || remoteBusy, focused = document.activeElement;
    indicator.hidden = serverReachable !== false;
    indicator.setAttribute("aria-label", `Book server unavailable. ${snapshot2 ? "Reading the saved copy." : "This book isn't saved."} Open offline reading.`);
    save.hidden = Boolean(snapshot2) || pending;
    check.hidden = update.hidden = !snapshot2 || pending;
    use.hidden = !pending;
    remove2.hidden = !savedRecord && !pending;
    cancel.hidden = !operating;
    for (const control of [save, check, update, use, remove2]) control.disabled = operating || !available;
    progress.hidden = progressLabel.hidden = count.hidden = !operating;
    yes.disabled = operating;
    if (operating && [save, check, update, use, remove2].includes(focused)) cancel.focus({ preventScroll: true });
    else if (!operating && focused === cancel) (snapshot2 ? check : save).focus({ preventScroll: true });
  }
  async function ensure() {
    if (await otherCheck) throw new Error(unavailable);
    if (!registration) {
      const existing = await navigator.serviceWorker.getRegistration(root2);
      const expected = workerScriptURL(root2);
      registration = existing?.scope === root2 && existing.active && existing.active.scriptURL === expected ? existing : await registerOfflineWorker(root2);
    }
    return registration;
  }
  async function command(name, data, onProgress, signal) {
    await ensure();
    return offlineCommand(registration.active, name, data, onProgress, signal);
  }
  async function refresh3() {
    if (!available) {
      report(unavailable);
      render();
      return;
    }
    const version = operationVersion;
    const result2 = await command("status");
    if (version !== operationVersion) return;
    savedRecord = Boolean(result2.saved);
    snapshot2 = result2.complete && !result2.recovering ? result2.saved : null;
    pending = Boolean(result2.pending);
    remoteBusy = result2.busy && !busy;
    if (busy) {
      render();
      return;
    }
    if (result2.recovering) report("This is an online recovery copy. Save the book again, then use the update and reload to restore offline reading.");
    else if (result2.saved && !result2.complete) report("This saved copy is incomplete. Reconnect and save it again.");
    else if (busy || remoteBusy) report("A book download is in progress in this tab or another tab.");
    else if (result2.pendingIncomplete) report("The downloaded update is incomplete. Refresh the saved copy to download it again; your working copy is kept.");
    else if (pending) report("Update ready. Use the update and reload when you are ready.");
    else if (serverReachable === false) report(`Book server unavailable. ${snapshot2 ? "You are reading the saved copy." : "This book isn't saved for offline reading."}`);
    else report(snapshot2 ? `Saved for offline reading, ${bytesText(snapshot2.bytes)}.` : recordedSize() ? `This book is not saved for offline reading. Download size: ${bytesText(recordedSize())}.` : "This book is not saved for offline reading.");
    render();
  }
  async function estimate() {
    storage.textContent = "";
    if (snapshot2) {
      try {
        const result2 = await navigator.storage?.estimate?.();
        if (result2 && Number.isFinite(result2.quota) && Number.isFinite(result2.usage)) storage.textContent = `Using about ${bytesText(result2.usage || 0)} on this device, with about ${bytesText(Math.max(0, result2.quota - result2.usage))} more available.`;
        if (persistent === false) storage.textContent += " Your browser may remove saved books to free storage.";
      } catch {
        storage.textContent = "Available storage is unknown.";
      }
    }
    storage.hidden = !storage.textContent;
  }
  async function discover() {
    controller2 = new AbortController();
    report("Finding book files\u2026 Keep this tab open.");
    progress.removeAttribute("value");
    const list2 = await discoverBook(root2, { signal: controller2.signal, onProgress: (total) => {
      count.textContent = `${total} files found.`;
    } });
    return includeSelectedUI(root2, list2, { initial: !snapshot2, signal: controller2.signal });
  }
  function downloadProgress(detail) {
    progress.max = detail.total;
    progress.value = detail.done;
    count.textContent = detail.phase === "verifying" ? "Checking downloaded files\u2026" : `${Math.floor(detail.done / detail.total * 100)}% \u2014 ${detail.done} of ${detail.total} files; ${bytesText(detail.bytes)} downloaded.`;
  }
  async function download() {
    if (busy || remoteBusy) return;
    operationVersion++;
    busy = true;
    render();
    report("Preparing the download\u2026");
    try {
      await ensure();
      try {
        persistent = Boolean(await navigator.storage?.persisted?.() || await navigator.storage?.persist?.());
      } catch {
        persistent = false;
      }
      const list2 = prepared || await discover();
      prepared = null;
      report("Saving book\u2026 Keep this tab open.");
      count.textContent = "";
      progress.max = list2.files.length;
      progress.value = 0;
      const result2 = await command("save", list2, downloadProgress, controller2?.signal);
      await refresh3();
      report(pending ? "Update ready. Your current saved copy is unchanged until you choose Use update and reload." : snapshot2 ? result2.ready ? "The downloaded update is unavailable. Your previous saved copy is kept; refresh to retry." : `Saved for offline reading, ${bytesText(snapshot2.bytes)}.` : "The saved copy is unavailable. Save the book again.");
      await estimate();
    } catch (error2) {
      await refresh3().catch(() => {
      });
      fail(error2);
    } finally {
      busy = false;
      controller2 = null;
      render();
      (pending ? use : snapshot2 ? check : save).focus();
    }
  }
  async function checkUpdates() {
    operationVersion++;
    busy = true;
    render();
    try {
      const fresh = await discover();
      const comparison = compareInventory(snapshot2, fresh);
      prepared = fresh;
      report(comparison.changed ? "An update is available. Choose Update saved book to download it." : comparison.reliable ? "No changes detected." : "No changes detected, but this host cannot provide a reliable version check. You can refresh the saved copy.");
      update.textContent = comparison.changed ? "Update saved book" : "Refresh saved copy";
    } finally {
      busy = false;
      render();
      check.focus();
    }
  }
  for (const [id, label, control] of [["save-offline", "Save book for offline reading", save], ["cancel-offline", "Cancel offline download", cancel], ["check-offline", "Check saved book for updates", check], ["update-offline", "Update saved book", update], ["use-offline-update", "Use saved book update and reload", use], ["remove-offline", "Remove saved book", remove2]]) {
    registerAction({ id, label, group: "Offline reading", isAvailable: () => !control.hidden && !control.disabled, run: () => {
      open();
      control.click();
    } });
  }
  registerAction({ id: "open-offline", label: "Offline reading", group: "Panels", isAvailable: () => typeof document.getElementById("webbook-info")?.showPopover === "function", run: open });
  document.getElementById("webbook-info")?.addEventListener("beforetoggle", (event) => {
    if (event.newState === "open" && !busy) refresh3().then(estimate).catch(fail);
  });
  navigator.serviceWorker?.addEventListener("message", (event) => {
    if (event.data?.webbookOffline !== 1) return;
    if (event.data.changed && !busy) refresh3().catch(fail);
    if (event.data.incomplete) {
      snapshot2 = null;
      report("This saved copy is incomplete. Reconnect and save it again.");
      render();
    }
    if (event.data.progress && !busy) {
      remoteBusy = true;
      downloadProgress(event.data.progress);
      report("A book download is in progress in another tab.");
      render();
    }
  });
  async function checkServer() {
    if (probing || document.visibilityState === "hidden") return;
    probing = true;
    try {
      const reachable = await bookServerReachable(new URL("index.html", root2));
      const previous = serverReachable;
      serverReachable = reachable;
      render();
      if (previous !== reachable) {
        if (!busy) await refresh3().catch(() => {
        });
        if (!status3.getClientRects().length && (previous !== null || !reachable)) announceReaderAction(reachable ? "Book server available." : "Book server unavailable. Open About for saved-book status.", reachable ? {} : { action: { label: "About", run: open } });
      }
    } finally {
      probing = false;
    }
  }
  for (const name of ["online", "offline", "focus"]) window.addEventListener(name, checkServer);
  document.addEventListener("visibilitychange", checkServer);
  report(available ? "Save this book to read and listen without a connection." : unavailable);
  render();
  if (available) {
    checkServer();
    window.setInterval(checkServer, 3e4);
  }
  if (available && navigator.serviceWorker.controller) otherCheck.then((other) => {
    if (!other) return refresh3();
    available = false;
    controls.hidden = true;
    unavailable = "Offline reading isn't available here: another service worker serves this book's folder, as in a converter's preview.";
    report(unavailable);
    render();
  }).catch(fail);
}
async function otherWorker() {
  const root2 = bookRoot(), registration = await navigator.serviceWorker.getRegistration(location.href);
  if (!registration || registration.scope !== root2) return false;
  const script = registration.active?.scriptURL ?? registration.waiting?.scriptURL ?? registration.installing?.scriptURL;
  return Boolean(script) && new URL(script).pathname !== new URL("sw.js", root2).pathname;
}

// convert/template/src/js/main.js
init_escapability();
init_resume_position();

// convert/template/src/js/popovers.js
init_narration_position();
init_reading_axis();
init_reader_actions();

// convert/template/src/js/toc-tree.js
init_reader_actions();
init_search_text();
var DEPTH_KEY = "webbook-toc-depth";
var DEPTHS = ["1", "2", "3", "all"];
var FIND_DELAY = 150;
var FIND_STATUS_DELAY = 600;
var toc;
var list;
var links = [];
var depth = "all";
var findInput = null;
var findStatus = null;
var findTimer;
var findStatusTimer;
function initTocActions() {
  registerAction({
    id: "toc-levels",
    label: "Table of contents: go to Show levels",
    group: "Panels",
    inPanels: true,
    defaultKeys: [{ code: "KeyV", alt: true, shift: true }],
    isAvailable: () => Boolean(toc?.matches(":popover-open") && depthSelect()),
    run: () => {
      depthSelect().focus();
      announceReaderAction("Show levels.");
    }
  });
}
function levelsMessage(value) {
  return value === "all" ? "Showing all levels." : value === "1" ? "Showing the top level." : `Showing ${value} levels.`;
}
function tocFindAvailable() {
  return Boolean(toc?.matches(":popover-open") && findInput);
}
function focusTocFind() {
  if (!tocFindAvailable()) return false;
  findInput.focus();
  findInput.select();
  announceReaderAction("Find a section.");
  return true;
}
function initTocTree() {
  toc = document.querySelector("#webbook-toc-nav");
  moveCoverLinkToAbout();
  list = directChild(toc, "ol");
  if (!toc || !list) return;
  list.setAttribute("aria-labelledby", "webbook-toc-nav-hd");
  links = Array.from(list.querySelectorAll("li > a"));
  if (!links.length) return;
  addFindField();
  addDepthControl();
  applyDepth(readDepth());
  toc.addEventListener("toggle", (event) => {
    if (event.newState !== "open") {
      clearFind();
      return;
    }
    refreshTocTree({ moveFocus: true });
  });
  document.addEventListener("webbook:pagechange", () => refreshTocTree());
  document.addEventListener("webbook:narrationpositionchange", () => {
    if (toc.matches(":popover-open")) renderCurrentMarker();
  });
}
function moveCoverLinkToAbout() {
  const coverLink = document.querySelector("#webbook-cover-link");
  const infoBody = document.querySelector("#webbook-info .webbook-info-body");
  const progress = infoBody?.querySelector("#webbook-progress");
  if (!coverLink || !infoBody) return;
  coverLink.textContent = "Go to cover";
  coverLink.classList.add("webbook-cover-page-link");
  if (progress) infoBody.insertBefore(coverLink, progress);
  else infoBody.append(coverLink);
}
function refreshTocTree({ moveFocus = false } = {}) {
  if (!list) return;
  const marked = renderCurrentMarker();
  if (!moveFocus) return;
  const target = marked || visibleLinks()[0];
  if (!target) return;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "nearest" });
}
function renderCurrentMarker() {
  const current = currentTocEntry().current;
  const actual = current && links.includes(current) ? current : null;
  const marked = actual ? nearestVisibleLink(actual) : null;
  links.forEach((link) => link.removeAttribute("aria-current"));
  marked?.setAttribute("aria-current", "page");
  return marked;
}
function addFindField() {
  const header = toc.querySelector("#webbook-toc-header");
  if (!header || header.querySelector("#webbook-toc-find")) return;
  const wrapper = document.createElement("div");
  wrapper.id = "webbook-toc-find";
  const label = document.createElement("label");
  label.htmlFor = "webbook-toc-find-input";
  label.textContent = "Find a section";
  findInput = document.createElement("input");
  findInput.type = "search";
  findInput.id = "webbook-toc-find-input";
  findInput.autocomplete = "off";
  findInput.setAttribute("aria-describedby", "webbook-toc-find-status");
  findStatus = document.createElement("p");
  findStatus.id = "webbook-toc-find-status";
  findStatus.setAttribute("role", "status");
  findStatus.setAttribute("aria-atomic", "true");
  wrapper.append(label, findInput, findStatus);
  header.append(wrapper);
  findInput.addEventListener("input", () => {
    clearTimeout(findTimer);
    findTimer = setTimeout(() => applyFind(findInput.value), FIND_DELAY);
  });
  findInput.addEventListener("keydown", handleFindKeydown);
}
function handleFindKeydown(event) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "Escape" && findInput.value) {
    event.preventDefault();
    event.stopPropagation();
    clearFind();
    return;
  }
  if (event.key !== "Enter" || !findInput.value) return;
  clearTimeout(findTimer);
  applyFind(findInput.value);
  const first = links.find((link) => link.dataset.webbookTocMatch === "true");
  if (!first) return;
  event.preventDefault();
  first.click();
}
function applyFind(query) {
  const lang = document.documentElement.lang || "";
  const wanted = normalizeSearchText(query.trim().replace(/\s+/g, " "), lang);
  if (!wanted) {
    clearFind({ keepText: true });
    return;
  }
  const shown = /* @__PURE__ */ new Set();
  let matches2 = 0;
  for (const link of links) {
    const match = normalizeSearchText(linkText(link), lang).includes(wanted);
    link.dataset.webbookTocMatch = String(match);
    if (!match) continue;
    matches2 += 1;
    shown.add(link);
    sublistFor(link)?.querySelectorAll("li > a").forEach((inner) => shown.add(inner));
    for (let parent = parentLink(link); parent; parent = parentLink(parent)) shown.add(parent);
  }
  for (const link of links) link.parentElement.hidden = !shown.has(link);
  nestedLists().forEach((nested) => {
    nested.hidden = false;
  });
  renderCurrentMarker();
  announceFind(matches2);
}
function clearFind({ keepText = false } = {}) {
  clearTimeout(findTimer);
  clearTimeout(findStatusTimer);
  if (findInput && !keepText) findInput.value = "";
  if (findStatus) findStatus.textContent = "";
  if (!links.some((link) => "webbookTocMatch" in link.dataset)) return;
  for (const link of links) {
    link.parentElement.hidden = false;
    delete link.dataset.webbookTocMatch;
  }
  applyDepth(depth);
}
function announceFind(matches2) {
  clearTimeout(findStatusTimer);
  findStatusTimer = setTimeout(() => {
    findStatus.textContent = matches2 === 0 ? "No sections match" : `${matches2} ${matches2 === 1 ? "section matches" : "sections match"}`;
  }, FIND_STATUS_DELAY);
}
function addDepthControl() {
  const header = toc.querySelector("#webbook-toc-header");
  if (!header || header.querySelector("#webbook-toc-depth")) return;
  const maxDepth = Math.max(...links.map(linkDepth));
  if (maxDepth <= 1) return;
  const wrapper = document.createElement("div");
  wrapper.id = "webbook-toc-depth-control";
  const label = document.createElement("label");
  label.htmlFor = "webbook-toc-depth";
  label.textContent = "Show levels";
  const select = document.createElement("select");
  select.id = "webbook-toc-depth";
  for (const value of [...DEPTHS.slice(0, Math.min(3, maxDepth - 1)), "all"]) {
    select.add(new Option(value === "all" ? "All" : value, value));
  }
  select.addEventListener("change", () => {
    clearFind();
    writeDepth(select.value);
    applyDepth(select.value);
    announceReaderAction(levelsMessage(select.value), { show: false });
  });
  wrapper.append(label, select);
  header.append(wrapper);
}
function depthSelect() {
  return toc?.querySelector("#webbook-toc-depth") || null;
}
function depthValues() {
  return Array.from(depthSelect()?.options || [], (option) => option.value);
}
function readDepth() {
  try {
    const value = localStorage.getItem(DEPTH_KEY);
    return DEPTHS.includes(value) ? value : "all";
  } catch {
    return "all";
  }
}
function writeDepth(value) {
  try {
    localStorage.setItem(DEPTH_KEY, value);
  } catch {
  }
}
function applyDepth(value) {
  depth = depthValues().includes(value) ? value : "all";
  const select = depthSelect();
  if (select) select.value = depth;
  const shownLevels = depth === "all" ? Infinity : Number(depth);
  nestedLists().forEach((nested) => {
    nested.hidden = listLevel(nested) > shownLevels;
  });
  renderCurrentMarker();
  const focused = document.activeElement;
  if (focused && links.includes(focused) && !isVisible(focused)) nearestVisibleLink(focused)?.focus({ preventScroll: true });
}
function linkText(link) {
  const clone = link.cloneNode(true);
  clone.querySelectorAll(".sr-only, .webbook-narrated-mark").forEach((node) => node.remove());
  return clone.textContent.trim().replace(/\s+/g, " ");
}
function nearestVisibleLink(link) {
  let candidate = link;
  while (candidate && !isVisible(candidate)) candidate = parentLink(candidate);
  return candidate;
}
function visibleLinks() {
  return links.filter(isVisible);
}
function isVisible(link) {
  return !link.closest("ol[hidden], li[hidden]");
}
function nestedLists() {
  return Array.from(list.querySelectorAll("ol"));
}
function listLevel(ol) {
  let level2 = 1;
  for (let parent = ol.parentElement?.closest("ol"); parent && list.contains(parent); parent = parent.parentElement?.closest("ol")) level2 += 1;
  return level2;
}
function linkDepth(link) {
  return listLevel(link.closest("ol"));
}
function sublistFor(link) {
  return directChild(link.parentElement, "ol");
}
function parentLink(link) {
  const parentList = link.parentElement?.parentElement;
  if (!parentList || parentList === list) return null;
  return directChild(parentList.parentElement, "a");
}
function directChild(parent, localName) {
  if (!parent) return null;
  return Array.from(parent.children).find((child) => child.localName === localName) || null;
}

// convert/template/src/js/popovers.js
init_dom_utils();
var WEBBOOK_POPOVER_IDS = ["webbook-toc-nav", "webbook-menu", "webbook-settings", "webbook-info", "webbook-search"];
var POPOVER_CLOSE_LABELS = {
  "webbook-toc-nav": "Close table of contents",
  "webbook-menu": "Close go to page",
  "webbook-settings": "Close settings",
  "webbook-info": "Close about",
  "webbook-search": "Close search"
};
var CLOSE_SVG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.293 5.293a1 1 0 0 1 1.414 0L12 10.586l5.293-5.293a1 1 0 1 1 1.414 1.414L13.414 12l5.293 5.293a1 1 0 0 1-1.414 1.414L12 13.414l-5.293 5.293a1 1 0 0 1-1.414-1.414L10.586 12 5.293 6.707a1 1 0 0 1 0-1.414Z"/></svg>';
function initPopoverActions() {
  for (const [id, label, popoverId, code] of [
    ["open-toc", "Table of contents", "webbook-toc-nav", "KeyC"],
    ["open-settings", "Settings", "webbook-settings", "KeyS"],
    ["open-goto-page", "Go to page", "webbook-menu", "KeyG"],
    ["open-search", "Search", "webbook-search", "KeyF"],
    ["open-about", "About this publication", "webbook-info", "KeyO"]
  ]) {
    const findsInContents = id === "open-search";
    registerAction({
      id,
      label: findsInContents ? "Search (in the table of contents: Find a section)" : label,
      group: "Panels",
      defaultKeys: [{ code, alt: true, shift: true }],
      ...findsInContents ? { inPanels: true } : {},
      isAvailable: () => typeof document.getElementById(popoverId)?.showPopover === "function" && (!findsInContents || tocFindAvailable() || !document.querySelector(".webbook:popover-open")),
      run: () => {
        if (findsInContents && focusTocFind()) return;
        const popover = document.getElementById(popoverId);
        openedByPointer.delete(popoverId);
        document.querySelector(`button[popovertarget="${popoverId}"]:not(.webbook-popover-close)`)?.focus({ preventScroll: true });
        popover.showPopover();
        if (popoverId !== "webbook-toc-nav") focusInitialPopoverControl(popover, popoverId);
      }
    });
  }
}
function initPopoverCloseButtons() {
  WEBBOOK_POPOVER_IDS.forEach((id) => {
    const popover = document.querySelector(`#${id}`);
    if (!popover || popover.querySelector(".webbook-popover-close")) return;
    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "webbook-popover-close";
    closeButton.title = "Close";
    closeButton.setAttribute("aria-label", POPOVER_CLOSE_LABELS[id] || "Close");
    closeButton.setAttribute("popovertarget", id);
    closeButton.setAttribute("popovertargetaction", "hide");
    closeButton.innerHTML = CLOSE_SVG;
    closeButton.addEventListener("click", () => popover.hidePopover?.());
    popover.prepend(closeButton);
    const heading = document.getElementById(`${id}-hd`);
    if (["webbook-settings", "webbook-info"].includes(id) && heading) {
      const header = document.createElement("div");
      header.className = "webbook-panel-header";
      header.append(closeButton, heading);
      popover.prepend(header);
      heading.addEventListener("click", () => {
        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        popover.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      });
    }
  });
}
function focusInitialPopoverControl(popover, id) {
  const preferredSelectors = {
    "webbook-menu": "#goto-page",
    "webbook-search": "#webbook-search-input"
  };
  const preferredSelector = preferredSelectors[id];
  const preferred = preferredSelector ? popover.querySelector(preferredSelector) : null;
  const firstFocusable = preferred || popover.querySelector('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
  if (firstFocusable) firstFocusable.focus();
}
function initTocInPageLinks() {
  const toc2 = document.querySelector("#webbook-toc-nav");
  if (!toc2) return;
  toc2.addEventListener("click", (e) => {
    const link = e.target instanceof Element ? e.target.closest("a[href]") : null;
    if (!link || link.closest(".webbook-popover-close")) return;
    let url;
    try {
      url = new URL(link.href, window.location.href);
    } catch {
      return;
    }
    const here = new URL(window.location.href);
    if (url.origin !== here.origin || url.pathname !== here.pathname) return;
    toc2.hidePopover?.();
    const target = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
    if (!target) return;
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });
}
function markCurrentTocEntry() {
  const { links: links2, current } = currentTocEntry();
  if (!current) return null;
  if (links2.find((link) => link.getAttribute("aria-current") === "page") !== current) {
    links2.forEach((link) => link.removeAttribute("aria-current"));
    current.setAttribute("aria-current", "page");
  }
  return current;
}
function currentTocEntry() {
  const links2 = Array.from(document.querySelectorAll("#webbook-cover-link, #webbook-toc-nav ol a[href]"));
  const here = pagePath2(window.location.href);
  const pageLinks = links2.filter((link) => pagePath2(link.href) === here);
  if (!pageLinks.length) return { links: links2, current: null };
  const isReached = readingPositionTest();
  let current = pageLinks.find((link) => !new URL(link.href).hash) ?? pageLinks[0];
  for (const link of pageLinks) {
    const id = decodeURIComponent(new URL(link.href).hash.slice(1));
    const target = id ? document.getElementById(id) : null;
    if (target && isReached(target)) current = link;
  }
  return { links: links2, current };
}
function pagePath2(href) {
  try {
    return new URL(href, window.location.href).pathname.replace(/\/index\.html$/, "/");
  } catch {
    return "";
  }
}
function readingPositionTest() {
  const audio2 = pageAudio();
  const narrated = lastNarratedElement();
  if (narrated && (audio2 && !audio2.paused || isOnScreen(narrated))) {
    return (target) => target === narrated || target.contains(narrated) || Boolean(target.compareDocumentPosition(narrated) & Node.DOCUMENT_POSITION_FOLLOWING);
  }
  const line = readingLine();
  return (target) => readingStart(target.getBoundingClientRect()) <= line;
}
function isOnScreen(elm) {
  const rect = elm.getBoundingClientRect();
  return readingEnd(rect) > 0 && readingStart(rect) < viewportLength();
}
var openedByPointer = /* @__PURE__ */ new Set();
function initPopoverToggleTracking() {
  document.addEventListener("pointerdown", (e) => {
    const button2 = e.target instanceof Element ? e.target.closest("button[popovertarget]:not(.webbook-popover-close)") : null;
    if (button2) openedByPointer.add(button2.getAttribute("popovertarget"));
  }, { capture: true });
  document.addEventListener("keydown", (e) => {
    const button2 = e.target instanceof Element ? e.target.closest("button[popovertarget]:not(.webbook-popover-close)") : null;
    if (button2 && (e.key === "Enter" || e.key === " ")) openedByPointer.delete(button2.getAttribute("popovertarget"));
  }, { capture: true });
  WEBBOOK_POPOVER_IDS.forEach((id) => {
    const popover = document.querySelector(`#${id}`);
    if (!popover) return;
    if (id === "webbook-toc-nav" || id === "webbook-info") {
      popover.addEventListener("beforetoggle", (e) => {
        if (e.newState === "open") markCurrentTocEntry();
      });
    }
    popover.addEventListener("toggle", (e) => {
      const btn = document.querySelector(`button[popovertarget="${id}"]:not(.webbook-popover-close)`);
      if (!btn) return;
      if (e.newState === "open") {
        btn.classList.add("open");
        if (id === "webbook-info") {
          const progressSection = document.querySelector("#webbook-progress");
          const current = Number(progressSection?.dataset.webbookPageNumber || 0);
          const total = Number(progressSection?.dataset.webbookPageCount || 0);
          const percentage = total > 0 ? Math.round(current / total * 100) : 0;
          const pageLabel = document.querySelector("#webbook-current-page-label");
          const progressBar = document.querySelector("#webbook-reading-progress");
          const countLabel = document.querySelector("#webbook-progress-count");
          if (pageLabel) {
            const title = pageLabel.textContent.trim() || document.title.split(" \u2013 ")[0];
            if (!title.startsWith("Section: ")) pageLabel.textContent = `Section: ${title}`;
          }
          if (progressBar) {
            progressBar.value = percentage;
            progressBar.textContent = `${percentage}%`;
            progressBar.setAttribute("aria-valuetext", `${percentage}%`);
          }
          if (countLabel) countLabel.textContent = `${percentage}%`;
          focusInitialPopoverControl(popover, id);
        } else {
          focusInitialPopoverControl(popover, id);
        }
      } else {
        btn.classList.remove("open");
        if (openedByPointer.delete(id) && document.activeElement === btn) btn.blur();
      }
    });
  });
}

// convert/template/src/js/main.js
init_appearance();
init_settings();
init_skippability();
init_caption_mode();
init_player();

// convert/template/src/js/toolbar.js
init_settings_sections();
init_reader_actions();
init_stored_settings();
var AUTO_HIDE_KEY = "webbook-toolbar-auto-hide";
function initToolbarAutoHide() {
  document.documentElement.classList.add("webbook-js");
  const toolbar = document.querySelector("#webbook-toolbar");
  const topToolbar = document.querySelector("#webbook-top-toolbar");
  const spineNav = document.querySelector("#webbook-spine-nav");
  let hideTimer;
  let autoHide = readSetting(AUTO_HIDE_KEY) !== "false";
  function showToolbar() {
    toolbar.classList.add("visible");
    topToolbar.classList.add("visible");
    spineNav.classList.add("visible");
    clearTimeout(hideTimer);
    if (!autoHide) return;
    hideTimer = setTimeout(() => {
      toolbar.classList.remove("visible");
      topToolbar.classList.remove("visible");
      spineNav.classList.remove("visible");
    }, 3e3);
  }
  if (typeof ResizeObserver === "function") {
    const observer3 = new ResizeObserver(() => {
      document.documentElement.style.setProperty("--webbook-toolbar-height", `${toolbar.offsetHeight}px`);
      document.documentElement.style.setProperty("--webbook-top-toolbar-height", `${topToolbar.offsetHeight}px`);
    });
    observer3.observe(toolbar);
    observer3.observe(topToolbar);
  }
  const toggle = buildAutoHideSetting();
  const setAutoHide = (enabled5) => {
    autoHide = enabled5;
    writeSetting(AUTO_HIDE_KEY, enabled5 ? "" : "false");
    if (toggle) toggle.checked = enabled5;
    showToolbar();
  };
  toggle?.addEventListener("change", () => setAutoHide(toggle.checked));
  if (toggle) toggle.checked = autoHide;
  registerAction({
    id: "toggle-toolbar-auto-hide",
    label: "Hide toolbars automatically, on or off",
    group: "Reading",
    run: () => {
      setAutoHide(!autoHide);
      announceReaderAction(`Hide toolbars automatically ${autoHide ? "on" : "off"}.`);
    }
  });
  showToolbar();
  ["mousemove", "touchstart", "keydown"].forEach((evt) => {
    document.addEventListener(evt, showToolbar, { passive: true });
  });
}
function buildAutoHideSetting() {
  const existing = document.getElementById("webbook-toolbar-auto-hide-toggle");
  if (existing) return existing;
  const fieldset = settingsSection("text");
  if (!fieldset) return null;
  const row = document.createElement("div");
  row.id = "webbook-toolbar-auto-hide";
  const label = document.createElement("label");
  label.htmlFor = "webbook-toolbar-auto-hide-toggle";
  label.textContent = "Hide toolbars automatically";
  const toggle = document.createElement("input");
  toggle.type = "checkbox";
  toggle.id = "webbook-toolbar-auto-hide-toggle";
  row.append(label, toggle);
  appendSetting("text", row);
  return toggle;
}

// convert/template/src/js/phone-toolbars.js
var PHONE = "(max-width: 45rem)";
var CHEVRON = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
function initPhoneToolbars() {
  const toolbar = document.querySelector("#webbook-toolbar");
  const topToolbar = document.querySelector("#webbook-top-toolbar");
  const spineNav = document.querySelector("#webbook-spine-nav");
  const audioControls = toolbar?.querySelector("#webbook-audio-controls");
  if (!toolbar || !topToolbar || !spineNav || !window.matchMedia) return;
  const panelButton = (bar, id) => bar.querySelector(`:scope > button[popovertarget="${id}"]`);
  const toc2 = panelButton(toolbar, "webbook-toc-nav");
  const about = panelButton(toolbar, "webbook-info");
  const settings = panelButton(toolbar, "webbook-settings");
  const whereAmI2 = topToolbar.querySelector(":scope > #webbook-where-am-i");
  const goToPage = panelButton(topToolbar, "webbook-menu");
  const inMore = [about, whereAmI2, goToPage].filter(Boolean);
  const names = /* @__PURE__ */ new Map([[about, "About this publication"], [whereAmI2, "Where am I?"], [goToPage, "Go to page"]]);
  const homes = [spineNav, toc2, about, settings, whereAmI2, goToPage].filter(Boolean).map((node) => ({ node, parent: node.parentNode, next: node.nextSibling }));
  const more = document.createElement("div");
  more.id = "webbook-more";
  more.className = "webbook";
  more.setAttribute("popover", "");
  more.setAttribute("aria-label", "More");
  const moreButton = document.createElement("button");
  moreButton.type = "button";
  moreButton.id = "webbook-more-button";
  moreButton.title = "More";
  moreButton.setAttribute("aria-label", "More");
  moreButton.setAttribute("popovertarget", more.id);
  moreButton.innerHTML = CHEVRON;
  whereAmI2?.addEventListener("click", () => {
    if (!more.matches(":popover-open")) return;
    setTimeout(() => {
      more.hidePopover();
      moreButton.focus({ preventScroll: true });
    }, 0);
  });
  for (const button2 of inMore) {
    const panel = document.getElementById(button2.getAttribute("popovertarget") ?? "");
    panel?.addEventListener("toggle", (event) => {
      if (event.newState !== "closed" || !more.matches(":popover-open")) return;
      more.hidePopover();
      moreButton.focus({ preventScroll: true });
    });
  }
  const phone = window.matchMedia(PHONE);
  const arrange = () => {
    if (phone.matches) {
      topToolbar.prepend(...[toc2].filter(Boolean));
      toc2?.classList.add("webbook-phone-toc");
      topToolbar.append(...[settings, moreButton].filter(Boolean));
      for (const button2 of inMore) {
        const name = document.createElement("span");
        name.className = "webbook-more-name";
        name.textContent = names.get(button2) ?? "";
        name.setAttribute("aria-hidden", "true");
        button2.append(name);
        more.append(button2);
      }
      document.body.append(more);
      toolbar.insertBefore(spineNav, audioControls ?? toolbar.firstChild);
    } else {
      if (more.matches(":popover-open")) more.hidePopover();
      toc2?.classList.remove("webbook-phone-toc");
      more.querySelectorAll(".webbook-more-name").forEach((name) => name.remove());
      for (const { node, parent, next } of [...homes].reverse()) {
        parent.insertBefore(node, next?.parentNode === parent ? next : null);
      }
      moreButton.remove();
      more.remove();
    }
  };
  arrange();
  phone.addEventListener?.("change", () => {
    const focused = document.activeElement;
    arrange();
    if (!(focused instanceof HTMLElement) || focused === document.activeElement || focused === document.body) return;
    const shown = (element) => element?.isConnected && element.getClientRects().length > 0;
    const target = shown(focused) ? focused : focused === moreButton ? about : more.contains(focused) && shown(moreButton) ? moreButton : null;
    target?.focus({ preventScroll: true });
  });
}

// convert/template/src/js/main.js
init_in_place_navigation();
init_page_entry();
init_keyboard_shortcuts();

// convert/template/src/js/current-print-page.js
init_reader_actions();
init_dom_utils();
var currentLabel = "";
var updateScheduled = false;
var button = null;
var labelElement = null;
var aboutLabelElement = null;
var icon = null;
var hasPrintPages = false;
function initCurrentPrintPage() {
  hasPrintPages = Boolean(document.querySelector("datalist#pages"));
  button = document.querySelector('button[popovertarget="webbook-menu"]');
  if (button) {
    icon = button.querySelector("svg");
    labelElement = document.createElement("span");
    labelElement.id = "webbook-current-print-page";
    labelElement.hidden = true;
    button.prepend(labelElement);
    button.addEventListener("click", clearPageInput);
  }
  if (hasPrintPages) {
    const progress = document.querySelector("#webbook-progress");
    const progressBar = progress?.querySelector("#webbook-reading-progress");
    if (progress && progressBar) {
      aboutLabelElement = document.createElement("p");
      aboutLabelElement.id = "webbook-about-print-page";
      aboutLabelElement.hidden = true;
      progressBar.before(aboutLabelElement);
    }
  }
  registerAction({
    id: "announce-print-page",
    label: "Announce print page",
    group: "Navigation",
    defaultKeys: [{ code: "KeyQ", alt: true, shift: true }],
    run: () => announceReaderAction(currentLabel ? `Print page ${currentLabel}.` : hasPrintPages ? "The current print page is not available." : "This book has no print page numbers.")
  });
  updateCurrentPrintPage();
  document.addEventListener("webbook:narrationpositionchange", updateCurrentPrintPage);
  document.addEventListener("webbook:pagechange", updateCurrentPrintPage);
  window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
}
function scheduleScrollUpdate() {
  const audio2 = pageAudio();
  if (audio2 && !audio2.paused && !audio2.ended) return;
  if (updateScheduled) return;
  updateScheduled = true;
  requestAnimationFrame(() => {
    updateScheduled = false;
    updateCurrentPrintPage();
  });
}
function updateCurrentPrintPage() {
  const main = document.querySelector("main");
  const pagebreaks = Array.from(main?.querySelectorAll('[role="doc-pagebreak"], .epubtype_pagebreak') ?? []);
  const isReached = readingPositionTest();
  let label = main?.dataset.webbookPrintPageBefore?.trim() ?? "";
  for (const pagebreak of pagebreaks) {
    if (isReached(pagebreak)) label = printPageLabel(pagebreak);
  }
  currentLabel = label;
  updateButton();
}
function printPageLabel(pagebreak) {
  const ariaLabel = pagebreak.getAttribute("aria-label")?.trim() ?? "";
  const text = pagebreak.textContent?.trim() ?? "";
  return (ariaLabel || text).replace(/^Page\s+/i, "");
}
function updateButton() {
  if (aboutLabelElement) {
    aboutLabelElement.textContent = currentLabel ? `Print page ${currentLabel}` : "";
    aboutLabelElement.hidden = !currentLabel;
  }
  if (!button || !labelElement) return;
  if (currentLabel) {
    labelElement.textContent = `Page ${currentLabel}`;
    labelElement.hidden = false;
    if (icon) icon.hidden = true;
    button.title = `Print page ${currentLabel}; go to page`;
    button.setAttribute("aria-label", `Print page ${currentLabel}, go to page`);
  } else {
    labelElement.textContent = "";
    labelElement.hidden = true;
    if (icon) icon.hidden = false;
    button.title = "Go to page";
    button.setAttribute("aria-label", "Go to page");
  }
}
function clearPageInput() {
  const input = document.querySelector("#goto-page");
  if (input) input.value = "";
}
function currentPrintPageLabel() {
  return currentLabel;
}

// convert/template/src/js/contents-speech.js
init_settings_sections();
init_reader_actions();
init_dom_utils();
init_speech_player();
var STORAGE_KEY4 = "webbook-contents-speech";
var TOGGLE_ID2 = "webbook-contents-speech-toggle";
var source = null;
var clips = null;
var loadingClips = null;
var clipAudio = null;
var clipEnd = 0;
var frame = 0;
function enabled3() {
  try {
    return localStorage.getItem(STORAGE_KEY4) !== "false";
  } catch {
    return true;
  }
}
function initContentsSpeech() {
  const nav = document.querySelector("#webbook-toc-nav");
  const audio2 = nav?.dataset.webbookContentsAudio;
  const track = nav?.dataset.webbookContentsTrack;
  addSetting(Boolean(audio2 && track));
  if (!audio2 || !track) return;
  source = { audio: new URL(audio2, window.location.href).href, track: new URL(track, window.location.href).href };
  nav.addEventListener("toggle", (event) => {
    if (event.newState === "open") prepare();
    else stopClip();
  });
  if (document.querySelector('main li[id^="toc-"]')) prepare();
  document.addEventListener("focusin", (event) => {
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    const item = link?.parentElement?.matches("li") ? link.parentElement : null;
    const id = item && (item.closest("#webbook-toc-nav") ? item.dataset.webbookTocItem : item.closest("main") ? item.id : "");
    if (!id) {
      stopClip();
      return;
    }
    if (!link.matches(":focus-visible")) return;
    playClip(id);
  });
  document.addEventListener("play", (event) => {
    if (event.target !== clipAudio) stopClip();
  }, true);
  document.addEventListener("webbook:pagechange", stopClip);
  window.addEventListener("pagehide", stopClip);
}
function addSetting(available) {
  const row = document.createElement("div");
  const label = document.createElement("label");
  label.htmlFor = TOGGLE_ID2;
  label.textContent = "Speak contents entries";
  const toggle = document.createElement("input");
  toggle.type = "checkbox";
  toggle.id = TOGGLE_ID2;
  toggle.checked = enabled3();
  toggle.addEventListener("change", () => {
    try {
      localStorage.setItem(STORAGE_KEY4, String(toggle.checked));
    } catch {
    }
    if (!toggle.checked) stopClip();
  });
  row.append(label, toggle);
  row.hidden = !available;
  appendSetting("narration", row);
  registerAction({
    id: "toggle-contents-speech",
    label: "Speak contents entries on or off",
    group: "Narration",
    defaultKeys: [{ code: "KeyK", alt: true, shift: true }],
    isAvailable: () => available,
    run: () => {
      toggle.click();
      announceReaderAction(`Speak contents entries ${toggle.checked ? "on" : "off"}.`);
    }
  });
}
function prepare() {
  if (!source) return;
  if (!clipAudio) {
    clipAudio = new Audio();
    clipAudio.preload = "auto";
    clipAudio.src = source.audio;
  }
  loadClips().catch(() => {
  });
}
function loadClips() {
  loadingClips ??= fetch(source.track, { credentials: "same-origin" }).then((response) => {
    if (!response.ok) throw new Error(`${response.status} ${source.track}`);
    return response.text();
  }).then((text) => {
    clips = parseClips(text);
    return clips;
  });
  loadingClips.catch(() => {
    loadingClips = null;
  });
  return loadingClips;
}
function parseClips(vtt) {
  const time = (value) => value.split(":").reduce((total, part) => total * 60 + Number(part), 0);
  const spans = /* @__PURE__ */ new Map();
  const lines = vtt.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const times = lines[i].match(/^\s*([\d:.]+)\s+-->\s+([\d:.]+)/);
    if (!times) continue;
    let id = "";
    try {
      id = JSON.parse(lines[i + 1] ?? "")?.selector?.value ?? "";
    } catch {
      continue;
    }
    if (!id) continue;
    const start = time(times[1]), end = time(times[2]);
    const span = spans.get(id);
    if (span) span.end = Math.max(span.end, end);
    else spans.set(id, { start, end });
  }
  return spans;
}
function narrationPlaying() {
  const audio2 = pageAudio();
  return Boolean(audio2 && !audio2.paused && !audio2.ended) || speechPlaying();
}
function playClip(id) {
  stopClip();
  if (!enabled3() || !source || narrationPlaying()) return;
  prepare();
  const clip = clips?.get(id);
  if (!clip) return;
  let rate = 100;
  try {
    rate = Number(localStorage.getItem("webbook-rate")) || 100;
  } catch {
  }
  clipAudio.playbackRate = Math.max(50, Math.min(200, rate)) / 100;
  clipAudio.currentTime = clip.start;
  clipEnd = clip.end;
  clipAudio.play().then(watchEnd).catch(() => {
  });
}
function watchEnd() {
  cancelAnimationFrame(frame);
  const check = () => {
    if (!clipAudio || clipAudio.paused) return;
    if (clipAudio.currentTime >= clipEnd) {
      clipAudio.pause();
      return;
    }
    frame = requestAnimationFrame(check);
  };
  frame = requestAnimationFrame(check);
}
function stopClip() {
  cancelAnimationFrame(frame);
  if (clipAudio && !clipAudio.paused) clipAudio.pause();
}

// convert/template/src/js/main.js
init_contents_autoplay();
init_notes_in_place();

// convert/template/src/js/agent-tools.js
init_settings_sections();
init_reader_actions();
init_in_place_navigation();
init_narration_position();
init_dom_utils();
init_book_timeline();
init_page_entry();
init_speech_player();
var STORAGE_KEY5 = "webbook-agent-tools";
var controller = null;
var settingToggle = null;
var objectSchema = (properties) => ({ type: "object", properties, additionalProperties: false });
var enumSchema = (values) => ({ type: "string", enum: values });
var result = (message, fields = {}) => ({ message, ...fields });
var error = (message) => ({ error: true, message });
function modelContext() {
  return document.modelContext || navigator.modelContext || null;
}
function enabled4() {
  try {
    return localStorage.getItem(STORAGE_KEY5) !== "false";
  } catch {
    return true;
  }
}
function pageTitle() {
  return document.querySelector("main h1, main h2, main h3")?.textContent?.trim() || document.title.split(" \u2013 ")[0].trim();
}
function chapterTitle() {
  return currentTocEntry().current?.textContent?.trim() || pageTitle();
}
function settingState() {
  const value = (selector) => document.querySelector(selector)?.value;
  const checked = (selector) => Boolean(document.querySelector(selector)?.checked);
  return {
    speed: Number(value("#webbook-rate-range") || 100),
    textSize: Number(value("#webbook-font-size-range") || 100),
    captionMode: checked("#webbook-caption-mode-toggle"),
    skipPageNumbers: checked("#webbook-skip-pagebreak-toggle"),
    skipFootnotes: checked("#webbook-skip-footnote-toggle"),
    skipSidebars: checked("#webbook-skip-sidebar-toggle")
  };
}
function readerStatus() {
  const audio2 = pageAudio();
  const timeline = bookTimelineStatus();
  const options = settingState();
  const title = document.title.split(" \u2013 ").at(-1)?.trim() || document.title;
  const status3 = {
    bookTitle: title,
    page: pageTitle(),
    chapter: chapterTitle(),
    printPage: currentPrintPageLabel() || null,
    narration: narrationState(audio2),
    pageTime: audio2 ? audio2.currentTime : null,
    bookTime: timeline?.time ?? null,
    bookTimeLeft: timeline?.timeLeft ?? null,
    ...options
  };
  return result(`${status3.narration === "playing" ? "Narration playing" : status3.narration === "paused" ? "Narration paused" : "No narration"} at ${status3.chapter}.`, status3);
}
function tocItems() {
  const walk = (list2) => Array.from(list2?.children || []).filter((item) => item.matches("li")).map((item) => {
    const link = item.querySelector(":scope > a[href]");
    const nested = item.querySelector(":scope > ol");
    return link ? { id: link.getAttribute("href"), title: link.textContent.trim(), children: walk(nested) } : null;
  }).filter(Boolean);
  return walk(document.querySelector("#webbook-toc-nav > ol"));
}
function flatToc(items = tocItems()) {
  const flatten = (items2) => items2.flatMap((item) => [item, ...flatten(item.children || [])]);
  return flatten(items);
}
function actionState() {
  return {
    page: pageTitle(),
    chapter: chapterTitle(),
    narration: narrationState(),
    speed: Number(document.querySelector("#webbook-rate-range")?.value || 100),
    textSize: Number(document.querySelector("#webbook-font-size-range")?.value || 100)
  };
}
function narrationState(audio2 = pageAudio()) {
  if (speechAvailable()) return speechPlaying() ? "playing" : "paused";
  return audio2 ? audio2.paused || audio2.ended ? "paused" : "playing" : "unavailable";
}
async function focusDestination(href, title) {
  await navigateTo(href, { moveFocus: true });
  const message = `Moved to ${title}.`;
  announceReaderAction(message);
  return result(message, { target: href, title, state: actionState() });
}
function chapterTocItems() {
  const top = tocItems();
  return top.length >= 2 ? top : top[0]?.children?.length ? top[0].children : top;
}
function itemContainsHref(item, href) {
  const absolute = (value) => new URL(value, window.location.href).href;
  return absolute(item.id) === href || item.children?.some((child) => itemContainsHref(child, href));
}
async function goTo(input) {
  if (input.section) {
    const wanted = String(input.section).trim().toLocaleLowerCase();
    const item = flatToc().find((item2) => item2.id === input.section || item2.title.toLocaleLowerCase() === wanted) || flatToc().find((item2) => item2.title.toLocaleLowerCase().includes(wanted));
    if (item) {
      return focusDestination(item.id, item.title);
    }
    const rawTarget = String(input.section);
    let target;
    try {
      target = new URL(rawTarget, window.location.href);
    } catch {
    }
    const here = new URL(window.location.href);
    if ((rawTarget.includes("#") || /(?:\.html?|\/$)/i.test(target?.pathname || "")) && target?.origin === here.origin && target.pathname.slice(0, target.pathname.lastIndexOf("/")) === here.pathname.slice(0, here.pathname.lastIndexOf("/"))) {
      return focusDestination(target.href, "the search result");
    }
    return error(`No section matched \u201C${input.section}\u201D.`);
  }
  if (input.print_page !== void 0) {
    const wanted = String(input.print_page).trim().toLocaleLowerCase();
    const option = Array.from(document.querySelectorAll("#pages option")).find((option2) => option2.value.trim().toLocaleLowerCase() === wanted || option2.label.trim().toLocaleLowerCase() === wanted);
    if (!option?.dataset.href) return error(`Print page ${input.print_page} is not available.`);
    const label = `print page ${input.print_page}`;
    const moved = await focusDestination(option.dataset.href, label);
    return { ...moved, printPage: String(input.print_page) };
  }
  if (input.book_time !== void 0) {
    if (!bookTimelineStatus()) return error("Book time is not available for this book.");
    const destination = bookTimeDestination(Number(input.book_time));
    await seekBookTime(Number(input.book_time), false);
    if (!runAction("go-to-narration")) {
      await new Promise((resolve) => document.addEventListener("webbook:playerready", resolve, { once: true }));
      runAction("go-to-narration");
    }
    const message = `Moved to ${destination?.title || `${Math.round(Number(input.book_time))} seconds in the book`}.`;
    announceReaderAction(message);
    return result(message, { bookTime: Number(input.book_time), state: actionState() });
  }
  const actions2 = { next_page: "next-page", previous_page: "previous-page" };
  if (actions2[input.direction]) {
    const link = adjacentPageLink(input.direction === "next_page" ? 1 : -1);
    if (!link) return error(`There is no ${input.direction === "next_page" ? "next" : "previous"} page.`);
    const title = link.textContent.trim() || `${input.direction === "next_page" ? "next" : "previous"} page`;
    return focusDestination(link.href, title);
  }
  if (input.direction === "next_chapter" || input.direction === "previous_chapter") {
    const items = chapterTocItems();
    const current = currentTocEntry().current;
    const index = items.findIndex((item) => current && itemContainsHref(item, current.href));
    const target = items[index + (input.direction === "next_chapter" ? 1 : -1)];
    if (!target) return error(`There is no ${input.direction === "next_chapter" ? "next" : "previous"} chapter.`);
    return focusDestination(target.id, target.title);
  }
  return error("Choose a section, print page, book time, or direction.");
}
function runReaderAction(id) {
  const action = getActions().find((candidate) => candidate.id === id);
  if (!action?.isAvailable()) return error(`${action?.label || id} is not available here.`);
  runAction(id);
  announceReaderAction(`${action.label}.`);
  return result(`${action.label}.`, { action: id, state: actionState() });
}
function narration(input) {
  if (input.action === "play" || input.action === "pause") {
    const state = narrationState();
    if (state === "unavailable") return error("Narration is not available on this page.");
    const shouldPlay = input.action === "play";
    if (shouldPlay === (state === "playing")) return result(`Narration is already ${shouldPlay ? "playing" : "paused"}.`);
    const action = getActions().find((candidate) => candidate.id === "play-pause");
    if (!action?.isAvailable()) return error("Narration is not available on this page.");
    runAction("play-pause");
    const message = shouldPlay ? "Playing." : "Paused.";
    announceReaderAction(message);
    return result(message, { action: input.action, state: actionState() });
  }
  return runReaderAction({
    play_from_here: "play-from-here",
    next_phrase: "next-phrase",
    previous_phrase: "previous-phrase",
    skip_past: "skip-past"
  }[input.action]);
}
var OPTION_CONTROLS = {
  speed: ["#webbook-rate-range", "input", 50, 200],
  text_size: ["#webbook-font-size-range", "input", 50, 200],
  caption_mode: ["#webbook-caption-mode-toggle", "change"],
  skip_page_numbers: ["#webbook-skip-pagebreak-toggle", "change"],
  skip_footnotes: ["#webbook-skip-footnote-toggle", "change"],
  // One setting for all notes; both names reach it
  skip_notes: ["#webbook-skip-footnote-toggle", "change"],
  skip_sidebars: ["#webbook-skip-sidebar-toggle", "change"]
};
function setReadingOption(input) {
  const config = OPTION_CONTROLS[input.option];
  const control = config && document.querySelector(config[0]);
  if (!control) return error(`${input.option} is not available.`);
  if (control.type === "checkbox") control.checked = Boolean(input.value);
  else {
    const value = Number(input.value);
    if (!Number.isFinite(value) || value < config[2] || value > config[3]) return error(`${input.option} must be between ${config[2]} and ${config[3]}.`);
    control.value = String(value);
  }
  control.dispatchEvent(new Event(config[1], { bubbles: true }));
  const shown = control.type === "checkbox" ? control.checked ? "on" : "off" : `${control.value} percent`;
  const label = document.querySelector(`label[for="${control.id}"]`)?.textContent?.trim() || input.option;
  announceReaderAction(`${label} ${shown}.`);
  return result(`${label} ${shown}.`, { option: input.option, value: control.type === "checkbox" ? control.checked : Number(control.value), state: actionState() });
}
async function search(input) {
  const { searchBook: searchBook2, describeSearchResult: describeSearchResult2 } = await Promise.resolve().then(() => (init_search(), search_exports));
  const matches2 = await searchBook2(String(input.query || ""));
  if (matches2 === null) return error("Search isn't available for this book.");
  const results = matches2.slice(0, 5).map(describeSearchResult2).filter(Boolean);
  return result(`${results.length} results for \u201C${input.query}\u201D.`, { results });
}
function visibleText(root2) {
  if (!root2) return "";
  const clone = root2.cloneNode(true);
  clone.querySelectorAll?.("address, article, aside, blockquote, br, caption, dd, div, dl, dt, figcaption, figure, footer, h1, h2, h3, h4, h5, h6, header, hr, li, main, nav, ol, p, pre, section, table, td, th, tr, ul").forEach((element) => element.after(" "));
  return clone.textContent?.replace(/\s+/g, " ").trim() || "";
}
function textForCurrentSection() {
  const main = document.querySelector("main");
  const current = currentTocEntry().current;
  const currentUrl = current ? new URL(current.href, window.location.href) : null;
  const id = currentUrl?.hash ? decodeURIComponent(currentUrl.hash.slice(1)) : "";
  const target = id && document.getElementById(id) || main;
  if (!target) return "";
  if (target === main) return visibleText(main);
  if (target.matches("section, article")) return visibleText(target);
  const entries = flatToc();
  const currentIndex = entries.findIndex((item) => current && new URL(item.id, window.location.href).href === current.href);
  const nextTarget = entries.slice(currentIndex + 1).map((item) => {
    const url = new URL(item.id, window.location.href);
    if (url.pathname !== window.location.pathname || !url.hash) return null;
    return document.getElementById(decodeURIComponent(url.hash.slice(1)));
  }).find((candidate) => candidate && target.compareDocumentPosition(candidate) & Node.DOCUMENT_POSITION_FOLLOWING);
  const range = document.createRange();
  range.setStartBefore(target);
  if (nextTarget) range.setEndBefore(nextTarget);
  else range.setEndAfter(main.lastChild || target);
  return visibleText(range.cloneContents());
}
function readText(input) {
  let root2;
  if (input.scope === "current_phrase") root2 = lastNarratedElement();
  else if (input.scope !== "current_section") root2 = document.querySelector("main");
  const maximum = Math.max(100, Math.min(2e4, Number(input.max_characters) || 2e3));
  const full = input.scope === "current_section" ? textForCurrentSection() : visibleText(root2);
  if (!full) return error(`${input.scope.replace("_", " ")} is not available.`);
  const text = full.length > maximum ? `${full.slice(0, maximum)}\u2026` : full;
  return result(`Read ${text.length} characters from the ${input.scope.replace("_", " ")}.`, { text, truncated: full.length > maximum });
}
function definitions() {
  return [
    { name: "reader_status", title: "Reader status", description: "Use only when the reader asks where they are or asks for playback or setting status. Do not call this before another action.", inputSchema: objectSchema({}), annotations: { readOnlyHint: true, untrustedContentHint: true }, execute: readerStatus },
    { name: "list_contents", title: "List contents", description: "Use when the reader asks what chapters or sections exist, or before go_to when their destination is unclear. Do not call for a named chapter that go_to can match directly.", inputSchema: objectSchema({}), annotations: { readOnlyHint: true, untrustedContentHint: true }, execute: () => result("Table of contents.", { contents: tocItems() }) },
    { name: "go_to", title: "Go to a place", description: "Call directly for requests to go, move, or jump somewhere. Accepts a section title or id, search_book target, print page, book seconds, or next/previous page or chapter. Do not call reader_status first.", inputSchema: { ...objectSchema({ section: { type: "string" }, print_page: { type: ["string", "number"] }, book_time: { type: "number", minimum: 0 }, direction: enumSchema(["next_page", "previous_page", "next_chapter", "previous_chapter"]) }), oneOf: [{ required: ["section"] }, { required: ["print_page"] }, { required: ["book_time"] }, { required: ["direction"] }] }, execute: goTo },
    { name: "narration", title: "Control narration", description: "Call directly for play, pause, play from here, next or previous phrase, or skip past. For \u201Cpause,\u201D use action pause immediately; do not inspect status first.", inputSchema: { ...objectSchema({ action: enumSchema(["play", "pause", "play_from_here", "next_phrase", "previous_phrase", "skip_past"]) }), required: ["action"] }, execute: narration },
    { name: "set_reading_option", title: "Set a reading option", description: "Call directly to change speed, text size, caption mode, or skipped content. Do not inspect status first; the result includes the new value and state.", inputSchema: { ...objectSchema({ option: enumSchema(Object.keys(OPTION_CONTROLS)), value: { type: ["boolean", "number"] } }), required: ["option", "value"] }, execute: setReadingOption },
    { name: "search_book", title: "Search book", description: "Use to find where the book discusses a word, phrase, or topic. Returns up to five concise results whose target can be passed to go_to.", inputSchema: { ...objectSchema({ query: { type: "string", minLength: 1 } }), required: ["query"] }, annotations: { readOnlyHint: true, untrustedContentHint: true }, execute: search },
    { name: "read_text", title: "Read book text", description: "Use when answering a question about the current phrase, section, or page. Prefer the smallest sufficient scope; defaults to at most 2,000 characters.", inputSchema: { ...objectSchema({ scope: enumSchema(["current_phrase", "current_section", "current_page"]), max_characters: { type: "number", minimum: 100, maximum: 2e4 } }), required: ["scope"] }, annotations: { readOnlyHint: true, untrustedContentHint: true }, execute: readText }
  ].map((definition) => ({ outputSchema: { type: "object" }, ...definition }));
}
async function registerTools() {
  const context2 = modelContext();
  if (!context2?.registerTool || !enabled4() || controller) return;
  controller = new AbortController();
  try {
    await Promise.all(definitions().map((tool) => context2.registerTool(tool, { signal: controller.signal })));
  } catch {
    controller.abort();
    controller = null;
  }
}
function unregisterTools() {
  controller?.abort();
  controller = null;
}
function createSetting() {
  if (!modelContext()?.registerTool) return;
  const fieldset = settingsSection("all");
  if (!fieldset || document.getElementById("webbook-agent-tools-toggle")) return;
  const row = document.createElement("div");
  row.className = "webbook-agent-tools-row";
  const label = document.createElement("label");
  label.htmlFor = "webbook-agent-tools-toggle";
  label.textContent = "Let AI assistants in this browser control the reader";
  settingToggle = document.createElement("input");
  settingToggle.type = "checkbox";
  settingToggle.id = "webbook-agent-tools-toggle";
  settingToggle.checked = enabled4();
  settingToggle.addEventListener("change", () => {
    try {
      localStorage.setItem(STORAGE_KEY5, String(settingToggle.checked));
    } catch {
    }
    if (settingToggle.checked) registerTools();
    else unregisterTools();
  });
  row.append(label, settingToggle);
  appendSetting("all", row);
}
function initAgentTools() {
  if (!modelContext()?.registerTool) return;
  createSetting();
  registerTools();
}

// convert/template/src/js/browser-bookmarks.js
init_cue_selector();
init_narration_position();
init_reading_axis();
init_reader_actions();
init_dom_utils();
init_structure_sounds();
var SCROLL_DELAY = 300;
var PLACEMENT_SETTLE_DELAY = 350;
var TRACK_FALLBACK_DELAY = 5e3;
var scrollTimer = null;
var placementTimer = null;
var placingReader = true;
var playerReadyDuringPlacement = false;
function pageCues2() {
  const audio2 = pageAudio();
  const track = audio2?.textTracks?.[0] || audio2?.querySelector("track")?.track;
  return Array.from(track?.cues || []);
}
function cueAtReadingLine() {
  const line = readingLine();
  let reached = null;
  for (const cue of pageCues2()) {
    const elm = elmForCue(cue);
    if (!elm) continue;
    const rect = elm.getBoundingClientRect();
    if (readingStart(rect) <= line) reached = { cue, elm };
    if (readingStart(rect) <= line && readingEnd(rect) > line) return { cue, elm };
    if (readingStart(rect) > line) break;
  }
  return reached;
}
function hasLayoutBox(elm) {
  return typeof elm.getClientRects !== "function" || elm.getClientRects().length > 0;
}
function isReaderUiId(elm) {
  return elm.id.startsWith("webbook-") || elm.matches(".webbook[id]");
}
function structureAtReadingLine() {
  const main = document.querySelector("main");
  if (!main) return null;
  const line = readingLine();
  let reached = null;
  for (const elm of main.querySelectorAll("[id]")) {
    if (elm.closest('[hidden], [aria-hidden="true"]') || isReaderUiId(elm) || !hasLayoutBox(elm)) continue;
    if (readingStart(elm.getBoundingClientRect()) <= line) reached = elm;
    else break;
  }
  return reached;
}
function updateFromReadingLine() {
  if (placingReader) return false;
  const audio2 = pageAudio();
  if (audio2 && (!audio2.paused && !audio2.ended || pausedForSound())) return false;
  const narrated = cueAtReadingLine();
  if (narrated) return syncPositionUrl(
    narrated.elm,
    cueNeedsTime(narrated.cue, narrated.elm) ? narrated.cue.startTime : void 0
  );
  const structure = structureAtReadingLine();
  return structure ? syncPositionUrl(structure) : false;
}
function updateFromFocus(target) {
  if (placingReader || !(target instanceof Element) || !document.querySelector("main")?.contains(target)) return false;
  const cue = cueForElement(pageCues2(), target);
  const narrated = cue && { cue, elm: elmForCue(cue) };
  if (narrated) return syncPositionUrl(
    narrated.elm,
    cueNeedsTime(narrated.cue, narrated.elm) ? narrated.cue.startTime : void 0
  );
  else {
    if (pageHasNarration() && !pageCues2().length) return false;
    const anchor = positionAnchor(target);
    return anchor ? syncPositionUrl(anchor) : false;
  }
}
function pageHasNarration() {
  const audio2 = pageAudio();
  return Boolean(audio2?.querySelector("track") && (audio2.getAttribute("src") || audio2.querySelector("source[src]")));
}
function releasePlacementAfter(delay) {
  clearTimeout(placementTimer);
  placementTimer = setTimeout(() => {
    placingReader = false;
    placementTimer = null;
  }, delay);
}
function holdPlacement() {
  placingReader = true;
  playerReadyDuringPlacement = false;
  clearTimeout(placementTimer);
  placementTimer = null;
  clearTimeout(scrollTimer);
}
function finishPlacementForPage() {
  if (playerReadyDuringPlacement || pageCues2().length) releasePlacementAfter(PLACEMENT_SETTLE_DELAY);
  else if (pageHasNarration()) releasePlacementAfter(TRACK_FALLBACK_DELAY);
  else releasePlacementAfter(PLACEMENT_SETTLE_DELAY);
}
async function copyPositionLink() {
  const active = document.activeElement;
  if (active && active !== document.body && document.querySelector("main")?.contains(active)) updateFromFocus(active);
  else updateFromReadingLine();
  try {
    await navigator.clipboard.writeText(window.location.href);
    announceReaderAction("Link copied");
  } catch {
    announceReaderAction("Could not copy the link");
  }
}
function initBrowserBookmarks() {
  window.addEventListener("scroll", () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(updateFromReadingLine, SCROLL_DELAY);
  }, { passive: true });
  document.addEventListener("focusin", (event) => updateFromFocus(event.target));
  document.addEventListener("webbook:pageplacing", holdPlacement);
  document.addEventListener("webbook:playerready", () => {
    playerReadyDuringPlacement = true;
    if (placingReader) releasePlacementAfter(PLACEMENT_SETTLE_DELAY);
  });
  document.addEventListener("webbook:pagechange", finishPlacementForPage);
  finishPlacementForPage();
  registerAction({
    id: "copy-position-link",
    label: "Copy link to this place",
    group: "Navigation",
    defaultKeys: [],
    run: copyPositionLink,
    isAvailable: () => Boolean(navigator.clipboard?.writeText)
  });
}

// convert/template/src/js/responsive-tables.js
function updateWrapper(wrapper) {
  if (!wrapper.isConnected || wrapper.clientWidth === 0) return;
  const scrolls = wrapper.scrollWidth > wrapper.clientWidth + 1;
  if (wrapper.hasAttribute("aria-label")) {
    wrapper.dataset.webbookLabel ??= wrapper.getAttribute("aria-label");
  }
  if (wrapper.hasAttribute("aria-labelledby")) {
    wrapper.dataset.webbookLabelledby ??= wrapper.getAttribute("aria-labelledby");
  }
  if (scrolls) {
    wrapper.setAttribute("role", "region");
    wrapper.setAttribute("tabindex", "0");
    if (wrapper.dataset.webbookLabel) wrapper.setAttribute("aria-label", wrapper.dataset.webbookLabel);
    if (wrapper.dataset.webbookLabelledby) wrapper.setAttribute("aria-labelledby", wrapper.dataset.webbookLabelledby);
  } else {
    wrapper.removeAttribute("role");
    wrapper.removeAttribute("tabindex");
    wrapper.removeAttribute("aria-label");
    wrapper.removeAttribute("aria-labelledby");
  }
}
function updateResponsiveTables() {
  document.querySelectorAll(".webbook-table-scroll").forEach(updateWrapper);
}
var observer = null;
function observeTables() {
  observer?.disconnect();
  if (typeof ResizeObserver !== "function") return;
  observer = new ResizeObserver((entries) => {
    const wrappers = new Set(entries.map((entry) => entry.target.matches(".webbook-table-scroll") ? entry.target : entry.target.closest(".webbook-table-scroll")));
    wrappers.forEach((wrapper) => {
      if (wrapper) updateWrapper(wrapper);
    });
  });
  document.querySelectorAll(".webbook-table-scroll, .webbook-table-scroll > table").forEach((elm) => observer.observe(elm));
}
function refresh() {
  observeTables();
  window.requestAnimationFrame?.(updateResponsiveTables) ?? updateResponsiveTables();
}
function initResponsiveTables() {
  refresh();
  window.addEventListener("resize", updateResponsiveTables);
  document.addEventListener("webbook:layoutchange", updateResponsiveTables);
  document.addEventListener("webbook:pagechange", refresh);
}

// convert/template/src/js/skip-link.js
init_narration_position();
init_dom_utils();
function initSkipLink() {
  const link = document.getElementById("webbook-skip-link");
  if (!link) return;
  link.addEventListener("click", (e) => {
    const main = document.querySelector("main");
    if (!main) return;
    e.preventDefault();
    const audio2 = pageAudio();
    const playing = audio2 && !audio2.paused && !audio2.ended;
    const target = playing && lastNarratedElement() || cueAtReadingLine()?.elm || structureAtReadingLine() || main;
    if (!target.matches("a[href], button, input, select, textarea, [tabindex]")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });
}

// convert/template/src/js/main.js
init_reader_actions();

// convert/template/src/js/copy-content.js
init_reader_actions();
init_narration_position();
init_cue_selector();
init_dom_utils();
init_settings_sections();
init_stored_settings();

// convert/template/src/js/copy-math.js
init_stored_settings();
var COPY_MATH_FORMAT_KEY = "webbook-copy-math-format";
var converter = null;
var loading = null;
function copyMathFormat() {
  return readSetting(COPY_MATH_FORMAT_KEY) === "latex" ? "latex" : "mathml";
}
function loadMathConverter() {
  return loading ??= Promise.resolve().then(() => (init_mathml_to_latex(), mathml_to_latex_exports)).then((module) => {
    converter = (mathml) => module.MathMLToLaTeX.convert(mathml);
    return converter;
  }).catch((error2) => {
    loading = null;
    throw error2;
  });
}
function mathAtNode(node) {
  const element = node?.nodeType === 1 ? node : node?.parentElement;
  return element?.closest("math") ?? null;
}
function cleanCopyMarkup(root2) {
  root2.querySelectorAll("[data-webbook-copy-control]").forEach((element) => element.remove());
  const elements = root2.nodeType === 1 ? [root2, ...root2.querySelectorAll("*")] : root2.querySelectorAll("*");
  for (const element of elements) {
    for (const attribute of Array.from(element.attributes)) {
      if (attribute.name === "tabindex" || attribute.name.startsWith("data-webbook-")) element.removeAttribute(attribute.name);
    }
    const classes = Array.from(element.classList).filter((name) => !name.startsWith("webbook-"));
    if (classes.length) element.setAttribute("class", classes.join(" "));
    else element.removeAttribute("class");
    if (element.localName === "math" && !element.getAttribute("alttext")?.trim()) element.removeAttribute("alttext");
  }
  return root2;
}
function mathMLSource(math) {
  const clone = cleanCopyMarkup(math.cloneNode(true));
  const Serializer = math.ownerDocument.defaultView.XMLSerializer;
  return new Serializer().serializeToString(clone);
}
function mathMLForConversion(math) {
  const clone = math.cloneNode(true);
  for (const fence of clone.querySelectorAll("mfenced")) {
    for (const side of ["open", "close"]) {
      if (fence.hasAttribute(side) && fence.getAttribute(side) === "") fence.setAttribute(side, ".");
    }
  }
  return mathMLSource(clone);
}
function readyMathText(math, format = copyMathFormat(), convert = converter) {
  const source2 = () => ({ text: mathMLSource(math), format: "MathML" });
  if (format === "mathml") return source2();
  const annotation = Array.from(math.querySelectorAll("annotation")).find((element) => element.getAttribute("encoding")?.toLowerCase() === "application/x-tex" && element.textContent.trim());
  const supplied = annotation?.textContent.trim() || math.getAttribute("alttext")?.trim();
  if (supplied) return { text: supplied, format: "LaTeX" };
  if (!convert) return null;
  try {
    const text = convert(mathMLForConversion(math));
    if (typeof text === "string" && text.trim()) return { text: text.trim(), format: "LaTeX" };
  } catch {
  }
  return source2();
}
async function mathPlainText(math, format = copyMathFormat(), convert) {
  const ready = readyMathText(math, format, convert);
  if (ready) return ready;
  try {
    return readyMathText(math, format, await loadMathConverter());
  } catch {
    return { text: mathMLSource(math), format: "MathML" };
  }
}
function mathSelectionFragment(range) {
  if (!range || range.collapsed) return null;
  const expanded = range.cloneRange();
  const start = mathAtNode(expanded.startContainer);
  const end = mathAtNode(expanded.endContainer);
  if (start) expanded.setStartBefore(start);
  if (end) expanded.setEndAfter(end);
  const fragment = cleanCopyMarkup(expanded.cloneContents());
  return fragment.querySelector("math") ? fragment : null;
}
function selectionHTML(fragment) {
  const container = fragment.ownerDocument.createElement("div");
  container.append(fragment.cloneNode(true));
  for (const math of container.querySelectorAll("math")) math.setAttribute("xmlns", "http://www.w3.org/1998/Math/MathML");
  return container.innerHTML;
}
function selectionText(fragment, results) {
  const plain = fragment.cloneNode(true);
  Array.from(plain.querySelectorAll("math")).forEach((math, index) => {
    const result2 = results[index];
    const text2 = result2.format === "LaTeX" ? `$${result2.text.replace(/^\$\$?([\s\S]*?)\$\$?$/, "$1")}$` : result2.text;
    math.replaceWith(plain.ownerDocument.createTextNode(text2));
  });
  const text = (node) => {
    if (node.nodeType === 3) return node.textContent;
    if (node.nodeName === "BR") return "\n";
    const content = Array.from(node.childNodes, text).join("");
    return /^(P|DIV|PRE|LI|H[1-6]|TR)$/.test(node.nodeName) ? content + "\n" : content;
  };
  return text(plain).replace(/\n$/, "");
}
function readySelectionPayload(fragment, format = copyMathFormat()) {
  const results = Array.from(fragment.querySelectorAll("math"), (math) => readyMathText(math, format));
  if (results.some((result2) => !result2)) return null;
  return {
    html: selectionHTML(fragment),
    plain: selectionText(fragment, results),
    fallback: results.some((result2) => result2.format === "MathML") && format !== "mathml"
  };
}
async function selectionPayload(fragment, format = copyMathFormat()) {
  const results = await Promise.all(Array.from(fragment.querySelectorAll("math"), (math) => mathPlainText(math, format)));
  return {
    html: selectionHTML(fragment),
    plain: selectionText(fragment, results),
    fallback: results.some((result2) => result2.format === "MathML") && format !== "mathml"
  };
}

// convert/template/src/js/copy-content.js
var initialized2 = /* @__PURE__ */ new WeakSet();
function clipboardAvailable() {
  return Boolean(window.isSecureContext && (navigator.clipboard?.writeText || navigator.clipboard?.write));
}
function selectedRange() {
  const selection = window.getSelection();
  if (!selection?.rangeCount) return null;
  const range = selection.getRangeAt(0);
  const main = document.querySelector("main");
  return main?.contains(range.startContainer) && main.contains(range.endContainer) ? range.cloneRange() : null;
}
function codeHere(range = selectedRange(), focus = document.activeElement) {
  const start = range?.startContainer;
  const element = start?.nodeType === 1 ? start : start?.parentElement;
  return element?.closest("pre") ?? focus?.closest("pre") ?? null;
}
function equationHere(range = selectedRange(), focus = document.activeElement, narrated = lastNarratedElement()) {
  const start = range?.startContainer;
  const atStart = mathAtNode(start) || (start?.nodeType === 1 ? mathAtNode(start.childNodes[range.startOffset]) : null);
  if (atStart && document.querySelector("main")?.contains(atStart)) return { math: atStart, count: 1 };
  const focused = mathAtNode(focus);
  if (focused && document.querySelector("main")?.contains(focused)) return { math: focused, count: 1 };
  const equations = narrated?.matches("math") ? [narrated] : Array.from(narrated?.querySelectorAll("math") ?? []);
  return { math: equations[0] ?? null, count: equations.length };
}
function writeRichClipboard(html, plain) {
  const Item = window.ClipboardItem;
  if (Item && navigator.clipboard?.write) {
    return navigator.clipboard.write([new Item({
      "text/html": new Blob([html], { type: "text/html" }),
      "text/plain": Promise.resolve(plain).then((text) => new Blob([text], { type: "text/plain" }))
    })]);
  }
  return Promise.resolve(plain).then((text) => navigator.clipboard.writeText(text));
}
async function copyEquation(target = equationHere()) {
  if (!target.math) {
    announceReaderAction("No equation here.");
    return;
  }
  const math = target.math.cloneNode(true);
  const plain = mathPlainText(math);
  try {
    await writeRichClipboard(mathMLSource(math), plain.then((result3) => result3.text));
    const result2 = await plain;
    const first = target.count > 1 ? `. Copied the first of ${target.count} equations in the narrated phrase` : "";
    announceReaderAction(`Equation copied as ${result2.format}${first}`);
  } catch {
    announceReaderAction("Could not copy the equation. Check clipboard permission and try again.");
  }
}
async function copyCode(pre) {
  if (!pre) {
    announceReaderAction("No code block here.");
    return;
  }
  try {
    const text = pre.textContent;
    if (navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
    else await navigator.clipboard.write([new window.ClipboardItem({ "text/plain": new Blob([text], { type: "text/plain" }) })]);
    announceReaderAction("Code copied");
  } catch {
    announceReaderAction("Could not copy the code. Check clipboard permission and try again.");
  }
}
async function copySelection(range = selectedRange()) {
  if (!range || range.collapsed) {
    announceReaderAction("No selection.");
    return;
  }
  const fragment = mathSelectionFragment(range);
  const payload = fragment ? selectionPayload(fragment) : Promise.resolve({
    html: selectionHTML(cleanCopyMarkup(range.cloneContents())),
    plain: range.toString()
  });
  try {
    const html = fragment ? selectionHTML(fragment) : selectionHTML(cleanCopyMarkup(range.cloneContents()));
    await writeRichClipboard(html, payload.then((result3) => result3.plain));
    const result2 = await payload;
    announceReaderAction(result2.fallback ? "Selection copied. Some equations were copied as MathML." : "Selection copied");
  } catch {
    announceReaderAction("Could not copy the selection. Check clipboard permission and try again.");
  }
}
function handleMathCopy(event) {
  if (event.defaultPrevented || !clipboardAvailable() || event.target?.closest?.('input, textarea, [contenteditable="true"]')) return;
  const fragment = mathSelectionFragment(selectedRange());
  if (!fragment) return;
  event.preventDefault();
  const ready = readySelectionPayload(fragment);
  if (ready && event.clipboardData) {
    event.clipboardData.setData("text/html", ready.html);
    event.clipboardData.setData("text/plain", ready.plain);
    announceReaderAction(ready.fallback ? "Selection copied. Some equations were copied as MathML." : "Selection copied");
    return;
  }
  const fallback = readySelectionPayload(fragment, "mathml");
  if (event.clipboardData) {
    event.clipboardData.setData("text/html", fallback.html);
    event.clipboardData.setData("text/plain", fallback.plain);
  }
  const payload = selectionPayload(fragment);
  writeRichClipboard(fallback.html, payload.then((result2) => result2.plain)).then(async () => {
    const result2 = await payload;
    announceReaderAction(result2.fallback ? "Selection copied. Some equations were copied as MathML." : "Selection copied");
  }).catch(() => announceReaderAction(event.clipboardData ? "Selection copied as MathML. Clipboard permission is needed to copy it as LaTeX." : "Could not copy the selection. Check clipboard permission and try again."));
}
function equationButtonName(math) {
  const host = math.closest(".webbook-equation, .disp-formula, figure, .equation");
  const label = host?.querySelector(".webbook-equation-number, .label, .eqno, .equation-number, figcaption")?.textContent.trim();
  return label && label.length < 80 ? `Copy equation ${label.replace(/^\((.*)\)$/, "$1")}` : "Copy equation";
}
function isDisplayEquation(math) {
  if (math.getAttribute("display") === "block" || math.closest(".webbook-equation, .disp-formula")) return true;
  const block = math.closest("p, div, figure, li, td, main");
  if (!block || block.querySelectorAll("math").length !== 1) return false;
  const clone = block.cloneNode(true);
  clone.querySelectorAll("math, [data-webbook-copy-control]").forEach((element) => element.remove());
  return !clone.textContent.trim() && !clone.querySelector("img, svg, video, audio, pre");
}
function buildSetting3() {
  if (document.getElementById("webbook-copy-math-options")) return;
  const row = document.createElement("div");
  row.id = "webbook-copy-math";
  const label = document.createElement("label");
  label.htmlFor = "webbook-copy-math-options";
  label.textContent = "Copy equations as";
  const select = document.createElement("select");
  select.id = label.htmlFor;
  select.append(optionElement("mathml", "MathML"), optionElement("latex", "LaTeX"));
  select.value = copyMathFormat();
  select.addEventListener("change", () => writeSetting(COPY_MATH_FORMAT_KEY, select.value));
  row.append(label, select);
  appendSetting("text", row);
}
function copyButton(label, run) {
  const button2 = document.createElement("button");
  button2.type = "button";
  button2.className = "webbook-copy-button webbook";
  button2.dataset.webbookCopyControl = "";
  button2.setAttribute("aria-label", label);
  button2.title = label;
  button2.addEventListener("click", run);
  return button2;
}
function updateCopyScroll() {
  for (const source2 of document.querySelectorAll("main .webbook-copy-source, main .webbook-copy-code pre")) {
    if (!source2.clientWidth) continue;
    const scrolls = source2.scrollWidth > source2.clientWidth + 1;
    if (scrolls && source2.tabIndex < 0) {
      source2.dataset.webbookCopyScroll = source2.getAttribute("tabindex") ?? "";
      source2.tabIndex = 0;
    } else if (!scrolls && source2.hasAttribute("data-webbook-copy-scroll")) {
      const previous = source2.dataset.webbookCopyScroll;
      if (previous) source2.setAttribute("tabindex", previous);
      else source2.removeAttribute("tabindex");
      delete source2.dataset.webbookCopyScroll;
    }
  }
}
function enhanceCopyContent() {
  const main = document.querySelector("main");
  if (!main || !clipboardAvailable()) return;
  const audio2 = pageAudio();
  const track = audio2?.querySelector("track");
  const hasSource = audio2 && (audio2.getAttribute("src") || audio2.querySelector("source[src]"));
  if (hasSource && track && track.readyState < 2) return;
  cacheCueElements(track?.track ?? audio2?.textTracks?.[0]);
  for (const math of main.querySelectorAll("math")) {
    if (!math.hasAttribute("tabindex")) {
      math.setAttribute("tabindex", "-1");
      math.setAttribute("data-webbook-copy-focus", "");
    }
    if (!isDisplayEquation(math) || math.closest("[data-webbook-copy-unit]")) continue;
    const label = equationButtonName(math);
    const unit = document.createElement("span");
    unit.className = "webbook-copy-unit";
    unit.setAttribute("data-webbook-reader", "");
    unit.dataset.webbookCopyUnit = "";
    const source2 = document.createElement("span");
    source2.className = "webbook-copy-source";
    source2.setAttribute("data-webbook-reader", "");
    math.before(unit);
    source2.append(math);
    unit.append(source2, copyButton(label, () => copyEquation({ math, count: 1 })));
  }
  for (const pre of main.querySelectorAll("pre")) {
    if (pre.closest("[data-webbook-copy-unit]")) continue;
    const unit = document.createElement("div");
    unit.className = "webbook-copy-unit webbook-copy-code";
    unit.setAttribute("data-webbook-reader", "");
    unit.dataset.webbookCopyUnit = "";
    pre.before(unit);
    unit.append(pre, copyButton("Copy code", () => copyCode(pre)));
  }
  updateCopyScroll();
}
function initCopyContent() {
  if (initialized2.has(document)) return;
  initialized2.add(document);
  buildSetting3();
  for (const [id, label, run] of [
    ["copy-equation", "Copy equation", () => copyEquation(equationHere())],
    ["copy-selection", "Copy selection", () => copySelection(selectedRange())],
    ["copy-code", "Copy code", () => copyCode(codeHere())]
  ]) {
    registerAction({ id, label, group: "Reading", isAvailable: clipboardAvailable, run });
  }
  const observer3 = typeof ResizeObserver === "function" ? new ResizeObserver(updateCopyScroll) : null;
  const refresh3 = () => {
    enhanceCopyContent();
    observer3?.disconnect();
    document.querySelectorAll("main .webbook-copy-source, main .webbook-copy-code pre").forEach((source2) => observer3?.observe(source2));
  };
  refresh3();
  document.addEventListener("webbook:pagechange", refresh3);
  document.addEventListener("webbook:playerready", refresh3);
  document.addEventListener("copy", handleMathCopy);
  window.addEventListener("resize", updateCopyScroll);
  document.addEventListener("webbook:layoutchange", updateCopyScroll);
}

// convert/template/src/js/image-viewer.js
init_reader_actions();
init_dom_utils();
init_notes_in_place();
init_speech_player();
init_structure_sounds();
var MIN_SIZE = 48;
var LEVELS = [1, 1.5, 2, 3, 4];
var BUTTON_CLASS = "webbook-image-enlarge";
var dialog = null;
var frame2 = null;
var viewImage = null;
var status2 = null;
var zoomOutButton = null;
var zoomInButton = null;
var level = 0;
var fitSize = { width: 0, height: 0 };
var anchorCount = 0;
var resumeReading = null;
var anchorSupported = typeof CSS !== "undefined" && CSS.supports?.("anchor-name: --a");
function icon2() {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "20");
  svg.setAttribute("height", "20");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  for (const [name, attrs] of [
    ["circle", { cx: "10.5", cy: "10.5", r: "6.5", stroke: "currentColor", "stroke-width": "2" }],
    ["path", { d: "M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round" }]
  ]) {
    const shape = document.createElementNS(svgNS, name);
    for (const [key, value] of Object.entries(attrs)) shape.setAttribute(key, value);
    svg.append(shape);
  }
  return svg;
}
function enlargeable(img) {
  if (img.closest(".webbook, [data-webbook-reader]")) return false;
  if (img.getAttribute("alt") === "" || img.getAttribute("role") === "presentation" || img.closest('[aria-hidden="true"]')) return false;
  const rect = img.getBoundingClientRect();
  return rect.width >= MIN_SIZE && rect.height >= MIN_SIZE;
}
function addButton(img) {
  if (img.webbookEnlarge || !enlargeable(img)) return;
  const button2 = document.createElement("button");
  button2.type = "button";
  button2.className = `${BUTTON_CLASS} webbook`;
  button2.dataset.webbookReader = "";
  button2.setAttribute("aria-label", "Enlarge image");
  button2.title = "Enlarge image";
  button2.append(icon2());
  button2.addEventListener("click", () => openViewer(img));
  if (anchorSupported) {
    const name = `--webbook-image-${++anchorCount}`;
    img.style.setProperty("anchor-name", name);
    button2.style.setProperty("position-anchor", name);
    button2.classList.add("webbook-image-enlarge-anchored");
  }
  (img.closest("main a[href]") || img).after(button2);
  img.webbookEnlarge = button2;
}
function enhanceImages() {
  for (const img of document.querySelectorAll("main img")) {
    if (img.complete) addButton(img);
    else img.addEventListener("load", () => addButton(img), { once: true });
  }
}
function buildViewer() {
  if (dialog) return;
  dialog = document.createElement("dialog");
  dialog.id = "webbook-image-viewer";
  dialog.className = "webbook";
  dialog.dataset.webbookReader = "";
  frame2 = document.createElement("div");
  frame2.className = "webbook-image-viewer-frame";
  frame2.tabIndex = 0;
  frame2.setAttribute("role", "region");
  viewImage = document.createElement("img");
  frame2.append(viewImage);
  const controls = document.createElement("div");
  controls.className = "webbook-image-viewer-controls";
  const button2 = (label, text, run) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.setAttribute("aria-label", label);
    b.title = label;
    b.addEventListener("click", run);
    return b;
  };
  zoomOutButton = button2("Zoom out", "\u2212", () => zoomBy(-1));
  const fitButton = button2("Fit to screen", "=", () => setLevel(0));
  zoomInButton = button2("Zoom in", "+", () => zoomBy(1));
  status2 = document.createElement("p");
  status2.className = "webbook-image-viewer-status";
  status2.setAttribute("role", "status");
  const close = button2("Close", "Close", () => dialog.close());
  close.removeAttribute("aria-label");
  close.removeAttribute("title");
  controls.append(zoomOutButton, fitButton, zoomInButton, status2, close);
  dialog.append(frame2, controls);
  document.body.append(dialog);
  dialog.addEventListener("close", () => {
    viewImage.removeAttribute("src");
    resumeReading?.();
    resumeReading = null;
  });
  window.addEventListener("resize", () => {
    if (dialog.open) fit();
  });
  initDragging();
}
function fit() {
  const natural = { width: viewImage.naturalWidth, height: viewImage.naturalHeight };
  const ratio = natural.width && natural.height ? natural.width / natural.height : viewImage.dataset.ratio ? Number(viewImage.dataset.ratio) : 1;
  const box = { width: frame2.clientWidth, height: frame2.clientHeight };
  fitSize = box.width / box.height > ratio ? { width: box.height * ratio, height: box.height } : { width: box.width, height: box.width / ratio };
  applyLevel(false);
}
function applyLevel(announce = true) {
  const zoom = LEVELS[level];
  const centerX = (frame2.scrollLeft + frame2.clientWidth / 2) / Math.max(1, frame2.scrollWidth);
  const centerY = (frame2.scrollTop + frame2.clientHeight / 2) / Math.max(1, frame2.scrollHeight);
  viewImage.style.width = `${Math.floor(fitSize.width * zoom)}px`;
  viewImage.style.height = `${Math.floor(fitSize.height * zoom)}px`;
  frame2.scrollLeft = centerX * frame2.scrollWidth - frame2.clientWidth / 2;
  frame2.scrollTop = centerY * frame2.scrollHeight - frame2.clientHeight / 2;
  const focused = document.activeElement;
  zoomOutButton.disabled = level === 0;
  zoomInButton.disabled = level === LEVELS.length - 1;
  if (focused?.disabled) frame2.focus();
  const text = level === 0 ? "Fitted to screen" : `${Math.round(zoom * 100)}%`;
  if (announce) status2.textContent = text;
  frame2.setAttribute("aria-label", `${viewImage.alt || "Image"}, ${text.toLowerCase()}`);
}
function setLevel(next) {
  if (!dialog?.open) return;
  level = Math.max(0, Math.min(LEVELS.length - 1, next));
  applyLevel();
}
function zoomBy(delta) {
  setLevel(level + delta);
}
function pauseReading() {
  if (pauseSpeech()) return playSpeech;
  const audio2 = pageAudio();
  if (!audio2) return null;
  const waiting = pausedForSound();
  cancelSoundPause();
  const atNote = endNotePause();
  if (audio2.paused && !waiting && !atNote) return null;
  audio2.pause();
  return () => {
    audio2.play().catch(() => {
    });
  };
}
function openViewer(img) {
  buildViewer();
  resumeReading = pauseReading();
  level = 0;
  status2.textContent = "";
  const rect = img.getBoundingClientRect();
  viewImage.dataset.ratio = rect.width && rect.height ? String(rect.width / rect.height) : "";
  viewImage.alt = img.alt || "";
  dialog.setAttribute("aria-label", img.alt ? `Image: ${img.alt}` : "Image");
  viewImage.src = img.currentSrc || img.src;
  dialog.showModal();
  const ready = () => {
    fit();
    frame2.focus();
  };
  if (viewImage.complete) ready();
  else viewImage.addEventListener("load", ready, { once: true });
}
function initDragging() {
  let drag = null;
  frame2.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, left: frame2.scrollLeft, top: frame2.scrollTop };
    frame2.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  frame2.addEventListener("pointermove", (e) => {
    if (!drag) return;
    frame2.scrollLeft = drag.left - (e.clientX - drag.x);
    frame2.scrollTop = drag.top - (e.clientY - drag.y);
  });
  const end = () => {
    drag = null;
  };
  frame2.addEventListener("pointerup", end);
  frame2.addEventListener("pointercancel", end);
}
function imageViewerOpen() {
  return Boolean(dialog?.open);
}
function initImageViewer() {
  const open = () => imageViewerOpen();
  for (const [id, label, defaultKeys, run] of [
    ["image-zoom-in", "Zoom image in", [{ code: "Equal", shift: true }, { code: "NumpadAdd" }], () => zoomBy(1)],
    ["image-zoom-out", "Zoom image out", [{ code: "Minus" }, { code: "NumpadSubtract" }], () => zoomBy(-1)],
    ["image-zoom-fit", "Fit image to screen", [{ code: "Equal" }], () => setLevel(0)]
  ]) {
    registerAction({ id, label, group: "Reading", defaultKeys, isAvailable: open, inImageViewer: true, run });
  }
  enhanceImages();
  document.addEventListener("webbook:pagechange", () => {
    resumeReading = null;
    if (dialog?.open) dialog.close();
    enhanceImages();
  });
  document.addEventListener("webbook:playerready", enhanceImages);
  document.addEventListener("webbook:layoutchange", enhanceImages);
}

// convert/template/src/js/responsive-equations.js
function updateEquation(equation) {
  const scroll = equation.querySelector(":scope > .webbook-equation-scroll");
  const number = equation.querySelector(":scope > .webbook-equation-number");
  const math = scroll?.querySelector("math");
  if (!scroll || !number || !math || !equation.clientWidth) return;
  scroll.dataset.webbookEquationLabel ??= scroll.getAttribute("aria-label") || `Equation ${number.textContent.trim()}`;
  const gap = parseFloat(getComputedStyle(equation).columnGap) || 0;
  const copy = scroll.querySelector(".webbook-copy-button");
  const needed = math.getBoundingClientRect().width + (copy?.getBoundingClientRect().width || 0) + gap * 2;
  equation.toggleAttribute("data-webbook-equation-stacked", needed + number.getBoundingClientRect().width > equation.clientWidth);
  const overflows = scroll.scrollWidth > scroll.clientWidth + 1;
  if (overflows) {
    scroll.setAttribute("role", "region");
    scroll.setAttribute("aria-label", scroll.dataset.webbookEquationLabel);
    scroll.setAttribute("tabindex", "0");
  } else {
    scroll.removeAttribute("role");
    scroll.removeAttribute("aria-label");
    scroll.removeAttribute("tabindex");
  }
}
function updateResponsiveEquations() {
  document.querySelectorAll(".webbook-equation").forEach(updateEquation);
  document.querySelectorAll("main math").forEach((math) => {
    if (!math.clientWidth || math.closest("table, .webbook-equation-scroll, .webbook-copy-source")) return;
    const attribute = "data-webbook-math-tabindex";
    const wide = math.scrollWidth > math.clientWidth + 1;
    math.toggleAttribute("data-webbook-math-wide", wide);
    if (wide && math.tabIndex < 0) {
      if (!math.hasAttribute(attribute)) math.setAttribute(attribute, math.getAttribute("tabindex") ?? "");
      math.setAttribute("tabindex", "0");
    } else if (!wide && math.hasAttribute(attribute)) {
      const previous = math.getAttribute(attribute);
      if (previous) math.setAttribute("tabindex", previous);
      else math.removeAttribute("tabindex");
      math.removeAttribute(attribute);
    }
  });
}
var observer2;
function refresh2() {
  observer2?.disconnect();
  if (typeof ResizeObserver === "function") {
    observer2 = new ResizeObserver(updateResponsiveEquations);
    document.querySelectorAll(".webbook-equation, main math").forEach((element) => observer2.observe(element));
  }
  updateResponsiveEquations();
}
function initResponsiveEquations() {
  refresh2();
  window.addEventListener("resize", updateResponsiveEquations);
  document.addEventListener("webbook:layoutchange", updateResponsiveEquations);
  document.addEventListener("webbook:pagechange", refresh2);
  document.addEventListener("webbook:playerready", refresh2);
}

// convert/template/src/js/structure-context.js
var NAME_LIMIT = 80;
var HEADING_SELECTOR2 = 'h1, h2, h3, h4, h5, h6, [role="heading"]';
function roles(elm) {
  return (elm.getAttribute("role") || "").split(/\s+/).filter(Boolean);
}
function hasClass(elm, ...names) {
  return names.some((name) => elm.classList.contains(name));
}
function isPresentation(elm) {
  return roles(elm).some((role) => role === "presentation" || role === "none");
}
function plainName(elm, limit = NAME_LIMIT) {
  if (!elm) return "";
  const copy = elm.cloneNode(true);
  copy.querySelectorAll('.webbook, [aria-hidden="true"], math, svg, img').forEach((node) => node.remove());
  return capText(copy.textContent || "", limit);
}
function capText(text, limit = NAME_LIMIT) {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= limit) return normalized;
  const cut = normalized.slice(0, limit);
  const space = cut.lastIndexOf(" ");
  return `${(space > limit / 2 ? cut.slice(0, space) : cut).replace(/[\s,;:.]+$/, "")}\u2026`;
}
function labelledName(elm) {
  const ids = (elm.getAttribute("aria-labelledby") || "").split(/\s+/).filter(Boolean);
  const byIds = ids.map((id) => plainName(document.getElementById(id))).filter(Boolean).join(" ");
  if (byIds) return capText(byIds);
  return capText(elm.getAttribute("aria-label") || "");
}
function isNotesSection(elm) {
  return hasClass(elm, "epubtype_endnotes", "epubtype_rearnotes") || roles(elm).includes("doc-endnotes");
}
function endnotesSectionItem(elm) {
  if (elm.tagName !== "LI" || !elm.parentElement?.matches("ol, ul")) return false;
  const section = elm.closest('.epubtype_endnotes, .epubtype_rearnotes, [role~="doc-endnotes"]');
  if (!section) return false;
  const outerItem = elm.parentElement.parentElement?.closest("li");
  return !outerItem || !section.contains(outerItem);
}
function orderedNumber(item) {
  const list2 = item.parentElement;
  if (!list2 || list2.tagName !== "OL") return null;
  const value = Number.parseInt(item.getAttribute("value") ?? "", 10);
  if (Number.isFinite(value)) return value;
  const items = Array.from(list2.children).filter((child) => child.tagName === "LI");
  const start = Number.parseInt(list2.getAttribute("start") ?? "", 10);
  const index = items.indexOf(item);
  if (list2.hasAttribute("reversed")) return (Number.isFinite(start) ? start : items.length) - index;
  return (Number.isFinite(start) ? start : 1) + index;
}
function equationNumber(math) {
  const block = math.closest(".webbook-equation");
  const number = block?.querySelector(".webbook-equation-number");
  return number ? capText((number.textContent || "").replace(/^\s*\(\s*|\s*\)\s*$/g, ""), 20) : "";
}
function classify(elm) {
  const elmRoles = roles(elm);
  if (hasClass(elm, "epubtype_footnote") || elmRoles.includes("doc-footnote")) return { type: "footnote" };
  if (hasClass(elm, "epubtype_endnote", "epubtype_rearnote") || elmRoles.includes("doc-endnote") || endnotesSectionItem(elm)) {
    return { type: "endnote", number: elm.tagName === "LI" ? orderedNumber(elm) : null };
  }
  if (hasClass(elm, "epubtype_note")) return { type: "note" };
  if (isNotesSection(elm)) return { type: "endnotes section" };
  if (hasClass(elm, "epubtype_toc") || elmRoles.includes("doc-toc")) return { type: "contents" };
  if (hasClass(elm, "epubtype_sidebar") || elmRoles.includes("complementary")) {
    return { type: "sidebar", name: labelledName(elm) === "sidebar" ? "" : labelledName(elm) };
  }
  if (elm.localName === "math") return { type: "equation", number: equationNumber(elm) || null };
  if (hasClass(elm, "webbook-equation")) return null;
  if (isPresentation(elm)) return null;
  if (elm.tagName === "TABLE" || elmRoles.some((role) => role === "table" || role === "grid")) {
    const caption = elm.tagName === "TABLE" ? elm.querySelector(":scope > caption") : null;
    return { type: "table", name: labelledName(elm) || plainName(caption) };
  }
  if (elm.tagName === "FIGURE" || elmRoles.includes("figure") || hasClass(elm, "epubtype_figure")) {
    const caption = elm.querySelector(":scope > figcaption");
    return { type: "figure", name: labelledName(elm) || plainName(caption) };
  }
  if (elm.tagName === "BLOCKQUOTE") return { type: "block quotation" };
  if (["OL", "UL", "DL"].includes(elm.tagName) || elmRoles.includes("list")) return { type: "list" };
  return null;
}
function headingFor(target, main) {
  const own = target.closest(HEADING_SELECTOR2);
  if (own && main.contains(own)) return own;
  let found = null;
  for (const heading of main.querySelectorAll(HEADING_SELECTOR2)) {
    if (heading.closest(".webbook")) continue;
    if (heading.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING) found = heading;
    else break;
  }
  return found;
}
function headingLevel2(heading) {
  const level2 = /^H([1-6])$/.exec(heading.tagName)?.[1] ?? heading.getAttribute("aria-level");
  return level2 ? Number(level2) : null;
}
function describeStructure(target) {
  const main = document.querySelector("main");
  if (!(target instanceof Element) || !main || !main.contains(target)) return null;
  let elm = target;
  while (elm !== main && elm.closest(".webbook") && main.contains(elm.closest(".webbook"))) elm = elm.parentElement;
  const structures = [];
  let item = null;
  for (let node = elm; node && node !== main; node = node.parentElement) {
    if (node.tagName === "LI" && !endnotesSectionItem(node) && !item) item = node;
    const kind = classify(node);
    if (!kind) continue;
    if (kind.type === "list" && structures.at(-1)?.type === "endnote" && structures.at(-1).element.parentElement === node) continue;
    if (kind.type === "list" && item?.parentElement === node) {
      const items = Array.from(node.children).filter((child) => child.tagName === "LI");
      kind.item = items.indexOf(item) + 1;
      kind.items = items.length;
      item = null;
    }
    structures.push({ ...kind, element: node });
  }
  const heading = headingFor(elm, main);
  return {
    target: elm,
    structures,
    heading: heading ? { element: heading, name: plainName(heading), level: headingLevel2(heading), isTarget: heading === elm || heading.contains(elm) } : null
  };
}
var NOUNS = {
  "footnote": "Footnote",
  "endnote": "Endnote",
  "note": "Note",
  "endnotes section": "Endnotes section",
  "contents": "The book's table of contents",
  "sidebar": "Sidebar",
  "equation": "Equation",
  "table": "Table",
  "figure": "Figure",
  "block quotation": "Block quotation",
  "list": "List"
};
var ENCLOSING = {
  "footnote": "a footnote",
  "endnote": "an endnote",
  "note": "a note",
  "endnotes section": "the endnotes section",
  "contents": "the book's table of contents",
  "sidebar": "a sidebar",
  "equation": "an equation",
  "table": "a table",
  "figure": "a figure",
  "block quotation": "a block quotation",
  "list": "a list"
};
function innermostPhrase(structure) {
  let phrase = NOUNS[structure.type];
  if (structure.number != null && structure.number !== "") phrase += ` ${structure.number}`;
  if (structure.name) phrase += ` \u2018${structure.name}\u2019`;
  if (structure.item) phrase += `, item ${structure.item} of ${structure.items}`;
  return phrase;
}
function enclosingPhrase(structure) {
  if (structure.type === "list" && structure.item) return `in list item ${structure.item} of ${structure.items}`;
  if (structure.type === "endnote" && structure.number != null) return `in endnote ${structure.number}`;
  return `in ${ENCLOSING[structure.type]}`;
}
function formatStructure(description) {
  if (!description) return "Reading position is not available.";
  const { structures, heading } = description;
  if (heading?.isTarget && !structures.length) {
    return `Heading${heading.level ? ` level ${heading.level}` : ""}, \u2018${heading.name}\u2019.`;
  }
  const parts = structures.length ? [innermostPhrase(structures[0]), ...structures.slice(1).map(enclosingPhrase)] : ["Main text"];
  let answer = `${parts.join(", ")}.`;
  if (heading?.name) answer += heading.isTarget ? ` Heading \u2018${heading.name}\u2019.` : ` Under \u2018${heading.name}\u2019.`;
  return answer;
}

// convert/template/src/js/where-am-i.js
init_narration_position();
init_reading_axis();
init_caption_mode();
init_structure_sounds();
init_reader_actions();
init_dom_utils();
var BUTTON_ID = "webbook-where-am-i";
var SNAPSHOT_MS = 2e3;
var snapshot = null;
var PANEL_NAMES = {
  "webbook-toc-nav": "Table of contents",
  "webbook-search": "Search",
  "webbook-settings": "Settings",
  "webbook-info": "About this publication",
  "webbook-menu": "Go to page"
};
var COMPASS_SVG = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><path d="M15.5 8.5 13.4 13.4 8.5 15.5 10.6 10.6Z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
function initWhereAmI() {
  registerAction({
    id: "where-am-i",
    label: "Where am I?",
    group: "Navigation",
    // Its answer for an open panel is the panel, so it runs there, on a modified key
    inPanels: true,
    run: () => announceReaderAction(whereAmI())
  });
  createButton();
  document.addEventListener("webbook:pagechange", () => {
    snapshot = null;
  });
}
function createButton() {
  const toolbar = document.getElementById("webbook-top-toolbar");
  if (!toolbar || document.getElementById(BUTTON_ID)) return;
  const button2 = document.createElement("button");
  button2.type = "button";
  button2.id = BUTTON_ID;
  button2.title = "Where am I?";
  button2.setAttribute("aria-label", "Where am I?");
  button2.innerHTML = COMPASS_SVG;
  button2.addEventListener("pointerdown", () => {
    snapshot = takeSnapshot();
  });
  button2.addEventListener("click", () => {
    const recent = snapshot && performance.now() - snapshot.time < SNAPSHOT_MS ? snapshot : null;
    snapshot = null;
    announceReaderAction(whereAmI(recent ?? void 0));
  });
  const search2 = toolbar.querySelector('button[popovertarget="webbook-search"]');
  if (search2) search2.before(button2);
  else toolbar.append(button2);
}
function takeSnapshot() {
  const selection = window.getSelection?.();
  const range = selection && selection.rangeCount && !selection.isCollapsed ? selection.getRangeAt(0).cloneRange() : null;
  return { time: performance.now(), active: document.activeElement, range };
}
function whereAmI(context2 = takeSnapshot()) {
  const panel = panelAnswer(context2.active);
  if (panel) return panel;
  return formatStructure(describeStructure(readingPosition(context2)));
}
function isUsable(elm) {
  const main = document.querySelector("main");
  return elm instanceof Element && elm.isConnected && Boolean(main?.contains(elm));
}
function narrationIsPlaying() {
  const audio2 = pageAudio();
  return Boolean(audio2 && (!audio2.paused && !audio2.ended || pausedForSound()));
}
function selectionStart(range) {
  if (!range) return null;
  const node = range.startContainer;
  const elm = node.nodeType === Node.ELEMENT_NODE ? node.childNodes[range.startOffset] ?? node : node.parentElement;
  return elm instanceof Element ? elm : elm?.parentElement ?? null;
}
function readingPosition({ active, range } = {}) {
  const main = document.querySelector("main");
  const caption = currentCaptionElement();
  if (isUsable(caption)) return caption;
  const narrated = lastNarratedElement();
  if (narrationIsPlaying() && isUsable(narrated)) return narrated;
  const selected = selectionStart(range);
  if (isUsable(selected)) return selected;
  if (isUsable(active) && active !== main) return active;
  if (isUsable(narrated) && isOnScreen2(narrated)) return narrated;
  const atLine = elementAtReadingLine(main);
  if (isUsable(atLine)) return atLine;
  return isUsable(narrated) ? narrated : null;
}
function isOnScreen2(elm) {
  if (typeof elm.getBoundingClientRect !== "function") return false;
  const rect = elm.getBoundingClientRect();
  return readingEnd(rect) > 0 && readingStart(rect) < viewportLength();
}
var TEXT_BLOCKS = "h1, h2, h3, h4, h5, h6, p, li, dt, dd, th, td, caption, figcaption, blockquote, pre, math, img";
function elementAtReadingLine(main) {
  if (!main) return null;
  const line = readingLine();
  for (const elm of main.querySelectorAll(TEXT_BLOCKS)) {
    if (elm.closest('.webbook, [hidden], [aria-hidden="true"]') || !elm.getClientRects().length) continue;
    if (readingEnd(elm.getBoundingClientRect()) > line) return elm;
  }
  return null;
}
function panelAnswer(active) {
  if (!(active instanceof Element) || !active.isConnected) return null;
  const panel = active.closest("[popover]");
  if (!panel || !isOpen(panel)) return null;
  const name = PANEL_NAMES[panel.id] || accessibleName(panel);
  if (!name) return null;
  const detail = panelDetail(panel, active);
  return detail ? `${name}. ${detail}` : `${name}.`;
}
function isOpen(panel) {
  try {
    return panel.matches(":popover-open");
  } catch {
    return !panel.hidden;
  }
}
function accessibleName(elm) {
  const labelledBy = (elm.getAttribute("aria-labelledby") || "").split(/\s+/).filter(Boolean).map((id) => plainName(document.getElementById(id))).filter(Boolean).join(" ");
  return capText(labelledBy || elm.getAttribute("aria-label") || "");
}
function panelDetail(panel, active) {
  if (panel.id === "webbook-toc-nav") {
    const item = active.closest("li > a");
    if (!item || !panel.contains(item)) return "";
    let level2 = 0;
    for (let nested = item.closest("ol, ul"); nested && panel.contains(nested); nested = nested.parentElement?.closest("ol, ul")) level2++;
    return `\u2018${plainName(item)}\u2019, level ${level2}.`;
  }
  if (panel.id === "webbook-settings") {
    const section = active.closest(".webbook-settings-section");
    const heading = section?.querySelector("h3");
    return heading ? `${plainName(heading)} section.` : "";
  }
  if (panel.id === "webbook-search") {
    const result2 = active.closest("#webbook-search-results > li");
    if (!result2) return "";
    const results = Array.from(result2.parentElement.children);
    return `Result ${results.indexOf(result2) + 1} of ${results.length}.`;
  }
  return "";
}

// convert/template/src/js/main.js
init_writing_mode();
init_settings_filter();
async function init() {
  if (document.documentElement.dataset.webbookContract !== "0")
    throw new Error("Incompatible book contract.");
  await prepareReaderShell();
  initEscapability();
  initResumePosition();
  initPopoverCloseButtons();
  initPopoverToggleTracking();
  initTocInPageLinks();
  initSettings();
  initWritingMode();
  initAppearance();
  initSettingsFilter();
  initSkippability();
  initResumeSetting();
  initCaptionMode();
  initPlayer();
  initToolbarAutoHide();
  initPageActions();
  initPopoverActions();
  initTocActions();
  initCurrentPrintPage();
  initContentsSpeech();
  initContentsAutoplay();
  initNotesInPlace();
  initCopyContent();
  initImageViewer();
  initResponsiveEquations();
  initSettingsTransfer();
  initOfflineReading();
  initReaderUpdates();
  initWhereAmI();
  initPhoneToolbars();
  initKeyboardShortcuts2();
  initKeyboardShortcutEditorButton();
  initSearchOnDemand();
  initTocTree();
  initAgentTools();
  initBrowserBookmarks();
  initResponsiveTables();
  initSkipLink();
  initReaderActionNotice();
  initInPlaceNavigation();
  document.documentElement.setAttribute("data-webbook-ready", "");
  Promise.resolve().then(() => (init_media_session(), media_session_exports)).then(({ initMediaSessionControls: initMediaSessionControls2 }) => initMediaSessionControls2()).catch((error2) => console.warn("Media Session controls unavailable.", error2));
}
function initSearchOnDemand() {
  const panel = document.getElementById("webbook-search");
  if (!panel) return;
  let loading2 = null;
  const load = () => loading2 ??= Promise.resolve().then(() => (init_search(), search_exports)).then(({ initSearch: initSearch2 }) => initSearch2()).catch((error2) => console.warn("Search unavailable.", error2));
  panel.addEventListener("beforetoggle", (event) => {
    if (event.newState === "open") load();
  });
  try {
    if (sessionStorage.getItem("webbook-search-highlight")) load();
  } catch {
  }
}
if (false) {
  if (new URL(location.href).searchParams.get("webbook-baseline") === "1") {
    document.documentElement.classList.remove("webbook-js", "webbook-dark", "webbook-light", "webbook-caption-mode");
  } else {
    window.webbookUI = { local: true };
    document.documentElement.dataset.webbookUi = "local";
    init().catch(() => {
      const url = new URL(location.href);
      url.searchParams.set("webbook-baseline", "1");
      location.replace(url);
    });
  }
}
export {
  init
};

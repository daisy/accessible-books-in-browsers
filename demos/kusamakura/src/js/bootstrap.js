"use strict";
(() => {
  // template/src/js/bootstrap-policy.js
  var uiKey = (root) => "webbook-ui:" + root;
  var validVersion = (value) => typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(value);
  var validOverride = (value) => ["local", "remote", "auto"].includes(value) || value?.startsWith("release:") && validVersion(value.slice(8));
  function overrideDecision(parameter, stored) {
    if (!validOverride(parameter)) return { value: stored || null, changed: false };
    return { value: parameter === "auto" ? null : parameter, changed: true, persistent: parameter === "local" };
  }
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
  function selectionDecision({ channel, override, saved, cached, forceLocal, local }) {
    if (!channel || override === "local" || forceLocal) return { selected: local };
    if (override?.startsWith("release:")) return { version: override.slice(8) };
    if (override === "remote") return { fetch: true };
    if (saved) return saved.remote?.channel === new URL(channel).href && validVersion(saved.remote.version) ? { version: saved.remote.version, files: saved.remote.files, saved: true } : { selected: local };
    return cached ? { selected: cached, refresh: true } : { fetch: true };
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
  function failureDecision(local, startup) {
    return local ? "baseline" : startup ? "reload-local" : "local";
  }
  function validChannel(value) {
    try {
      const url = new URL(value);
      return (url.protocol === "https:" || url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) && !url.username && !url.password && !url.search && !url.hash && url.pathname.endsWith("/") ? url.href : null;
    } catch {
      return null;
    }
  }
  var baselineDecision = ({ file, failed, urlBaseline, auto }) => Boolean(file || (failed || urlBaseline) && !auto);
  var finalSelection = (selected, { bad, forceLocal, local }) => !selected.local && bad || forceLocal ? local : selected;

  // template/src/js/bootstrap-source.js
  (async () => {
    if (window.webbookBootstrapStarted) return;
    window.webbookBootstrapStarted = true;
    const root = document.documentElement, contract = Number(root.dataset.webbookContract);
    const book = new URL("./", location.href), channelValue = document.querySelector('meta[name="webbook-ui-channel"]')?.content;
    const key = uiKey(book.href), baselineKey = key + ":baseline";
    const read = (store, name) => {
      try {
        return store.getItem(name);
      } catch {
        return null;
      }
    };
    const write = (store, name, value) => {
      try {
        if (value === null) store.removeItem(name);
        else store.setItem(name, value);
      } catch {
      }
    };
    let localStorageSafe, sessionStorageSafe;
    try {
      localStorageSafe = localStorage;
    } catch {
    }
    try {
      sessionStorageSafe = sessionStorage;
    } catch {
    }
    const local = {
      script: new URL("src/js/main.js", book).href,
      stylesheet: new URL("src/css/style.css", book).href,
      local: true
    };
    const baseline = () => {
      root.classList.remove("webbook-js");
      root.dataset.webbookUi = "baseline";
    };
    let reason = null;
    const because = (text) => {
      reason ??= text;
    };
    const say = (level, text) => {
      try {
        console[level](text);
      } catch {
      }
    };
    const described = (error, what) => error?.webbookReason || (error?.name === "TimeoutError" || error?.name === "AbortError" ? `${what} took too long to arrive (timed out)` : error instanceof TypeError ? `${what} couldn't be downloaded (network error)` : `${what} failed (${error?.message || error})`);
    const reasonError = (text) => Object.assign(new Error(text), { webbookReason: text });
    const entryURL = new URL(location.href);
    if (entryURL.searchParams.get("webbook-ui") === "auto") {
      write(sessionStorageSafe, baselineKey, null);
      write(sessionStorageSafe, key + ":force-local", null);
      entryURL.searchParams.delete("webbook-ui-fallback");
      entryURL.searchParams.delete("webbook-baseline");
    }
    if (baselineDecision({ failed: read(sessionStorageSafe, baselineKey), urlBaseline: entryURL.searchParams.get("webbook-baseline") === "1", auto: entryURL.searchParams.get("webbook-ui") === "auto", file: location.protocol === "file:" })) {
      baseline();
      return;
    }
    root.classList.add("webbook-js");
    if (document.readyState === "loading")
      await new Promise(
        (resolve) => document.addEventListener("DOMContentLoaded", resolve, { once: true })
      );
    const channel = validChannel(channelValue);
    const policy = { contract, channel, local };
    const validate = (data) => validateManifest(data, policy);
    async function fetchManifest(background = false) {
      const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 1500);
      try {
        let response, data;
        try {
          response = await fetch(new URL("current.json", channel), {
            signal: controller.signal,
            credentials: "omit",
            cache: "no-cache",
            referrerPolicy: "no-referrer"
          });
        } catch (error) {
          throw reasonError(error?.name === "AbortError" ? "the update service didn't respond in time (no answer within 1.5 s)" : "the update service couldn't be reached (network error)");
        }
        if (!response.ok) throw reasonError(`the update service isn't available right now (HTTP ${response.status})`);
        try {
          data = await response.json();
        } catch {
          throw reasonError("the update service sent information it can't read (current.json isn't valid JSON)");
        }
        let selection;
        try {
          selection = validate(data);
        } catch (error) {
          throw reasonError(`the latest reader doesn't work with this book (${error.message})`);
        }
        write(localStorageSafe, key + ":manifest", JSON.stringify(data));
        if (selection.local) because("updates are paused on the update service for now");
        return selection;
      } catch (error) {
        if (!background) because(described(error, "the update service's information (current.json)"));
        return local;
      } finally {
        clearTimeout(timer);
      }
    }
    let override = read(sessionStorageSafe, key + ":override") || read(localStorageSafe, key + ":override");
    const url = new URL(location.href), parameter = url.searchParams.get("webbook-ui");
    const overrideChange = overrideDecision(parameter, override);
    if (overrideChange.changed) {
      override = overrideChange.value;
      write(localStorageSafe, key + ":override", overrideChange.persistent ? override : null);
      write(sessionStorageSafe, key + ":override", overrideChange.persistent ? null : override);
      url.searchParams.delete("webbook-ui");
      if (parameter === "auto") {
        url.searchParams.delete("webbook-ui-fallback");
        url.searchParams.delete("webbook-baseline");
      }
      try {
        history.replaceState(history.state, "", url);
      } catch {
      }
    }
    async function savedUI() {
      const worker = navigator.serviceWorker?.controller;
      if (!worker) return null;
      const ask = (command) => new Promise((resolve) => {
        const pipe = new MessageChannel(), timer = setTimeout(() => {
          pipe.port1.close();
          resolve({ unknown: true });
        }, 1500);
        pipe.port1.onmessage = (event) => {
          clearTimeout(timer);
          pipe.port1.close();
          resolve(event.data);
        };
        try {
          worker.postMessage({ webbookOffline: 1, protocol: 1, command }, [pipe.port2]);
        } catch {
          clearTimeout(timer);
          pipe.port1.close();
          resolve({ unknown: true });
        }
      });
      let reply = await ask("saved-ui");
      if (reply.error) reply = await ask("status");
      if (reply.unknown || reply.error) return { unknown: true };
      const value = reply.result;
      if (value && "ui" in value) return value.recovering ? null : value.ui;
      if (value?.recovering) return null;
      return value?.complete ? value.saved?.ui || null : value?.saved ? { unknown: true } : null;
    }
    let selected = local, savedFiles;
    if (channel) {
      const saved = override === "local" ? null : await savedUI();
      let cached;
      try {
        cached = validate(JSON.parse(read(localStorageSafe, key + ":manifest")));
      } catch {
      }
      const forceLocal = read(sessionStorageSafe, key + ":force-local") || entryURL.searchParams.get("webbook-ui-fallback") === "local";
      const decision = selectionDecision({ channel, override, saved, cached, local, forceLocal });
      if (override === "local") because("you chose this book's own reader");
      else if (forceLocal) because("a reader release failed to start in this tab");
      else if (saved && !decision.version) because(saved.unknown ? "the saved copy didn't say which reader it has" : "the saved copy has this book's own reader");
      try {
        selected = decision.version ? releaseSelection(decision.version, policy) : decision.fetch ? await fetchManifest() : decision.selected;
        if (decision.saved) savedFiles = decision.files;
        if (decision.refresh) fetchManifest(true);
      } catch (error) {
        because(described(error, "the chosen reader release"));
        selected = local;
      }
    }
    const bad = read(localStorageSafe, key + ":bad:" + selected.version) || read(sessionStorageSafe, key + ":bad:" + selected.version);
    if (!selected.local && bad) because(`reader release ${selected.version} failed to start before, so it's skipped`);
    selected = finalSelection(selected, { local, bad, forceLocal: read(sessionStorageSafe, key + ":force-local") || entryURL.searchParams.get("webbook-ui-fallback") === "local" });
    async function load(selection) {
      if (!selection.local) {
        let inventory;
        if (savedFiles) inventory = { version: 1, contract, files: savedFiles };
        else {
          const what = `reader release ${selection.version}'s file list (ui-files.json)`;
          try {
            const response = await fetch(selection.inventory, { mode: "cors", credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(5e3) });
            if (!response.ok) throw reasonError(`${what} isn't available (HTTP ${response.status})`);
            inventory = await response.json();
          } catch (error) {
            throw reasonError(described(error, what));
          }
        }
        try {
          selection = verifyInventory(selection, inventory);
        } catch (error) {
          throw reasonError(`reader release ${selection.version} didn't pass its safety checks (${error.message})`);
        }
      }
      const localLink = document.querySelector("link[data-webbook-local-style]");
      let remoteLink;
      if (!selection.local) {
        remoteLink = document.createElement("link");
        remoteLink.rel = "stylesheet";
        remoteLink.href = selection.stylesheet;
        remoteLink.crossOrigin = "anonymous";
        remoteLink.referrerPolicy = "no-referrer";
        remoteLink.dataset.webbookUiStyle = "";
        remoteLink.media = "not all";
        remoteLink.integrity = selection.integrity.stylesheet;
        try {
          await new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(reasonError(`reader release ${selection.version}'s styles took too long to download (over 5 s)`)), 5e3);
            remoteLink.onload = () => {
              clearTimeout(timer);
              resolve();
            };
            remoteLink.onerror = () => {
              clearTimeout(timer);
              reject(reasonError(`reader release ${selection.version}'s styles couldn't be downloaded or arrived damaged (download failed or checksum mismatch)`));
            };
            document.head.append(remoteLink);
          });
        } catch (error) {
          remoteLink.remove();
          throw error;
        }
      }
      let module;
      let scriptURL = selection.script, revoke;
      try {
        if (!selection.local) {
          const what = `reader release ${selection.version}'s script`;
          let bytes;
          try {
            const response = await fetch(selection.script, {
              mode: "cors",
              credentials: "omit",
              referrerPolicy: "no-referrer",
              signal: AbortSignal.timeout(5e3)
            });
            if (!response.ok) throw reasonError(`${what} isn't available (HTTP ${response.status})`);
            bytes = await response.arrayBuffer();
          } catch (error) {
            throw reasonError(described(error, what));
          }
          const digest = await crypto.subtle.digest("SHA-256", bytes);
          const integrity = "sha256-" + btoa(String.fromCharCode(...new Uint8Array(digest)));
          if (integrity !== selection.integrity.script)
            throw reasonError(`${what} arrived damaged (checksum mismatch)`);
          scriptURL = URL.createObjectURL(new Blob([bytes], { type: "text/javascript" }));
          revoke = scriptURL;
        }
        module = selection.local ? await importLocal(scriptURL) : await Promise.race([
          import(scriptURL).catch((error) => {
            throw reasonError(`reader release ${selection.version} couldn't start (${error.message}; the site's security policy may block it)`);
          }),
          new Promise(
            (_, reject) => setTimeout(() => reject(reasonError(`reader release ${selection.version} took too long to start (over 5 s)`)), 5e3)
          )
        ]);
        if (typeof module.init !== "function") throw reasonError(`${selection.local ? "this book's own reader" : `reader release ${selection.version}`} is incomplete (no init())`);
      } catch (error) {
        remoteLink?.remove();
        throw error;
      } finally {
        if (revoke) URL.revokeObjectURL(revoke);
      }
      if (remoteLink) remoteLink.media = "all";
      if (localLink) localLink.disabled = !selection.local;
      window.webbookUI = selection;
      root.dataset.webbookUi = selection.local ? "local" : selection.version;
      window.webbookUIStatus = { channel: channel || null, version: selection.local ? null : selection.version, reason: selection.local ? reason : null };
      if (channel && selection.local) say(override === "local" ? "info" : "warn", `Reader updates: using this book's own reader, because ${reason || "of an unknown problem"}.`);
      else if (channel) say("info", `Reader updates: using reader release ${selection.version}.`);
      let startupTimer;
      try {
        await Promise.race([
          module.init(),
          new Promise((_, reject) => {
            startupTimer = setTimeout(() => reject(new Error("Reader startup timeout")), 1e4);
          })
        ]);
        write(sessionStorageSafe, key + ":force-local", null);
      } catch (error) {
        error.webbookStartup = true;
        throw error;
      } finally {
        clearTimeout(startupTimer);
      }
    }
    async function importLocal(href) {
      const importing = import(href);
      let waiting = false, giveUp;
      const slow = setTimeout(() => {
        waiting = true;
        say("info", "Reader: still arriving after 5 s, so the plain page shows until it's here.");
        baseline();
      }, 5e3);
      try {
        const module = await Promise.race([
          importing,
          new Promise((_, reject) => {
            giveUp = setTimeout(() => reject(Object.assign(new Error("Reader download stalled"), { webbookStalled: true })), 12e4);
          })
        ]);
        if (waiting) root.classList.add("webbook-js");
        return module;
      } finally {
        clearTimeout(slow);
        clearTimeout(giveUp);
      }
    }
    async function failLocal(error) {
      say("warn", `Reader: this book's own reader couldn't start (${error?.webbookReason || error?.message || error}), so this tab shows the plain page.`);
      write(sessionStorageSafe, baselineKey, "1");
      if (read(sessionStorageSafe, baselineKey)) location.reload();
      else {
        const target = new URL(location.href);
        target.searchParams.set("webbook-baseline", "1");
        location.replace(target);
      }
    }
    try {
      await load(selected);
    } catch (error) {
      if (error.webbookStalled) {
        say("warn", "Reader: this book's own reader stopped arriving, so this page shows the plain page.");
        return baseline();
      }
      const failure = failureDecision(selected.local, error.webbookStartup);
      if (failure === "reload-local") {
        say("warn", `Reader updates: reader release ${selected.version} failed to start (${error?.message || error}); reloading with this book's own reader.`);
        write(localStorageSafe, key + ":bad:" + selected.version, "1");
        write(sessionStorageSafe, key + ":bad:" + selected.version, "1");
        write(sessionStorageSafe, key + ":force-local", "1");
        if (read(sessionStorageSafe, key + ":force-local")) location.reload();
        else {
          const target = new URL(location.href);
          target.searchParams.set("webbook-ui-fallback", "local");
          location.replace(target);
        }
      } else if (failure === "local") {
        because(described(error, `reader release ${selected.version}`));
        try {
          await load(local);
        } catch (localError) {
          if (localError.webbookStalled) {
            say("warn", "Reader: this book's own reader stopped arriving, so this page shows the plain page.");
            baseline();
          } else await failLocal(localError);
        }
      } else await failLocal(error);
    }
  })();
})();

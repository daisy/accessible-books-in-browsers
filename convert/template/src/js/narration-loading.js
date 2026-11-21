// Narration that fails to load (usually a dropped connection) would otherwise leave the controls
// doing nothing, with no word why. The audio is tried once more, quietly; if that fails too, the
// reader is told, with a button to try again. A timing file that fails to load is reported the
// same way, and trying again reloads the page, since the browser won't fetch a track twice.
import { announceReaderAction, initReaderActionStatus } from './reader-actions.js';

const MESSAGE = "The narration couldn't load. Check the connection, then Try again.";
const retried = new WeakMap();

// A failure can come before the rest of the reader has started, so make sure there's somewhere to say it
function reportFailure(retry) {
    initReaderActionStatus();
    announceReaderAction(MESSAGE, { action: { label: 'Try again', run: retry } });
}

export function watchNarrationLoading(audio) {
    audio.addEventListener('error', failed);
    // The browser starts loading the audio before the reader's script runs, so it may have failed already
    if (audio.error) failed();

    function failed() {
        if (!audio.error || audio.error.code === MediaError.MEDIA_ERR_ABORTED) return;
        const src = audio.currentSrc || audio.getAttribute('src');
        const play = !audio.paused;
        if (retried.get(audio) !== src) {
            retried.set(audio, src);
            reload(audio, play);
            return;
        }
        reportFailure(() => reload(audio, play));
    }
    // Once it has loaded, a later failure gets its own quiet retry
    audio.addEventListener('loadedmetadata', () => retried.delete(audio));
}

// The browser won't load failed audio again when asked to play it, so Play does that
export function playAfterFailure(audio) {
    if (!audio.error || audio.error.code === MediaError.MEDIA_ERR_ABORTED) return false;
    reload(audio, true);
    return true;
}

export function watchTimingLoading(trackEl) {
    const report = () => reportFailure(() => location.reload());
    if (trackEl.readyState === HTMLTrackElement.ERROR) report();
    else if (trackEl.readyState !== HTMLTrackElement.LOADED) trackEl.addEventListener('error', report, { once: true });
}

function reload(audio, play) {
    const time = audio.currentTime;
    audio.load();
    if (time) audio.addEventListener('loadedmetadata', () => { audio.currentTime = time; }, { once: true });
    if (play) audio.play().catch(() => {});
}

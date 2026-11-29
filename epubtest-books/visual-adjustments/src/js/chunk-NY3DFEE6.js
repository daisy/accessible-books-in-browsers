import {
  cancelSoundPause,
  clearAutoplayRequest,
  endNotePause,
  pageAudio,
  pauseSpeech,
  pausedForSound,
  playSpeech,
  requestAutoplayForForwardSpineLink,
  speechAvailable,
  speechPlaying
} from "./chunk-LPILGM6U.js";
import "./chunk-JJPBXBH7.js";

// template/src/js/media-session.js
function initMediaSessionControls() {
  try {
    initMediaSession();
  } catch (error) {
    console.warn("Media Session controls unavailable.", error);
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
    getReaderAudio()?.pause();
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
      const audio = getReaderAudio();
      navigator.mediaSession.playbackState = speech ? speechPlaying() ? "playing" : "paused" : audio ? audio.paused || audio.ended ? "paused" : "playing" : "none";
    } catch {
    }
  };
  const trackPageAudio = () => {
    const audio = getReaderAudio();
    if (trackedAudio !== audio) {
      for (const event of ["play", "pause", "ended"]) {
        trackedAudio?.removeEventListener(event, syncPlaybackState);
        audio?.addEventListener(event, syncPlaybackState);
      }
      trackedAudio = audio;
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
function getReaderAudio() {
  return pageAudio();
}
function hasUsableAudio(audio = getReaderAudio()) {
  return Boolean(audio && (audio.getAttribute("src") || audio.currentSrc || audio.querySelector("source[src]")));
}
function playReaderAudio() {
  const audio = getReaderAudio();
  if (!hasUsableAudio(audio)) return false;
  const playPromise = audio.play();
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
  const audio = getReaderAudio();
  if (delta > 0 && audio && !audio.paused && !audio.ended) {
    requestAutoplayForForwardSpineLink(link);
  } else {
    clearAutoplayRequest();
  }
  link.click();
  return true;
}
export {
  initMediaSessionControls
};

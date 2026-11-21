import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<main></main>', { url: 'https://books.example/chapter.html' });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.MediaError = { MEDIA_ERR_ABORTED: 1, MEDIA_ERR_NETWORK: 2 };
globalThis.HTMLTrackElement = { LOADED: 2, ERROR: 3 };
const { watchNarrationLoading, playAfterFailure } = await import('../src/js/narration-loading.js');

function fakeAudio() {
    const audio = new dom.window.EventTarget();
    Object.assign(audio, {
        error: null, paused: true, currentTime: 0, currentSrc: 'audio/one.mp3', loads: 0, plays: 0,
        getAttribute: () => 'audio/one.mp3',
        load() { this.loads++; this.error = null; this.currentTime = 0; },
        play() { this.plays++; this.paused = false; return Promise.resolve(); },
    });
    return audio;
}

function fail(audio) {
    audio.error = { code: MediaError.MEDIA_ERR_NETWORK };
    audio.dispatchEvent(new dom.window.Event('error'));
}

const notice = () => document.getElementById('webbook-action-notice');

test('a failed load is tried again quietly once, then the reader is told, with Try again', async () => {
    const audio = fakeAudio();
    watchNarrationLoading(audio);
    fail(audio);
    assert.equal(audio.loads, 1);
    assert.equal(notice(), null);
    fail(audio);
    assert.equal(audio.loads, 1);
    assert.match(notice().textContent, /couldn't load/);
    notice().querySelector('button').click();
    assert.equal(audio.loads, 2);
    await new Promise(resolve => setTimeout(resolve, 50));
    assert.match(document.getElementById('webbook-action-status').textContent, /couldn't load/);
});

test('audio that failed before the reader started is tried again', () => {
    const audio = fakeAudio();
    audio.error = { code: MediaError.MEDIA_ERR_NETWORK };
    watchNarrationLoading(audio);
    assert.equal(audio.loads, 1);
});

test('Play loads failed audio again and plays it; working audio is left to play normally', () => {
    const audio = fakeAudio();
    assert.equal(playAfterFailure(audio), false);
    audio.error = { code: MediaError.MEDIA_ERR_NETWORK };
    assert.equal(playAfterFailure(audio), true);
    assert.deepEqual([audio.loads, audio.plays], [1, 1]);
});

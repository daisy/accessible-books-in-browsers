import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { chooseAudioEncodingSettings, SMALL_AUDIO_ENCODING } from '../build/audio.js';
import { cacheKey, MERGE_VERSION } from '../build/audio-cache.js';
import { audioCleanupSettings } from '../build/audio-cleanup.js';

test('source-matched encoding uses the highest channel, sample-rate and bitrate settings', () => {
    assert.deepEqual(chooseAudioEncodingSettings([
        { bitrate: 47999, channels: 1, codec: 'mp3', sampleRate: 22050 },
        { bitrate: 64000, channels: 2, codec: 'mp3', sampleRate: 44100 }
    ], '.mp3'), {
        bitrateKbps: 64, channels: 2, codec: 'libmp3lame', extension: '.mp3', sampleRate: 44100
    });
    assert.equal(chooseAudioEncodingSettings([
        { bitrate: 48001, channels: 1, codec: 'mp3', sampleRate: 24000 }
    ], '.mp3').bitrateKbps, 49);
});

test('audio cache keys include the merge version and every encoding setting', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'webbook-audio-key-'));
    const source = path.join(dir, 'source.mp3');
    try {
        await fs.writeFile(source, 'audio');
        const segments = [{
            src: source, textSrc: 'page.xhtml#phrase',
            clipBegin: { seconds: 0 }, clipEnd: { seconds: 1 }
        }];
        const base = { bitrateKbps: 48, channels: 1, codec: 'libmp3lame', extension: '.mp3', sampleRate: 24000 };
        const cleanup = audioCleanupSettings(true, []);
        const original = await cacheKey(segments, base, cleanup);
        const changed = await cacheKey(segments, { ...base, bitrateKbps: 64 }, cleanup);
        const cleanupChanged = await cacheKey(segments, base, audioCleanupSettings(false, []));
        assert.notEqual(original, changed);
        assert.notEqual(original, cleanupChanged);
        assert.equal(MERGE_VERSION, 7);
    } finally {
        await fs.rm(dir, { recursive: true });
    }
});

test('small audio uses mono 24 kHz MP3 at 32 kb/s', () => {
    assert.deepEqual({ ...SMALL_AUDIO_ENCODING }, {
        bitrateKbps: 32, channels: 1, codec: 'libmp3lame', extension: '.mp3', sampleRate: 24000
    });
});

test('FFmpeg\'s report of an input gives its length, stream bitrate and codec, not the output\'s', async () => {
    const { parseFfmpegInputReport } = await import('../build/utils.js');
    const report = [
        "Input #0, mp3, from 'chapter.mp3':",
        '  Metadata:',
        '    title           : Chapter 1',
        '  Duration: 00:01:02.35, start: 0.025057, bitrate: 33 kb/s',
        '  Stream #0:0: Audio: mp3 (mp3float), 22050 Hz, mono, fltp, 32 kb/s',
        '  Stream #0:1: Video: mjpeg (Baseline), yuvj420p, 300x300, 90k tbr (attached pic)',
        "Output #0, wav, to 'probe.wav':",
        '  Stream #0:0: Audio: pcm_s16le, 22050 Hz, mono, s16, 352 kb/s'
    ].join('\n');
    assert.deepEqual(parseFfmpegInputReport(report), { duration: 62.35, bitrate: 32000, codec: 'mp3' });
    // Without a stream bitrate (some lossless sources), the file's
    assert.equal(parseFfmpegInputReport([
        '  Duration: 01:00:00.00, start: 0.000000, bitrate: 801 kb/s',
        '  Stream #0:0: Audio: flac, 44100 Hz, stereo, s16'
    ].join('\n')).bitrate, 801000);
    assert.equal(parseFfmpegInputReport('  Duration: N/A, bitrate: N/A').duration, null);
});

test('a decoded length is the sample count over the decoded stream\'s sample rate', async () => {
    const { parseDecodedDuration } = await import('../build/utils.js');
    assert.equal(parseDecodedDuration([
        '  Stream #0:0: Audio: mp3, 44100 Hz, stereo, fltp, 64 kb/s',
        "Output #0, null, to 'pipe:':",
        '  Stream #0:0: Audio: pcm_s16le, 24000 Hz, mono, s16, 384 kb/s',
        '[Parsed_astats_0 @ 0x1] Number of samples: 1798440'
    ].join('\n')), 74.935);
    assert.equal(parseDecodedDuration('no lengths here'), null);
});

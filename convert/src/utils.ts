import chardet from 'chardet';
import fs from 'fs-extra';
import path from 'path';
import ffmpeg from 'fluent-ffmpeg';
import tmp from 'tmp';
import { configureFfmpeg } from './ffmpeg.js';

export type ClockValue = {
    seconds: number;
    format: string;
};

function sniffEncoding(filepath: string): string {
    return chardet.detectFileSync(filepath)?.toString() ?? 'utf-8';
}

// Supports EPUB Media Overlays clock values:
// http://idpf.org/epub/30/spec/epub30-mediaoverlays.html#app-clock-examples
function toSeconds(value: string): ClockValue {
    let hours = 0;
    let mins = 0;
    let secs = 0;
    let format = 's';

    if (value.includes('min')) {
        mins = parseFloat(value.substring(0, value.indexOf('min')));
        format = 'min';
    }
    else if (value.includes('ms')) {
        const ms = parseFloat(value.substring(0, value.indexOf('ms')));
        secs = ms / 1000;
        format = 'ms';
    }
    else if (value.includes('s')) {
        secs = parseFloat(value.substring(0, value.indexOf('s')));
        format = 's';
    }
    else if (value.includes('h')) {
        hours = parseFloat(value.substring(0, value.indexOf('h')));
        format = 'h';
    }
    else {
        const parts = value.split(':');
        secs = parseFloat(parts.pop() ?? '0');
        if (parts.length > 0) mins = parseFloat(parts.pop() ?? '0');
        if (parts.length > 0) hours = parseFloat(parts.pop() ?? '0');
        format = 'hms';
    }

    return {
        seconds: hours * 3600 + mins * 60 + secs,
        format
    };
}

function addItem(key: string, value: string, obj: Record<string, string | string[]>): void {
    const existing = obj[key];
    if (existing) {
        if (Array.isArray(existing)) {
            existing.push(value);
        }
        else {
            obj[key] = [existing, value];
        }
    }
    else {
        obj[key] = value;
    }
}

function getFrag(str: string): string {
    const hashIndex = str.indexOf('#');
    return hashIndex === -1 ? '' : str.slice(hashIndex + 1);
}

// A book's href is a URL, so its path is percent-encoded ("my%20chapter.xhtml" for "my chapter.xhtml"):
// decoded, then resolved against a folder, it's a file path. An href that isn't valid encoding is
// used as it is.
function resolveHrefPath(directory: string, hrefPath: string): string {
    let decoded = hrefPath;
    try { decoded = decodeURIComponent(hrefPath); } catch { /* not valid percent-encoding */ }
    return path.resolve(directory, decoded);
}

function getWithoutFrag(str: string): string {
    const hashIndex = str.indexOf('#');
    return hashIndex === -1 ? str : str.slice(0, hashIndex);
}

// FFmpeg alone measures audio: no ffprobe to install. A WAV's length and format come from its
// header; any other file's from the report FFmpeg prints when it opens an input.

export type WavHeader = { channels: number; sampleRate: number; bits: number; duration: number };

async function readWavHeader(filename: string): Promise<WavHeader | null> {
    try {
        const bytes: Uint8Array = await fs.readFile(filename);
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        if (bytes.byteLength < 12 || String.fromCharCode(...bytes.subarray(0, 4)) !== 'RIFF') return null;
        let offset = 12;
        let format: { channels: number; sampleRate: number; bits: number } | null = null;
        while (offset + 8 <= view.byteLength) {
            const id = String.fromCharCode(...bytes.subarray(offset, offset + 4));
            let size = view.getUint32(offset + 4, true);
            if (id === 'fmt ') format = { channels: view.getUint16(offset + 10, true), sampleRate: view.getUint32(offset + 12, true), bits: view.getUint16(offset + 22, true) };
            if (id === 'data') {
                if (!format || !format.sampleRate || !format.channels || !format.bits) return null;
                size = Math.min(size, view.byteLength - offset - 8);
                return { ...format, duration: size / (format.sampleRate * format.channels * format.bits / 8) };
            }
            offset += 8 + size + (size % 2);
        }
        return null;
    } catch {
        return null;
    }
}

export type FfmpegInputReport = { duration: number | null; bitrate: number; codec: string };

// The input part of FFmpeg's report: "Duration: 00:01:02.35, start: 0.000000, bitrate: 33 kb/s"
// and "Stream #0:0: Audio: mp3 (mp3float), 22050 Hz, mono, fltp, 32 kb/s". The stream's bitrate
// is preferred, then the file's (as ffprobe's stream bit_rate, then format bit_rate). FFmpeg prints
// whole kb/s, so the bitrate is a multiple of 1000.
function parseFfmpegInputReport(stderr: string): FfmpegInputReport {
    const outputAt = stderr.search(/^Output #0/m);
    const input = outputAt === -1 ? stderr : stderr.slice(0, outputAt);
    const length = input.match(/Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/);
    const audio = input.match(/^\s*Stream #\d+:\d+.*?: Audio: ([^\s,]+).*$/m);
    const streamKbps = audio?.[0].match(/(\d+) kb\/s/);
    const fileKbps = input.match(/Duration: .*?bitrate: (\d+) kb\/s/);
    return {
        duration: length ? Number(length[1]) * 3600 + Number(length[2]) * 60 + Number(length[3]) : null,
        bitrate: Number(streamKbps?.[1] ?? fileKbps?.[1] ?? 0) * 1000,
        codec: audio?.[1] ?? ''
    };
}

// Runs FFmpeg on one input and returns its report (stderr), every line of it: a book's MP3 can
// list many chapters and tags before its streams.
async function runForReport(input: string, outputOptions: string[], output: string): Promise<string> {
    await configureFfmpeg();
    return new Promise((resolve, reject) => {
        ffmpeg({ stdoutLines: 0 }).input(input)
            .inputOptions(['-hide_banner'])
            .outputOptions(outputOptions)
            .output(output)
            .on('error', reject)
            .on('end', (_stdout, stderr) => resolve(stderr ?? ''))
            .run();
    });
}

// A WAV's length is its header's sample count. Any other file is decoded to nothing and FFmpeg
// counts the samples (astats): FFmpeg 6's estimate from an MP3's header ran about 0.07 seconds
// long on the converter's own MP3s, and its progress time stops at the last frame's start.
const SAMPLE_COUNT = ['-af astats=measure_perchannel=none:measure_overall=Number_of_samples', '-f null'];

async function getDuration(filename: string): Promise<number> {
    const wav = await readWavHeader(filename);
    if (wav) return wav.duration;
    const decoded = parseDecodedDuration(await runForReport(filename, SAMPLE_COUNT, '-'));
    if (decoded === null) throw new Error(`FFmpeg did not report the length of ${filename}`);
    return decoded;
}

// astats's sample count (per channel) over the decoded stream's sample rate
function parseDecodedDuration(stderr: string): number | null {
    const samples = [...stderr.matchAll(/Number of samples: (\d+)/g)].pop();
    const outputAt = stderr.search(/^Output #0/m);
    const rate = (outputAt === -1 ? stderr : stderr.slice(outputAt)).match(/Stream #\d+:\d+.*?: Audio: .*?(\d+) Hz/);
    return samples && rate ? Number(samples[1]) / Number(rate[1]) : null;
}

export type AudioProperties = {
    bitrate: number;
    channels: number;
    codec: string;
    sampleRate: number;
};

// The source's channels and sample rate come from a tenth of a second decoded to WAV at its own
// format, read from the WAV's header (FFmpeg's words for channel layouts vary)
async function getAudioProperties(filename: string): Promise<AudioProperties> {
    const dirname = tmp.dirSync({ unsafeCleanup: true }).name;
    const sample = path.join(dirname, 'probe.wav');
    try {
        const report = parseFfmpegInputReport(
            await runForReport(filename, ['-map 0:a:0', '-t 0.1', '-c:a pcm_s16le', '-f wav'], sample));
        const header = await readWavHeader(sample);
        return {
            bitrate: report.bitrate,
            channels: header?.channels || 1,
            codec: report.codec,
            sampleRate: header?.sampleRate || 44100
        };
    } finally {
        await fs.remove(dirname).catch(() => {});
    }
}

function toPosixPath(value: string): string {
    return value.split(/[\\/]/).join('/');
}

export {
    addItem,
    getAudioProperties,
    getDuration,
    getFrag,
    getWithoutFrag,
    parseDecodedDuration,
    parseFfmpegInputReport,
    readWavHeader,
    resolveHrefPath,
    sniffEncoding,
    toPosixPath,
    toSeconds
};

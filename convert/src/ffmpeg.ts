import { constants as fsConstants } from 'fs';
import fs from 'fs/promises';
import ffmpeg from 'fluent-ffmpeg';
import winston from 'winston';

let configured = false;
let ffmpegPath = 'ffmpeg';

// Which FFmpeg the converter runs, in order:
// 1. WEBBOOK_FFMPEG, the path to an FFmpeg 6 or later that an installer provides (DAISY Pipeline)
// 2. ffmpeg-static's download (FFmpeg 6), for a converter installed with npm
// 3. ffmpeg on PATH
async function configureFfmpeg(): Promise<void> {
    if (configured) return;
    skipCapabilityCheck();

    const fromEnvironment = globalThis.process?.env?.WEBBOOK_FFMPEG?.trim();
    if (fromEnvironment) {
        await checkBinary(fromEnvironment, 'WEBBOOK_FFMPEG names a file that is missing or not executable');
        useFfmpeg(fromEnvironment);
    }
    else {
        // ffmpeg-static (FFmpeg 6): @ffmpeg-installer/ffmpeg shipped FFmpeg 4.4, whose MP3 decoder added a
        // whistle at about 6.9 kHz to Kusamakura's 24 kHz narration (found 2026-11-16, plan 19 spike)
        await useInstalledFfmpeg('ffmpeg-static');
    }
    configured = true;
}

// Before each command, fluent-ffmpeg reads FFmpeg's lists of formats and codecs to check the
// command's are there. FFmpeg 8 added a column to the format list, which fluent-ffmpeg (no longer
// maintained) misreads: every format looks unavailable, and narration failed with "Input format
// concat is not available". FFmpeg reports a missing format or codec itself, so the check goes.
function skipCapabilityCheck(): void {
    const command = (ffmpeg as unknown as { prototype?: { _checkCapabilities?: unknown } }).prototype;
    if (command && typeof command._checkCapabilities === 'function') {
        command._checkCapabilities = (callback: () => void) => callback();
    }
}

// The FFmpeg that configureFfmpeg chose, for code that starts it directly
function configuredFfmpegPath(): string {
    return ffmpegPath;
}

function useFfmpeg(binaryPath: string): void {
    ffmpegPath = binaryPath;
    ffmpeg.setFfmpegPath(binaryPath);
}

async function useInstalledFfmpeg(moduleName: string): Promise<void> {
    let binaryPath: string | undefined;
    try {
        const mod = await import(moduleName);
        // ffmpeg-static exports the binary's path
        binaryPath = typeof mod.default === 'string' ? mod.default : undefined;
    }
    catch (err) {
        winston.warn(`${moduleName} is unavailable; using ffmpeg from PATH if available.`);
        return;
    }
    if (!binaryPath) return;
    // Newer npm versions skip dependency install scripts that package.json's allowScripts doesn't
    // approve. Without its script, ffmpeg-static has no binary, and FFmpeg then fails later with a
    // misleading message such as "Input format concat is not available".
    await checkBinary(binaryPath, `The ${moduleName} package's install script did not run: approve it in `
        + 'allowScripts in package.json, then reinstall with npm ci. The FFmpeg it should have downloaded is missing or not executable');
    useFfmpeg(binaryPath);
}

async function checkBinary(binaryPath: string, problem: string): Promise<void> {
    try {
        await fs.access(binaryPath, fsConstants.X_OK);
    }
    catch {
        throw new Error(`${problem}: ${binaryPath}`);
    }
}

export { configureFfmpeg, configuredFfmpegPath };

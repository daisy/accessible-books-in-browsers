import { constants as fsConstants } from 'fs';
import fs from 'fs/promises';
import ffmpeg from 'fluent-ffmpeg';
import winston from 'winston';

let configured = false;

async function configureFfmpeg(): Promise<void> {
    if (configured) return;

    // ffmpeg-static (FFmpeg 6): @ffmpeg-installer/ffmpeg shipped FFmpeg 4.4, whose MP3 decoder added a
    // whistle at about 6.9 kHz to Kusamakura's 24 kHz narration (found 2026-11-16, plan 19 spike)
    await setInstalledBinary('ffmpeg-static', 'ffmpeg');
    await setInstalledBinary('@ffprobe-installer/ffprobe', 'ffprobe');
    configured = true;
}

async function setInstalledBinary(moduleName: string, binaryName: 'ffmpeg' | 'ffprobe'): Promise<void> {
    let binaryPath: string | undefined;
    try {
        const mod = await import(moduleName);
        // @ffprobe-installer exports { path }; ffmpeg-static exports the path itself
        binaryPath = mod.path ?? mod.default?.path ?? (typeof mod.default === 'string' ? mod.default : undefined);
    }
    catch (err) {
        winston.warn(`${moduleName} is unavailable; using ${binaryName} from PATH if available.`);
        return;
    }
    if (!binaryPath) return;
    await checkInstalledBinary(moduleName, binaryName, binaryPath);

    if (binaryName === 'ffmpeg') {
        ffmpeg.setFfmpegPath(binaryPath);
    }
    else {
        ffmpeg.setFfprobePath(binaryPath);
    }
}

// Newer npm versions skip dependency install scripts that package.json's allowScripts doesn't approve.
// Without its script, ffmpeg-static has no binary and @ffprobe-installer's isn't executable; FFmpeg
// then fails later with a misleading message such as "Input format concat is not available".
async function checkInstalledBinary(moduleName: string, binaryName: string, binaryPath: string): Promise<void> {
    try {
        await fs.access(binaryPath, fsConstants.X_OK);
    }
    catch {
        throw new Error(`${binaryName} is missing or not executable at ${binaryPath}. `
            + `The ${moduleName} package's install script did not run: approve it in allowScripts in package.json, then reinstall with npm ci.`);
    }
}

export { configureFfmpeg };

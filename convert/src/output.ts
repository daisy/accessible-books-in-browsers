import fs from 'fs-extra';
import path from 'path';
import tmp from 'tmp';

const OutputLayout = {
    audioDir: 'audio',
    imagesDir: 'images',
    serviceWorkerFilename: 'sw.js',
    vttDir: 'vtt'
} as const;

export type OutputPaths = {
    output: string;
    stagingDir: string;
    audioDir: string;
    imagesDir: string;
    // Beside the book's folder, not in it: they describe the conversion and aren't part of the
    // book (user, 2026-12-07). out/moby-dick gets out/moby-dick-conversion-report.md and
    // out/moby-dick-conversion.log.
    reportFile: string;
    logFile: string;
    vttDir: string;
};

function besideOutput(output: string, suffix: string): string {
    const folder = path.resolve(output);
    return path.join(path.dirname(folder), path.basename(folder) + suffix);
}

async function createOutputStaging(output: string): Promise<OutputPaths> {
    tmp.setGracefulCleanup();
    const stagingDir = tmp.dirSync({ prefix: 'webbook-', unsafeCleanup: true }).name;
    const paths = {
        output,
        stagingDir,
        audioDir: path.join(stagingDir, OutputLayout.audioDir),
        imagesDir: path.join(stagingDir, OutputLayout.imagesDir),
        reportFile: besideOutput(output, '-conversion-report.md'),
        logFile: besideOutput(output, '-conversion.log'),
        vttDir: path.join(stagingDir, OutputLayout.vttDir)
    };

    await fs.ensureDir(paths.audioDir);
    await fs.ensureDir(paths.imagesDir);
    await fs.ensureDir(paths.vttDir);
    await fs.ensureDir(path.dirname(paths.reportFile));
    return paths;
}

// The real path, through symbolic links and in the file system's own letter case; for a path that
// doesn't exist yet, its nearest existing folder's, with the rest added
async function realPath(file: string): Promise<string> {
    const rest: string[] = [];
    for (let current = path.resolve(file); ; current = path.dirname(current)) {
        try { return path.join(await fs.realpath.native(current), ...rest.reverse()); }
        catch { if (path.dirname(current) === current) return path.resolve(file); rest.push(path.basename(current)); }
    }
}

const overlaps = (a: string, b: string) => a === b || a.startsWith(b + path.sep) || b.startsWith(a + path.sep);

// The output folder is replaced, so it mustn't be, contain or be inside the EPUB or the template:
// that would delete them. Checked before converting.
async function checkOutputPath(output: string, others: { input: string; template: string }): Promise<void> {
    const target = await realPath(output);
    // A file there would be replaced by the book's folder, and a whole drive with it
    if (path.parse(target).root === target)
        throw new Error(`The output folder ${output} is the root of a drive. Choose a folder for the book.`);
    const existing = await fs.stat(target).catch(() => null);
    if (existing && !existing.isDirectory())
        throw new Error(`The output ${output} is a file, not a folder. Choose a folder for the book.`);
    for (const [name, other] of Object.entries(others)) {
        if (overlaps(target, await realPath(other)))
            throw new Error(`The output folder ${output} overlaps the ${name === 'input' ? 'EPUB' : 'template'} (${other}). Choose a separate output folder.`);
    }
}

// The finished book replaces any earlier one only once it's ready: the old folder is moved aside
// first, and deleted last, so a failed move leaves it in place
async function finalizeOutput(paths: OutputPaths): Promise<void> {
    await fs.ensureDir(path.dirname(paths.output));
    const previous = await fs.pathExists(paths.output) ? `${paths.output}.webbook-previous-${process.pid}` : null;
    if (previous) await fs.move(paths.output, previous, { overwrite: true });
    try { await fs.move(paths.stagingDir, paths.output); }
    catch (error) { if (previous) await fs.move(previous, paths.output); throw error; }
    if (previous) await fs.remove(previous);
}

async function discardOutputStaging(paths: OutputPaths): Promise<void> {
    await fs.remove(paths.stagingDir);
}

function outputPath(paths: OutputPaths, filename: string): string {
    return path.join(paths.stagingDir, filename);
}

export {
    checkOutputPath,
    createOutputStaging,
    discardOutputStaging,
    finalizeOutput,
    OutputLayout,
    outputPath
};

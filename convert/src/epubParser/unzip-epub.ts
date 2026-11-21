import extractZip from 'extract-zip';
import fs from 'fs-extra';
import path from 'path';
import tmp from 'tmp';
import winston from 'winston';

async function unzip(inputFilename: string): Promise<string> {
    const tmpdir = tmp.dirSync({ unsafeCleanup: true }).name;
    try {
        await extractZip(inputFilename, { dir: tmpdir });
    }
    catch (err) {
        await retryUnzip(inputFilename, tmpdir, err as Error);
    }
    try {
        await refuseLinks(tmpdir);
    } catch (error) {
        // Removes the links themselves, never what they point to
        await fs.remove(tmpdir);
        throw error;
    }
    return tmpdir;
}

// A ZIP can hold symbolic links, and the unzipper recreates them; an unpacked folder can have them
// too. An EPUB never needs one, and a link would bring a file from outside the book (from anywhere
// on this computer) into the output.
export async function refuseLinks(directory: string, root = directory): Promise<void> {
    for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
        const file = path.join(directory, entry.name);
        if (entry.isSymbolicLink()) {
            throw new Error(`The EPUB has a symbolic link (${path.relative(root, file)}), which an EPUB can't have. Nothing was converted.`);
        }
        if (entry.isDirectory()) await refuseLinks(file, root);
    }
}

async function retryUnzip(inputFilename: string, output: string, err: Error): Promise<void> {
    const invalidCommentLengthMatch = err.message.match(/invalid comment length\. expected: (\d+)\. found: (\d)/);
    if (!invalidCommentLengthMatch) {
        winston.error('The ZIP archive could not be repaired.');
        throw err;
    }

    winston.info('Trying to repair the archive and unzip again...');
    try {
        const tmpEPUB = tmp.fileSync({ unsafeCleanup: true }).name;
        const size = fs.statSync(inputFilename).size;
        const truncatedSize = size - parseInt(invalidCommentLengthMatch[1], 10);
        fs.copySync(inputFilename, tmpEPUB);
        fs.truncateSync(tmpEPUB, truncatedSize);
        await extractZip(tmpEPUB, { dir: output });
    }
    catch (error) {
        winston.error('The ZIP archive could not be repaired.');
        throw error;
    }
}

export { unzip };

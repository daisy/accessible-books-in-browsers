// Builds the converter as one JavaScript file for Node, with the reader template beside it, for
// packaging inside another program (the DAISY Pipeline module's jar). Run after `npm run build`.
//
//   node scripts/build-node-bundle.mjs <output-folder>
//
// The folder mirrors convert/, so the converter finds its files where it always does:
//   package.json      name and version (the converter records its version in each book)
//   build/index.js    the converter and every dependency it uses
//   template/         the reader template (tests left out)
//   options.txt       the DAISY Pipeline script's options and their flags (pipeline-script.mjs)
//   files.txt         every file above, one relative path per line
// Run it with: node build/index.js convert <epub> <output> template
// FFmpeg isn't included: set WEBBOOK_FFMPEG to an FFmpeg 6 or later, or have ffmpeg on PATH.
// The optional --check (Ace and axe) needs a full install from npm and isn't available here.
import { build } from 'esbuild';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { optionsTable } from './pipeline-script.mjs';

const convertRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [destination] = process.argv.slice(2);
if (!destination) throw new Error('Usage: node scripts/build-node-bundle.mjs <output-folder>');
const output = path.resolve(destination);
await fs.rm(output, { recursive: true, force: true });

const result = await build({
    entryPoints: [path.join(convertRoot, 'build/index.js')],
    outfile: path.join(output, 'build/index.js'),
    bundle: true, platform: 'node', format: 'esm', target: 'node20',
    // CommonJS dependencies use require() and __dirname (fluent-ffmpeg names its presets folder,
    // which the converter doesn't use), which an ES module bundle has to define
    banner: { js: [
        "import { createRequire as __webbookCreateRequire } from 'node:module';",
        "import { fileURLToPath as __webbookFileURLToPath } from 'node:url';",
        "import { dirname as __webbookDirname } from 'node:path';",
        'const require = __webbookCreateRequire(import.meta.url);',
        'const __filename = __webbookFileURLToPath(import.meta.url);',
        'const __dirname = __webbookDirname(__filename);'
    ].join('\n') },
    // fluent-ffmpeg's index.js can load a coverage build that isn't published. Node warns about its
    // built-in punycode, which jsdom's URL code asks for, outside node_modules (as the bundle is):
    // the npm package is the same code.
    alias: {
        'fluent-ffmpeg': path.join(convertRoot, 'node_modules/fluent-ffmpeg/lib/fluent-ffmpeg.js'),
        'punycode': path.join(convertRoot, 'node_modules/punycode/punycode.js')
    },
    // ffmpeg-static locates its download beside its own files, which a bundle doesn't have: the
    // converter imports it by name at run time and moves on to WEBBOOK_FFMPEG's or PATH's FFmpeg
    // when it's missing. jsdom uses canvas only if it's installed, and its synchronous XHR worker
    // isn't used (the converter loads no pages over the network).
    external: ['ffmpeg-static', 'canvas'],
    plugins: [{
        name: 'dependency-fixes',
        setup(b) {
            const replaceIn = (filter, from, to) => b.onLoad({ filter }, async args => {
                const source = await fs.readFile(args.path, 'utf8');
                if (!source.includes(from)) throw new Error(`${args.path} no longer contains: ${from}`);
                return { contents: source.replace(from, to), loader: 'js' };
            });
            replaceIn(/jsdom[\\/]lib[\\/]jsdom[\\/]living[\\/]xhr[\\/]XMLHttpRequest-impl\.js$/,
                'require.resolve ? require.resolve("./xhr-sync-worker.js") : null', 'null');
            // new Buffer(size) is deprecated, and Node warns outside node_modules; Buffer.alloc(size)
            // gives the same zero-filled buffer (extract-zip's EPUB reading)
            replaceIn(/fd-slicer[\\/]index\.js$/, 'new Buffer(toRead)', 'Buffer.alloc(toRead)');
        }
    }],
    metafile: true, logLevel: 'warning',
});

// The Pipeline script's options, for the module's Java to pass on (pipeline-script.mjs)
await fs.writeFile(path.join(output, 'options.txt'), optionsTable());
const { name, version } = JSON.parse(await fs.readFile(path.join(convertRoot, 'package.json'), 'utf8'));
await fs.writeFile(path.join(output, 'package.json'), JSON.stringify({ name, version, type: 'module', private: true }, null, 2) + '\n');
await fs.cp(path.join(convertRoot, 'template'), path.join(output, 'template'), {
    recursive: true,
    filter: source => path.relative(path.join(convertRoot, 'template'), source).split(path.sep)[0] !== 'test'
});
// files.txt lists every file, for a program that carries the folder inside an archive (a jar) and
// unpacks it: one relative path per line, sorted, with / between folders
const files = [];
const walk = async dir => {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) await walk(full);
        else files.push(path.relative(output, full).split(path.sep).join('/'));
    }
};
await walk(output);
files.sort();
await fs.writeFile(path.join(output, 'files.txt'), files.join('\n') + '\n');
const bytes = Object.values(result.metafile.outputs).reduce((sum, file) => sum + file.bytes, 0);
console.log(`Converter bundle: ${output} (build/index.js ${Math.round(bytes / 1024)} KB)`);

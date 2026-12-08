// Builds the converter as one JavaScript file for Node, with the reader template beside it, for
// packaging inside another program (the DAISY Pipeline module's jar). Run after `npm run build`.
//
//   node scripts/build-node-bundle.mjs <output-folder>
//
// The folder mirrors convert/, so the converter finds its files where it always does:
//   package.json      name and version (the converter records its version in each book)
//   build/index.js    the converter and every dependency it uses
//   template/         the reader template (tests left out)
// Run it with: node build/index.js convert <epub> <output> template
// FFmpeg isn't included: set WEBBOOK_FFMPEG to an FFmpeg 6 or later, or have ffmpeg on PATH.
// The optional --check (Ace and axe) needs a full install from npm and isn't available here.
import { build } from 'esbuild';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
    // fluent-ffmpeg's index.js can load a coverage build that isn't published
    alias: { 'fluent-ffmpeg': path.join(convertRoot, 'node_modules/fluent-ffmpeg/lib/fluent-ffmpeg.js') },
    // ffmpeg-static locates its download beside its own files, which a bundle doesn't have: the
    // converter imports it by name at run time and moves on to WEBBOOK_FFMPEG's or PATH's FFmpeg
    // when it's missing. jsdom uses canvas only if it's installed, and its synchronous XHR worker
    // isn't used (the converter loads no pages over the network).
    external: ['ffmpeg-static', 'canvas'],
    plugins: [{
        name: 'jsdom-sync-xhr',
        setup(b) {
            b.onLoad({ filter: /jsdom[\\/]lib[\\/]jsdom[\\/]living[\\/]xhr[\\/]XMLHttpRequest-impl\.js$/ }, async args => ({
                contents: (await fs.readFile(args.path, 'utf8'))
                    .replace('require.resolve ? require.resolve("./xhr-sync-worker.js") : null', 'null'),
                loader: 'js'
            }));
        }
    }],
    metafile: true, logLevel: 'warning',
});

const { name, version } = JSON.parse(await fs.readFile(path.join(convertRoot, 'package.json'), 'utf8'));
await fs.writeFile(path.join(output, 'package.json'), JSON.stringify({ name, version, type: 'module', private: true }, null, 2) + '\n');
await fs.cp(path.join(convertRoot, 'template'), path.join(output, 'template'), {
    recursive: true,
    filter: source => path.relative(path.join(convertRoot, 'template'), source).split(path.sep)[0] !== 'test'
});
const bytes = Object.values(result.metafile.outputs).reduce((sum, file) => sum + file.bytes, 0);
console.log(`Converter bundle: ${output} (build/index.js ${Math.round(bytes / 1024)} KB)`);

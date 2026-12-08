# EPUB to web book: DAISY Pipeline 2 module

The `epub3-to-webbook` script converts an EPUB into a web book. The jar carries the converter (a
single-file Node build plus the reader template) under `webbook-converter/` and unpacks it on first
use, once per version, into the temporary folder.

## Options

The script offers the same options as the browser converter, with the same defaults and wording,
plus the reader update channel. They're generated from the converter's options list
(`convert/src/options.ts`) by `convert/scripts/pipeline-script.mjs`, which writes
`src/main/resources/xml/xproc/`: change the list, not those files, then run

```sh
node convert/scripts/pipeline-script.mjs pipeline-module/epub3-to-webbook
```

The converter's tests fail when the XProc files and the list disagree. The bundled converter
carries `options.txt`, from which the Java builds the command line, so a new option needs no Java
change.

## Needs

- **Node.js 20 or later:** `WEBBOOK_NODE` (or `-Depub3-to-webbook.node`), else `node` on PATH. An
  Electron app can name its own executable and set `ELECTRON_RUN_AS_NODE=1` in the engine's
  environment.
- **FFmpeg 6 or later,** for narrated books: `WEBBOOK_FFMPEG` in the engine's environment, else
  `ffmpeg` on PATH.

For development, `WEBBOOK_CONVERTER_SCRIPT` and `WEBBOOK_CONVERTER_TEMPLATE` (both, or neither)
run a converter from a checkout instead of the bundled one.

## Build

```sh
cd convert
npm ci
npm run build
node scripts/build-node-bundle.mjs ../pipeline-module/epub3-to-webbook/build/webbook-converter

cd ../pipeline-module/epub3-to-webbook
mvn --settings settings.xml clean package -DskipTests
```

The build stops if the converter bundle hasn't been built. Everything comes from Maven Central, but
some older Pipeline POMs name repositories over `http://`, which Maven 3.8 and later blocks. A
`settings.xml` with this mirror gets past them:

```xml
<settings>
  <mirrors>
    <mirror>
      <id>http-repositories-to-central</id>
      <mirrorOf>external:http:*</mirrorOf>
      <url>https://repo.maven.apache.org/maven2</url>
    </mirror>
  </mirrors>
</settings>
```

## Install

A job has two results: Web book, the book's folder, and Conversion report, with
`conversion-report.md`. The converter's log becomes the job's messages.

Copy `target/epub3-to-webbook-<version>.jar` into the Pipeline distribution's `modules/` folder, then
run, for example:

```sh
cli/dp2 epub3-to-webbook --data data.zip --source book.epub --output out
```

Releases are tagged `pipeline-module-v<version>`, with the jar attached.

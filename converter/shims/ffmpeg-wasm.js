// Browser converter (plan 19): fluent-ffmpeg's interface, building the same command line it would
// and running it in ffmpeg.wasm (ffmpeg-wasm-runner.js).
import path from 'path-browserify';
import { runFfmpeg } from './ffmpeg-wasm-runner.js';

class Command {
    constructor() { this.inputs = []; this.options = []; this.handlers = {}; }
    input(file) { this.inputs.push({ file, options: [] }); return this; }
    inputOptions(list) { this.inputs[this.inputs.length - 1].options.push(...[].concat(list).flatMap(o => o.split(' '))); return this; }
    audioFilters(filters) { this.options.push('-af', [].concat(filters).join(',')); return this; }
    audioCodec(codec) { this.options.push('-c:a', codec); return this; }
    audioChannels(n) { this.options.push('-ac', String(n)); return this; }
    audioFrequency(n) { this.options.push('-ar', String(n)); return this; }
    audioBitrate(b) { this.options.push('-b:a', String(b)); return this; }
    outputOptions(list) { this.options.push(...[].concat(list).flatMap(o => o.split(' '))); return this; }
    output(file) { this.out = file; return this; }
    on(event, handler) { this.handlers[event] = handler; return this; }
    run() {
        const args = ['-hide_banner', '-y'];
        for (const input of this.inputs) args.push(...input.options, '-i', input.file);
        args.push(...this.options, this.out);
        runFfmpeg(args).then(({ code, log }) => {
            // fluent-ffmpeg's end passes (stdout, stderr): the converter reads FFmpeg's report of its input
            if (code === 0) this.handlers.end?.('', log);
            else this.handlers.error?.(new Error(`ffmpeg exited ${code}: ${log.slice(-600)}`));
        }, error => this.handlers.error?.(error));
    }
}

function ffmpeg() { return new Command(); }
ffmpeg.setFfmpegPath = () => {};
export default ffmpeg;

declare module 'fluent-ffmpeg' {
    namespace ffmpeg {
        type Progress = Record<string, unknown>;

        interface FfmpegCommand {
            audioChannels(channels: number): FfmpegCommand;
            audioBitrate(bitrate: string | number): FfmpegCommand;
            audioCodec(codec: string): FfmpegCommand;
            audioFilters(filters: string): FfmpegCommand;
            audioFrequency(frequency: number): FfmpegCommand;
            input(filename: string): FfmpegCommand;
            inputOptions(options: string[]): FfmpegCommand;
            outputOptions(options: string[]): FfmpegCommand;
            on(event: 'end', listener: (stdout?: string, stderr?: string) => void): FfmpegCommand;
            on(event: 'error', listener: (err: Error) => void): FfmpegCommand;
            on(event: 'progress', listener: (progress: Progress) => void): FfmpegCommand;
            output(filename: string): FfmpegCommand;
            run(): void;
        }
    }

    interface FfmpegFactory {
        // stdoutLines: how many lines of FFmpeg's output to keep (default 100, 0 for all)
        (options?: { stdoutLines?: number }): ffmpeg.FfmpegCommand;
        setFfmpegPath(filename: string): void;
    }

    const ffmpeg: FfmpegFactory;
    export default ffmpeg;
}

declare module 'tmp' {
    type TmpEntry = {
        name: string;
        removeCallback?: () => void;
    };

    type TmpOptions = {
        prefix?: string;
        unsafeCleanup?: boolean;
    };

    function dirSync(options?: TmpOptions): TmpEntry;
    function fileSync(options?: TmpOptions): TmpEntry;
    function setGracefulCleanup(): void;

    const tmp: {
        dirSync: typeof dirSync;
        fileSync: typeof fileSync;
        setGracefulCleanup: typeof setGracefulCleanup;
    };

    export default tmp;
}

declare module 'vtt-creator' {
    export default class Vtt {
        add(start: number, end: number, text: string): void;
        toString(): string;
    }
}

declare module 'css' {
    type Node = { type: string; [key: string]: unknown };
    type Stylesheet = { type: 'stylesheet'; stylesheet?: { rules: Node[]; parsingErrors?: Array<{ reason: string }> } };
    function parse(code: string, options?: { silent?: boolean; source?: string }): Stylesheet;
    function stringify(tree: Stylesheet): string;
    const _default: { parse: typeof parse; stringify: typeof stringify };
    export default _default;
}
